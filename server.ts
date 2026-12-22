import express from 'express';
import path from 'node:path';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { and, desc, eq, inArray, sql } from 'drizzle-orm';
import { z } from 'zod';
import { createServer as createViteServer } from 'vite';
import 'dotenv/config';

import { db } from './src/db/index.ts';
import {
  auditLogs,
  bakeries,
  categories,
  complaints,
  governorates,
  orderItems,
  orders,
  products,
  reviews,
  users,
} from './src/db/schema.ts';
import { ensureSeeded } from './src/db/seed.ts';
import {
  optionalAuth,
  requireAuth,
  requireRole,
  signSessionToken,
  type AuthRequest,
} from './src/middleware/auth.ts';
import {
  canTransitionOrderStatus,
  computeDemandForecast,
  generateSmartPickupSlots,
  normalizeIraqiPhone,
  rankBakeriesSmart,
  type OrderStatus,
} from './src/utils/bakeryLogic.ts';
import { generateBakeryAiInsights } from './src/lib/gemini.ts';

const PORT = Number(process.env['PORT'] || 3000);
const isProduction = process.env['NODE_ENV'] === 'production';

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string | null): boolean {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  const derived = scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return timingSafeEqual(derived, storedBuf);
}

function sanitizeImageUrl(url: string): string {
  const trimmed = url.trim();
  if (trimmed.startsWith('/src/assets/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return trimmed;
  } catch {
    // ignore invalid URL
  }
  return '/src/assets/images/product_iraqi_samoon_1797961917318.jpg';
}

async function logAudit(
  actor: { id?: number; email: string },
  action: string,
  entityType: string,
  entityId: string | number,
  details = '',
) {
  try {
    await db.insert(auditLogs).values({
      actorUserId: actor.id ?? null,
      actorEmail: actor.email,
      action,
      entityType,
      entityId: String(entityId),
      details,
    });
  } catch (err) {
    console.error('Audit log write failed:', err);
  }
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', async (_req, res) => {
    try {
      await db.select({ id: governorates.id }).from(governorates).limit(1);
      res.json({ status: 'ok', service: 'samoonti' });
    } catch {
      res.status(503).json({ status: 'degraded', service: 'samoonti' });
    }
  });

  // Simple in-memory rate limiter for auth, order creation, and AI endpoints
  const rateBuckets = new Map<string, { count: number; resetAt: number }>();
  const rateLimit = (maxPerMinute: number) => (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const now = Date.now();
    if (rateBuckets.size > 500) {
      for (const [k, v] of rateBuckets) {
        if (v.resetAt < now) rateBuckets.delete(k);
      }
    }
    const key = `${req.ip || 'local'}:${req.path}`;
    const bucket = rateBuckets.get(key);
    if (!bucket || bucket.resetAt < now) {
      rateBuckets.set(key, { count: 1, resetAt: now + 60_000 });
      return next();
    }
    if (bucket.count >= maxPerMinute) {
      res.status(429).json({ error: 'Too many requests. Please wait a moment.' });
      return;
    }
    bucket.count++;
    next();
  };

  // Lazy seed trigger on first API request so module startup never eagerly hits DB
  let seedPromise: Promise<void> | null = null;
  app.use('/api', async (_req, res, next) => {
    try {
      if (!seedPromise) {
        seedPromise = ensureSeeded().catch((err) => {
          seedPromise = null;
          throw err;
        });
      }
      await seedPromise;
      next();
    } catch (err) {
      console.error('Database initialization failed:', err);
      res.status(503).json({ error: 'Service temporarily unavailable. Please try again.' });
    }
  });

  // ---------------------------------------------------------------------------
  // PUBLIC META & DISCOVERY
  // ---------------------------------------------------------------------------
  app.get('/api/meta', async (_req, res) => {
    try {
      const [govRows, catRows] = await Promise.all([
        db.select().from(governorates).orderBy(governorates.nameEn),
        db.select().from(categories).orderBy(categories.sortOrder),
      ]);
      res.json({ governorates: govRows, categories: catRows });
    } catch (err) {
      console.error('GET /api/meta failed:', err);
      res.status(500).json({ error: 'Failed to load marketplace metadata' });
    }
  });

  // Live real Iraqi bakeries proxy from OpenStreetMap Nominatim (cached 20 min)
  const realBakeryCache = new Map<
    string,
    { expiresAt: number; data: Array<{ id: string; name: string; address: string; lat: number; lng: number; governorateId: string }> }
  >();
  app.get('/api/map/real-bakeries', rateLimit(30), async (req, res) => {
    const govParam =
      typeof req.query['governorate'] === 'string' ? req.query['governorate'].trim() : 'all';
    const langParam =
      req.query['lang'] === 'en' || req.query['lang'] === 'ku' ? req.query['lang'] : 'ar';
    const cacheKey = `${govParam}:${langParam}`;
    const cached = realBakeryCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      res.json({ source: 'openstreetmap', bakeries: cached.data, cached: true });
      return;
    }

    try {
      const acceptLang = langParam === 'ku' ? 'ckb,ku,ar,en' : langParam === 'en' ? 'en' : 'ar';
      const fallbackName =
        langParam === 'en' ? 'Local Bakery' : langParam === 'ku' ? 'نانەواخانەی ناوخۆیی' : 'مخبز محلي';

      const fetchBox = async (
        viewbox: string,
        limit: number,
        governorateId: string,
      ): Promise<Array<{ id: string; name: string; address: string; lat: number; lng: number; governorateId: string }>> => {
        const url = new URL('https://nominatim.openstreetmap.org/search');
        url.searchParams.set('format', 'jsonv2');
        url.searchParams.set('q', 'bakery');
        url.searchParams.set('countrycodes', 'iq');
        url.searchParams.set('bounded', '1');
        url.searchParams.set('viewbox', viewbox);
        url.searchParams.set('limit', String(limit));
        url.searchParams.set('accept-language', acceptLang);
        const r = await fetch(url.toString(), {
          headers: { 'User-Agent': 'SAMOONTI-Iraq-Bakery-App/1.0 (https://ais-pre-wdubx3akykjnf5ldd7hcbg-658467965924.europe-west3.run.app)' },
          signal: AbortSignal.timeout(7000),
        });
        if (!r.ok) return [];
        const rows = (await r.json()) as Array<{
          place_id?: number;
          osm_id?: number;
          name?: string;
          display_name?: string;
          lat?: string;
          lon?: string;
        }>;
        const hasArabic = (s: string) => /[\u0600-\u06FF]/.test(s);
        return rows
          .filter((row) => row.lat && row.lon)
          .map((row) => {
            const rawName = (row.name || '').trim();
            const hasRealName = /[\p{L}\p{N}]{2,}/u.test(rawName);
            const cleanName =
              langParam === 'en' && hasRealName && hasArabic(rawName)
                ? fallbackName
                : hasRealName && rawName.toLowerCase() !== 'bakery'
                  ? rawName
                  : fallbackName;
            const rawAddr = (row.display_name || '')
              .split(',')
              .slice(0, 3)
              .map((s) => s.trim())
              .filter(Boolean)
              .join(', ');
            const cleanAddr =
              langParam === 'en' && hasArabic(rawAddr)
                ? rawAddr
                    .split(',')
                    .filter((part) => !hasArabic(part))
                    .join(', ')
                    .trim() || 'Iraq'
                : rawAddr;
            return {
              id: `osm-${row.osm_id || row.place_id}`,
              name: cleanName,
              address: cleanAddr,
              lat: Number(row.lat),
              lng: Number(row.lon),
              governorateId,
            };
          })
          .filter((b) => Number.isFinite(b.lat) && Number.isFinite(b.lng));
      };

      const results: Array<{ id: string; name: string; address: string; lat: number; lng: number; governorateId: string }> = [];
      if (govParam === 'all') {
        const hubs: Array<[string, string, number]> = [
          ['baghdad', '44.22,33.43,44.52,33.20', 14],
          ['basra', '47.68,30.60,47.92,30.44', 10],
          ['erbil', '43.85,36.28,44.15,36.10', 10],
          ['nineveh', '43.00,36.45,43.28,36.26', 8],
          ['najaf', '44.24,32.10,44.44,31.94', 8],
          ['sulaymaniyah', '45.32,35.64,45.54,35.48', 8],
        ];
        // Sequential politely spaced pairs to respect Nominatim rate policy
        for (const [gid, box, lim] of hubs) {
          const chunk = await fetchBox(box, lim, gid).catch(() => []);
          results.push(...chunk);
        }
      } else {
        const govRows = await db.select().from(governorates).where(eq(governorates.id, govParam));
        const g = govRows[0];
        if (g) {
          const dLat = 0.16;
          const dLng = 0.2;
          const box = `${(g.lng - dLng).toFixed(4)},${(g.lat + dLat).toFixed(4)},${(g.lng + dLng).toFixed(4)},${(g.lat - dLat).toFixed(4)}`;
          const chunk = await fetchBox(box, 25, g.id);
          results.push(...chunk);
        }
      }

      // Deduplicate by id
      const seen = new Set<string>();
      const unique = results.filter((b) => {
        if (seen.has(b.id)) return false;
        seen.add(b.id);
        return true;
      });

      realBakeryCache.set(cacheKey, {
        expiresAt: Date.now() + 20 * 60_000,
        data: unique,
      });
      res.json({ source: 'openstreetmap', bakeries: unique, cached: false });
    } catch (err) {
      console.error('GET /api/map/real-bakeries failed:', err);
      res.json({ source: 'openstreetmap', bakeries: [], unavailable: true });
    }
  });

  app.get('/api/bakeries', async (req, res) => {
    try {
      const governorateId = typeof req.query['governorate'] === 'string' ? req.query['governorate'] : '';
      const categoryId = typeof req.query['category'] === 'string' ? req.query['category'] : '';
      const search = typeof req.query['search'] === 'string' ? req.query['search'].trim().toLowerCase() : '';
      const openOnly = req.query['openOnly'] === 'true';
      const deliveryOnly = req.query['deliveryOnly'] === 'true';
      const pickupOnly = req.query['pickupOnly'] === 'true';
      const sortBy = typeof req.query['sort'] === 'string' ? req.query['sort'] : 'smart';
      const userLat = Number(req.query['lat'] || 33.3152);
      const userLng = Number(req.query['lng'] || 44.3661);

      const conditions = [eq(bakeries.approvalStatus, 'approved')];
      if (governorateId && governorateId !== 'all') {
        conditions.push(eq(bakeries.governorateId, governorateId));
      }
      if (openOnly) conditions.push(eq(bakeries.status, 'open'));
      if (deliveryOnly) conditions.push(eq(bakeries.deliveryEnabled, true));
      if (pickupOnly) conditions.push(eq(bakeries.pickupEnabled, true));

      const bakeryRows = await db
        .select()
        .from(bakeries)
        .where(and(...conditions));

      const bakeryIds = bakeryRows.map((b) => b.id);
      const prodRows =
        bakeryIds.length > 0
          ? await db.select().from(products).where(inArray(products.bakeryId, bakeryIds))
          : [];

      const productsByBakery = new Map<number, typeof prodRows>();
      for (const p of prodRows) {
        const list = productsByBakery.get(p.bakeryId) ?? [];
        list.push(p);
        productsByBakery.set(p.bakeryId, list);
      }

      let filtered = bakeryRows.filter((b) => {
        const prods = productsByBakery.get(b.id) ?? [];
        if (categoryId && categoryId !== 'all') {
          if (!prods.some((p) => p.categoryId === categoryId && p.isAvailable)) return false;
        }
        if (search) {
          const bakeryHay = `${b.nameAr} ${b.nameEn} ${b.nameKu} ${b.neighborhood} ${b.city} ${b.addressAr} ${b.addressEn}`.toLowerCase();
          const prodMatch = prods.some((p) =>
            `${p.nameAr} ${p.nameEn} ${p.nameKu}`.toLowerCase().includes(search),
          );
          if (!bakeryHay.includes(search) && !prodMatch) return false;
        }
        return true;
      });

      const rankInputs = filtered.map((b) => {
        const prods = productsByBakery.get(b.id) ?? [];
        const avgPriceIqd =
          prods.length > 0
            ? Math.round(prods.reduce((s, p) => s + p.priceIqd, 0) / prods.length)
            : 0;
        return {
          id: b.id,
          lat: b.lat,
          lng: b.lng,
          rating: b.rating,
          prepTimeMin: b.prepTimeMin,
          deliveryEnabled: b.deliveryEnabled,
          pickupEnabled: b.pickupEnabled,
          avgPriceIqd,
          inStockCount: prods.filter((p) => p.isAvailable && p.stockQty > 0).length,
          totalProducts: prods.length,
          status: b.status,
        };
      });

      const ranked = rankBakeriesSmart(rankInputs, userLat, userLng);
      const rankMap = new Map(ranked.map((r) => [r.bakeryId, r]));

      let result = filtered.map((b) => {
        const r = rankMap.get(b.id);
        const prods = productsByBakery.get(b.id) ?? [];
        return {
          ...b,
          deliveryZones: JSON.parse(b.deliveryZones || '[]'),
          distanceKm: r?.distanceKm ?? 0,
          recommendationScore: r?.score ?? 0,
          recommendationReasons: r?.reasons ?? [],
          productCount: prods.length,
          popularProducts: prods.filter((p) => p.isPopular && p.isAvailable).slice(0, 3),
        };
      });

      if (sortBy === 'rating') result.sort((a, b) => b.rating - a.rating);
      else if (sortBy === 'prep') result.sort((a, b) => a.prepTimeMin - b.prepTimeMin);
      else if (sortBy === 'distance') result.sort((a, b) => a.distanceKm - b.distanceKm);
      else result.sort((a, b) => b.recommendationScore - a.recommendationScore);

      // Popular products across returned bakeries
      const popularProducts = prodRows
        .filter((p) => p.isPopular && p.isAvailable && filtered.some((b) => b.id === p.bakeryId))
        .slice(0, 6)
        .map((p) => {
          const bakery = filtered.find((b) => b.id === p.bakeryId);
          return {
            ...p,
            bakeryNameAr: bakery?.nameAr ?? '',
            bakeryNameEn: bakery?.nameEn ?? '',
            bakeryNameKu: bakery?.nameKu ?? '',
          };
        });

      res.json({ bakeries: result, popularProducts });
    } catch (err) {
      console.error('GET /api/bakeries failed:', err);
      res.status(500).json({ error: 'Failed to load bakeries' });
    }
  });

  app.get('/api/bakeries/:id', async (req, res) => {
    try {
      const id = Number(req.params['id']);
      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ error: 'Invalid bakery ID' });
        return;
      }
      const dateStr =
        typeof req.query['date'] === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(req.query['date'])
          ? req.query['date']
          : new Date().toISOString().slice(0, 10);

      const bakeryRows = await db.select().from(bakeries).where(eq(bakeries.id, id));
      const bakery = bakeryRows[0];
      if (!bakery) {
        res.status(404).json({ error: 'Bakery not found' });
        return;
      }

      const [prodRows, revRows, scheduledOrders] = await Promise.all([
        db.select().from(products).where(eq(products.bakeryId, id)),
        db.select().from(reviews).where(eq(reviews.bakeryId, id)).orderBy(desc(reviews.createdAt)),
        db
          .select({ scheduledSlot: orders.scheduledSlot })
          .from(orders)
          .where(
            and(
              eq(orders.bakeryId, id),
              eq(orders.scheduledDate, dateStr),
              eq(orders.orderMode, 'scheduled'),
            ),
          ),
      ]);

      const bookedBySlot: Record<string, number> = {};
      for (const o of scheduledOrders) {
        if (o.scheduledSlot) {
          bookedBySlot[o.scheduledSlot] = (bookedBySlot[o.scheduledSlot] ?? 0) + 1;
        }
      }
      const todayStr = new Date().toISOString().slice(0, 10);
      const slots = generateSmartPickupSlots(
        bakery.openingHours,
        bakery.hourlyCapacity,
        bookedBySlot,
        bakery.prepTimeMin,
        dateStr === todayStr,
        new Date().getHours(),
      );

      res.json({
        bakery: { ...bakery, deliveryZones: JSON.parse(bakery.deliveryZones || '[]') },
        products: prodRows,
        reviews: revRows,
        slots,
      });
    } catch (err) {
      console.error('GET /api/bakeries/:id failed:', err);
      res.status(500).json({ error: 'Failed to load bakery details' });
    }
  });

  // ---------------------------------------------------------------------------
  // AUTHENTICATION (Firebase ID Token + Signed Demo/Custom Session Token)
  // ---------------------------------------------------------------------------
  app.post('/api/auth/demo-session', rateLimit(30), async (req, res) => {
    try {
      const schema = z.object({ role: z.enum(['customer', 'bakery_owner', 'admin']) });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Invalid demo role' });
        return;
      }

      const uidMap = {
        customer: 'demo-customer-samoonti',
        bakery_owner: 'demo-owner-samoonti',
        admin: 'demo-admin-samoonti',
      };
      const rows = await db.select().from(users).where(eq(users.uid, uidMap[parsed.data.role]));
      const u = rows[0];
      if (!u) {
        res.status(404).json({ error: 'Demo account unavailable' });
        return;
      }

      const token = signSessionToken({ uid: u.uid, exp: Date.now() + 1000 * 60 * 60 * 12 });
      res.json({
        token,
        user: {
          id: u.id,
          uid: u.uid,
          email: u.email,
          fullName: u.fullName,
          phone: u.phone,
          role: u.role,
          preferredLanguage: u.preferredLanguage,
          governorateId: u.governorateId,
          neighborhood: u.neighborhood,
          isDemo: u.isDemo,
        },
      });
    } catch (err) {
      console.error('POST /api/auth/demo-session failed:', err);
      res.status(500).json({ error: 'Could not start demo session' });
    }
  });

  app.post('/api/auth/register', rateLimit(15), async (req, res) => {
    try {
      const schema = z.object({
        email: z.string().email(),
        password: z.string().min(8),
        fullName: z.string().min(2).max(100),
        phone: z.string().min(8),
        governorateId: z.string().default('baghdad'),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Please complete all fields with a password of at least 8 characters.' });
        return;
      }
      const phoneCheck = normalizeIraqiPhone(parsed.data.phone);
      if (!phoneCheck.valid) {
        res.status(400).json({ error: 'Please provide a valid Iraqi mobile number (+964 / 07x).' });
        return;
      }
      const existing = await db.select().from(users).where(eq(users.email, parsed.data.email.toLowerCase()));
      if (existing[0]) {
        res.status(409).json({ error: 'An account with this email already exists.' });
        return;
      }

      const uid = `usr-${randomBytes(8).toString('hex')}`;
      const [created] = await db
        .insert(users)
        .values({
          uid,
          email: parsed.data.email.toLowerCase(),
          fullName: parsed.data.fullName.trim(),
          phone: phoneCheck.normalized,
          role: 'customer',
          governorateId: parsed.data.governorateId,
          passwordHash: hashPassword(parsed.data.password),
          isDemo: false,
        })
        .returning();

      const token = signSessionToken({ uid: created.uid, exp: Date.now() + 1000 * 60 * 60 * 24 });
      res.status(201).json({
        token,
        user: {
          id: created.id,
          uid: created.uid,
          email: created.email,
          fullName: created.fullName,
          phone: created.phone,
          role: created.role,
          preferredLanguage: created.preferredLanguage,
          governorateId: created.governorateId,
          neighborhood: created.neighborhood,
          isDemo: created.isDemo,
        },
      });
    } catch (err) {
      console.error('POST /api/auth/register failed:', err);
      res.status(500).json({ error: 'Registration failed' });
    }
  });

  app.post('/api/auth/login', rateLimit(20), async (req, res) => {
    try {
      const schema = z.object({ email: z.string().email(), password: z.string().min(1) });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Invalid credentials format' });
        return;
      }
      const rows = await db.select().from(users).where(eq(users.email, parsed.data.email.toLowerCase()));
      const u = rows[0];
      if (!u || !verifyPassword(parsed.data.password, u.passwordHash)) {
        res.status(401).json({ error: 'Incorrect email or password' });
        return;
      }
      const token = signSessionToken({ uid: u.uid, exp: Date.now() + 1000 * 60 * 60 * 24 });
      res.json({
        token,
        user: {
          id: u.id,
          uid: u.uid,
          email: u.email,
          fullName: u.fullName,
          phone: u.phone,
          role: u.role,
          preferredLanguage: u.preferredLanguage,
          governorateId: u.governorateId,
          neighborhood: u.neighborhood,
          isDemo: u.isDemo,
        },
      });
    } catch (err) {
      console.error('POST /api/auth/login failed:', err);
      res.status(500).json({ error: 'Login failed' });
    }
  });

  app.get('/api/auth/me', requireAuth, (req: AuthRequest, res) => {
    res.json({ user: req.sessionUser });
  });

  app.patch('/api/auth/preferences', requireAuth, async (req: AuthRequest, res) => {
    try {
      const schema = z.object({
        preferredLanguage: z.enum(['ar', 'en', 'ku']).optional(),
        governorateId: z.string().optional(),
        neighborhood: z.string().max(120).optional(),
        phone: z.string().min(8).max(24).optional(),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Invalid preferences' });
        return;
      }
      let normalizedPhone: string | undefined;
      if (parsed.data.phone !== undefined && parsed.data.phone.trim() !== '') {
        const phoneCheck = normalizeIraqiPhone(parsed.data.phone);
        if (!phoneCheck.valid) {
          res.status(400).json({ error: 'Please provide a valid Iraqi mobile number (+964 / 07x).' });
          return;
        }
        normalizedPhone = phoneCheck.normalized;
      }
      const [updated] = await db
        .update(users)
        .set({
          ...(parsed.data.preferredLanguage ? { preferredLanguage: parsed.data.preferredLanguage } : {}),
          ...(parsed.data.governorateId ? { governorateId: parsed.data.governorateId } : {}),
          ...(parsed.data.neighborhood !== undefined ? { neighborhood: parsed.data.neighborhood.trim() } : {}),
          ...(normalizedPhone ? { phone: normalizedPhone } : {}),
        })
        .where(eq(users.id, req.sessionUser!.id))
        .returning();
      res.json({
        user: {
          id: updated.id,
          uid: updated.uid,
          email: updated.email,
          fullName: updated.fullName,
          phone: updated.phone,
          role: updated.role,
          preferredLanguage: updated.preferredLanguage,
          governorateId: updated.governorateId,
          neighborhood: updated.neighborhood,
          isDemo: updated.isDemo,
        },
      });
    } catch (err) {
      console.error('PATCH /api/auth/preferences failed:', err);
      res.status(500).json({ error: 'Failed to update preferences' });
    }
  });

  // ---------------------------------------------------------------------------
  // CUSTOMER ORDERING, REVIEWS & COMPLAINTS (Server-side totals & checks!)
  // ---------------------------------------------------------------------------
  app.post('/api/orders', rateLimit(20), requireAuth, async (req: AuthRequest, res) => {
    try {
      const schema = z.object({
        bakeryId: z.number().int().positive(),
        items: z
          .array(
            z.object({
              productId: z.number().int().positive(),
              quantity: z.number().int().min(1).max(100),
            }),
          )
          .min(1),
        orderMode: z.enum(['immediate', 'scheduled']),
        fulfillmentType: z.enum(['pickup', 'delivery']),
        scheduledDate: z.string().optional(),
        scheduledSlot: z.string().optional(),
        paymentMethod: z.enum(['cash', 'electronic_demo']),
        customerName: z.string().min(2).max(100),
        customerPhone: z.string().min(8),
        deliveryAddress: z.string().max(240).optional(),
        customerNotes: z.string().max(400).optional(),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Please verify order details and try again.' });
        return;
      }

      const phoneCheck = normalizeIraqiPhone(parsed.data.customerPhone);
      if (!phoneCheck.valid) {
        res.status(400).json({ error: 'Please enter a valid Iraqi phone number (+964 or 07x).' });
        return;
      }

      const bakeryRows = await db
        .select()
        .from(bakeries)
        .where(eq(bakeries.id, parsed.data.bakeryId));
      const bakery = bakeryRows[0];
      if (!bakery || bakery.approvalStatus !== 'approved') {
        res.status(404).json({ error: 'Bakery not found or unavailable' });
        return;
      }

      if (parsed.data.fulfillmentType === 'delivery' && !bakery.deliveryEnabled) {
        res.status(400).json({ error: 'Delivery is not enabled for this bakery' });
        return;
      }
      if (parsed.data.fulfillmentType === 'pickup' && !bakery.pickupEnabled) {
        res.status(400).json({ error: 'Pickup is not enabled for this bakery' });
        return;
      }
      if (parsed.data.fulfillmentType === 'delivery' && !parsed.data.deliveryAddress?.trim()) {
        res.status(400).json({ error: 'Please provide a delivery address.' });
        return;
      }

      // Verify scheduled slot capacity server-side
      if (parsed.data.orderMode === 'scheduled') {
        if (!parsed.data.scheduledDate || !parsed.data.scheduledSlot) {
          res.status(400).json({ error: 'Please select a date and time slot for scheduled orders.' });
          return;
        }
        const existingSlotOrders = await db
          .select({ id: orders.id })
          .from(orders)
          .where(
            and(
              eq(orders.bakeryId, bakery.id),
              eq(orders.scheduledDate, parsed.data.scheduledDate),
              eq(orders.scheduledSlot, parsed.data.scheduledSlot),
            ),
          );
        const halfCap = Math.max(1, Math.ceil(bakery.hourlyCapacity / 2));
        if (existingSlotOrders.length >= halfCap) {
          res.status(409).json({ error: 'Selected time slot is now full. Please pick another slot.' });
          return;
        }
      }

      // Authoritative server-side price & stock lookup (NEVER trust client prices!)
      const productIds = parsed.data.items.map((i) => i.productId);
      const dbProducts = await db
        .select()
        .from(products)
        .where(and(eq(products.bakeryId, bakery.id), inArray(products.id, productIds)));
      const productMap = new Map(dbProducts.map((p) => [p.id, p]));

      let subtotalIqd = 0;
      const lineItems: Array<{
        productId: number;
        productNameAr: string;
        productNameEn: string;
        productNameKu: string;
        unitPriceIqd: number;
        quantity: number;
        lineTotalIqd: number;
      }> = [];

      for (const reqItem of parsed.data.items) {
        const prod = productMap.get(reqItem.productId);
        if (!prod || !prod.isAvailable) {
          res.status(400).json({ error: 'One or more products are currently unavailable.' });
          return;
        }
        if (prod.stockQty < reqItem.quantity) {
          res.status(400).json({ error: `Insufficient stock for ${prod.nameEn}` });
          return;
        }
        const lineTotalIqd = prod.priceIqd * reqItem.quantity;
        subtotalIqd += lineTotalIqd;
        lineItems.push({
          productId: prod.id,
          productNameAr: prod.nameAr,
          productNameEn: prod.nameEn,
          productNameKu: prod.nameKu,
          unitPriceIqd: prod.priceIqd,
          quantity: reqItem.quantity,
          lineTotalIqd,
        });
      }

      if (parsed.data.fulfillmentType === 'delivery' && subtotalIqd < bakery.minOrderIqd) {
        res.status(400).json({ error: `Minimum delivery order is ${bakery.minOrderIqd} IQD.` });
        return;
      }

      const deliveryFeeIqd = parsed.data.fulfillmentType === 'delivery' ? bakery.deliveryFeeIqd : 0;
      const totalIqd = subtotalIqd + deliveryFeeIqd;
      const orderNumber = `SM-${Math.floor(1000 + Math.random() * 9000)}-${Date.now().toString().slice(-3)}`;

      // Slight offset destination coordinates inside the bakery's district for simulated tracking preview
      const deliveryLat =
        parsed.data.fulfillmentType === 'delivery' ? bakery.lat + 0.0115 : null;
      const deliveryLng =
        parsed.data.fulfillmentType === 'delivery' ? bakery.lng - 0.0145 : null;

      const [createdOrder] = await db
        .insert(orders)
        .values({
          orderNumber,
          customerUserId: req.sessionUser!.id,
          bakeryId: bakery.id,
          orderMode: parsed.data.orderMode,
          fulfillmentType: parsed.data.fulfillmentType,
          scheduledDate: parsed.data.orderMode === 'scheduled' ? parsed.data.scheduledDate : null,
          scheduledSlot: parsed.data.orderMode === 'scheduled' ? parsed.data.scheduledSlot : null,
          status: 'pending',
          paymentMethod: parsed.data.paymentMethod,
          paymentStatus: parsed.data.paymentMethod === 'electronic_demo' ? 'demo_paid' : 'pending',
          subtotalIqd,
          deliveryFeeIqd,
          totalIqd,
          estimatedPrepMin: bakery.prepTimeMin,
          deliveryAddress:
            parsed.data.fulfillmentType === 'delivery'
              ? parsed.data.deliveryAddress!.trim()
              : 'استلام من الفرع / Pickup',
          deliveryLat,
          deliveryLng,
          customerNotes: (parsed.data.customerNotes || '').trim(),
          customerName: parsed.data.customerName.trim(),
          customerPhone: phoneCheck.normalized,
          isDemo: req.sessionUser!.isDemo || parsed.data.paymentMethod === 'electronic_demo',
        })
        .returning();

      await db
        .insert(orderItems)
        .values(lineItems.map((li) => ({ ...li, orderId: createdOrder.id })));

      // Decrement inventory cleanly
      for (const reqItem of parsed.data.items) {
        const prod = productMap.get(reqItem.productId)!;
        await db
          .update(products)
          .set({ stockQty: Math.max(0, prod.stockQty - reqItem.quantity) })
          .where(eq(products.id, prod.id));
      }

      res.status(201).json({
        order: {
          ...createdOrder,
          items: lineItems,
          bakeryNameAr: bakery.nameAr,
          bakeryNameEn: bakery.nameEn,
          bakeryNameKu: bakery.nameKu,
          bakeryLat: bakery.lat,
          bakeryLng: bakery.lng,
        },
      });
    } catch (err) {
      console.error('POST /api/orders failed:', err);
      res.status(500).json({ error: 'Could not place order. Please try again.' });
    }
  });

  app.get('/api/orders/mine', requireAuth, async (req: AuthRequest, res) => {
    try {
      const myOrders = await db
        .select()
        .from(orders)
        .where(eq(orders.customerUserId, req.sessionUser!.id))
        .orderBy(desc(orders.createdAt));

      if (myOrders.length === 0) {
        res.json({ orders: [] });
        return;
      }

      const orderIds = myOrders.map((o) => o.id);
      const bakeryIds = [...new Set(myOrders.map((o) => o.bakeryId))];
      const [itemsRows, bakeryRows] = await Promise.all([
        db.select().from(orderItems).where(inArray(orderItems.orderId, orderIds)),
        db.select().from(bakeries).where(inArray(bakeries.id, bakeryIds)),
      ]);
      const bakeryMap = new Map(bakeryRows.map((b) => [b.id, b]));
      const itemsByOrder = new Map<number, typeof itemsRows>();
      for (const item of itemsRows) {
        const arr = itemsByOrder.get(item.orderId) ?? [];
        arr.push(item);
        itemsByOrder.set(item.orderId, arr);
      }

      res.json({
        orders: myOrders.map((o) => {
          const b = bakeryMap.get(o.bakeryId);
          return {
            ...o,
            items: itemsByOrder.get(o.id) ?? [],
            bakeryNameAr: b?.nameAr ?? '',
            bakeryNameEn: b?.nameEn ?? '',
            bakeryNameKu: b?.nameKu ?? '',
            bakeryLat: b?.lat ?? 33.3152,
            bakeryLng: b?.lng ?? 44.3661,
          };
        }),
      });
    } catch (err) {
      console.error('GET /api/orders/mine failed:', err);
      res.status(500).json({ error: 'Failed to load orders' });
    }
  });

  app.post('/api/bakeries/:id/reviews', requireAuth, async (req: AuthRequest, res) => {
    try {
      const bakeryId = Number(req.params['id']);
      const schema = z.object({
        rating: z.number().int().min(1).max(5),
        comment: z.string().min(3).max(500),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success || !Number.isInteger(bakeryId) || bakeryId <= 0) {
        res.status(400).json({ error: 'Invalid review submission' });
        return;
      }

      const [review] = await db
        .insert(reviews)
        .values({
          bakeryId,
          customerUserId: req.sessionUser!.id,
          rating: parsed.data.rating,
          comment: parsed.data.comment.trim(),
          customerName: req.sessionUser!.fullName || req.sessionUser!.email,
        })
        .returning();

      const stats = await db
        .select({
          avg: sql<number>`ROUND(AVG(${reviews.rating})::numeric, 1)::float`,
          cnt: sql<number>`COUNT(*)::int`,
        })
        .from(reviews)
        .where(eq(reviews.bakeryId, bakeryId));

      await db
        .update(bakeries)
        .set({
          rating: stats[0]?.avg ?? 4.8,
          reviewCount: stats[0]?.cnt ?? 1,
        })
        .where(eq(bakeries.id, bakeryId));

      res.status(201).json({ review });
    } catch (err) {
      console.error('POST /api/bakeries/:id/reviews failed:', err);
      res.status(500).json({ error: 'Could not save review' });
    }
  });

  app.post('/api/complaints', requireAuth, async (req: AuthRequest, res) => {
    try {
      const schema = z.object({
        bakeryId: z.number().int().positive().optional(),
        orderId: z.number().int().positive().optional(),
        subject: z.string().min(3).max(160),
        details: z.string().min(5).max(800),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Please complete the complaint subject and details.' });
        return;
      }
      const [created] = await db
        .insert(complaints)
        .values({
          userId: req.sessionUser!.id,
          bakeryId: parsed.data.bakeryId ?? null,
          orderId: parsed.data.orderId ?? null,
          subject: parsed.data.subject.trim(),
          details: parsed.data.details.trim(),
          status: 'open',
        })
        .returning();
      res.status(201).json({ complaint: created });
    } catch (err) {
      console.error('POST /api/complaints failed:', err);
      res.status(500).json({ error: 'Failed to submit complaint' });
    }
  });

  // ---------------------------------------------------------------------------
  // BAKERY OWNER DASHBOARD
  // ---------------------------------------------------------------------------
  app.get(
    '/api/owner/overview',
    requireAuth,
    requireRole('bakery_owner', 'admin'),
    async (req: AuthRequest, res) => {
      try {
        const ownerBakeries =
          req.sessionUser!.role === 'admin'
            ? await db.select().from(bakeries)
            : await db.select().from(bakeries).where(eq(bakeries.ownerUserId, req.sessionUser!.id));

        const requestedBakeryId = Number(req.query['bakeryId'] || 0);
        const activeBakery =
          ownerBakeries.find((b) => b.id === requestedBakeryId) ?? ownerBakeries[0];

        if (!activeBakery) {
          res.json({ bakeries: [], activeBakery: null, products: [], orders: [], metrics: null, forecast: null });
          return;
        }

        const [prodRows, orderRows, catRows] = await Promise.all([
          db.select().from(products).where(eq(products.bakeryId, activeBakery.id)).orderBy(desc(products.id)),
          db.select().from(orders).where(eq(orders.bakeryId, activeBakery.id)).orderBy(desc(orders.createdAt)),
          db.select().from(categories).orderBy(categories.sortOrder),
        ]);

        const orderIds = orderRows.map((o) => o.id);
        const itemRows =
          orderIds.length > 0
            ? await db.select().from(orderItems).where(inArray(orderItems.orderId, orderIds))
            : [];
        const itemsByOrder = new Map<number, typeof itemRows>();
        const soldByProduct: Record<number, number> = {};
        for (const it of itemRows) {
          const arr = itemsByOrder.get(it.orderId) ?? [];
          arr.push(it);
          itemsByOrder.set(it.orderId, arr);
          soldByProduct[it.productId] = (soldByProduct[it.productId] ?? 0) + it.quantity;
        }

        const metrics = {
          todayOrders: orderRows.length,
          pendingOrders: orderRows.filter((o) => o.status === 'pending').length,
          acceptedOrders: orderRows.filter((o) => o.status === 'accepted').length,
          preparingOrders: orderRows.filter((o) => o.status === 'preparing').length,
          readyOrders: orderRows.filter((o) => o.status === 'ready').length,
          completedOrders: orderRows.filter((o) => o.status === 'completed' || o.status === 'delivered').length,
          dailyRevenueIqd: orderRows
            .filter((o) => o.status !== 'rejected')
            .reduce((sum, o) => sum + o.totalIqd, 0),
        };

        const forecast = computeDemandForecast(prodRows, soldByProduct);

        res.json({
          bakeries: ownerBakeries.map((b) => ({ ...b, deliveryZones: JSON.parse(b.deliveryZones || '[]') })),
          activeBakery: { ...activeBakery, deliveryZones: JSON.parse(activeBakery.deliveryZones || '[]') },
          products: prodRows,
          categories: catRows,
          orders: orderRows.map((o) => ({ ...o, items: itemsByOrder.get(o.id) ?? [] })),
          metrics,
          forecast,
        });
      } catch (err) {
        console.error('GET /api/owner/overview failed:', err);
        res.status(500).json({ error: 'Failed to load owner dashboard' });
      }
    },
  );

  app.patch(
    '/api/owner/bakery/:id',
    requireAuth,
    requireRole('bakery_owner', 'admin'),
    async (req: AuthRequest, res) => {
      try {
        const bakeryId = Number(req.params['id']);
        const rows = await db.select().from(bakeries).where(eq(bakeries.id, bakeryId));
        const b = rows[0];
        if (!b) {
          res.status(404).json({ error: 'Bakery not found' });
          return;
        }
        if (req.sessionUser!.role !== 'admin' && b.ownerUserId !== req.sessionUser!.id) {
          res.status(403).json({ error: 'Forbidden: you do not own this bakery' });
          return;
        }

        const schema = z.object({
          openingHours: z.string().min(5).max(30).optional(),
          holidays: z.string().max(120).optional(),
          prepTimeMin: z.number().int().min(5).max(120).optional(),
          deliveryFeeIqd: z.number().int().min(0).max(25000).optional(),
          minOrderIqd: z.number().int().min(0).max(100000).optional(),
          pickupEnabled: z.boolean().optional(),
          deliveryEnabled: z.boolean().optional(),
          status: z.enum(['open', 'closed', 'paused']).optional(),
          hourlyCapacity: z.number().int().min(2).max(120).optional(),
        });
        const parsed = schema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({ error: 'Invalid bakery settings' });
          return;
        }

        const [updated] = await db
          .update(bakeries)
          .set(parsed.data)
          .where(eq(bakeries.id, bakeryId))
          .returning();

        res.json({ bakery: { ...updated, deliveryZones: JSON.parse(updated.deliveryZones || '[]') } });
      } catch (err) {
        console.error('PATCH /api/owner/bakery/:id failed:', err);
        res.status(500).json({ error: 'Failed to update bakery settings' });
      }
    },
  );

  app.post(
    '/api/owner/bakery',
    requireAuth,
    requireRole('bakery_owner', 'admin'),
    async (req: AuthRequest, res) => {
      try {
        const schema = z.object({
          nameAr: z.string().min(2).max(120),
          nameEn: z.string().min(2).max(120),
          nameKu: z.string().max(120).optional(),
          descriptionAr: z.string().max(300).optional(),
          descriptionEn: z.string().max(300).optional(),
          governorateId: z.string().min(2),
          city: z.string().min(2).max(80),
          neighborhood: z.string().min(2).max(80),
          addressAr: z.string().max(200).optional(),
          addressEn: z.string().max(200).optional(),
          openingHours: z.string().default('06:00-22:00'),
          prepTimeMin: z.number().int().min(5).max(120).default(20),
          deliveryFeeIqd: z.number().int().min(0).max(25000).default(2000),
          minOrderIqd: z.number().int().min(0).max(100000).default(3000),
          pickupEnabled: z.boolean().default(true),
          deliveryEnabled: z.boolean().default(true),
        });
        const parsed = schema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({ error: 'Invalid bakery registration details' });
          return;
        }
        const govRows = await db.select().from(governorates).where(eq(governorates.id, parsed.data.governorateId));
        const gov = govRows[0];
        if (!gov) {
          res.status(400).json({ error: 'Invalid governorate' });
          return;
        }
        const slug = `${parsed.data.nameEn.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`;
        const initials = parsed.data.nameEn
          .split(/\s+/)
          .map((w) => w[0])
          .join('')
          .slice(0, 2)
          .toUpperCase() || 'SM';

        const [created] = await db
          .insert(bakeries)
          .values({
            ownerUserId: req.sessionUser!.id,
            slug,
            nameAr: parsed.data.nameAr.trim(),
            nameEn: parsed.data.nameEn.trim(),
            nameKu: (parsed.data.nameKu || parsed.data.nameAr).trim(),
            descriptionAr: (parsed.data.descriptionAr || '').trim(),
            descriptionEn: (parsed.data.descriptionEn || '').trim(),
            descriptionKu: (parsed.data.descriptionAr || '').trim(),
            coverImage: '/src/assets/images/bakery_oven_interior_1797961917974.jpg',
            logoInitials: initials,
            governorateId: gov.id,
            city: parsed.data.city.trim(),
            neighborhood: parsed.data.neighborhood.trim(),
            addressAr: (parsed.data.addressAr || `${parsed.data.neighborhood}، ${parsed.data.city}`).trim(),
            addressEn: (parsed.data.addressEn || `${parsed.data.neighborhood}, ${parsed.data.city}`).trim(),
            addressKu: (parsed.data.addressAr || `${parsed.data.neighborhood}، ${parsed.data.city}`).trim(),
            lat: gov.lat + (Math.random() - 0.5) * 0.025,
            lng: gov.lng + (Math.random() - 0.5) * 0.025,
            openingHours: parsed.data.openingHours,
            prepTimeMin: parsed.data.prepTimeMin,
            deliveryFeeIqd: parsed.data.deliveryFeeIqd,
            minOrderIqd: parsed.data.minOrderIqd,
            pickupEnabled: parsed.data.pickupEnabled,
            deliveryEnabled: parsed.data.deliveryEnabled,
            deliveryZones: JSON.stringify([parsed.data.neighborhood.trim()]),
            status: 'paused',
            approvalStatus: 'pending',
            isVerified: false,
            isDemo: req.sessionUser!.isDemo,
            hourlyCapacity: 12,
          })
          .returning();

        await logAudit(req.sessionUser!, 'create_bakery', 'bakery', created.id, parsed.data.nameEn);
        res.status(201).json({ bakery: { ...created, deliveryZones: JSON.parse(created.deliveryZones || '[]') } });
      } catch (err) {
        console.error('POST /api/owner/bakery failed:', err);
        res.status(500).json({ error: 'Failed to register bakery' });
      }
    },
  );

  app.post(
    '/api/owner/products',
    requireAuth,
    requireRole('bakery_owner', 'admin'),
    async (req: AuthRequest, res) => {
      try {
        const schema = z.object({
          bakeryId: z.number().int().positive(),
          categoryId: z.string().min(1),
          nameAr: z.string().min(2).max(120),
          nameEn: z.string().min(2).max(120),
          nameKu: z.string().max(120).optional(),
          descriptionAr: z.string().max(300).optional(),
          descriptionEn: z.string().max(300).optional(),
          imageUrl: z.string().optional(),
          priceIqd: z.number().int().min(250).max(500000),
          stockQty: z.number().int().min(0).max(5000),
          isAvailable: z.boolean().default(true),
          unitLabel: z.string().max(40).default('1 pack'),
        });
        const parsed = schema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({ error: 'Invalid product fields' });
          return;
        }

        const bRows = await db.select().from(bakeries).where(eq(bakeries.id, parsed.data.bakeryId));
        if (!bRows[0] || (req.sessionUser!.role !== 'admin' && bRows[0].ownerUserId !== req.sessionUser!.id)) {
          res.status(403).json({ error: 'Forbidden' });
          return;
        }

        const [created] = await db
          .insert(products)
          .values({
            bakeryId: parsed.data.bakeryId,
            categoryId: parsed.data.categoryId,
            nameAr: parsed.data.nameAr.trim(),
            nameEn: parsed.data.nameEn.trim(),
            nameKu: (parsed.data.nameKu || parsed.data.nameAr).trim(),
            descriptionAr: (parsed.data.descriptionAr || '').trim(),
            descriptionEn: (parsed.data.descriptionEn || '').trim(),
            descriptionKu: (parsed.data.descriptionAr || '').trim(),
            imageUrl: sanitizeImageUrl(parsed.data.imageUrl || '/src/assets/images/product_iraqi_samoon_1797961917318.jpg'),
            priceIqd: parsed.data.priceIqd,
            stockQty: parsed.data.stockQty,
            isAvailable: parsed.data.isAvailable,
            unitLabel: parsed.data.unitLabel,
            dailyBaseline: Math.max(20, parsed.data.stockQty),
          })
          .returning();

        res.status(201).json({ product: created });
      } catch (err) {
        console.error('POST /api/owner/products failed:', err);
        res.status(500).json({ error: 'Failed to create product' });
      }
    },
  );

  app.patch(
    '/api/owner/products/:id',
    requireAuth,
    requireRole('bakery_owner', 'admin'),
    async (req: AuthRequest, res) => {
      try {
        const productId = Number(req.params['id']);
        const pRows = await db.select().from(products).where(eq(products.id, productId));
        const existing = pRows[0];
        if (!existing) {
          res.status(404).json({ error: 'Product not found' });
          return;
        }
        const bRows = await db.select().from(bakeries).where(eq(bakeries.id, existing.bakeryId));
        if (!bRows[0] || (req.sessionUser!.role !== 'admin' && bRows[0].ownerUserId !== req.sessionUser!.id)) {
          res.status(403).json({ error: 'Forbidden' });
          return;
        }

        const schema = z.object({
          priceIqd: z.number().int().min(250).max(500000).optional(),
          stockQty: z.number().int().min(0).max(5000).optional(),
          isAvailable: z.boolean().optional(),
          nameAr: z.string().min(2).max(120).optional(),
          nameEn: z.string().min(2).max(120).optional(),
          nameKu: z.string().min(2).max(120).optional(),
          unitLabel: z.string().max(40).optional(),
        });
        const parsed = schema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({ error: 'Invalid product update' });
          return;
        }

        const [updated] = await db
          .update(products)
          .set(parsed.data)
          .where(eq(products.id, productId))
          .returning();
        res.json({ product: updated });
      } catch (err) {
        console.error('PATCH /api/owner/products/:id failed:', err);
        res.status(500).json({ error: 'Failed to update product' });
      }
    },
  );

  app.delete(
    '/api/owner/products/:id',
    requireAuth,
    requireRole('bakery_owner', 'admin'),
    async (req: AuthRequest, res) => {
      try {
        const productId = Number(req.params['id']);
        const pRows = await db.select().from(products).where(eq(products.id, productId));
        if (!pRows[0]) {
          res.status(404).json({ error: 'Product not found' });
          return;
        }
        const bRows = await db.select().from(bakeries).where(eq(bakeries.id, pRows[0].bakeryId));
        if (!bRows[0] || (req.sessionUser!.role !== 'admin' && bRows[0].ownerUserId !== req.sessionUser!.id)) {
          res.status(403).json({ error: 'Forbidden' });
          return;
        }
        await db.delete(products).where(eq(products.id, productId));
        res.json({ ok: true });
      } catch (err) {
        console.error('DELETE /api/owner/products/:id failed:', err);
        res.status(500).json({ error: 'Cannot delete product referenced by existing orders.' });
      }
    },
  );

  app.post(
    '/api/owner/categories',
    requireAuth,
    requireRole('bakery_owner', 'admin'),
    async (req: AuthRequest, res) => {
      try {
        const schema = z.object({
          nameAr: z.string().min(2).max(60),
          nameEn: z.string().min(2).max(60),
          nameKu: z.string().max(60).optional(),
          bakeryId: z.number().int().positive().optional(),
        });
        const parsed = schema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({ error: 'Invalid category fields' });
          return;
        }
        const slug = `${parsed.data.nameEn.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`;
        const [created] = await db
          .insert(categories)
          .values({
            id: slug,
            slug,
            nameAr: parsed.data.nameAr.trim(),
            nameEn: parsed.data.nameEn.trim(),
            nameKu: (parsed.data.nameKu || parsed.data.nameAr).trim(),
            sortOrder: 50,
            createdByBakeryId: parsed.data.bakeryId ?? null,
          })
          .returning();
        res.status(201).json({ category: created });
      } catch (err) {
        console.error('POST /api/owner/categories failed:', err);
        res.status(500).json({ error: 'Failed to create category' });
      }
    },
  );

  app.patch(
    '/api/owner/orders/:id/status',
    requireAuth,
    requireRole('bakery_owner', 'admin'),
    async (req: AuthRequest, res) => {
      try {
        const orderId = Number(req.params['id']);
        const oRows = await db.select().from(orders).where(eq(orders.id, orderId));
        const existing = oRows[0];
        if (!existing) {
          res.status(404).json({ error: 'Order not found' });
          return;
        }
        const bRows = await db.select().from(bakeries).where(eq(bakeries.id, existing.bakeryId));
        if (!bRows[0] || (req.sessionUser!.role !== 'admin' && bRows[0].ownerUserId !== req.sessionUser!.id)) {
          res.status(403).json({ error: 'Forbidden' });
          return;
        }

        const schema = z.object({
          status: z.enum([
            'accepted',
            'preparing',
            'ready',
            'courier_assigned',
            'picked_up',
            'on_the_way',
            'delivered',
            'completed',
            'rejected',
          ]),
          rejectionReason: z.string().max(240).optional(),
          estimatedPrepMin: z.number().int().min(5).max(180).optional(),
          courierName: z.string().max(100).optional(),
        });
        const parsed = schema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({ error: 'Invalid status update' });
          return;
        }

        if (
          !canTransitionOrderStatus(
            existing.status as OrderStatus,
            parsed.data.status,
            existing.fulfillmentType as 'pickup' | 'delivery',
          )
        ) {
          res.status(400).json({ error: `Cannot transition order from ${existing.status} to ${parsed.data.status}` });
          return;
        }

        const autoCourier =
          parsed.data.status === 'courier_assigned' && !existing.courierName
            ? parsed.data.courierName || 'مصطفى جاسم (تجريبي)'
            : existing.courierName;

        const [updated] = await db
          .update(orders)
          .set({
            status: parsed.data.status,
            rejectionReason: parsed.data.rejectionReason ?? existing.rejectionReason,
            estimatedPrepMin: parsed.data.estimatedPrepMin ?? existing.estimatedPrepMin,
            courierName: autoCourier,
            updatedAt: new Date(),
          })
          .where(eq(orders.id, orderId))
          .returning();

        res.json({ order: updated });
      } catch (err) {
        console.error('PATCH /api/owner/orders/:id/status failed:', err);
        res.status(500).json({ error: 'Failed to update order status' });
      }
    },
  );

  // Server-side Gemini AI Operations Advisor
  app.post(
    '/api/ai/insights',
    rateLimit(10),
    requireAuth,
    requireRole('bakery_owner', 'admin'),
    async (req: AuthRequest, res) => {
      try {
        const schema = z.object({
          bakeryId: z.number().int().positive(),
          lang: z.enum(['ar', 'en', 'ku']).default('ar'),
        });
        const parsed = schema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({ error: 'Invalid request' });
          return;
        }
        const bRows = await db.select().from(bakeries).where(eq(bakeries.id, parsed.data.bakeryId));
        const bakery = bRows[0];
        if (!bakery) {
          res.status(404).json({ error: 'Bakery not found' });
          return;
        }
        if (req.sessionUser!.role !== 'admin' && bakery.ownerUserId !== req.sessionUser!.id) {
          res.status(403).json({ error: 'Forbidden' });
          return;
        }

        const prodRows = await db.select().from(products).where(eq(products.bakeryId, bakery.id));
        const ordRows = await db.select({ id: orders.id }).from(orders).where(eq(orders.bakeryId, bakery.id));
        const itemRows =
          ordRows.length > 0
            ? await db.select().from(orderItems).where(inArray(orderItems.orderId, ordRows.map((o) => o.id)))
            : [];
        const soldByProduct: Record<number, number> = {};
        for (const it of itemRows) {
          soldByProduct[it.productId] = (soldByProduct[it.productId] ?? 0) + it.quantity;
        }
        const forecast = computeDemandForecast(prodRows, soldByProduct);

        const insights = await generateBakeryAiInsights({
          bakeryName:
            parsed.data.lang === 'en'
              ? bakery.nameEn
              : parsed.data.lang === 'ku'
                ? bakery.nameKu
                : bakery.nameAr,
          lang: parsed.data.lang,
          totalPredictedUnits: forecast.totalPredictedUnits,
          peakHours: forecast.peakHours,
          stockoutItems: forecast.items.filter((i) => i.status === 'stockout_risk').map((i) => i.nameEn),
          surplusItems: forecast.items.filter((i) => i.status === 'surplus_risk').map((i) => i.nameEn),
        });

        res.json({ insights });
      } catch (err) {
        console.error('POST /api/ai/insights failed:', err);
        const errLang = req.body?.lang === 'ar' || req.body?.lang === 'ku' ? req.body.lang : 'en';
        res.status(502).json({
          error:
            errLang === 'ar'
              ? 'مستشار الذكاء الاصطناعي غير متاح حالياً. يرجى المحاولة بعد قليل.'
              : errLang === 'ku'
                ? 'ڕاوێژکاری زیرەکی دەستکرد ئێستا بەردەست نییە. تکایە دواتر هەوڵبدەرەوە.'
                : 'AI operations advisor is temporarily unavailable. Please try again shortly.',
        });
      }
    },
  );

  // ---------------------------------------------------------------------------
  // PLATFORM ADMINISTRATION (Strictly role === 'admin')
  // ---------------------------------------------------------------------------
  app.get('/api/admin/overview', requireAuth, requireRole('admin'), async (_req, res) => {
    try {
      const [userRows, bakeryRows, orderRows, complaintRows, govRows, catRows, auditRows] =
        await Promise.all([
          db
            .select({
              id: users.id,
              email: users.email,
              fullName: users.fullName,
              role: users.role,
              governorateId: users.governorateId,
              isDemo: users.isDemo,
              createdAt: users.createdAt,
            })
            .from(users)
            .orderBy(desc(users.createdAt)),
          db.select().from(bakeries).orderBy(desc(bakeries.createdAt)),
          db.select().from(orders).orderBy(desc(orders.createdAt)),
          db.select().from(complaints).orderBy(desc(complaints.createdAt)),
          db.select().from(governorates).orderBy(governorates.nameEn),
          db.select().from(categories).orderBy(categories.sortOrder),
          db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(40),
        ]);

      const bakeryById = new Map(bakeryRows.map((b) => [b.id, b]));
      res.json({
        stats: {
          totalUsers: userRows.length,
          totalBakeries: bakeryRows.length,
          pendingApprovals: bakeryRows.filter((b) => b.approvalStatus === 'pending').length,
          totalOrders: orderRows.length,
          grossVolumeIqd: orderRows
            .filter((o) => o.status !== 'rejected')
            .reduce((s, o) => s + o.totalIqd, 0),
          openComplaints: complaintRows.filter((c) => c.status !== 'resolved').length,
        },
        users: userRows,
        bakeries: bakeryRows,
        orders: orderRows.slice(0, 40).map((o) => {
          const b = bakeryById.get(o.bakeryId);
          return {
            ...o,
            bakeryNameAr: b?.nameAr ?? '',
            bakeryNameEn: b?.nameEn ?? '',
            bakeryNameKu: b?.nameKu ?? '',
          };
        }),
        complaints: complaintRows,
        governorates: govRows,
        categories: catRows,
        auditLogs: auditRows,
      });
    } catch (err) {
      console.error('GET /api/admin/overview failed:', err);
      res.status(500).json({ error: 'Failed to load admin overview' });
    }
  });

  app.patch(
    '/api/admin/bakeries/:id/approval',
    requireAuth,
    requireRole('admin'),
    async (req: AuthRequest, res) => {
      try {
        const bakeryId = Number(req.params['id']);
        const schema = z.object({
          approvalStatus: z.enum(['approved', 'pending', 'rejected']).optional(),
          isVerified: z.boolean().optional(),
        });
        const parsed = schema.safeParse(req.body);
        if (!parsed.success || !Number.isInteger(bakeryId)) {
          res.status(400).json({ error: 'Invalid approval update' });
          return;
        }
        const updatePayload: Record<string, unknown> = { ...parsed.data };
        if (parsed.data.approvalStatus === 'approved') updatePayload['status'] = 'open';

        const [updated] = await db
          .update(bakeries)
          .set(updatePayload)
          .where(eq(bakeries.id, bakeryId))
          .returning();

        await logAudit(
          req.sessionUser!,
          'update_bakery_approval',
          'bakery',
          bakeryId,
          JSON.stringify(parsed.data),
        );
        res.json({ bakery: updated });
      } catch (err) {
        console.error('PATCH /api/admin/bakeries/:id/approval failed:', err);
        res.status(500).json({ error: 'Failed to update bakery approval' });
      }
    },
  );

  app.patch(
    '/api/admin/governorates/:id',
    requireAuth,
    requireRole('admin'),
    async (req: AuthRequest, res) => {
      try {
        const govId = req.params['id'];
        const schema = z.object({
          isActive: z.boolean().optional(),
          deliveryBaseFeeIqd: z.number().int().min(0).max(25000).optional(),
        });
        const parsed = schema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({ error: 'Invalid governorate update' });
          return;
        }
        const [updated] = await db
          .update(governorates)
          .set(parsed.data)
          .where(eq(governorates.id, govId))
          .returning();
        await logAudit(req.sessionUser!, 'update_governorate', 'governorate', govId, JSON.stringify(parsed.data));
        res.json({ governorate: updated });
      } catch (err) {
        console.error('PATCH /api/admin/governorates/:id failed:', err);
        res.status(500).json({ error: 'Failed to update governorate' });
      }
    },
  );

  app.patch(
    '/api/admin/complaints/:id',
    requireAuth,
    requireRole('admin'),
    async (req: AuthRequest, res) => {
      try {
        const id = Number(req.params['id']);
        const schema = z.object({ status: z.enum(['open', 'in_review', 'resolved']) });
        const parsed = schema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({ error: 'Invalid status' });
          return;
        }
        const [updated] = await db
          .update(complaints)
          .set({ status: parsed.data.status })
          .where(eq(complaints.id, id))
          .returning();
        await logAudit(req.sessionUser!, 'update_complaint_status', 'complaint', id, parsed.data.status);
        res.json({ complaint: updated });
      } catch (err) {
        console.error('PATCH /api/admin/complaints/:id failed:', err);
        res.status(500).json({ error: 'Failed to update complaint' });
      }
    },
  );

  app.post(
    '/api/admin/categories',
    requireAuth,
    requireRole('admin'),
    async (req: AuthRequest, res) => {
      try {
        const schema = z.object({
          nameAr: z.string().min(2).max(60),
          nameEn: z.string().min(2).max(60),
          nameKu: z.string().max(60).optional(),
        });
        const parsed = schema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({ error: 'Invalid category fields' });
          return;
        }
        const slug = `${parsed.data.nameEn.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`;
        const [created] = await db
          .insert(categories)
          .values({
            id: slug,
            slug,
            nameAr: parsed.data.nameAr.trim(),
            nameEn: parsed.data.nameEn.trim(),
            nameKu: (parsed.data.nameKu || parsed.data.nameAr).trim(),
            sortOrder: 40,
            createdByBakeryId: null,
          })
          .returning();
        await logAudit(req.sessionUser!, 'create_category', 'category', created.id, parsed.data.nameEn.trim());
        res.status(201).json({ category: created });
      } catch (err) {
        console.error('POST /api/admin/categories failed:', err);
        res.status(500).json({ error: 'Failed to create platform category' });
      }
    },
  );

  // Vite dev middleware or production static SPA serving
  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: 'spa',
    });
    // Replace @vite/client WebSocket transport with a no-op connected transport in middleware mode
    // so neither WebSocket closed errors nor SendBeforeConnectError fire behind the proxy.
    app.get('/@vite/client', async (_req, res, next) => {
      try {
        const result = await vite.transformRequest('/@vite/client');
        if (!result) return next();
        const code = result.code.replace(
          /const transport = normalizeModuleRunnerTransport\(\(\(\) => \{[\s\S]*?\}\)\(\)\);/,
          'const transport = normalizeModuleRunnerTransport({ async connect() {}, async disconnect() {}, send() {} });',
        );
        res.type('application/javascript').send(code);
      } catch (err) {
        next(err);
      }
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SAMOONTI server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
