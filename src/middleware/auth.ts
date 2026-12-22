import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';
import { eq } from 'drizzle-orm';
import { adminAuth } from '../lib/firebase-admin.ts';
import { db } from '../db/index.ts';
import { users } from '../db/schema.ts';

const SESSION_SECRET = process.env['SESSION_SECRET'] || randomBytes(32).toString('hex');
const OWNER_ADMIN_EMAIL = 'alknanlysamybasly@gmail.com';

export interface SessionUser {
  id: number;
  uid: string;
  email: string;
  fullName: string;
  phone: string;
  role: 'customer' | 'bakery_owner' | 'admin' | 'courier';
  preferredLanguage: 'ar' | 'en' | 'ku';
  governorateId: string;
  neighborhood: string;
  isDemo: boolean;
}

export interface AuthRequest extends Request {
  sessionUser?: SessionUser;
}

export function signSessionToken(payload: { uid: string; exp: number }): string {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = createHmac('sha256', SESSION_SECRET).update(data).digest('base64url');
  return `sm.${data}.${sig}`;
}

export function verifySessionToken(token: string): { uid: string; exp: number } | null {
  if (!token.startsWith('sm.')) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [, data, sig] = parts;
  const expected = createHmac('sha256', SESSION_SECRET).update(data).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
    if (!parsed?.uid || typeof parsed.exp !== 'number' || parsed.exp < Date.now()) {
      return null;
    }
    return { uid: String(parsed.uid), exp: parsed.exp };
  } catch {
    return null;
  }
}

export async function upsertFirebaseUser(
  uid: string,
  email: string,
  name?: string,
): Promise<SessionUser> {
  const initialRole = email.toLowerCase() === OWNER_ADMIN_EMAIL.toLowerCase() ? 'admin' : 'customer';
  const existing = await db.select().from(users).where(eq(users.uid, uid));
  if (existing[0]) {
    const [updated] = await db
      .update(users)
      .set({
        email,
        fullName: existing[0].fullName || name || email.split('@')[0],
      })
      .where(eq(users.uid, uid))
      .returning();
    return {
      id: updated.id,
      uid: updated.uid,
      email: updated.email,
      fullName: updated.fullName,
      phone: updated.phone,
      role: updated.role as SessionUser['role'],
      preferredLanguage: (updated.preferredLanguage as SessionUser['preferredLanguage']) || 'ar',
      governorateId: updated.governorateId,
      neighborhood: updated.neighborhood,
      isDemo: updated.isDemo,
    };
  }

  const [created] = await db
    .insert(users)
    .values({
      uid,
      email,
      fullName: name || email.split('@')[0],
      role: initialRole,
      preferredLanguage: 'ar',
      governorateId: 'baghdad',
      isDemo: false,
    })
    .returning();

  return {
    id: created.id,
    uid: created.uid,
    email: created.email,
    fullName: created.fullName,
    phone: created.phone,
    role: created.role as SessionUser['role'],
    preferredLanguage: (created.preferredLanguage as SessionUser['preferredLanguage']) || 'ar',
    governorateId: created.governorateId,
    neighborhood: created.neighborhood,
    isDemo: created.isDemo,
  };
}

async function resolveUserFromToken(token: string): Promise<SessionUser | null> {
  if (token.startsWith('sm.')) {
    const verified = verifySessionToken(token);
    if (!verified) return null;
    const rows = await db.select().from(users).where(eq(users.uid, verified.uid));
    const u = rows[0];
    if (!u) return null;
    return {
      id: u.id,
      uid: u.uid,
      email: u.email,
      fullName: u.fullName,
      phone: u.phone,
      role: u.role as SessionUser['role'],
      preferredLanguage: (u.preferredLanguage as SessionUser['preferredLanguage']) || 'ar',
      governorateId: u.governorateId,
      neighborhood: u.neighborhood,
      isDemo: u.isDemo,
    };
  }

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    return await upsertFirebaseUser(decoded.uid, decoded.email ?? '', decoded.name);
  } catch {
    return null;
  }
}

export const optionalAuth = async (
  req: AuthRequest,
  _res: Response,
  next: NextFunction,
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice('Bearer '.length).trim();
    if (token) {
      const user = await resolveUserFromToken(token);
      if (user) req.sessionUser = user;
    }
  }
  next();
};

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  const user = await resolveUserFromToken(token);
  if (!user) {
    res.status(401).json({ error: 'Invalid or expired session token' });
    return;
  }
  req.sessionUser = user;
  next();
};

export const requireRole =
  (...allowedRoles: Array<SessionUser['role']>) =>
  (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.sessionUser) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }
    if (!allowedRoles.includes(req.sessionUser.role)) {
      res.status(403).json({ error: 'Forbidden: insufficient role permissions' });
      return;
    }
    next();
  };
