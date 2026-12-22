import type { SupportedLang } from '../utils/bakeryLogic';

type TriText = { ar: string; en: string; ku: string };

const PERSON_MAP: Record<string, TriText> = {
  'زينة الكاظمي': { ar: 'زينة الكاظمي', en: 'Zaina Al-Kadhimi', ku: 'زەینە کازمی' },
  'أحمد العاني': { ar: 'أحمد العاني', en: 'Ahmed Al-Ani', ku: 'ئەحمەد عانی' },
  'سارة النعيمي': { ar: 'سارة النعيمي', en: 'Sara Al-Nuaimi', ku: 'سارا نەعیمی' },
  'حيدر الموسوي': { ar: 'حيدر الموسوي', en: 'Haider Al-Musawi', ku: 'حەیدەر مووسەوی' },
  'طارق البياتي': { ar: 'طارق البياتي', en: 'Tariq Al-Bayati', ku: 'تارق بەیاتی' },
  'نور الهدى': { ar: 'نور الهدى', en: 'Noor Al-Huda', ku: 'نوور ئەلهودا' },
  'مصطفى جاسم (تجريبي)': {
    ar: 'مصطفى جاسم (تجريبي)',
    en: 'Mustafa Jassim (Demo)',
    ku: 'مستەفا جاسم (نموونەیی)',
  },
};

const PLACE_MAP: Record<string, TriText> = {
  بغداد: { ar: 'بغداد', en: 'Baghdad', ku: 'بەغدا' },
  البصرة: { ar: 'البصرة', en: 'Basra', ku: 'بەسرە' },
  أربيل: { ar: 'أربيل', en: 'Erbil', ku: 'هەولێر' },
  النجف: { ar: 'النجف', en: 'Najaf', ku: 'نەجەف' },
  كربلاء: { ar: 'كربلاء', en: 'Karbala', ku: 'کەربەلا' },
  السليمانية: { ar: 'السليمانية', en: 'Sulaymaniyah', ku: 'سلێمانی' },
  نينوى: { ar: 'نينوى', en: 'Nineveh', ku: 'نەینەوا' },
  دهوك: { ar: 'دهوك', en: 'Duhok', ku: 'دهۆک' },
  كركوك: { ar: 'كركوك', en: 'Kirkuk', ku: 'کەرکووک' },
  الأنبار: { ar: 'الأنبار', en: 'Anbar', ku: 'ئەنبار' },
  بابل: { ar: 'بابل', en: 'Babil', ku: 'بابل' },
  ديالى: { ar: 'ديالى', en: 'Diyala', ku: 'دیالە' },
  'ذي قار': { ar: 'ذي قار', en: 'Dhi Qar', ku: 'زیقار' },
  القادسية: { ar: 'القادسية', en: 'Qadisiyyah', ku: 'قادسیە' },
  المثنى: { ar: 'المثنى', en: 'Muthanna', ku: 'موسەنا' },
  ميسان: { ar: 'ميسان', en: 'Maysan', ku: 'میسان' },
  'صلاح الدين': { ar: 'صلاح الدين', en: 'Saladin', ku: 'سەڵاحەددین' },
  واسط: { ar: 'واسط', en: 'Wasit', ku: 'واست' },
  حلبجة: { ar: 'حلبجة', en: 'Halabja', ku: 'هەڵەبجە' },
  الكرادة: { ar: 'الكرادة', en: 'Karrada', ku: 'کەڕادە' },
  المنصور: { ar: 'المنصور', en: 'Al-Mansour', ku: 'مەنسوور' },
  الجادرية: { ar: 'الجادرية', en: 'Jadriya', ku: 'جادریە' },
  زيونة: { ar: 'زيونة', en: 'Zayouna', ku: 'زەیوونە' },
  اليرموك: { ar: 'اليرموك', en: 'Al-Yarmouk', ku: 'یەرمووک' },
  الدراغ: { ar: 'الدراغ', en: 'Al-Dragh', ku: 'دەراغ' },
  السيدية: { ar: 'السيدية', en: 'Al-Saydiya', ku: 'سەیدیە' },
  العشار: { ar: 'العشار', en: 'Ashar', ku: 'عەشار' },
  الجزائر: { ar: 'الجزائر', en: 'Al-Jazaer', ku: 'جەزائیر' },
  المعقل: { ar: 'المعقل', en: 'Al-Maqal', ku: 'مەعقەل' },
  عينكاوا: { ar: 'عينكاوا', en: 'Ankawa', ku: 'عەنکاوە' },
  القلعة: { ar: 'القلعة', en: 'Citadel', ku: 'قەڵا' },
  بختياري: { ar: 'بختياري', en: 'Bakhtiari', ku: 'بەختیاری' },
  'حي الأمير': { ar: 'حي الأمير', en: 'Al-Ameer District', ku: 'گەڕەکی ئەمیر' },
  'المدينة القديمة': { ar: 'المدينة القديمة', en: 'Old City', ku: 'شاری کۆن' },
};

