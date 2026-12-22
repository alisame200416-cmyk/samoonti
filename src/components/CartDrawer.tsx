import { useEffect, useState, type FormEvent } from 'react';
import { X, Plus, Minus, Trash2, CalendarClock, CreditCard, Banknote } from 'lucide-react';
import type { CartLine, Order, UserProfile } from '../types';
import type { PickupSlot, SupportedLang } from '../utils/bakeryLogic';
import { calculateCartSummary, formatIqd, normalizeIraqiPhone } from '../utils/bakeryLogic';
import { pickLocalized, type TranslationDict } from '../i18n/translations';
import { localizePersonName } from '../i18n/localizeData';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  lang: SupportedLang;
  t: TranslationDict;
  cart: CartLine[];
  user: UserProfile | null;
  token: string | null;
  onUpdateQty: (productId: number, qty: number) => void;
  onRemove: (productId: number) => void;
  onClearCart: () => void;
  onOrderCreated: (order: Order) => void;
  onRequireAuth: () => void;
}

export function CartDrawer({
  open,
  onClose,
  lang,
  t,
  cart,
  user,
  token,
  onUpdateQty,
  onRemove,
  onClearCart,
  onOrderCreated,
  onRequireAuth,
}: CartDrawerProps) {
  const [orderMode, setOrderMode] = useState<'immediate' | 'scheduled'>('immediate');
  const [fulfillment, setFulfillment] = useState<'pickup' | 'delivery'>('pickup');
  const [scheduledDate, setScheduledDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [slots, setSlots] = useState<PickupSlot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'electronic_demo'>('cash');
  const [customerName, setCustomerName] = useState(
    user ? localizePersonName(user.fullName, lang) : '',
  );
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setCustomerName(localizePersonName(user.fullName, lang));
      if (!customerPhone) setCustomerPhone(user.phone || '');
    }
  }, [user, lang]);

  const activeBakeryId = cart[0]?.bakeryId;
  const activeDeliveryFee = cart[0]?.deliveryFeeIqd ?? 0;
  const activeMinOrder = cart[0]?.minOrderIqd ?? 0;
  const deliveryAllowed = cart[0]?.deliveryEnabled ?? false;

  useEffect(() => {
    if (!open || !activeBakeryId || orderMode !== 'scheduled') return;
    fetch(`/api/bakeries/${activeBakeryId}?date=${scheduledDate}`)
      .then((r) => r.json())
      .then((data) => {
        const loaded: PickupSlot[] = data.slots ?? [];
        setSlots(loaded);
        const firstRec = loaded.find((s) => s.available && s.recommended) ?? loaded.find((s) => s.available);
        setSelectedSlot(firstRec?.value ?? '');
      })
      .catch(() => setSlots([]));
  }, [open, activeBakeryId, orderMode, scheduledDate]);

  if (!open) return null;

  const summary = calculateCartSummary(
    cart.map((l) => ({
      productId: l.product.id,
      bakeryId: l.bakeryId,
      unitPriceIqd: l.product.priceIqd,
      quantity: l.quantity,
    })),
    fulfillment,
    activeDeliveryFee,
    activeMinOrder,
  );

  async function handleCheckout(e: FormEvent) {
    e.preventDefault();
    if (!user || !token) {
      onRequireAuth();
      return;
    }
    setError('');
    const phoneCheck = normalizeIraqiPhone(customerPhone);
    if (!phoneCheck.valid) {
      setError(t.cart.invalidPhone);
      return;
    }
    if (!summary.meetsMinimum) {
      setError(`${t.cart.minOrderWarning} ${formatIqd(activeMinOrder, lang)}`);
      return;
    }
    if (orderMode === 'scheduled' && !selectedSlot) {
      setError(t.cart.selectSlot);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          bakeryId: activeBakeryId,
          items: cart.map((l) => ({ productId: l.product.id, quantity: l.quantity })),
          orderMode,
          fulfillmentType: fulfillment,
          scheduledDate: orderMode === 'scheduled' ? scheduledDate : undefined,
          scheduledSlot: orderMode === 'scheduled' ? selectedSlot : undefined,
          paymentMethod,
          customerName,
          customerPhone,
          deliveryAddress: fulfillment === 'delivery' ? deliveryAddress : undefined,
          customerNotes: notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Order submission failed');
      onClearCart();
      onOrderCreated(data.order);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Checkout error');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1C1B18]/45"
      role="dialog"
      aria-modal="true"
      aria-label={t.cart.title}
    >
      <div className="w-full max-w-lg bg-[#FAF8F3] h-full shadow-2xl flex flex-col animate-fade-up">
        <div className="px-6 py-4 border-b border-[#1C1B18]/10 flex items-center justify-between shrink-0">
          <h2 className="text-lg font-bold text-[#1C1B18]">{t.cart.title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.auth.close}
            className="p-1.5 rounded-md text-[#5C574D] hover:bg-[#F2EDE2]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {cart.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <p className="text-base font-semibold text-[#1C1B18]">{t.cart.emptyTitle}</p>
              <p className="text-xs text-[#5C574D]">{t.cart.emptySubtitle}</p>
              <button
                type="button"
                onClick={onClose}
                className="mt-2 px-5 py-2.5 text-xs font-semibold bg-[#2E4735] text-[#FAF8F3] rounded-md"
              >
                {t.cart.browseBakeries}
              </button>
            </div>
          ) : (
            <form id="samoonti-checkout-form" onSubmit={handleCheckout} className="space-y-6">
              {/* Bakery header */}
              <div className="text-xs text-[#5C574D] font-medium">
                {pickLocalized(
                  {
                    nameAr: cart[0].bakeryNameAr,
                    nameEn: cart[0].bakeryNameEn,
                    nameKu: cart[0].bakeryNameKu,
                  },
                  lang,
                )}
              </div>

              {/* Cart Items */}
              <div className="space-y-3">
                {cart.map((line) => (
                  <div
                    key={line.product.id}
                    className="flex items-center justify-between gap-3 p-3 bg-[#FFFFFF] border border-[#1C1B18]/10 rounded-lg"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[#1C1B18] truncate">
                        {pickLocalized(line.product, lang)}
                      </p>
                      <p className="text-xs text-[#5C574D] tabular-nums">
                        {formatIqd(line.product.priceIqd, lang)}
                      </p>
                    </div>
                    <div className="inline-flex items-center border border-[#1C1B18]/12 rounded-md shrink-0">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(line.product.id, line.quantity - 1)}
                        aria-label={t.bakery.decreaseQty}
                        className="w-7 h-7 flex items-center justify-center hover:bg-[#F2EDE2]"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-7 text-center text-xs font-semibold tabular-nums">
                        {line.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(line.product.id, line.quantity + 1)}
                        aria-label={t.bakery.increaseQty}
                        className="w-7 h-7 flex items-center justify-center hover:bg-[#F2EDE2]"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemove(line.product.id)}
                      aria-label={`${t.cart.remove} ${pickLocalized(line.product, lang)}`}
                      className="p-1.5 text-[#5C574D] hover:text-[#9B2C2C]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Order Mode: Immediate vs Scheduled */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#1C1B18]">{t.cart.orderMode}</p>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setOrderMode('immediate')}
                    className={`p-3 text-start rounded-lg border transition-colors ${
                      orderMode === 'immediate'
                        ? 'border-[#2E4735] bg-[#2E4735]/8'
                        : 'border-[#1C1B18]/12 bg-[#FFFFFF]'
                    }`}
                  >
                    <p className="text-xs font-bold text-[#1C1B18]">{t.cart.immediate}</p>
                    <p className="text-[11px] text-[#5C574D] mt-0.5">{t.cart.immediateDesc}</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setOrderMode('scheduled')}
                    className={`p-3 text-start rounded-lg border transition-colors ${
                      orderMode === 'scheduled'
                        ? 'border-[#2E4735] bg-[#2E4735]/8'
                        : 'border-[#1C1B18]/12 bg-[#FFFFFF]'
                    }`}
                  >
                    <p className="text-xs font-bold text-[#1C1B18] inline-flex items-center gap-1">
                      <CalendarClock className="w-3.5 h-3.5 text-[#2E4735]" />
                      {t.cart.scheduled}
                    </p>
                    <p className="text-[11px] text-[#5C574D] mt-0.5">{t.cart.scheduledDesc}</p>
                  </button>
                </div>
              </div>

              {orderMode === 'scheduled' && (
                <div className="p-4 bg-[#FFFFFF] border border-[#1C1B18]/10 rounded-lg space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-[#5C574D] mb-1">
                      {t.cart.selectDate}
                    </label>
                    <input
                      type="date"
                      value={scheduledDate}
                      min={new Date().toISOString().slice(0, 10)}
                      onChange={(e) => setScheduledDate(e.target.value)}
                      className="w-full h-9 px-3 text-xs bg-[#FAF8F3] border border-[#1C1B18]/15 rounded-md tabular-nums"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <p className="text-xs font-medium text-[#5C574D]">{t.cart.selectSlot}</p>
                    <div className="grid grid-cols-3 gap-1.5 max-h-40 overflow-y-auto">
                      {slots.map((slot) => (
                        <button
                          key={slot.value}
                          type="button"
                          disabled={!slot.available}
                          onClick={() => setSelectedSlot(slot.value)}
                          className={`py-2 px-2 text-center rounded-md border text-xs transition-colors tabular-nums ${
                            !slot.available
                              ? 'bg-[#EFEAE0] text-[#5C574D]/60 border-transparent cursor-not-allowed line-through'
                              : selectedSlot === slot.value
                                ? 'bg-[#2E4735] text-[#FAF8F3] border-[#2E4735] font-semibold'
                                : slot.recommended
                                  ? 'bg-[#FAF8F3] border-[#B88B44] text-[#1C1B18] font-medium'
                                  : 'bg-[#FAF8F3] border-[#1C1B18]/12 text-[#1C1B18]'
                          }`}
                        >
                          <div>{slot.label}</div>
                          {slot.recommended && slot.available && selectedSlot !== slot.value && (
                            <div className="text-[9px] text-[#7A4B2A]">{t.cart.slotRecommended}</div>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Fulfillment: Pickup vs Delivery */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#1C1B18]">{t.cart.fulfillment}</p>
                <div className="flex gap-1 p-1 bg-[#F2EDE2] rounded-lg">
                  <button
                    type="button"
                    onClick={() => setFulfillment('pickup')}
                    className={`flex-1 py-2 text-xs font-semibold rounded-md transition-colors ${
                      fulfillment === 'pickup' ? 'bg-[#FFFFFF] text-[#1C1B18] shadow-sm' : 'text-[#5C574D]'
                    }`}
                  >
                    {t.cart.pickup}
                  </button>
                  <button
                    type="button"
                    disabled={!deliveryAllowed}
                    onClick={() => setFulfillment('delivery')}
                    className={`flex-1 py-2 text-xs font-semibold rounded-md transition-colors ${
                      !deliveryAllowed
                        ? 'text-[#5C574D]/50 cursor-not-allowed'
                        : fulfillment === 'delivery'
                          ? 'bg-[#FFFFFF] text-[#1C1B18] shadow-sm'
                          : 'text-[#5C574D]'
                    }`}
                  >
                    {t.cart.delivery} ({formatIqd(activeDeliveryFee, lang)})
                  </button>
                </div>
              </div>

              {/* Customer Contact */}
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-[#5C574D] mb-1">
                    {t.cart.customerName}
                  </label>
                  <input
                    required
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full h-10 px-3 text-sm bg-[#FFFFFF] border border-[#1C1B18]/15 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C574D] mb-1">
                    {t.cart.customerPhone}
                  </label>
                  <input
                    required
                    type="tel"
                    dir="ltr"
                    placeholder="07701234567"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full h-10 px-3 text-sm bg-[#FFFFFF] border border-[#1C1B18]/15 rounded-md"
                  />
                  <p className="text-[11px] text-[#5C574D] mt-1">{t.cart.phoneHint}</p>
                </div>
                {fulfillment === 'delivery' && (
                  <div>
                    <label className="block text-xs font-medium text-[#5C574D] mb-1">
                      {t.cart.deliveryAddress}
                    </label>
                    <input
                      required
                      type="text"
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      className="w-full h-10 px-3 text-sm bg-[#FFFFFF] border border-[#1C1B18]/15 rounded-md"
                    />
                  </div>
                )}
                <div>
                  <label className="block text-xs font-medium text-[#5C574D] mb-1">
                    {t.cart.notes}
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full p-2.5 text-sm bg-[#FFFFFF] border border-[#1C1B18]/15 rounded-md"
                  />
                </div>
              </div>

              {/* Payment Method */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#1C1B18]">{t.cart.paymentMethod}</p>
                <div className="grid grid-cols-1 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cash')}
                    className={`flex items-center gap-3 p-3 rounded-lg border text-start ${
                      paymentMethod === 'cash'
                        ? 'border-[#2E4735] bg-[#2E4735]/8'
                        : 'border-[#1C1B18]/12 bg-[#FFFFFF]'
                    }`}
                  >
                    <Banknote className="w-4 h-4 text-[#2E4735] shrink-0" />
                    <span className="text-xs font-semibold text-[#1C1B18]">{t.cart.cashMethod}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('electronic_demo')}
                    className={`flex items-center gap-3 p-3 rounded-lg border text-start ${
                      paymentMethod === 'electronic_demo'
                        ? 'border-[#2E4735] bg-[#2E4735]/8'
                        : 'border-[#1C1B18]/12 bg-[#FFFFFF]'
                    }`}
                  >
                    <CreditCard className="w-4 h-4 text-[#7A4B2A] shrink-0" />
                    <span className="text-xs font-semibold text-[#1C1B18]">
                      {t.cart.electronicMethod}
                    </span>
                  </button>
                </div>
                {paymentMethod === 'electronic_demo' && (
                  <p className="text-[11px] text-[#7A4B2A] bg-[#B88B44]/15 p-2.5 rounded-md leading-relaxed">
                    {t.cart.electronicDemoWarning}
                  </p>
                )}
              </div>

              {error && (
                <p className="text-xs text-[#9B2C2C] bg-[#9B2C2C]/10 p-3 rounded-md font-medium">
                  {error}
                </p>
              )}
            </form>
          )}
        </div>

        {cart.length > 0 && (
          <div className="px-6 py-4 bg-[#FFFFFF] border-t border-[#1C1B18]/10 space-y-3 shrink-0">
            <div className="space-y-1 text-xs">
              <div className="flex justify-between text-[#5C574D]">
                <span>{t.cart.subtotal}</span>
                <span className="tabular-nums font-medium">{formatIqd(summary.subtotalIqd, lang)}</span>
              </div>
              {fulfillment === 'delivery' && (
                <div className="flex justify-between text-[#5C574D]">
                  <span>{t.bakery.deliveryFee}</span>
                  <span className="tabular-nums font-medium">
                    {formatIqd(summary.deliveryFeeIqd, lang)}
                  </span>
                </div>
              )}
              <div className="flex justify-between text-sm font-bold text-[#1C1B18] pt-2 border-t border-[#1C1B18]/8">
                <span>{t.cart.total}</span>
                <span className="tabular-nums text-[#2E4735]">{formatIqd(summary.totalIqd, lang)}</span>
              </div>
            </div>

            {!summary.meetsMinimum && (
              <p className="text-[11px] text-[#9B2C2C]">
                {t.cart.minOrderWarning} {formatIqd(activeMinOrder, lang)}
              </p>
            )}

            <button
              type="submit"
              form="samoonti-checkout-form"
              disabled={submitting}
              className="w-full h-11 text-sm font-semibold bg-[#2E4735] text-[#FAF8F3] hover:bg-[#223527] rounded-lg transition-colors"
            >
              {submitting ? t.cart.placing : t.cart.placeOrder}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
