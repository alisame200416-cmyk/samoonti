import { useState } from 'react';
import { Download, Smartphone, X, WifiOff } from 'lucide-react';
import { usePWAInstall, useOnlineStatus } from '../hooks/usePWAInstall';
import type { SupportedLang } from '../utils/bakeryLogic';

interface PWAInstallButtonProps {
  lang: SupportedLang;
}

export function PWAInstallButton({ lang }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  const copy =
    lang === 'en'
      ? {
          install: 'Install App',
          iosBtn: 'Add to Home Screen',
          iosTitle: 'Install SAMOONTI on iPhone / iPad',
          iosStep1: 'Tap the Share icon in the Safari toolbar.',
          iosStep2: 'Scroll down and tap "Add to Home Screen".',
          close: 'Close',
        }
      : lang === 'ku'
        ? {
            install: 'دامەزراندنی ئەپ',
            iosBtn: 'زیادکردن بۆ شاشەی سەرەکی',
            iosTitle: 'دامەزراندنی سەموونتی لەسەر iPhone / iPad',
            iosStep1: 'لە شریتی Safari کلیک لەسەر Share بکە.',
            iosStep2: 'بڕۆ خوارەوە و Add to Home Screen هەڵبژێرە.',
            close: 'داخستن',
          }
        : {
            install: 'تثبيت التطبيق',
            iosBtn: 'إضافة للشاشة الرئيسية',
            iosTitle: 'تثبيت صمونتي على iPhone / iPad',
            iosStep1: 'اضغط على زر المشاركة في شريط متصفح Safari.',
            iosStep2: 'مرر للأسفل واختر "إضافة إلى الشاشة الرئيسية".',
            close: 'إغلاق',
          };

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#2E4735] text-[#FAF8F3] hover:bg-[#223527] rounded-md transition-colors whitespace-nowrap"
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span>{copy.install}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#FFFFFF] border border-[#1C1B18]/15 text-[#1C1B18] hover:border-[#2E4735] rounded-md transition-colors whitespace-nowrap"
        >
          <Smartphone className="w-3.5 h-3.5 shrink-0 text-[#2E4735]" />
          <span>{copy.iosBtn}</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1B18]/50 p-4"
            role="dialog"
            aria-modal="true"
            aria-label={copy.iosTitle}
          >
            <div className="w-full max-w-sm bg-[#FAF8F3] border border-[#1C1B18]/12 rounded-xl p-6 space-y-4 shadow-xl">
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-base font-bold text-[#1C1B18]">{copy.iosTitle}</h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label={copy.close}
                  className="p-1 text-[#5C574D] hover:text-[#1C1B18]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <ol className="list-decimal ps-5 space-y-2 text-xs text-[#5C574D] leading-relaxed">
                <li>{copy.iosStep1}</li>
                <li>{copy.iosStep2}</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full py-2 text-xs font-semibold bg-[#2E4735] text-[#FAF8F3] rounded-md"
              >
                {copy.close}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}

export function OfflineBanner({ lang }: { lang: SupportedLang }) {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  const text =
    lang === 'en'
      ? 'Offline mode — showing cached view.'
      : lang === 'ku'
        ? 'دۆخی بێ هێڵ — زانیارییە پاشەکەوتکراوەکان پیشان دەدرێن.'
        : 'وضع عدم الاتصال — يتم عرض البيانات المحفوظة مؤقتاً.';

  return (
    <div
      role="status"
      className="fixed bottom-16 lg:bottom-4 start-4 z-50 inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#7A4B2A] text-[#FAF8F3] text-xs font-semibold shadow-lg"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>{text}</span>
    </div>
  );
}
