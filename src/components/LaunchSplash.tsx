import { useEffect, useState } from 'react';
import { TRANSLATIONS } from '../i18n/translations';
import type { SupportedLang } from '../utils/bakeryLogic';

interface LaunchSplashProps {
  lang: SupportedLang;
}

export function LaunchSplash({ lang }: LaunchSplashProps) {
  const [phase, setPhase] = useState<'visible' | 'fading' | 'gone'>(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return 'gone';
    }
    return 'visible';
  });

  useEffect(() => {
    if (phase === 'gone') return;
    const fadeTimer = window.setTimeout(() => setPhase('fading'), 950);
    const doneTimer = window.setTimeout(() => setPhase('gone'), 1350);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [phase]);

  if (phase === 'gone') return null;

  const t = TRANSLATIONS[lang];

  return (
    <div
      role="presentation"
      onClick={() => setPhase('gone')}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#FAF8F3] px-6 transition-opacity duration-400 cursor-pointer select-none ${
        phase === 'fading' ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col items-center gap-4 text-center">
        <img
          src="/pwa-512x512.png?v=3"
          alt={t.brandName}
          className="w-40 h-40 sm:w-48 sm:h-48 object-contain drop-shadow-md transition-transform duration-500"
        />
        <div className="space-y-1">
          <p className="text-2xl sm:text-3xl font-bold tracking-tight text-[#2E4735]">
            {t.brandName}
          </p>
          <p className="text-xs sm:text-sm text-[#5C574D]">{t.tagline}</p>
        </div>
        <div className="mt-2 h-0.5 w-24 overflow-hidden rounded-full bg-[#2E4735]/15">
          <div className="h-full w-full origin-left bg-[#B88B44] animate-pulse" />
        </div>
      </div>
    </div>
  );
}
