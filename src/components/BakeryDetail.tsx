import { useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, Clock, MapPin, Star, Store, Truck, Plus, Minus } from 'lucide-react';
import type { BakeryDetailPayload, Product, UserProfile } from '../types';
import type { SupportedLang } from '../utils/bakeryLogic';
import { formatIqd } from '../utils/bakeryLogic';
import {
  pickLocalized,
  pickLocalizedAddress,
  pickLocalizedDesc,
  type TranslationDict,
} from '../i18n/translations';
import {
  localizeHoliday,
  localizePersonName,
  localizePlace,
  localizeReviewComment,
  localizeUnitLabel,
} from '../i18n/localizeData';
import { SafeImage } from './SafeImage';
import { IraqiNavButtons } from './IraqiNavButtons';

interface BakeryDetailProps {
  detail: BakeryDetailPayload;
  lang: SupportedLang;
  t: TranslationDict;
  user: UserProfile | null;
  token: string | null;
  onBack: () => void;
  onAddToCart: (product: Product, qty: number) => void;
  onReviewAdded: () => void;
  onRequireAuth: () => void;
  onNotify?: (msg: string) => void;
}

export function BakeryDetail({
  detail,
  lang,
  t,
  user,
  token,
  onBack,
  onAddToCart,
  onReviewAdded,
  onRequireAuth,
  onNotify,
}: BakeryDetailProps) {
  const { bakery, products, reviews } = detail;
  const [tab, setTab] = useState<'products' | 'info' | 'reviews'>('products');
  const [qtyMap, setQtyMap] = useState<Record<number, number>>({});
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [reviewMsg, setReviewMsg] = useState('');
  const isRtl = lang === 'ar' || lang === 'ku';
  const BackArrow = isRtl ? ArrowRight : ArrowLeft;

  const getQty = (id: number) => qtyMap[id] ?? 1;
  const setQty = (id: number, val: number) =>
    setQtyMap((prev) => ({ ...prev, [id]: Math.max(1, Math.min(50, val)) }));

  async function handleReviewSubmit(e: FormEvent) {
    e.preventDefault();
    if (!user || !token) {
      onRequireAuth();
      return;
    }
    setSubmitting(true);
    setReviewMsg('');
    try {
      const res = await fetch(`/api/bakeries/${bakery.id}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ rating, comment }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not post review');
      setComment('');
      setReviewMsg(t.owner.savedNotice);
      onReviewAdded();
    } catch (err) {
      setReviewMsg(err instanceof Error ? err.message : 'Error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 space-y-8 animate-fade-up">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#5C574D] hover:text-[#1C1B18]"
      >
        <BackArrow className="w-4 h-4" />
        {t.bakery.backToBakeries}
      </button>

      {/* Cover Header */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-[#FFFFFF] border border-[#1C1B18]/10 rounded-2xl overflow-hidden">
        <div className="lg:col-span-5 min-h-[240px] lg:min-h-[300px] bg-[#EFEAE0]">
          <SafeImage
            src={bakery.coverImage}
            alt={pickLocalized(bakery, lang)}
            className="w-full h-full object-cover"
            fallbackLabel={pickLocalized(bakery, lang)}
          />
        </div>
        <div className="lg:col-span-7 p-6 lg:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-2.5">
            <p className="text-xs font-medium text-[#5C574D] flex items-center gap-2 flex-wrap">
              <span className="text-[#2E4735] font-semibold">
                {bakery.status === 'open'
                  ? t.bakery.open
                  : bakery.status === 'closed'
                    ? t.bakery.closed
                    : t.bakery.paused}
              </span>
              <span aria-hidden="true">·</span>
              <span>{localizePlace(bakery.neighborhood, lang)}</span>
              <span aria-hidden="true">·</span>
              <span>{t.bakery.demoLabel}</span>
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1B18]">
              {pickLocalized(bakery, lang)}
            </h1>
            <p className="text-sm text-[#5C574D] leading-relaxed">
              {pickLocalizedDesc(bakery, lang)}
            </p>
            <p className="text-xs text-[#5C574D] inline-flex items-center gap-1.5 pt-1">
              <MapPin className="w-3.5 h-3.5 text-[#2E4735] shrink-0" />
              {pickLocalizedAddress(bakery, lang)}
            </p>
            <div className="pt-2">
              <IraqiNavButtons
                lat={bakery.lat}
                lng={bakery.lng}
                lang={lang}
                onNotify={onNotify}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-[#1C1B18]/10 text-xs">
            <div>
              <p className="text-[#5C574D]">{t.bakery.prepTime}</p>
              <p className="font-bold text-[#1C1B18] tabular-nums mt-0.5 inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#2E4735]" />
                {bakery.prepTimeMin} {t.bakery.minutes}
              </p>
            </div>
            <div>
              <p className="text-[#5C574D]">{t.bakery.reviewsTab}</p>
              <p className="font-bold text-[#1C1B18] tabular-nums mt-0.5 inline-flex items-center gap-1">
                <Star className="w-3.5 h-3.5 text-[#B88B44] fill-[#B88B44]" />
                {bakery.rating.toFixed(1)} ({bakery.reviewCount})
              </p>
            </div>
            <div>
              <p className="text-[#5C574D]">{t.bakery.deliveryFee}</p>
              <p className="font-bold text-[#1C1B18] tabular-nums mt-0.5 inline-flex items-center gap-1">
                <Truck className="w-3.5 h-3.5 text-[#2E4735]" />
                {bakery.deliveryEnabled ? formatIqd(bakery.deliveryFeeIqd, lang) : '—'}
              </p>
            </div>
            <div>
              <p className="text-[#5C574D]">{t.bakery.minOrder}</p>
              <p className="font-bold text-[#1C1B18] tabular-nums mt-0.5 inline-flex items-center gap-1">
                <Store className="w-3.5 h-3.5 text-[#7A4B2A]" />
                {formatIqd(bakery.minOrderIqd, lang)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 p-1 bg-[#F2EDE2] rounded-lg w-fit">
        {(
          [
            { id: 'products', label: `${t.bakery.productsTab} (${products.length})` },
            { id: 'info', label: t.bakery.infoTab },
            { id: 'reviews', label: `${t.bakery.reviewsTab} (${reviews.length})` },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-4 py-2 text-xs font-semibold rounded-md whitespace-nowrap transition-colors ${
              tab === item.id ? 'bg-[#FFFFFF] text-[#1C1B18] shadow-sm' : 'text-[#5C574D]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === 'products' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((prod) => {
            const outOfStock = !prod.isAvailable || prod.stockQty <= 0;
            const q = getQty(prod.id);
            return (
              <div
                key={prod.id}
                className="bg-[#FFFFFF] border border-[#1C1B18]/10 rounded-xl overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3] bg-[#EFEAE0] overflow-hidden">
                  <SafeImage
                    src={prod.imageUrl}
                    alt={pickLocalized(prod, lang)}
                    className="w-full h-full object-cover"
                    fallbackLabel={pickLocalized(prod, lang)}
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-1.5">
                    <p className="text-xs text-[#5C574D] tabular-nums">
                      {localizeUnitLabel(prod.unitLabel, lang)} ·{' '}
                      {outOfStock
                        ? t.bakery.outOfStock
                        : `${t.bakery.availableQty}: ${prod.stockQty}`}
                    </p>
                    <h3 className="text-base font-bold text-[#1C1B18]">
                      {pickLocalized(prod, lang)}
                    </h3>
                    <p className="text-xs text-[#5C574D] leading-relaxed">
                      {pickLocalizedDesc(prod, lang)}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#1C1B18]/8 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-base font-bold tabular-nums text-[#2E4735]">
                        {formatIqd(prod.priceIqd, lang)}
                      </span>
                      {!outOfStock && (
                        <div className="inline-flex items-center border border-[#1C1B18]/15 rounded-md">
                          <button
                            type="button"
                            onClick={() => setQty(prod.id, q - 1)}
                            aria-label={t.bakery.decreaseQty}
                            className="w-8 h-8 flex items-center justify-center hover:bg-[#F2EDE2]"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-8 text-center text-xs font-semibold tabular-nums">
                            {q}
                          </span>
                          <button
                            type="button"
                            onClick={() => setQty(prod.id, Math.min(prod.stockQty, q + 1))}
                            aria-label={t.bakery.increaseQty}
                            className="w-8 h-8 flex items-center justify-center hover:bg-[#F2EDE2]"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      disabled={outOfStock}
                      onClick={() => onAddToCart(prod, q)}
                      className={`w-full h-10 text-xs font-semibold rounded-md transition-colors ${
                        outOfStock
                          ? 'bg-[#EFEAE0] text-[#5C574D] cursor-not-allowed'
                          : 'bg-[#2E4735] text-[#FAF8F3] hover:bg-[#223527]'
                      }`}
                    >
                      {outOfStock ? t.bakery.outOfStock : t.bakery.addToCart}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'info' && (
        <div className="bg-[#FFFFFF] border border-[#1C1B18]/10 rounded-xl p-6 max-w-2xl space-y-4 text-sm">
          <div className="flex justify-between py-2 border-b border-[#1C1B18]/8">
            <span className="text-[#5C574D]">{t.bakery.openingHours}</span>
            <span className="font-semibold text-[#1C1B18] tabular-nums">{bakery.openingHours}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-[#1C1B18]/8">
            <span className="text-[#5C574D]">{t.bakery.pickupAvailable}</span>
            <span className="font-semibold text-[#1C1B18]">{bakery.pickupEnabled ? '✓' : '—'}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-[#1C1B18]/8">
            <span className="text-[#5C574D]">{t.bakery.deliveryAvailable}</span>
            <span className="font-semibold text-[#1C1B18]">
              {bakery.deliveryEnabled ? formatIqd(bakery.deliveryFeeIqd, lang) : '—'}
            </span>
          </div>
          <div className="flex justify-between py-2 border-b border-[#1C1B18]/8">
            <span className="text-[#5C574D]">{t.bakery.holidays}</span>
            <span className="font-semibold text-[#1C1B18]">
              {localizeHoliday(bakery.holidays, lang)}
            </span>
          </div>
          {bakery.deliveryZones && bakery.deliveryZones.length > 0 && (
            <div className="pt-2">
              <p className="text-[#5C574D] mb-2">{t.bakery.deliveryZones}</p>
              <p className="font-medium text-[#1C1B18]">
                {bakery.deliveryZones.map((z) => localizePlace(z, lang)).join(' · ')}
              </p>
            </div>
          )}
        </div>
      )}

      {tab === 'reviews' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-4">
            {reviews.length === 0 ? (
              <div className="p-8 bg-[#FFFFFF] border border-[#1C1B18]/10 rounded-xl text-center text-xs text-[#5C574D]">
                {t.bakery.noReviewsYet}
              </div>
            ) : (
              reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="bg-[#FFFFFF] border border-[#1C1B18]/10 rounded-xl p-5 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <strong className="text-[#1C1B18] text-sm">
                      {localizePersonName(rev.customerName, lang)}
                    </strong>
                    <span className="inline-flex items-center gap-1 tabular-nums text-[#7A4B2A] font-semibold">
                      <Star className="w-3.5 h-3.5 fill-[#B88B44] text-[#B88B44]" />
                      {rev.rating}.0
                    </span>
                  </div>
                  <p className="text-sm text-[#5C574D] leading-relaxed">
                    {localizeReviewComment(rev.comment, lang)}
                  </p>
                </div>
              ))
            )}
          </div>

          <form
            onSubmit={handleReviewSubmit}
            className="lg:col-span-5 bg-[#FFFFFF] border border-[#1C1B18]/10 rounded-xl p-6 space-y-4 h-fit"
          >
            <h3 className="text-base font-bold text-[#1C1B18]">{t.bakery.writeReview}</h3>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setRating(s)}
                  aria-label={`${t.bakery.rateStars}: ${s}`}
                  className="p-1"
                >
                  <Star
                    className={`w-5 h-5 ${
                      s <= rating ? 'fill-[#B88B44] text-[#B88B44]' : 'text-[#1C1B18]/20'
                    }`}
                  />
                </button>
              ))}
            </div>
            <textarea
              required
              minLength={3}
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={t.bakery.reviewPlaceholder}
              className="w-full p-3 text-sm bg-[#FAF8F3] border border-[#1C1B18]/15 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2E4735]"
            />
            {reviewMsg && <p className="text-xs text-[#2E4735] font-medium">{reviewMsg}</p>}
            <button
              type="submit"
              disabled={submitting}
              className="w-full h-10 text-xs font-semibold bg-[#2E4735] text-[#FAF8F3] hover:bg-[#223527] rounded-md"
            >
              {t.bakery.submitReview}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