const UNIT_MAP: Record<string, TriText> = {
  '8 pcs': { ar: '8 قطع', en: '8 pcs', ku: '٨ دانە' },
  '6 pcs': { ar: '6 قطع', en: '6 pcs', ku: '٦ دانە' },
  '5 loaves': { ar: '5 أرغفة', en: '5 loaves', ku: '٥ نان' },
  '4 pcs': { ar: '4 قطع', en: '4 pcs', ku: '٤ دانە' },
  '4 loaves': { ar: '4 أرغفة', en: '4 loaves', ku: '٤ نان' },
  '10 pcs': { ar: '10 قطع', en: '10 pcs', ku: '١٠ دانە' },
  '6 loaves': { ar: '6 أرغفة', en: '6 loaves', ku: '٦ نان' },
  '2 pcs': { ar: 'قطعتان', en: '2 pcs', ku: '٢ دانە' },
  '1 slice': { ar: 'قطعة واحدة', en: '1 slice', ku: 'پارچەیەک' },
  '350 g': { ar: '350 غم', en: '350 g', ku: '٣٥٠ گم' },
  '1 pack': { ar: 'عبوة واحدة', en: '1 pack', ku: 'پاکەتێک' },
};

const HOLIDAY_MAP: Record<string, TriText> = {
  'لا يوجد': { ar: 'لا يوجد', en: 'None', ku: 'نییە' },
  'الجمعة صباحاً': { ar: 'الجمعة صباحاً', en: 'Friday mornings', ku: 'بەیانییانی هەینی' },
};

const ADDRESS_MAP: Record<string, TriText> = {
  'استلام من الفرع': { ar: 'استلام من الفرع', en: 'Bakery pickup', ku: 'وەرگرتن لە نانەواخانە' },
  'استلام من الفرع / Pickup': {
    ar: 'استلام من الفرع',
    en: 'Bakery pickup',
    ku: 'وەرگرتن لە نانەواخانە',
  },
  'حي الجادرية، شارع 14، بغداد (عنوان تجريبي)': {
    ar: 'حي الجادرية، شارع 14، بغداد (عنوان تجريبي)',
    en: 'Jadriya District, Street 14, Baghdad (Demo Address)',
    ku: 'گەڕەکی جادریە، شەقامی ١٤، بەغدا (نموونەیی)',
  },
};

const REVIEW_MAP: Record<string, TriText> = {
  'الصمون الحجري يصل ساخناً ومقرمشاً دائماً دون انتظار طويل أمام الفرن.': {
    ar: 'الصمون الحجري يصل ساخناً ومقرمشاً دائماً دون انتظار طويل أمام الفرن.',
    en: 'The stone samoon always arrives warm and crisp without waiting in line.',
    ku: 'سەموونی بەردین هەمیشە گەرم و قرمە دەگات بەبێ چاوەڕوانی درێژ.',
  },
  'خدمة الحجز المسبق سهلت علينا تجهيز الفطور الصباحي للعائلة.': {
    ar: 'خدمة الحجز المسبق سهلت علينا تجهيز الفطور الصباحي للعائلة.',
    en: 'Advance scheduling made family breakfast prep effortless every morning.',
    ku: 'حجزی پێشوەختە ئامادەکردنی نانی بەیانی خێزانی زۆر ئاسان کرد.',
  },
  'خبز التنور الطيني أصيل ومذاقه رائع.': {
    ar: 'خبز التنور الطيني أصيل ومذاقه رائع.',
    en: 'Authentic clay-oven tannour bread with wonderful flavor.',
    ku: 'نانی تەنووری قوڕینی ڕەسەن و تامێکی زۆر خۆش.',
  },
};

const COMPLAINT_MAP: Record<string, TriText> = {
  'تأخر بسيط في وقت الاستلام (بلاغ تجريبي)': {
    ar: 'تأخر بسيط في وقت الاستلام (بلاغ تجريبي)',
    en: 'Minor pickup time delay (Demo report)',
    ku: 'دواکەوتنی کەم لە کاتی وەرگرتن (نموونەیی)',
  },
  'وصل الطلب متأخراً بسبع دقائق عن الوقت المحدد خلال ساعة الذروة المسائية.': {
    ar: 'وصل الطلب متأخراً بسبع دقائق عن الوقت المحدد خلال ساعة الذروة المسائية.',
    en: 'The order arrived seven minutes past the scheduled window during evening peak hours.',
    ku: 'داواکاریەکە حەوت خولەک دواکەوت لە کاتی دیاریکراو لە کاتە قەرەباڵغەکاندا.',
  },
};

