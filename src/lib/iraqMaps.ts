import type { SupportedLang } from '../utils/bakeryLogic';

export const IRAQI_MAP_PLATFORMS = {
  qimap: {
    url: 'https://qi-map.com/',
    label: {
      ar: 'QiMAP (وزارة الاتصالات)',
      en: 'QiMAP (Iraq MoC)',
      ku: 'QiMAP (وەزارەتی پەیوەندییەکان)',
    },
    popupLabel: {
      ar: 'الملاحة عبر QiMAP',
      en: 'Navigate with QiMAP',
      ku: 'ڕێنمایی لە QiMAP',
    },
  },
  lvnmap: {
    url: 'https://live.lvnmap.com/',
    label: {
      ar: 'لفن ماب (هيئة الإعلام والاتصالات)',
      en: 'LVN Map (CMC Iraq)',
      ku: 'LVN Map (دەستەی ڕاگەیاندن)',
    },
    popupLabel: {
      ar: 'الملاحة عبر لفن ماب',
      en: 'Navigate with LVN Map',
      ku: 'ڕێنمایی لە LVN Map',
    },
  },
} as const;

export function formatCoords(lat: number, lng: number): string {
  return `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
}

export async function copyCoordsToClipboard(lat: number, lng: number): Promise<boolean> {
  const coords = formatCoords(lat, lng);
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(coords);
      return true;
    }
  } catch {
    // clipboard may be blocked in sandboxed iframes
  }
  return false;
}

export function getNavCopiedMessage(platform: 'qimap' | 'lvnmap', lang: SupportedLang, lat: number, lng: number): string {
  const coords = formatCoords(lat, lng);
  const name =
    platform === 'qimap'
      ? lang === 'en'
        ? 'QiMAP (Ministry of Communications)'
        : lang === 'ku'
          ? 'QiMAP'
          : 'خريطة العراق الرقمية QiMAP'
      : lang === 'en'
        ? 'LVN Map (CMC Iraq)'
        : lang === 'ku'
          ? 'LVN Map'
          : 'لفن ماب (هيئة الإعلام والاتصالات)';

  if (lang === 'en') return `Coordinates copied (${coords}) — paste into ${name}`;
  if (lang === 'ku') return `پۆتانەکان کۆپی کران (${coords}) — لە ${name} دایبنێ`;
  return `تم نسخ الإحداثيات (${coords}) — الصقها في ${name}`;
}
