import { Copy, ExternalLink, Navigation } from 'lucide-react';
import type { SupportedLang } from '../utils/bakeryLogic';
import {
  IRAQI_MAP_PLATFORMS,
  copyCoordsToClipboard,
  formatCoords,
  getNavCopiedMessage,
} from '../lib/iraqMaps';

interface IraqiNavButtonsProps {
  lat: number;
  lng: number;
  lang: SupportedLang;
  onNotify?: (msg: string) => void;
  compact?: boolean;
}

export function IraqiNavButtons({
  lat,
  lng,
  lang,
  onNotify,
  compact = false,
}: IraqiNavButtonsProps) {
  const heading =
    lang === 'en'
      ? 'Navigate with Iraqi National Maps'
      : lang === 'ku'
        ? 'ڕێنمایی بە نەخشەی نیشتمانی عێراق'
        : 'الملاحة عبر الخرائط الوطنية العراقية';

  const copyLabel =
    lang === 'en' ? 'Copy coords' : lang === 'ku' ? 'کۆپیکردنی پۆتان' : 'نسخ الإحداثيات';

  const copiedOnly =
    lang === 'en'
      ? `Copied ${formatCoords(lat, lng)}`
      : lang === 'ku'
        ? `کۆپی کرا ${formatCoords(lat, lng)}`
        : `تم النسخ ${formatCoords(lat, lng)}`;

  const handleOpen = (platform: 'qimap' | 'lvnmap') => {
    void copyCoordsToClipboard(lat, lng);
    onNotify?.(getNavCopiedMessage(platform, lang, lat, lng));
  };

  const handleCopy = async () => {
    await copyCoordsToClipboard(lat, lng);
    onNotify?.(copiedOnly);
  };

  return (
    <div
      className={
        compact
          ? 'flex flex-wrap items-center gap-2'
          : 'p-3.5 bg-[#FAF8F3] border border-[#1C1B18]/10 rounded-xl space-y-2.5'
      }
    >
      {!compact && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#1C1B18]">
            <Navigation className="w-3.5 h-3.5 text-[#2E4735]" />
            {heading}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-[#5C574D] hover:text-[#1C1B18] tabular-nums"
          >
            <Copy className="w-3 h-3" />
            <span>
              {copyLabel}: <span dir="ltr">{formatCoords(lat, lng)}</span>
            </span>
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <a
          href={IRAQI_MAP_PLATFORMS.qimap.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => handleOpen('qimap')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#2E4735] text-[#FAF8F3] hover:bg-[#223527] rounded-md transition-colors whitespace-nowrap"
        >
          <span>{IRAQI_MAP_PLATFORMS.qimap.label[lang]}</span>
          <ExternalLink className="w-3 h-3 shrink-0" />
        </a>

        <a
          href={IRAQI_MAP_PLATFORMS.lvnmap.url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => handleOpen('lvnmap')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#FFFFFF] border border-[#2E4735]/30 text-[#2E4735] hover:bg-[#F2EDE2] rounded-md transition-colors whitespace-nowrap"
        >
          <span>{IRAQI_MAP_PLATFORMS.lvnmap.label[lang]}</span>
          <ExternalLink className="w-3 h-3 shrink-0" />
        </a>
      </div>
    </div>
  );
}
