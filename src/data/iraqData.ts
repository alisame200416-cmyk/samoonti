// Seed data definitions for SAMOONTI Iraq (clearly marked as demonstration data)
export const IMG_HERO = '/src/assets/images/hero_iraqi_bakery_1797961917361.jpg';
export const IMG_SAMOON = '/src/assets/images/product_iraqi_samoon_1797961917318.jpg';
export const IMG_TANNOUR = '/src/assets/images/product_tannour_bread_1797961917023.jpg';
export const IMG_PASTRIES = '/src/assets/images/product_croissants_pastries_1797961917214.jpg';
export const IMG_CAKES = '/src/assets/images/product_cakes_sweets_1797961916697.jpg';
export const IMG_OVEN = '/src/assets/images/bakery_oven_interior_1797961917974.jpg';

export const IRAQ_GOVERNORATES = [
  { id: 'baghdad', nameAr: 'بغداد', nameEn: 'Baghdad', nameKu: 'بەغدا', lat: 33.3152, lng: 44.3661, deliveryBaseFeeIqd: 2000 },
  { id: 'basra', nameAr: 'البصرة', nameEn: 'Basra', nameKu: 'بەسرە', lat: 30.5085, lng: 47.7804, deliveryBaseFeeIqd: 2000 },
  { id: 'nineveh', nameAr: 'نينوى', nameEn: 'Nineveh', nameKu: 'نەینەوا', lat: 36.3489, lng: 43.1577, deliveryBaseFeeIqd: 2000 },
  { id: 'erbil', nameAr: 'أربيل', nameEn: 'Erbil', nameKu: 'هەولێر', lat: 36.1911, lng: 44.0092, deliveryBaseFeeIqd: 2500 },
  { id: 'sulaymaniyah', nameAr: 'السليمانية', nameEn: 'Sulaymaniyah', nameKu: 'سلێمانی', lat: 35.5558, lng: 45.4351, deliveryBaseFeeIqd: 2500 },
  { id: 'duhok', nameAr: 'دهوك', nameEn: 'Duhok', nameKu: 'دهۆک', lat: 36.8671, lng: 42.9884, deliveryBaseFeeIqd: 2500 },
  { id: 'kirkuk', nameAr: 'كركوك', nameEn: 'Kirkuk', nameKu: 'کەرکووک', lat: 35.4681, lng: 44.3922, deliveryBaseFeeIqd: 2000 },
  { id: 'anbar', nameAr: 'الأنبار', nameEn: 'Anbar', nameKu: 'ئەنبار', lat: 33.4258, lng: 43.2992, deliveryBaseFeeIqd: 2000 },
  { id: 'najaf', nameAr: 'النجف', nameEn: 'Najaf', nameKu: 'نەجەف', lat: 32.0, lng: 44.336, deliveryBaseFeeIqd: 1500 },
  { id: 'karbala', nameAr: 'كربلاء', nameEn: 'Karbala', nameKu: 'کەربەلا', lat: 32.616, lng: 44.0249, deliveryBaseFeeIqd: 1500 },
  { id: 'babylon', nameAr: 'بابل', nameEn: 'Babylon', nameKu: 'بابل', lat: 32.4722, lng: 44.4212, deliveryBaseFeeIqd: 1500 },
  { id: 'wasit', nameAr: 'واسط', nameEn: 'Wasit', nameKu: 'واست', lat: 32.5128, lng: 45.8182, deliveryBaseFeeIqd: 1500 },
  { id: 'diyala', nameAr: 'ديالى', nameEn: 'Diyala', nameKu: 'دیالە', lat: 33.7481, lng: 44.6401, deliveryBaseFeeIqd: 2000 },
  { id: 'salah_al_din', nameAr: 'صلاح الدين', nameEn: 'Salah al-Din', nameKu: 'سەلاحەدین', lat: 34.6115, lng: 43.6793, deliveryBaseFeeIqd: 2000 },
  { id: 'dhi_qar', nameAr: 'ذي قار', nameEn: 'Dhi Qar', nameKu: 'زیقار', lat: 31.0439, lng: 46.2573, deliveryBaseFeeIqd: 1500 },
  { id: 'maysan', nameAr: 'ميسان', nameEn: 'Maysan', nameKu: 'مەیسان', lat: 31.8356, lng: 47.1448, deliveryBaseFeeIqd: 1500 },
  { id: 'qadisiyyah', nameAr: 'القادسية', nameEn: 'Al-Qadisiyyah', nameKu: 'قادسیە', lat: 31.9929, lng: 44.9255, deliveryBaseFeeIqd: 1500 },
  { id: 'muthanna', nameAr: 'المثنى', nameEn: 'Al-Muthanna', nameKu: 'موسەنا', lat: 31.3318, lng: 45.2944, deliveryBaseFeeIqd: 1500 },
];

export const DEFAULT_CATEGORIES = [
  { id: 'samoon', slug: 'samoon', nameAr: 'صمون عراقي', nameEn: 'Iraqi Samoon', nameKu: 'سەموونی عێراقی', sortOrder: 1 },
  { id: 'traditional', slug: 'traditional', nameAr: 'خبز تقليدي', nameEn: 'Traditional Bread', nameKu: 'نانی کلاسیک', sortOrder: 2 },
  { id: 'tannour', slug: 'tannour', nameAr: 'خبز تنور', nameEn: 'Tannour Bread', nameKu: 'نانی تەنوور', sortOrder: 3 },
  { id: 'white', slug: 'white', nameAr: 'خبز أبيض', nameEn: 'White Bread', nameKu: 'نانی سپی', sortOrder: 4 },
  { id: 'brown', slug: 'brown', nameAr: 'خبز أسمر', nameEn: 'Brown Bread', nameKu: 'نانی بۆر', sortOrder: 5 },
  { id: 'pastries', slug: 'pastries', nameAr: 'معجنات', nameEn: 'Pastries', nameKu: 'هەویرکاری', sortOrder: 6 },
  { id: 'croissants', slug: 'croissants', nameAr: 'كرواسان', nameEn: 'Croissants', nameKu: 'کرۆواسان', sortOrder: 7 },
  { id: 'cakes', slug: 'cakes', nameAr: 'كيك وتورتات', nameEn: 'Cakes', nameKu: 'کێک', sortOrder: 8 },
  { id: 'sweets', slug: 'sweets', nameAr: 'حلويات', nameEn: 'Sweets', nameKu: 'شیرینی', sortOrder: 9 },
  { id: 'other', slug: 'other', nameAr: 'منتجات مخبوزة أخرى', nameEn: 'Other Bakery Goods', nameKu: 'بەرهەمی تر', sortOrder: 10 },
];
