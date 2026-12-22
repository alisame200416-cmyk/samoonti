import { Search, MapPin, Star, Clock, Truck, Store, ArrowRight, ArrowLeft } from 'lucide-react';
import type { Bakery, Category, Governorate, Product } from '../types';
import type { SupportedLang } from '../utils/bakeryLogic';
import { formatIqd } from '../utils/bakeryLogic';
import { pickLocalized, pickLocalizedDesc, type TranslationDict } from '../i18n/translations';
import { localizePlace } from '../i18n/localizeData';
import { IMG_HERO, IMG_OVEN } from '../data/iraqData';
import { SafeImage } from './SafeImage';

interface CustomerHomeProps {
  lang: SupportedLang;
  t: TranslationDict;
  governorates: Governorate[];
  categories: Category[];
  bakeries: Bakery[];
  popularProducts: Product[];
  selectedGov: string;
  setSelectedGov: (g: string) => void;
  selectedCat: string;
  setSelectedCat: (c: string) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  openOnly: boolean;
  setOpenOnly: (v: boolean) => void;
  deliveryOnly: boolean;
  setDeliveryOnly: (v: boolean) => void;
  pickupOnly: boolean;
  setPickupOnly: (v: boolean) => void;
  sortBy: string;
  setSortBy: (s: string) => void;
  loading: boolean;
  error: string;
  onRetry: () => void;
  onOpenBakery: (id: number) => void;
  onOpenMap: () => void;
  onQuickAddProduct: (product: Product) => void;
  onResetFilters: () => void;
  recentBakeryIds: number[];
  activeOrdersCount?: number;
  onOpenOrders?: () => void;
}