const NOTE_MAP: Record<string, TriText> = {
  'يرجى تسليم الصمون ساخناً': {
    ar: 'يرجى تسليم الصمون ساخناً',
    en: 'Please deliver the samoon warm',
    ku: 'تکایە سەموونەکە بە گەرمی بگەیەنن',
  },
  'بدون سمسم إضافي': {
    ar: 'بدون سمسم إضافي',
    en: 'No extra sesame seeds',
    ku: 'بەبێ کونجیی زیادە',
  },
  'Out of stock': {
    ar: 'نفاد الكمية',
    en: 'Out of stock',
    ku: 'نەماوە لە کۆگا',
  },
};

const ROLE_MAP: Record<string, TriText> = {
  customer: { ar: 'عميل', en: 'Customer', ku: 'کڕیار' },
  bakery_owner: { ar: 'صاحب مخبز', en: 'Bakery owner', ku: 'خاوەن نانەواخانە' },
  admin: { ar: 'مدير المنصة', en: 'Platform admin', ku: 'بەڕێوەبەری سەکۆ' },
  courier: { ar: 'مندوب توصيل', en: 'Courier', ku: 'گەیەنەر' },
};

const AUDIT_ACTION_MAP: Record<string, TriText> = {
  seed_demo_marketplace: {
    ar: 'تهيئة بيانات المنصة التجريبية',
    en: 'Seed demo marketplace',
    ku: 'ئامادەکردنی داتای نموونەیی',
  },
  update_bakery_approval: {
    ar: 'تحديث موافقة المخبز',
    en: 'Update bakery approval',
    ku: 'نوێکردنەوەی پەسەندکردنی نانەواخانە',
  },
  update_governorate: {
    ar: 'تحديث إعدادات المحافظة',
    en: 'Update governorate',
    ku: 'نوێکردنەوەی پارێزگا',
  },
  update_complaint_status: {
    ar: 'تحديث حالة البلاغ',
    en: 'Update complaint status',
    ku: 'نوێکردنەوەی سکاڵا',
  },
  create_bakery: {
    ar: 'تسجيل مخبز جديد',
    en: 'Register new bakery',
    ku: 'تۆمارکردنی نانەواخانەی نوێ',
  },
  create_category: {
    ar: 'إضافة قسم جديد',
    en: 'Create category',
    ku: 'دروستکردنی بەشی نوێ',
  },
};

const ENTITY_MAP: Record<string, TriText> = {
  system: { ar: 'النظام', en: 'System', ku: 'سیستەم' },
  bakery: { ar: 'مخبز', en: 'Bakery', ku: 'نانەواخانە' },
  governorate: { ar: 'محافظة', en: 'Governorate', ku: 'پارێزگا' },
  complaint: { ar: 'بلاغ', en: 'Complaint', ku: 'سکاڵا' },
  category: { ar: 'قسم', en: 'Category', ku: 'بەش' },
};

export function localizePersonName(raw: string | null | undefined, lang: SupportedLang): string {
  if (!raw) return '';
  if (raw.includes(' / ')) {
    const [arPart, enPart] = raw.split(' / ').map((s) => s.trim());
    if (lang === 'en') return enPart || arPart;
    if (lang === 'ku') return PERSON_MAP[arPart]?.ku || arPart;
    return arPart;
  }
  const hit = PERSON_MAP[raw.trim()];
  if (hit) return hit[lang];
  return raw;
}

export function localizePlace(raw: string | null | undefined, lang: SupportedLang): string {
  if (!raw) return '';
  if (raw.includes(' / ')) {
    const [arPart, enPart] = raw.split(' / ').map((s) => s.trim());
    if (lang === 'en') return enPart || arPart;
    if (lang === 'ku') return PLACE_MAP[arPart]?.ku || arPart;
    return arPart;
  }
  const hit = PLACE_MAP[raw.trim()];
  return hit ? hit[lang] : raw;
}

export function localizeUnitLabel(raw: string | null | undefined, lang: SupportedLang): string {
  if (!raw) return '';
  const hit = UNIT_MAP[raw.trim()];
  return hit ? hit[lang] : raw;
}

export function localizeHoliday(raw: string | null | undefined, lang: SupportedLang): string {
  if (!raw) return HOLIDAY_MAP['لا يوجد'][lang];
  const hit = HOLIDAY_MAP[raw.trim()];
  return hit ? hit[lang] : raw;
}

