import { scryptSync, randomBytes } from 'node:crypto';
import { eq, sql } from 'drizzle-orm';
import { db } from './index.ts';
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
} from './schema.ts';
import {
  DEFAULT_CATEGORIES,
  IMG_CAKES,
  IMG_HERO,
  IMG_OVEN,
  IMG_PASTRIES,
  IMG_SAMOON,
  IMG_TANNOUR,
  IRAQ_GOVERNORATES,
} from '../data/iraqData.ts';

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const derived = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export async function ensureSeeded(): Promise<void> {
  // Always ensure governorates & default categories exist idempotently
  for (const gov of IRAQ_GOVERNORATES) {
    await db
      .insert(governorates)
      .values({ ...gov, isActive: true })
      .onConflictDoNothing({ target: governorates.id });
  }

  for (const cat of DEFAULT_CATEGORIES) {
    await db
      .insert(categories)
      .values({ ...cat, createdByBakeryId: null })
      .onConflictDoNothing({ target: categories.id });
  }

  // Check if demo bakeries already seeded
  const existing = await db.select({ count: sql<number>`count(*)::int` }).from(bakeries);
  if ((existing[0]?.count ?? 0) > 0) {
    return;
  }

  // Demo users (passwords never exposed as real accounts; clearly marked isDemo)
  const demoCustomerRows = await db
    .insert(users)
    .values({
      uid: 'demo-customer-samoonti',
      email: 'customer.demo@samoonti.iq',
      fullName: 'زينة الكاظمي / Zaina Al-Kadhimi',
      phone: '+9647701002030',
      role: 'customer',
      preferredLanguage: 'ar',
      governorateId: 'baghdad',
      neighborhood: 'المنصور / Al-Mansour',
      passwordHash: hashPassword('DemoCustomer2026!'),
      isDemo: true,
    })
    .onConflictDoNothing({ target: users.uid })
    .returning();

  const demoOwnerRows = await db
    .insert(users)
    .values({
      uid: 'demo-owner-samoonti',
      email: 'owner.demo@samoonti.iq',
      fullName: 'أحمد العاني / Ahmed Al-Ani',
      phone: '+9647803004050',
      role: 'bakery_owner',
      preferredLanguage: 'ar',
      governorateId: 'baghdad',
      neighborhood: 'الكرادة / Karrada',
      passwordHash: hashPassword('DemoOwner2026!'),
      isDemo: true,
    })
    .onConflictDoNothing({ target: users.uid })
    .returning();

  const demoAdminRows = await db
    .insert(users)
    .values({
      uid: 'demo-admin-samoonti',
      email: 'admin.demo@samoonti.iq',
      fullName: 'سارة النعيمي / Sara Al-Nuaimi',
      phone: '+9647509001020',
      role: 'admin',
      preferredLanguage: 'ar',
      governorateId: 'baghdad',
      neighborhood: 'الجادرية / Jadriya',
      passwordHash: hashPassword('DemoAdmin2026!'),
      isDemo: true,
    })
    .onConflictDoNothing({ target: users.uid })
    .returning();

  const customer =
    demoCustomerRows[0] ??
    (await db.select().from(users).where(eq(users.uid, 'demo-customer-samoonti')))[0];
  const owner =
    demoOwnerRows[0] ??
    (await db.select().from(users).where(eq(users.uid, 'demo-owner-samoonti')))[0];
  const admin =
    demoAdminRows[0] ??
    (await db.select().from(users).where(eq(users.uid, 'demo-admin-samoonti')))[0];

  const bakerySeeds = [
    {
      ownerUserId: owner.id,
      slug: 'furn-al-rasheed-demo',
      nameAr: 'فرن الرشيد الحجري (تجريبي)',
      nameEn: 'Al-Rasheed Stone Oven (Demo)',
      nameKu: 'فڕنی ڕەشیدی بەردین (تاقیکردنەوە)',
      descriptionAr: 'مخبز نموذجي يقدم الصمون العراقي الحجري وخبز التنور الطازج كل ساعة في قلب الكرادة.',
      descriptionEn: 'Demonstration artisan bakery crafting diamond Iraqi samoon and blistered tannour bread hourly in Karrada.',
      descriptionKu: 'نانەواخانەی نموونەیی بۆ سەموونی بەردین و نانی تەنووری تازە هەموو کاتژمێرێک.',
      coverImage: IMG_OVEN,
      logoInitials: 'RS',
      governorateId: 'baghdad',
      city: 'بغداد',
      neighborhood: 'الكرادة',
      addressAr: 'شارع الكرادة داخل، قرب تقاطع المسبح (موقع تجريبي)',
      addressEn: 'Karrada Inside Street, near Al-Masbah (Demo Location)',
      addressKu: 'شەقامی کەڕادە ناوەوە (شوێنی تاقیکردنەوە)',
      lat: 33.3016,
      lng: 44.4264,
      openingHours: '05:30-22:30',
      holidays: 'لا يوجد',
      prepTimeMin: 15,
      pickupEnabled: true,
      deliveryEnabled: true,
      deliveryFeeIqd: 2000,
      minOrderIqd: 3000,
      deliveryZones: JSON.stringify(['الكرادة', 'الجادرية', 'زيونة', 'المنصور']),
      rating: 4.9,
      reviewCount: 3,
      status: 'open',
      approvalStatus: 'approved',
      isVerified: true,
      isDemo: true,
      hourlyCapacity: 18,
    },
    {
      ownerUserId: owner.id,
      slug: 'tanoor-dijla-mansour-demo',
      nameAr: 'تنور دجلة (تجريبي)',
      nameEn: 'Tigris Tannour House (Demo)',
      nameKu: 'تەنووری دیجلە (تاقیکردنەوە)',
      descriptionAr: 'خبز تنور طيني أصيل وصمون بالسمسم محضر بعجينة مخمرة طبيعياً على نار هادئة.',
      descriptionEn: 'Traditional clay-oven flatbreads and sesame samoon using slow-fermented natural dough.',
      descriptionKu: 'نانی تەنووری قوڕین و سەموونی کونجیی سروشتی.',
      coverImage: IMG_TANNOUR,
      logoInitials: 'TD',
      governorateId: 'baghdad',
      city: 'بغداد',
      neighborhood: 'المنصور',
      addressAr: 'شارع 14 رمضان، المنصور (موقع تجريبي)',
      addressEn: '14th Ramadan Street, Al-Mansour (Demo Location)',
      addressKu: 'شەقامی ١٤ی ڕەمەزان، مەنسوور',
      lat: 33.3189,
      lng: 44.3468,
      openingHours: '06:00-22:00',
      holidays: 'الجمعة صباحاً',
      prepTimeMin: 18,
      pickupEnabled: true,
      deliveryEnabled: true,
      deliveryFeeIqd: 2500,
      minOrderIqd: 4000,
      deliveryZones: JSON.stringify(['المنصور', 'اليرموك', 'الدراغ']),
      rating: 4.8,
      reviewCount: 2,
      status: 'open',
      approvalStatus: 'approved',
      isVerified: true,
      isDemo: true,
      hourlyCapacity: 14,
    },
    {
      ownerUserId: owner.id,
      slug: 'dar-al-sunbula-patisserie-demo',
      nameAr: 'مخبز دار السنبلة (تجريبي)',
      nameEn: 'Dar Al-Sunbula Bakery (Demo)',
      nameKu: 'نانەواخانەی دار ئەلسونبولە (تاقیکردنەوە)',
      descriptionAr: 'معجنات فرنسية بلمسة عراقية، كرواسان الزبدة وكيك الفستق والهيل اليومي.',
      descriptionEn: 'Laminated butter croissants, savory pastries, and daily pistachio cardamom celebration cakes.',
      descriptionKu: 'کرۆواسانی کەرە و شیرینی و کێکی فستق و هێل.',
      coverImage: IMG_HERO,
      logoInitials: 'DS',
      governorateId: 'baghdad',
      city: 'بغداد',
      neighborhood: 'الجادرية',
      addressAr: 'شارع الجامعة، الجادرية (موقع تجريبي)',
      addressEn: 'University Road, Jadriya (Demo Location)',
      addressKu: 'شەقامی زانکۆ، جادریە',
      lat: 33.2799,
      lng: 44.3792,
      openingHours: '07:00-23:00',
      holidays: '',
      prepTimeMin: 22,
      pickupEnabled: true,
      deliveryEnabled: true,
      deliveryFeeIqd: 2000,
      minOrderIqd: 5000,
      deliveryZones: JSON.stringify(['الجادرية', 'الكرادة', 'السيدية']),
      rating: 4.7,
      reviewCount: 1,
      status: 'open',
      approvalStatus: 'approved',
      isVerified: true,
      isDemo: true,
      hourlyCapacity: 12,
    },
    {
      ownerUserId: owner.id,
      slug: 'furn-shatt-al-arab-demo',
      nameAr: 'أفران شط العرب (تجريبي)',
      nameEn: 'Shatt Al-Arab Ovens (Demo)',
      nameKu: 'فڕنەکانی شەت ئەلعەرەب (تاقیکردنەوە)',
      descriptionAr: 'صمون حجري طازج وخبز شعير وأسمر لخدمة عوائل البصرة بسرعة وجودة عالية.',
      descriptionEn: 'Fresh stone-baked samoon, barley and brown loaves serving Basra households.',
      descriptionKu: 'سەموونی بەردین و نانی بۆر بۆ خێزانەکانی بەسرە.',
      coverImage: IMG_SAMOON,
      logoInitials: 'SA',
      governorateId: 'basra',
      city: 'البصرة',
      neighborhood: 'العشار',
      addressAr: 'شارع الكويت، العشار (موقع تجريبي)',
      addressEn: 'Kuwait Street, Ashar (Demo Location)',
      addressKu: 'شەقامی کوێت، عەشار',
      lat: 30.5121,
      lng: 47.8265,
      openingHours: '05:30-21:30',
      holidays: '',
      prepTimeMin: 16,
      pickupEnabled: true,
      deliveryEnabled: true,
      deliveryFeeIqd: 2000,
      minOrderIqd: 3000,
      deliveryZones: JSON.stringify(['العشار', 'الجزائر', 'المعقل']),
      rating: 4.8,
      reviewCount: 1,
      status: 'open',
      approvalStatus: 'approved',
      isVerified: true,
      isDemo: true,
      hourlyCapacity: 16,
    },
    {
      ownerUserId: owner.id,
      slug: 'hawler-samoon-atelier-demo',
      nameAr: 'مخبز قلعة أربيل (تجريبي)',
      nameEn: 'Erbil Citadel Bakery (Demo)',
      nameKu: 'نانەواخانەی قەڵای هەولێر (تاقیکردنەوە)',
      descriptionAr: 'خبز تیری وتنور كردي طازج ومعجنات صباحية قرب مركز مدينة أربيل.',
      descriptionEn: 'Fresh Kurdish flatbreads, stone samoon, and morning pastries near central Erbil.',
      descriptionKu: 'نانی تیری و سەموونی بەردین و هەویرکاری بەیانیان لە ناوەندی هەولێر.',
      coverImage: IMG_PASTRIES,
      logoInitials: 'EC',
      governorateId: 'erbil',
      city: 'أربيل',
      neighborhood: 'عينكاوا',
      addressAr: 'الطريق الرئيسي، عينكاوا (موقع تجريبي)',
      addressEn: 'Main Avenue, Ankawa (Demo Location)',
      addressKu: 'شەقامی سەرەکی، عەنکاوە',
      lat: 36.2248,
      lng: 43.9918,
      openingHours: '06:00-23:00',
      holidays: '',
      prepTimeMin: 17,
      pickupEnabled: true,
      deliveryEnabled: true,
      deliveryFeeIqd: 2500,
      minOrderIqd: 4000,
      deliveryZones: JSON.stringify(['عينكاوا', 'القلعة', 'بختياري']),
      rating: 4.9,
      reviewCount: 1,
      status: 'open',
      approvalStatus: 'approved',
      isVerified: true,
      isDemo: true,
      hourlyCapacity: 15,
    },
    {
      ownerUserId: owner.id,
      slug: 'furn-al-najaf-pending-demo',
      nameAr: 'فرن الكوفة الحديث (بانتظار الموافقة)',
      nameEn: 'New Kufa Oven (Pending Demo)',
      nameKu: 'فڕنی نوێی کووفە (چاوەڕێی پەسەندکردن)',
      descriptionAr: 'طلب تسجيل مخبز جديد في النجف لاختبار لوحة موافقة الإدارة والتحقق.',
      descriptionEn: 'Sample pending bakery registration in Najaf for testing the admin verification workflow.',
      descriptionKu: 'داواکاری تۆمارکردنی نموونەیی لە نەجەف بۆ تاقیکردنەوەی پەسەندکردنی ئەدمین.',
      coverImage: IMG_CAKES,
      logoInitials: 'NK',
      governorateId: 'najaf',
      city: 'النجف',
      neighborhood: 'حي الأمير',
      addressAr: 'حي الأمير، النجف الأشرف (موقع تجريبي)',
      addressEn: 'Al-Ameer District, Najaf (Demo Location)',
      addressKu: 'گەڕەکی ئەمیر، نەجەف',
      lat: 32.0085,
      lng: 44.3312,
      openingHours: '06:00-21:00',
      holidays: '',
      prepTimeMin: 20,
      pickupEnabled: true,
      deliveryEnabled: false,
      deliveryFeeIqd: 1500,
      minOrderIqd: 3000,
      deliveryZones: JSON.stringify(['حي الأمير', 'المدينة القديمة']),
      rating: 4.5,
      reviewCount: 0,
      status: 'paused',
      approvalStatus: 'pending',
      isVerified: false,
      isDemo: true,
      hourlyCapacity: 10,
    },
  ];

  const insertedBakeries = await db.insert(bakeries).values(bakerySeeds).returning();
  const bySlug = new Map(insertedBakeries.map((b) => [b.slug, b]));

  const rasheed = bySlug.get('furn-al-rasheed-demo')!;
  const dijla = bySlug.get('tanoor-dijla-mansour-demo')!;
  const sunbula = bySlug.get('dar-al-sunbula-patisserie-demo')!;
  const basra = bySlug.get('furn-shatt-al-arab-demo')!;
  const erbil = bySlug.get('hawler-samoon-atelier-demo')!;
  const najaf = bySlug.get('furn-al-najaf-pending-demo')!;

  const productSeeds = [
    // Al-Rasheed Stone Oven
    {
      bakeryId: rasheed.id,
      categoryId: 'samoon',
      nameAr: 'صمون حجري طازج (ربطة 8 قطع)',
      nameEn: 'Fresh Stone Samoon (Bundle of 8)',
      nameKu: 'سەموونی بەردینی تازە (٨ دانە)',
      descriptionAr: 'مخبوز على حجر الفرن التقليدي بقشرة ذهبية مقرمشة ولب قطني دافئ.',
      descriptionEn: 'Baked directly on heated stone for a crisp golden crust and soft airy interior.',
      descriptionKu: 'برژاو لەسەر بەردی فڕن بە توێکڵی زێڕین و ناوی نەرم.',
      imageUrl: IMG_SAMOON,
      priceIqd: 1000,
      stockQty: 18, // Intentionally low for AI stockout warning demo
      isAvailable: true,
      isPopular: true,
      unitLabel: '8 pcs',
      dailyBaseline: 120,
    },
    {
      bakeryId: rasheed.id,
      categoryId: 'samoon',
      nameAr: 'صمون أسمر بالسمسم (ربطة 6 قطع)',
      nameEn: 'Sesame Brown Samoon (Pack of 6)',
      nameKu: 'سەموونی بۆر بە کونجی (٦ دانە)',
      descriptionAr: 'دقيق قمح كامل غني بالألياف مرشوش بالسمسم المحمص.',
      descriptionEn: 'Whole-wheat stone-baked samoon finished with toasted sesame seeds.',
      descriptionKu: 'لە ئاردی بۆری دەوڵەمەند بە ڕیشاڵ و کونجیی برژاو.',
      imageUrl: IMG_SAMOON,
      priceIqd: 1500,
      stockQty: 55,
      isAvailable: true,
      isPopular: true,
      unitLabel: '6 pcs',
      dailyBaseline: 65,
    },
    {
      bakeryId: rasheed.id,
      categoryId: 'tannour',
      nameAr: 'خبز تنور حار (5 أرغفة)',
      nameEn: 'Hot Tannour Flatbread (5 Loaves)',
      nameKu: 'نانی تەنووری گەرم (٥ نان)',
      descriptionAr: 'خبز عراقي طيني رقيق محمر على الجمر مع رائحة التنور الأصيلة.',
      descriptionEn: 'Authentic clay-oven blistered flatbread pulled fresh from the tannour wall.',
      descriptionKu: 'نانی تەنووری قوڕین تازە لە تەنوور.',
      imageUrl: IMG_TANNOUR,
      priceIqd: 1000,
      stockQty: 90,
      isAvailable: true,
      isPopular: true,
      unitLabel: '5 loaves',
      dailyBaseline: 100,
    },
    {
      bakeryId: rasheed.id,
      categoryId: 'pastries',
      nameAr: 'فطائر جبن وزعتر مخبوزة (4 قطع)',
      nameEn: 'Cheese & Za’atar Pastries (4 pcs)',
      nameKu: 'هەویرکاری پەنیر و زەعتەر (٤ دانە)',
      descriptionAr: 'عجينة مورقة محشوة بجبن أبيض طازج وزعتر بري مع زيت الزيتون.',
      descriptionEn: 'Flaky laminated squares filled with tangy white cheese and wild za’atar.',
      descriptionKu: 'هەویری ناسک پڕ لە پەنیری سپی و زەعتەری کێوی.',
      imageUrl: IMG_PASTRIES,
      priceIqd: 4500,
      stockQty: 110, // Surplus demo
      isAvailable: true,
      isPopular: false,
      unitLabel: '4 pcs',
      dailyBaseline: 30,
    },
    // Tigris Tannour House
    {
      bakeryId: dijla.id,
      categoryId: 'tannour',
      nameAr: 'خبز تنور بالحبوب الكاملة (4 أرغفة)',
      nameEn: 'Wholegrain Tannour Bread (4 Loaves)',
      nameKu: 'نانی تەنووری دانەوێڵە (٤ نان)',
      descriptionAr: 'مزيج قمح بلدي وشعير مخبوز طازجاً بدون إضافات.',
      descriptionEn: 'Local wheat and barley blend baked in our clay tannour with zero additives.',
      descriptionKu: 'تێکەڵەی گەنم و جۆی ناوخۆیی لە تەنووردا.',
      imageUrl: IMG_TANNOUR,
      priceIqd: 1250,
      stockQty: 60,
      isAvailable: true,
      isPopular: true,
      unitLabel: '4 loaves',
      dailyBaseline: 70,
    },
    {
      bakeryId: dijla.id,
      categoryId: 'samoon',
      nameAr: 'صمون عائلي مقرمش (10 قطع)',
      nameEn: 'Family Crispy Samoon (10 pcs)',
      nameKu: 'سەموونی خێزانی (١٠ دانە)',
      descriptionAr: 'الكمية المثالية لوجبات العائلة اليومية والفطور الصباحي.',
      descriptionEn: 'Generous family bundle ideal for breakfast tables and evening kebabs.',
      descriptionKu: 'بۆ سفرەی خێزانی و نانی بەیانی و ئێواران.',
      imageUrl: IMG_SAMOON,
      priceIqd: 1500,
      stockQty: 80,
      isAvailable: true,
      isPopular: true,
      unitLabel: '10 pcs',
      dailyBaseline: 95,
    },
    {
      bakeryId: dijla.id,
      categoryId: 'traditional',
      nameAr: 'خبز عربي أبيض طازج (6 أرغفة)',
      nameEn: 'Traditional White Flatbread (6 Loaves)',
      nameKu: 'نانی سپی کلاسیک (٦ نان)',
      descriptionAr: 'أرغفة ناعمة ومتماسكة مناسبة للّف والسندويشات.',
      descriptionEn: 'Soft, pliable white loaves baked daily for wraps and table service.',
      descriptionKu: 'نانی نەرمی سپی بۆ لەفە و سفرە.',
      imageUrl: IMG_TANNOUR,
      priceIqd: 1000,
      stockQty: 50,
      isAvailable: true,
      isPopular: false,
      unitLabel: '6 loaves',
      dailyBaseline: 60,
    },
    // Dar Al-Sunbula Bakery
    {
      bakeryId: sunbula.id,
      categoryId: 'croissants',
      nameAr: 'كرواسان الزبدة الفرنسي (قطعتان)',
      nameEn: 'Classic Butter Croissant (2 pcs)',
      nameKu: 'کرۆواسانی کەرە (٢ دانە)',
      descriptionAr: 'طبقات هشة متموجة مخبوزة بزبدة طبيعية 100%.',
      descriptionEn: 'Honeycomb laminated croissants baked each morning with cultured butter.',
      descriptionKu: 'چین چین و ناسک بە کەرەی سروشتی.',
      imageUrl: IMG_PASTRIES,
      priceIqd: 4000,
      stockQty: 26,
      isAvailable: true,
      isPopular: true,
      unitLabel: '2 pcs',
      dailyBaseline: 45,
    },
    {
      bakeryId: sunbula.id,
      categoryId: 'cakes',
      nameAr: 'كيك الفستق والعسل العراقي (قطعة)',
      nameEn: 'Pistachio & Honey Layer Cake (Slice)',
      nameKu: 'کێکی فستق و هەنگوین (پارچەیەک)',
      descriptionAr: 'طبقات إسفنجية بالفستق الأخضر مع كريمة الهيل ورشة عسل طبيعي.',
      descriptionEn: 'Sponge layers steeped in green pistachio, cardamom cream, and raw honey.',
      descriptionKu: 'کێکی نەرمی فستق لەگەڵ کرێمی هێل و هەنگوینی سروشتی.',
      imageUrl: IMG_CAKES,
      priceIqd: 5500,
      stockQty: 18,
      isAvailable: true,
      isPopular: true,
      unitLabel: '1 slice',
      dailyBaseline: 28,
    },
    {
      bakeryId: sunbula.id,
      categoryId: 'sweets',
      nameAr: 'كليجة وبسكويت الهيل الفاخر (علبة)',
      nameEn: 'Cardamom Biscuits & Sweets Box',
      nameKu: 'سندووقی بسکویتی هێل و شیرینی',
      descriptionAr: 'تشكيلة يومية من البسكويت المقرمش بالهيل والفستق المجروش.',
      descriptionEn: 'Curated box of delicate cardamom butter biscuits dusted with pistachio.',
      descriptionKu: 'کۆمەڵەی بسکویتی هێل بە فستقی وردکراو.',
      imageUrl: IMG_CAKES,
      priceIqd: 7500,
      stockQty: 14,
      isAvailable: true,
      isPopular: false,
      unitLabel: '350 g',
      dailyBaseline: 20,
    },
    // Basra
    {
      bakeryId: basra.id,
      categoryId: 'samoon',
      nameAr: 'صمون حجري بصري (8 قطع)',
      nameEn: 'Basra Stone Samoon (8 pcs)',
      nameKu: 'سەموونی بەردینی بەسرە (٨ دانە)',
      descriptionAr: 'مخبوز طازج لخدمة الصباح والمساء في العشار ومناطق البصرة.',
      descriptionEn: 'Crisp-edged stone oven samoon baked throughout the day in Ashar.',
      descriptionKu: 'سەموونی گەرم بە درێژایی ڕۆژ لە عەشار.',
      imageUrl: IMG_SAMOON,
      priceIqd: 1000,
      stockQty: 75,
      isAvailable: true,
      isPopular: true,
      unitLabel: '8 pcs',
      dailyBaseline: 90,
    },
    {
      bakeryId: basra.id,
      categoryId: 'brown',
      nameAr: 'خبز شعير أسمر صحي (4 أرغفة)',
      nameEn: 'Healthy Barley Brown Bread (4 Loaves)',
      nameKu: 'نانی جۆی تەندروست (٤ نان)',
      descriptionAr: 'مثالي لمتبعي الحمية الغذائية ومذاق غني بالألياف.',
      descriptionEn: 'Fiber-rich whole barley loaves crafted without refined sugar.',
      descriptionKu: 'دەوڵەمەند بە ڕیشاڵ و بەبێ شەکر.',
      imageUrl: IMG_TANNOUR,
      priceIqd: 2000,
      stockQty: 30,
      isAvailable: true,
      isPopular: false,
      unitLabel: '4 loaves',
      dailyBaseline: 35,
    },
    // Erbil
    {
      bakeryId: erbil.id,
      categoryId: 'traditional',
      nameAr: 'خبز تنور كردي أصيل (5 أرغفة)',
      nameEn: 'Authentic Kurdish Flatbread (5 Loaves)',
      nameKu: 'نانی تەنووری ڕەسەنی کوردی (٥ نان)',
      descriptionAr: 'رقيق وطازج مباشرة من الفرن الصباحي في عينكاوا.',
      descriptionEn: 'Thin, aromatic Kurdish flatbreads pulled fresh from morning ovens.',
      descriptionKu: 'نانی تەنک و بۆنخۆشی تەنوور لە عەنکاوە.',
      imageUrl: IMG_TANNOUR,
      priceIqd: 1500,
      stockQty: 65,
      isAvailable: true,
      isPopular: true,
      unitLabel: '5 loaves',
      dailyBaseline: 85,
    },
    {
      bakeryId: erbil.id,
      categoryId: 'croissants',
      nameAr: 'فطائر وكرواسان الصباح (4 قطع)',
      nameEn: 'Morning Croissant & Cheese Assortment',
      nameKu: 'کرۆواسان و هەویرکاری بەیانی (٤ دانە)',
      descriptionAr: 'مثالية مع شاي الصباح والقهوة في العمل أو المنزل.',
      descriptionEn: 'Flaky butter croissants paired with herbed cheese savory puffs.',
      descriptionKu: 'زۆر گونجاوە لەگەڵ چای بەیانی و قاوە.',
      imageUrl: IMG_PASTRIES,
      priceIqd: 6000,
      stockQty: 24,
      isAvailable: true,
      isPopular: true,
      unitLabel: '4 pcs',
      dailyBaseline: 32,
    },
    // Najaf (pending)
    {
      bakeryId: najaf.id,
      categoryId: 'cakes',
      nameAr: 'كيك هيل وفستق (قطعة)',
      nameEn: 'Cardamom Pistachio Cake (Slice)',
      nameKu: 'کێکی هێل و فستق',
      descriptionAr: 'منتج تجريبي للمخبز قيد المراجعة.',
      descriptionEn: 'Sample item for pending approval bakery.',
      descriptionKu: 'بەرهەمی نموونەیی.',
      imageUrl: IMG_CAKES,
      priceIqd: 4500,
      stockQty: 15,
      isAvailable: true,
      isPopular: false,
      unitLabel: '1 slice',
      dailyBaseline: 18,
    },
  ];

  const insertedProducts = await db.insert(products).values(productSeeds).returning();
  const rasheedProducts = insertedProducts.filter((p) => p.bakeryId === rasheed.id);
  const sunbulaProducts = insertedProducts.filter((p) => p.bakeryId === sunbula.id);

  // Sample Orders across statuses (clearly demo orders)
  const order1 = await db
    .insert(orders)
    .values({
      orderNumber: 'SM-1041',
      customerUserId: customer.id,
      bakeryId: rasheed.id,
      orderMode: 'immediate',
      fulfillmentType: 'delivery',
      status: 'on_the_way',
      paymentMethod: 'electronic_demo',
      paymentStatus: 'demo_paid',
      subtotalIqd: 6500,
      deliveryFeeIqd: 2000,
      totalIqd: 8500,
      estimatedPrepMin: 15,
      deliveryAddress: 'حي الجادرية، شارع 14، بغداد (عنوان تجريبي)',
      deliveryLat: 33.2898,
      deliveryLng: 44.3845,
      customerNotes: 'يرجى تسليم الصمون ساخناً',
      customerName: 'زينة الكاظمي',
      customerPhone: '+9647701002030',
      courierName: 'مصطفى جاسم (تجريبي)',
      isDemo: true,
    })
    .returning();

  await db.insert(orderItems).values([
    {
      orderId: order1[0].id,
      productId: rasheedProducts[0].id,
      productNameAr: rasheedProducts[0].nameAr,
      productNameEn: rasheedProducts[0].nameEn,
      productNameKu: rasheedProducts[0].nameKu,
      unitPriceIqd: rasheedProducts[0].priceIqd,
      quantity: 2,
      lineTotalIqd: rasheedProducts[0].priceIqd * 2,
    },
    {
      orderId: order1[0].id,
      productId: rasheedProducts[3].id,
      productNameAr: rasheedProducts[3].nameAr,
      productNameEn: rasheedProducts[3].nameEn,
      productNameKu: rasheedProducts[3].nameKu,
      unitPriceIqd: rasheedProducts[3].priceIqd,
      quantity: 1,
      lineTotalIqd: rasheedProducts[3].priceIqd,
    },
  ]);

  const order2 = await db
    .insert(orders)
    .values({
      orderNumber: 'SM-1042',
      customerUserId: customer.id,
      bakeryId: rasheed.id,
      orderMode: 'scheduled',
      fulfillmentType: 'pickup',
      scheduledDate: new Date().toISOString().slice(0, 10),
      scheduledSlot: '18:00',
      status: 'pending',
      paymentMethod: 'cash',
      paymentStatus: 'pending',
      subtotalIqd: 3500,
      deliveryFeeIqd: 0,
      totalIqd: 3500,
      estimatedPrepMin: 15,
      deliveryAddress: 'استلام من الفرع',
      customerNotes: 'بدون سمسم إضافي',
      customerName: 'حيدر الموسوي',
      customerPhone: '+9647714445566',
      isDemo: true,
    })
    .returning();

  await db.insert(orderItems).values([
    {
      orderId: order2[0].id,
      productId: rasheedProducts[1].id,
      productNameAr: rasheedProducts[1].nameAr,
      productNameEn: rasheedProducts[1].nameEn,
      productNameKu: rasheedProducts[1].nameKu,
      unitPriceIqd: rasheedProducts[1].priceIqd,
      quantity: 1,
      lineTotalIqd: rasheedProducts[1].priceIqd,
    },
    {
      orderId: order2[0].id,
      productId: rasheedProducts[2].id,
      productNameAr: rasheedProducts[2].nameAr,
      productNameEn: rasheedProducts[2].nameEn,
      productNameKu: rasheedProducts[2].nameKu,
      unitPriceIqd: rasheedProducts[2].priceIqd,
      quantity: 2,
      lineTotalIqd: rasheedProducts[2].priceIqd * 2,
    },
  ]);

  const order3 = await db
    .insert(orders)
    .values({
      orderNumber: 'SM-1043',
      customerUserId: customer.id,
      bakeryId: sunbula.id,
      orderMode: 'immediate',
      fulfillmentType: 'pickup',
      status: 'completed',
      paymentMethod: 'electronic_demo',
      paymentStatus: 'demo_paid',
      subtotalIqd: 9500,
      deliveryFeeIqd: 0,
      totalIqd: 9500,
      estimatedPrepMin: 20,
      deliveryAddress: 'استلام من الفرع',
      customerNotes: '',
      customerName: 'زينة الكاظمي',
      customerPhone: '+9647701002030',
      isDemo: true,
    })
    .returning();

  await db.insert(orderItems).values([
    {
      orderId: order3[0].id,
      productId: sunbulaProducts[0].id,
      productNameAr: sunbulaProducts[0].nameAr,
      productNameEn: sunbulaProducts[0].nameEn,
      productNameKu: sunbulaProducts[0].nameKu,
      unitPriceIqd: sunbulaProducts[0].priceIqd,
      quantity: 1,
      lineTotalIqd: sunbulaProducts[0].priceIqd,
    },
    {
      orderId: order3[0].id,
      productId: sunbulaProducts[1].id,
      productNameAr: sunbulaProducts[1].nameAr,
      productNameEn: sunbulaProducts[1].nameEn,
      productNameKu: sunbulaProducts[1].nameKu,
      unitPriceIqd: sunbulaProducts[1].priceIqd,
      quantity: 1,
      lineTotalIqd: sunbulaProducts[1].priceIqd,
    },
  ]);

  // Reviews
  await db.insert(reviews).values([
    {
      bakeryId: rasheed.id,
      customerUserId: customer.id,
      rating: 5,
      comment: 'الصمون الحجري يصل ساخناً ومقرمشاً دائماً دون انتظار طويل أمام الفرن.',
      customerName: 'زينة الكاظمي',
    },
    {
      bakeryId: rasheed.id,
      customerUserId: customer.id,
      rating: 5,
      comment: 'خدمة الحجز المسبق سهلت علينا تجهيز الفطور الصباحي للعائلة.',
      customerName: 'طارق البياتي',
    },
    {
      bakeryId: dijla.id,
      customerUserId: customer.id,
      rating: 5,
      comment: 'خبز التنور الطيني أصيل ومذاقه رائع.',
      customerName: 'نور الهدى',
    },
  ]);

  // Complaint sample
  await db.insert(complaints).values({
    userId: customer.id,
    bakeryId: rasheed.id,
    orderId: order1[0].id,
    subject: 'تأخر بسيط في وقت الاستلام (بلاغ تجريبي)',
    details: 'وصل الطلب متأخراً بسبع دقائق عن الوقت المحدد خلال ساعة الذروة المسائية.',
    status: 'open',
  });

  // Initial audit log
  await db.insert(auditLogs).values({
    actorUserId: admin.id,
    actorEmail: admin.email,
    action: 'seed_demo_marketplace',
    entityType: 'system',
    entityId: 'samoonti-iq',
    details: 'Initialized 18 Iraqi governorates, 10 default categories, and clearly labeled demo bakeries.',
  });
}
