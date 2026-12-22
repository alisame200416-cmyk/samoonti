import { useState, type FormEvent } from 'react';
import { Check, Clock, AlertCircle, RotateCcw } from 'lucide-react';
import type { Order, UserProfile } from '../types';
import type { SupportedLang } from '../utils/bakeryLogic';
import { formatIqd, ORDER_FLOW_DELIVERY, ORDER_FLOW_PICKUP } from '../utils/bakeryLogic';
import { pickLocalized, type TranslationDict } from '../i18n/translations';
import { localizeAddress, localizeNote, localizePersonName } from '../i18n/localizeData';
import { IraqMap } from './IraqMap';
import { IraqiNavButtons } from './IraqiNavButtons';

interface OrdersViewProps {
  orders: Order[];
  lang: SupportedLang;
  t: TranslationDict;
  user: UserProfile | null;
  token: string | null;
  onRequireAuth: () => void;
  onRefresh: () => void;
  onReorder?: (order: Order) => Promise<void> | void;
  onNotify?: (msg: string) => void;
}

export function OrdersView({
  orders,
  lang,
  t,
  user,
  token,
  onRequireAuth,
  onRefresh,
  onReorder,
  onNotify,
}: OrdersViewProps) {
  const [selectedId, setSelectedId] = useState<number | null>(orders[0]?.id ?? null);
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'completed' | 'rejected'>('all');
  const [complaintOpen, setComplaintOpen] = useState(false);
  const [subject, setSubject] = useState('');
  const [details, setDetails] = useState('');
  const [msg, setMsg] = useState('');

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#1C1B18]">{t.orders.title}</h1>
        <p className="text-sm text-[#5C574D]">{t.auth.subtitle}</p>
        <button
          type="button"
          onClick={onRequireAuth}
          className="px-6 py-2.5 text-sm font-semibold bg-[#2E4735] text-[#FAF8F3] rounded-lg"
        >
          {t.nav.signIn}
        </button>
      </div>
    );
  }

  const filteredOrders = orders.filter((o) => {
    if (statusFilter === 'active') return !['completed', 'delivered', 'rejected'].includes(o.status);
    if (statusFilter === 'completed') return o.status === 'completed' || o.status === 'delivered';
    if (statusFilter === 'rejected') return o.status === 'rejected';
    return true;
  });

  const activeOrder =
    filteredOrders.find((o) => o.id === selectedId) ?? filteredOrders[0] ?? null;

  async function handleComplaint(e: FormEvent) {
    e.preventDefault();
    if (!token || !activeOrder) return;
    setMsg('');
    try {
      const res = await fetch('/api/complaints', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          bakeryId: activeOrder.bakeryId,
          orderId: activeOrder.id,
          subject,
          details,
        }),
      });
      if (!res.ok) throw new Error('Could not submit report');
      setSubject('');
      setDetails('');
      setComplaintOpen(false);
      setMsg(t.orders.issueSubmitted);
    } catch {
      setMsg(t.sections.errorTitle);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1B18]">{t.orders.title}</h1>
        <button
          type="button"
          onClick={onRefresh}
          className="px-4 py-2 text-xs font-semibold bg-[#F2EDE2] text-[#1C1B18] rounded-md hover:bg-[#E7E0D1]"
        >
          {t.sections.refresh}
        </button>
      </div>

      {orders.length > 0 && (
        <div className="flex items-center gap-1 p-1 bg-[#F2EDE2] rounded-lg w-fit overflow-x-auto">
          {(
            [
              { id: 'all', label: t.orders.filterAll },
              { id: 'active', label: t.orders.filterActive },
              { id: 'completed', label: t.orders.filterCompleted },
              { id: 'rejected', label: t.orders.filterRejected },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setStatusFilter(f.id)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap transition-colors ${
                statusFilter === f.id ? 'bg-[#FFFFFF] text-[#1C1B18] shadow-sm' : 'text-[#5C574D]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      )}

      {msg && (
        <div className="p-3 bg-[#2E4735]/10 text-[#2E4735] text-xs font-medium rounded-lg">
          {msg}
        </div>
      )}

      {orders.length === 0 ? (
        <div className="p-14 text-center bg-[#FFFFFF] border border-[#1C1B18]/10 rounded-xl">
          <p className="text-sm text-[#5C574D]">{t.orders.empty}</p>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="p-12 text-center bg-[#FFFFFF] border border-[#1C1B18]/10 rounded-xl">
          <p className="text-sm text-[#5C574D]">{t.orders.noMatchingOrders}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
          {/* Orders List */}
          <div className="lg:col-span-4 space-y-3">
            {filteredOrders.map((ord) => {
              const selected = activeOrder?.id === ord.id;
              return (
                <button
                  key={ord.id}
                  type="button"
                  onClick={() => setSelectedId(ord.id)}
                  className={`w-full text-start p-4 rounded-xl border transition-colors ${
                    selected
                      ? 'bg-[#FFFFFF] border-[#2E4735]'
                      : 'bg-[#FFFFFF] border-[#1C1B18]/10 hover:border-[#1C1B18]/25'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs text-[#5C574D] tabular-nums">
                    <span className="font-semibold text-[#1C1B18]">{ord.orderNumber}</span>
                    <span>{formatIqd(ord.totalIqd, lang)}</span>
                  </div>
                  <p className="text-sm font-bold text-[#1C1B18] mt-1">
                    {pickLocalized(
                      {
                        nameAr: ord.bakeryNameAr,
                        nameEn: ord.bakeryNameEn,
                        nameKu: ord.bakeryNameKu,
                      },
                      lang,
                    )}
                  </p>
                  <p className="text-xs text-[#2E4735] font-medium mt-1">
                    {t.orders.status[ord.status] || ord.status} ·{' '}
                    {ord.fulfillmentType === 'delivery' ? t.cart.delivery : t.cart.pickup}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Active Order Tracking Detail */}
          {activeOrder && (
            <div className="lg:col-span-8 bg-[#FFFFFF] border border-[#1C1B18]/10 rounded-xl p-6 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#1C1B18]/8 pb-4">
                <div>
                  <p className="text-xs text-[#5C574D] tabular-nums">
                    {t.orders.orderNum} {activeOrder.orderNumber} ·{' '}
                    {activeOrder.orderMode === 'scheduled'
                      ? `${t.cart.scheduled} (${activeOrder.scheduledDate} ${activeOrder.scheduledSlot})`
                      : t.cart.immediate}
                  </p>
                  <h2 className="text-xl font-bold text-[#1C1B18] mt-1">
                    {t.orders.status[activeOrder.status] || activeOrder.status}
                  </h2>
                </div>
                <div className="text-end">
                  <p className="text-xs text-[#5C574D]">{t.orders.etaLabel}</p>
                  <p className="text-sm font-bold text-[#2E4735] tabular-nums inline-flex items-center gap-1 mt-0.5">
                    <Clock className="w-3.5 h-3.5" />
                    {activeOrder.estimatedPrepMin} {t.bakery.minutes}
                  </p>
                </div>
              </div>

              {activeOrder.status === 'rejected' ? (
                <div className="p-4 bg-[#9B2C2C]/10 rounded-lg text-xs text-[#9B2C2C] flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    {t.orders.rejectionReasonLabel}:{' '}
                    {localizeNote(activeOrder.rejectionReason, lang) || t.orders.status.rejected}
                  </span>
                </div>
              ) : (
                <div className="overflow-x-auto pb-2">
                  {(() => {
                    const flow =
                      activeOrder.fulfillmentType === 'delivery'
                        ? ORDER_FLOW_DELIVERY
                        : ORDER_FLOW_PICKUP;
                    const currentIdx = flow.indexOf(activeOrder.status as never);
                    return (
                      <ol className="flex items-start justify-between gap-2 min-w-[460px]">
                        {flow.map((step, i) => {
                          const done = i <= currentIdx;
                          return (
                            <li key={step} className="flex-1 flex flex-col items-center text-center gap-1.5">
                              <span
                                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                                  done
                                    ? 'bg-[#2E4735] text-[#FAF8F3]'
                                    : 'bg-[#F2EDE2] text-[#5C574D]'
                                }`}
                              >
                                {done ? <Check className="w-3.5 h-3.5" /> : i + 1}
                              </span>
                              <span
                                className={`text-[10px] leading-tight ${
                                  done ? 'font-semibold text-[#1C1B18]' : 'text-[#5C574D]'
                                }`}
                              >
                                {t.orders.status[step] || step}
                              </span>
                            </li>
                          );
                        })}
                      </ol>
                    );
                  })()}
                </div>
              )}

              {/* Simulated Live Delivery Tracking Map */}
              {activeOrder.fulfillmentType === 'delivery' &&
                activeOrder.deliveryLat &&
                activeOrder.deliveryLng && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#1C1B18]">
                        {t.orders.trackTitle}
                      </span>
                      {activeOrder.courierName && (
                        <span className="text-[#5C574D]">
                          {t.orders.courierLabel}: {localizePersonName(activeOrder.courierName, lang)}
                        </span>
                      )}
                    </div>
                    <IraqMap
                      centerLat={activeOrder.bakeryLat ?? 33.3152}
                      centerLng={activeOrder.bakeryLng ?? 44.3661}
                      bakeries={[]}
                      lang={lang}
                      t={t}
                      onNotify={onNotify}
                      heightClass="h-[300px]"
                      tracking={{
                        bakeryLat: activeOrder.bakeryLat ?? 33.3016,
                        bakeryLng: activeOrder.bakeryLng ?? 44.4264,
                        customerLat: activeOrder.deliveryLat,
                        customerLng: activeOrder.deliveryLng,
                        active: ['courier_assigned', 'picked_up', 'on_the_way'].includes(
                          activeOrder.status,
                        ),
                        bakeryLabel: pickLocalized(
                          {
                            nameAr: activeOrder.bakeryNameAr,
                            nameEn: activeOrder.bakeryNameEn,
                            nameKu: activeOrder.bakeryNameKu,
                          },
                          lang,
                        ),
                      }}
                    />
                    <IraqiNavButtons
                      lat={activeOrder.deliveryLat}
                      lng={activeOrder.deliveryLng}
                      lang={lang}
                      onNotify={onNotify}
                    />
                  </div>
                )}

              {/* Address & Notes */}
              {(activeOrder.deliveryAddress || activeOrder.customerNotes) && (
                <div className="text-xs text-[#5C574D] space-y-1 bg-[#FAF8F3] rounded-lg p-3">
                  {activeOrder.deliveryAddress && (
                    <p>
                      <strong className="text-[#1C1B18]">{t.cart.deliveryAddress}:</strong>{' '}
                      {localizeAddress(activeOrder.deliveryAddress, lang)}
                    </p>
                  )}
                  {activeOrder.customerNotes && (
                    <p>
                      <strong className="text-[#1C1B18]">{t.orders.notesLabel}:</strong>{' '}
                      {localizeNote(activeOrder.customerNotes, lang)}
                    </p>
                  )}
                </div>
              )}

              {/* Line Items & Payment Summary */}
              <div className="pt-4 border-t border-[#1C1B18]/8 space-y-2 text-xs">
                {activeOrder.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-[#1C1B18]">
                    <span>
                      {item.quantity} ×{' '}
                      {pickLocalized(
                        {
                          nameAr: item.productNameAr,
                          nameEn: item.productNameEn,
                          nameKu: item.productNameKu,
                        },
                        lang,
                      )}
                    </span>
                    <span className="tabular-nums font-medium">
                      {formatIqd(item.lineTotalIqd, lang)}
                    </span>
                  </div>
                ))}
                <div className="flex justify-between font-bold text-sm pt-2 border-t border-[#1C1B18]/8">
                  <span>
                    {t.cart.total} ·{' '}
                    <span className="font-normal text-xs text-[#5C574D]">
                      {activeOrder.paymentStatus === 'demo_paid'
                        ? t.orders.paymentPaidDemo
                        : t.orders.paymentPending}
                    </span>
                  </span>
                  <span className="tabular-nums text-[#2E4735]">
                    {formatIqd(activeOrder.totalIqd, lang)}
                  </span>
                </div>
              </div>

              <div className="pt-2 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setComplaintOpen(!complaintOpen)}
                    className="text-xs font-medium text-[#7A4B2A] hover:underline"
                  >
                    {t.orders.reportIssue}
                  </button>
                  {onReorder && activeOrder.items.length > 0 && (
                    <button
                      type="button"
                      onClick={() => onReorder(activeOrder)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#2E4735] text-[#FAF8F3] hover:bg-[#223527] rounded-lg transition-colors whitespace-nowrap"
                    >
                      <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                      {t.orders.reorder}
                    </button>
                  )}
                </div>
                {complaintOpen && (
                  <form onSubmit={handleComplaint} className="mt-3 space-y-2.5 p-4 bg-[#FAF8F3] rounded-lg">
                    <input
                      required
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder={t.orders.reportIssue}
                      className="w-full h-9 px-3 text-xs bg-[#FFFFFF] border border-[#1C1B18]/15 rounded-md"
                    />
                    <textarea
                      required
                      rows={2}
                      value={details}
                      onChange={(e) => setDetails(e.target.value)}
                      className="w-full p-2.5 text-xs bg-[#FFFFFF] border border-[#1C1B18]/15 rounded-md"
                    />
                    <button
                      type="submit"
                      className="px-4 py-1.5 text-xs font-semibold bg-[#1C1B18] text-[#FAF8F3] rounded-md"
                    >
                      {t.orders.reportIssue}
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
