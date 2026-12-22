import {
  MapPin,
  ShoppingBag,
  Store,
  ShieldCheck,
  ReceiptText,
  Home,
  User,
} from 'lucide-react';
import type { AppView, UserProfile } from '../types';
import type { SupportedLang } from '../utils/bakeryLogic';
import type { TranslationDict } from '../i18n/translations';
import { BrandMark } from './BrandMark';
import { localizePersonName } from '../i18n/localizeData';

interface HeaderProps {
  view: AppView;
  setView: (v: AppView) => void;
  lang: SupportedLang;
  setLang: (l: SupportedLang) => void;
  t: TranslationDict;
  cartCount: number;
  onOpenCart: () => void;
  onOpenAuth: () => void;
  user: UserProfile | null;
}

export function Header({
  view,
  setView,
  lang,
  setLang,
  t,
  cartCount,
  onOpenCart,
  onOpenAuth,
  user,
}: HeaderProps) {
  const navItems: Array<{ id: AppView; label: string }> = [
    { id: 'home', label: t.nav.discover },
    { id: 'map', label: t.nav.map },
    { id: 'orders', label: t.nav.orders },
    { id: 'owner', label: t.nav.owner },
    { id: 'admin', label: t.nav.admin },
  ];

  const displayName = user ? localizePersonName(user.fullName, lang) : t.nav.signIn;

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#FAF8F3]/95 backdrop-blur-sm border-b border-[#1C1B18]/10">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4 md:gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => setView('home')}
            className="flex items-center gap-2 sm:gap-2.5 text-[#1C1B18] whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2E4735] rounded-md"
          >
            <BrandMark className="w-8 h-8 sm:w-9 sm:h-9 shrink-0" />
            <span className="text-base sm:text-lg font-bold tracking-tight whitespace-nowrap">
              {t.brandName}
            </span>
          </button>

          {/* Zone 2: Primary Text Navigation */}
          <nav
            aria-label={t.nav.navAriaPrimary}
            className="hidden lg:flex items-center gap-7 text-sm font-medium"
          >
            {navItems.map((item) => {
              const active = view === item.id || (item.id === 'home' && view === 'bakery');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
                  className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                    active
                      ? 'border-[#2E4735] text-[#1C1B18] font-semibold'
                      : 'border-transparent text-[#5C574D] hover:text-[#1C1B18]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Compact Action Controls */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <label htmlFor="samoonti-lang" className="sr-only">
              {t.nav.langSelectLabel}
            </label>
            <select
              id="samoonti-lang"
              value={lang}
              onChange={(e) => setLang(e.target.value as SupportedLang)}
              aria-label={t.nav.langSelectLabel}
              className="h-9 px-1.5 sm:px-2 text-xs font-semibold bg-[#F2EDE2] text-[#1C1B18] rounded-md border border-[#1C1B18]/10 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2E4735]"
            >
              <option value="ar">العربية</option>
              <option value="en">English</option>
              <option value="ku">کوردی</option>
            </select>

            <button
              type="button"
              onClick={onOpenAuth}
              className="inline-flex items-center justify-center gap-1.5 h-9 px-2 sm:px-3 text-xs font-medium text-[#1C1B18] hover:bg-[#F2EDE2] rounded-md transition-colors whitespace-nowrap shrink-0"
              aria-label={user ? t.nav.account : t.nav.signIn}
            >
              <User className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline max-w-[130px] truncate">{displayName}</span>
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`${t.nav.cart} (${cartCount})`}
              className="inline-flex items-center gap-1.5 sm:gap-2 h-9 px-2.5 sm:px-3.5 text-xs font-semibold bg-[#2E4735] text-[#FAF8F3] hover:bg-[#223527] rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">{t.nav.cart}</span>
              <span className="tabular-nums font-bold px-1.5 py-0.5 rounded bg-[#FAF8F3]/15">
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label={t.nav.navAriaMobile}
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#FAF8F3]/98 backdrop-blur border-t border-[#1C1B18]/10 h-14 flex items-center justify-around px-1"
      >
        {(
          [
            { id: 'home', label: t.nav.discover, icon: Home },
            { id: 'map', label: t.nav.map, icon: MapPin },
            { id: 'orders', label: t.nav.orders, icon: ReceiptText },
            { id: 'owner', label: t.nav.ownerShort, icon: Store },
            { id: 'admin', label: t.nav.admin, icon: ShieldCheck },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = view === item.id || (item.id === 'home' && view === 'bakery');
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setView(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 flex-1 h-full text-[10px] font-medium whitespace-nowrap ${
                active ? 'text-[#2E4735] font-semibold' : 'text-[#5C574D]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate max-w-[68px]">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