export function CustomerHome({
  lang,
  t,
  governorates,
  categories,
  bakeries,
  popularProducts,
  selectedGov,
  setSelectedGov,
  selectedCat,
  setSelectedCat,
  searchQuery,
  setSearchQuery,
  openOnly,
  setOpenOnly,
  deliveryOnly,
  setDeliveryOnly,
  pickupOnly,
  setPickupOnly,
  sortBy,
  setSortBy,
  loading,
  error,
  onRetry,
  onOpenBakery,
  onOpenMap,
  onQuickAddProduct,
  onResetFilters,
  recentBakeryIds,
  activeOrdersCount = 0,
  onOpenOrders,
}: CustomerHomeProps) {
  const isRtl = lang === 'ar' || lang === 'ku';
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const reasonLabel = (code: string) => {
    switch (code) {
      case 'closest':
        return t.bakery.reasonClosest;
      case 'top_rated':
        return t.bakery.reasonTopRated;
      case 'fast_prep':
        return t.bakery.reasonFastPrep;
      case 'good_value':
        return t.bakery.reasonGoodValue;
      case 'high_stock':
        return t.bakery.reasonHighStock;
      default:
        return t.bakery.reasonDelivers;
    }
  };

  const recentBakeries = recentBakeryIds
    .map((id) => bakeries.find((b) => b.id === id))
    .filter((b): b is Bakery => Boolean(b))
    .slice(0, 3);

  return (
    <div className="space-y-16 pb-20">
      {/* HERO SECTION: Balanced 2-Column Editorial Split */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 lg:pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <p className="text-xs font-semibold tracking-wide text-[#7A4B2A]">
              {t.hero.eyebrow} · {t.subTagline}
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-[3.1rem] leading-[1.15] font-bold text-[#1C1B18] [text-wrap:balance]">
              {t.hero.title}
            </h1>
            <p className="text-base text-[#5C574D] leading-relaxed max-w-xl">
              {t.hero.subtitle}
            </p>

            {/* Primary Search & Governorate Selector */}
            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#5C574D] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.hero.searchPlaceholder}
                  aria-label={t.hero.searchPlaceholder}
                  className="w-full h-12 ps-10 pe-3 text-sm bg-[#FFFFFF] border border-[#1C1B18]/15 rounded-lg text-[#1C1B18] placeholder:text-[#5C574D]/75 focus:outline-none focus:ring-2 focus:ring-[#2E4735]"
                />
              </div>
              <div className="relative sm:w-52">
                <MapPin className="w-4 h-4 text-[#2E4735] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
                <select
                  value={selectedGov}
                  onChange={(e) => setSelectedGov(e.target.value)}
                  aria-label={t.hero.allGovernorates}
                  className="w-full h-12 ps-9 pe-8 text-sm font-medium bg-[#FFFFFF] border border-[#1C1B18]/15 rounded-lg text-[#1C1B18] focus:outline-none focus:ring-2 focus:ring-[#2E4735]"
                >
                  <option value="all">{t.hero.allGovernorates}</option>
                  {governorates.map((g) => (
                    <option key={g.id} value={g.id}>
                      {pickLocalized(g, lang)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#bakeries-section"
                className="inline-flex items-center gap-2 h-11 px-6 text-sm font-semibold bg-[#2E4735] text-[#FAF8F3] hover:bg-[#223527] rounded-lg transition-colors whitespace-nowrap"
              >
                {t.hero.exploreBtn}
                <ArrowIcon className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={onOpenMap}
                className="inline-flex items-center gap-2 h-11 px-5 text-sm font-semibold text-[#1C1B18] bg-[#F2EDE2] hover:bg-[#E7E0D1] rounded-lg transition-colors whitespace-nowrap"
              >
                <MapPin className="w-4 h-4 text-[#2E4735]" />
                {t.hero.mapBtn}
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 relative min-h-[280px] sm:min-h-[360px] lg:min-h-[430px] rounded-xl overflow-hidden border border-[#1C1B18]/10 bg-[#EFEAE0]">
            <SafeImage
              src={IMG_HERO}
              alt={t.hero.title}
              className="w-full h-full object-cover"
              fallbackLabel={t.brandName}
            />
            <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#1C1B18]/70 via-[#1C1B18]/25 to-transparent flex items-end p-5">
              <p className="text-xs font-medium text-[#FAF8F3]/95">{t.demoNotice}</p>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Quiet Metric Strip */}
        <div className="mt-10 pt-6 border-t border-[#1C1B18]/10 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="text-2xl font-bold tabular-nums text-[#1C1B18]">{bakeries.length || 5}</p>
            <p className="text-xs text-[#5C574D] mt-0.5">{t.hero.metricBakeries}</p>
          </div>
          <div>
            <p className="text-2xl font-bold tabular-nums text-[#1C1B18]">{governorates.length || 18}</p>
            <p className="text-xs text-[#5C574D] mt-0.5">{t.hero.metricGovernorates}</p>
          </div>
          <div>
            <p className="text-2xl font-bold tabular-nums text-[#1C1B18]">16</p>
            <p className="text-xs text-[#5C574D] mt-0.5">{t.hero.metricPrep}</p>
          </div>
          <div>
            <p className="text-lg font-bold text-[#1C1B18] leading-snug">{t.hero.langMetric}</p>
            <p className="text-xs text-[#5C574D] mt-0.5">{t.hero.metricMode}</p>
          </div>
        </div>

        {activeOrdersCount > 0 && onOpenOrders && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 bg-[#2E4735] text-[#FAF8F3] rounded-xl">
            <div className="flex items-center gap-3 text-sm">
              <span className="font-bold tabular-nums">{activeOrdersCount}</span>
              <span className="font-medium">{t.sections.activeOrders}</span>
            </div>
            <button
              type="button"
              onClick={onOpenOrders}
              className="inline-flex items-center gap-1.5 text-xs font-semibold bg-[#FAF8F3] text-[#1C1B18] px-4 py-2 rounded-md hover:bg-[#F2EDE2]"
            >
              {t.hero.activeOrdersCta}
              <ArrowIcon className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </section>

      {/* CATEGORY & SMART FILTER BAR + BAKERY GRID */}
      <section id="bakeries-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1C1B18]">
              {t.sections.recommendedTitle}
            </h2>
            <p className="text-sm text-[#5C574D]">{t.sections.recommendedSubtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label={t.hero.sortLabel}
              className="h-9 px-3 text-xs font-medium bg-[#FFFFFF] border border-[#1C1B18]/12 rounded-md text-[#1C1B18]"
            >
              <option value="smart">{t.filters.sortSmart}</option>
              <option value="rating">{t.filters.sortRating}</option>
              <option value="prep">{t.filters.sortPrep}</option>
              <option value="distance">{t.filters.sortDistance}</option>
            </select>
            <button
              type="button"
              onClick={() => setOpenOnly(!openOnly)}
              className={`h-9 px-3 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                openOnly
                  ? 'bg-[#2E4735] text-[#FAF8F3] border-[#2E4735]'
                  : 'bg-[#FFFFFF] text-[#1C1B18] border-[#1C1B18]/12 hover:border-[#2E4735]'
              }`}
            >
              {t.filters.openOnly}
            </button>
            <button
              type="button"
              onClick={() => setDeliveryOnly(!deliveryOnly)}
              className={`h-9 px-3 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                deliveryOnly
                  ? 'bg-[#2E4735] text-[#FAF8F3] border-[#2E4735]'
                  : 'bg-[#FFFFFF] text-[#1C1B18] border-[#1C1B18]/12 hover:border-[#2E4735]'
              }`}
            >
              {t.filters.deliveryOnly}
            </button>
            <button
              type="button"
              onClick={() => setPickupOnly(!pickupOnly)}
              className={`h-9 px-3 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                pickupOnly
                  ? 'bg-[#2E4735] text-[#FAF8F3] border-[#2E4735]'
                  : 'bg-[#FFFFFF] text-[#1C1B18] border-[#1C1B18]/12 hover:border-[#2E4735]'
              }`}
            >
              {t.filters.pickupOnly}
            </button>
          </div>
        </div>

        {/* Category Filter Segmented Strip */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2" role="tablist" aria-label={t.sections.categories}>
          <button
            type="button"
            role="tab"
            aria-selected={selectedCat === 'all'}
            onClick={() => setSelectedCat('all')}
            className={`px-4 py-2 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 transition-colors ${
              selectedCat === 'all'
                ? 'bg-[#1C1B18] text-[#FAF8F3]'
                : 'bg-[#F2EDE2] text-[#5C574D] hover:text-[#1C1B18]'
            }`}
          >
            {t.sections.allCategories}
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={selectedCat === cat.id}
              onClick={() => setSelectedCat(cat.id)}
              className={`px-4 py-2 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 transition-colors ${
                selectedCat === cat.id
                  ? 'bg-[#1C1B18] text-[#FAF8F3]'
                  : 'bg-[#F2EDE2] text-[#5C574D] hover:text-[#1C1B18]'
              }`}
            >
              {pickLocalized(cat, lang)}
            </button>
          ))}
        </div>

        {/* Bakery Cards Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {[1, 2, 3].map((k) => (
              <div key={k} className="h-80 rounded-xl bg-[#EFEAE0] animate-pulse" />
            ))}
          </div>
        ) : error ? (
          <div className="p-10 text-center bg-[#FFFFFF] border border-[#1C1B18]/10 rounded-xl space-y-3">
            <p className="text-sm font-semibold text-[#1C1B18]">{t.sections.errorTitle}</p>
            <p className="text-xs text-[#5C574D]">{error}</p>
            <button
              type="button"
              onClick={onRetry}
              className="px-4 py-2 text-xs font-semibold bg-[#2E4735] text-[#FAF8F3] rounded-md"
            >
              {t.sections.retry}
            </button>
          </div>
        ) : bakeries.length === 0 ? (
          <div className="p-12 text-center bg-[#FFFFFF] border border-[#1C1B18]/10 rounded-xl space-y-4">
            <p className="text-sm text-[#5C574D]">{t.sections.noBakeriesFound}</p>
            <button
              type="button"
              onClick={onResetFilters}
              className="px-5 py-2 text-xs font-semibold bg-[#2E4735] text-[#FAF8F3] rounded-md"
            >
              {t.sections.resetFilters}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {bakeries.map((b) => (
              <article
                key={b.id}
                className="group bg-[#FFFFFF] border border-[#1C1B18]/10 rounded-xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#EFEAE0] relative">
                  <SafeImage
                    src={b.coverImage}
                    alt={pickLocalized(b, lang)}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    fallbackLabel={pickLocalized(b, lang)}
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <p className="text-xs text-[#5C574D] flex items-center gap-1.5 flex-wrap">
                      <span className="font-medium text-[#2E4735]">
                        {b.status === 'open'
                          ? t.bakery.open
                          : b.status === 'closed'
                            ? t.bakery.closed
                            : t.bakery.paused}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{localizePlace(b.neighborhood, lang)}</span>
                      {b.isVerified && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#7A4B2A]">{t.bakery.verified}</span>
                        </>
                      )}
                    </p>
                    <h3 className="text-lg font-bold text-[#1C1B18] leading-snug">
                      {pickLocalized(b, lang)}
                    </h3>
                    <p className="text-xs text-[#5C574D] leading-relaxed line-clamp-2">
                      {pickLocalizedDesc(b, lang)}
                    </p>

                    {b.recommendationReasons && b.recommendationReasons.length > 0 && (
                      <p className="text-[11px] font-medium text-[#7A4B2A] pt-1">
                        {b.recommendationReasons.map((r) => reasonLabel(r)).join(' · ')}
                      </p>
                    )}
                  </div>

                  <div className="space-y-3 pt-3 border-t border-[#1C1B18]/8">
                    <div className="flex items-center justify-between text-xs text-[#5C574D] tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 text-[#B88B44] fill-[#B88B44]" />
                        <strong className="text-[#1C1B18]">{b.rating.toFixed(1)}</strong>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {b.prepTimeMin} {t.bakery.minutes}
                      </span>
                      {b.distanceKm !== undefined && (
                        <span>
                          {b.distanceKm} {t.bakery.kmAway}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2 text-xs text-[#5C574D]">
                      <span className="inline-flex items-center gap-1">
                        {b.deliveryEnabled ? (
                          <>
                            <Truck className="w-3.5 h-3.5 text-[#2E4735]" />
                            <span className="tabular-nums">
                              {formatIqd(b.deliveryFeeIqd, lang)}
                            </span>
                          </>
                        ) : (
                          <>
                            <Store className="w-3.5 h-3.5" />
                            <span>{t.bakery.freePickup}</span>
                          </>
                        )}
                      </span>

                      <button
                        type="button"
                        onClick={() => onOpenBakery(b.id)}
                        className="px-4 py-2 text-xs font-semibold bg-[#2E4735] text-[#FAF8F3] hover:bg-[#223527] rounded-md transition-colors whitespace-nowrap"
                      >
                        {t.map.viewBakery}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* POPULAR PRODUCTS SHELF */}
      {popularProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex items-baseline justify-between">
            <h2 className="text-2xl font-bold text-[#1C1B18]">{t.sections.popularProducts}</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {popularProducts.map((p) => (
              <div
                key={p.id}
                className="bg-[#FFFFFF] border border-[#1C1B18]/10 rounded-xl p-4 flex items-center gap-4"
              >
                <div className="w-24 h-24 rounded-lg overflow-hidden shrink-0 bg-[#EFEAE0]">
                  <SafeImage
                    src={p.imageUrl}
                    alt={pickLocalized(p, lang)}
                    className="w-full h-full object-cover"
                    fallbackLabel={pickLocalized(p, lang)}
                  />
                </div>
                <div className="flex-1 min-w-0 space-y-1.5">
                  <p className="text-[11px] text-[#5C574D] truncate">
                    {pickLocalized(
                      { nameAr: p.bakeryNameAr, nameEn: p.bakeryNameEn, nameKu: p.bakeryNameKu },
                      lang,
                    )}
                  </p>
                  <h3 className="text-sm font-semibold text-[#1C1B18] leading-snug line-clamp-2">
                    {pickLocalized(p, lang)}
                  </h3>
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="text-sm font-bold tabular-nums text-[#2E4735]">
                      {formatIqd(p.priceIqd, lang)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onQuickAddProduct(p)}
                      className="px-3 py-1.5 text-xs font-semibold bg-[#F2EDE2] hover:bg-[#2E4735] hover:text-[#FAF8F3] text-[#1C1B18] rounded-md transition-colors whitespace-nowrap"
                    >
                      {t.bakery.addToCart}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* RECENTLY VIEWED (when present) */}
      {recentBakeries.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <h2 className="text-lg font-bold text-[#1C1B18]">{t.sections.recentlyViewed}</h2>
          <div className="flex flex-wrap gap-3">
            {recentBakeries.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => onOpenBakery(b.id)}
                className="px-4 py-2 text-xs font-medium bg-[#FFFFFF] border border-[#1C1B18]/12 hover:border-[#2E4735] rounded-md text-[#1C1B18]"
              >
                {pickLocalized(b, lang)} · {localizePlace(b.neighborhood, lang)}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* EDITORIAL CRAFTSMANSHIP & PURPOSE BAND */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-[#F2EDE2] rounded-2xl overflow-hidden border border-[#1C1B18]/8">
          <div className="lg:col-span-6 p-8 lg:p-12 flex flex-col justify-center space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#1C1B18] [text-wrap:balance]">
              {t.sections.storyTitle}
            </h2>
            <p className="text-sm sm:text-base text-[#5C574D] leading-relaxed">
              {t.sections.storyBody}
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={onOpenMap}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#2E4735] hover:underline"
              >
                {t.hero.mapBtn}
                <ArrowIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="lg:col-span-6 min-h-[260px]">
            <SafeImage
              src={IMG_OVEN}
              alt={t.sections.storyTitle}
              className="w-full h-full object-cover"
              fallbackLabel={t.brandName}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