export function localizeAddress(raw: string | null | undefined, lang: SupportedLang): string {
  if (!raw) return '';
  const hit = ADDRESS_MAP[raw.trim()];
  return hit ? hit[lang] : raw;
}

export function localizeReviewComment(raw: string | null | undefined, lang: SupportedLang): string {
  if (!raw) return '';
  const hit = REVIEW_MAP[raw.trim()];
  return hit ? hit[lang] : raw;
}

export function localizeComplaintText(raw: string | null | undefined, lang: SupportedLang): string {
  if (!raw) return '';
  const hit = COMPLAINT_MAP[raw.trim()];
  return hit ? hit[lang] : raw;
}

export function localizeNote(raw: string | null | undefined, lang: SupportedLang): string {
  if (!raw) return '';
  const hit = NOTE_MAP[raw.trim()];
  return hit ? hit[lang] : raw;
}

export function localizeRole(role: string | null | undefined, lang: SupportedLang): string {
  if (!role) return '';
  const hit = ROLE_MAP[role.trim()];
  return hit ? hit[lang] : role;
}

export function localizeAuditAction(action: string, lang: SupportedLang): string {
  const hit = AUDIT_ACTION_MAP[action];
  return hit ? hit[lang] : action;
}

export function localizeEntityType(entity: string, lang: SupportedLang): string {
  const hit = ENTITY_MAP[entity];
  return hit ? hit[lang] : entity;
}

export function localizeAuditDetails(details: string, lang: SupportedLang): string {
  if (!details) return '';
  if (details.includes('Initialized 18 Iraqi governorates')) {
    if (lang === 'ar') return 'تمت تهيئة 18 محافظة عراقية و10 أقسام ومخابز العرض التجريبية.';
    if (lang === 'ku') return '١٨ پارێزگای عێراق و ١٠ بەش و نانەواخانە نموونەییەکان ئامادەکران.';
    return details;
  }
  const trimmed = details.trim();
  if (trimmed === 'open') return lang === 'ar' ? 'الحالة: مفتوح' : lang === 'ku' ? 'دۆخ: کراوە' : 'Status: open';
  if (trimmed === 'in_review') return lang === 'ar' ? 'الحالة: قيد المتابعة' : lang === 'ku' ? 'دۆخ: لە پێداچوونەوەدایە' : 'Status: in review';
  if (trimmed === 'resolved') return lang === 'ar' ? 'الحالة: تمت المعالجة' : lang === 'ku' ? 'دۆخ: چارەسەرکرا' : 'Status: resolved';
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    try {
      const obj = JSON.parse(trimmed) as Record<string, unknown>;
      const parts: string[] = [];
      if (obj['approvalStatus'] === 'approved') parts.push(lang === 'ar' ? 'اعتماد المخبز' : lang === 'ku' ? 'پەسەندکرا' : 'Approved');
      if (obj['approvalStatus'] === 'rejected') parts.push(lang === 'ar' ? 'رفض المخبز' : lang === 'ku' ? 'ڕەتکرایەوە' : 'Rejected');
      if (obj['approvalStatus'] === 'pending') parts.push(lang === 'ar' ? 'قيد المراجعة' : lang === 'ku' ? 'چاوەڕێی پێداچوونەوە' : 'Pending review');
      if (typeof obj['isVerified'] === 'boolean') {
        parts.push(
          obj['isVerified']
            ? lang === 'ar' ? 'تم التوثيق' : lang === 'ku' ? 'پشتڕاستکرایەوە' : 'Verified'
            : lang === 'ar' ? 'أُلغي التوثيق' : lang === 'ku' ? 'پشتڕاستکردن لابرا' : 'Unverified',
        );
      }
      if (typeof obj['isActive'] === 'boolean') {
        parts.push(
          obj['isActive']
            ? lang === 'ar' ? 'تفعيل المحافظة' : lang === 'ku' ? 'پارێزگا چالاک کرا' : 'Activated'
            : lang === 'ar' ? 'تعطيل المحافظة' : lang === 'ku' ? 'پارێزگا ناچالاک کرا' : 'Deactivated',
        );
      }
      if (typeof obj['deliveryBaseFeeIqd'] === 'number') {
        const fee = obj['deliveryBaseFeeIqd'].toLocaleString('en-US');
        parts.push(
          lang === 'ar'
            ? `أجرة التوصيل الأساسية: ${fee} د.ع`
            : lang === 'ku'
              ? `کرێی بنەڕەتی گەیاندن: ${fee} د.ع`
              : `Base delivery fee: ${fee} IQD`,
        );
      }
      if (parts.length > 0) return parts.join(' · ');
    } catch {
      // fall through
    }
  }
  return details;
}
