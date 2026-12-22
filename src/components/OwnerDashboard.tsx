import { useEffect, useState, type FormEvent } from 'react';
import { Trash2, Sparkles, Check, X as XIcon, Pencil, Plus } from 'lucide-react';
import type { Bakery, Category, Governorate, Order, Product, UserProfile } from '../types';
import type { DemandForecastItem, OrderStatus, SupportedLang } from '../utils/bakeryLogic';
import { formatIqd, getNextOrderStatus } from '../utils/bakeryLogic';
import { pickLocalized, type TranslationDict } from '../i18n/translations';
import { localizeNote, localizePersonName, localizePlace, localizeUnitLabel } from '../i18n/localizeData';

interface OwnerDashboardProps {
  lang: SupportedLang;
  t: TranslationDict;
  user: UserProfile | null;
  token: string | null;
  governorates: Governorate[];
  onQuickDemoOwner: () => void;
  onDataChanged: () => void;
}

interface OwnerOverviewData {
  bakeries: Bakery[];
  activeBakery: Bakery | null;
  products: Product[];
  categories: Category[];
  orders: Order[];
  metrics: {
    todayOrders: number;
    pendingOrders: number;
    acceptedOrders: number;
    preparingOrders: number;
    readyOrders: number;
    completedOrders: number;
    dailyRevenueIqd: number;
  } | null;
  forecast: {
    items: DemandForecastItem[];
    peakHours: string[];
    totalPredictedUnits: number;
    stockoutWarnings: number;
    surplusWarnings: number;
  } | null;
}

export function OwnerDashboard({
  lang,
  t,
  user,
  token,
  governorates,
  onQuickDemoOwner,
  onDataChanged,
}: OwnerDashboardProps) {
  const [tab, setTab] = useState<
    'overview' | 'orders' | 'products' | 'settings' | 'register' | 'ai'
  >('overview');
  const [data, setData] = useState<OwnerOverviewData | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedBakeryId, setSelectedBakeryId] = useState<number | null>(null);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  // Order action controls
  const [rejectingOrderId, setRejectingOrderId] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [courierInputs, setCourierInputs] = useState<Record<number, string>>({});
  const [prepInputs, setPrepInputs] = useState<Record<number, string>>({});

  // Add Product Form
  const [prodNameAr, setProdNameAr] = useState('');
  const [prodNameEn, setProdNameEn] = useState('');
  const [prodNameKu, setProdNameKu] = useState('');
  const [prodPrice, setProdPrice] = useState('1500');
  const [prodStock, setProdStock] = useState('40');
  const [prodCat, setProdCat] = useState('samoon');
  const [prodUnit, setProdUnit] = useState('4 pcs');

  // Edit Product state
  const [editingProd, setEditingProd] = useState<Product | null>(null);
  const [editNameAr, setEditNameAr] = useState('');
  const [editNameEn, setEditNameEn] = useState('');
  const [editNameKu, setEditNameKu] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editStock, setEditStock] = useState('');
  const [editUnit, setEditUnit] = useState('');

  // New Category Form
  const [catNameAr, setCatNameAr] = useState('');
  const [catNameEn, setCatNameEn] = useState('');
  const [catNameKu, setCatNameKu] = useState('');

  // Settings form
  const [hours, setHours] = useState('05:30-22:30');
  const [prepMin, setPrepMin] = useState('15');
  const [deliveryFee, setDeliveryFee] = useState('2000');
  const [minOrder, setMinOrder] = useState('3000');
  const [pickupEnabled, setPickupEnabled] = useState(true);
  const [deliveryEnabled, setDeliveryEnabled] = useState(true);
  const [bakeryStatus, setBakeryStatus] = useState<'open' | 'closed' | 'paused'>('open');

  // Register New Bakery Form
  const [newBakeryNameAr, setNewBakeryNameAr] = useState('');
  const [newBakeryNameEn, setNewBakeryNameEn] = useState('');
  const [newBakeryNameKu, setNewBakeryNameKu] = useState('');
  const [newBakeryGov, setNewBakeryGov] = useState('baghdad');
  const [newBakeryCity, setNewBakeryCity] = useState('');
  const [newBakeryHood, setNewBakeryHood] = useState('');
  const [newBakeryHours, setNewBakeryHours] = useState('06:00-22:00');
  const [newBakeryPrep, setNewBakeryPrep] = useState('20');
  const [newBakeryFee, setNewBakeryFee] = useState('2000');
  const [newBakeryMin, setNewBakeryMin] = useState('3000');

  // AI Insights
  const [aiBusy, setAiBusy] = useState(false);
  const [aiBrief, setAiBrief] = useState<{
    summary: string;
    recommendations: string[];
    peakHourTip: string;
    wasteReductionTip: string;
  } | null>(null);
  const [aiError, setAiError] = useState('');

  const allowed = user && (user.role === 'bakery_owner' || user.role === 'admin');

  async function loadOverview(bakeryId?: number | null) {
    if (!token || !allowed) return;
    setLoading(true);
    setError('');
    try {
      const qs = bakeryId ? `?bakeryId=${bakeryId}` : '';
      const res = await fetch(`/api/owner/overview${qs}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to load dashboard');
      setData(json);
      if (json.activeBakery) {
        setSelectedBakeryId(json.activeBakery.id);
        setHours(json.activeBakery.openingHours);
        setPrepMin(String(json.activeBakery.prepTimeMin));
        setDeliveryFee(String(json.activeBakery.deliveryFeeIqd));
        setMinOrder(String(json.activeBakery.minOrderIqd));
        setPickupEnabled(json.activeBakery.pickupEnabled);
        setDeliveryEnabled(json.activeBakery.deliveryEnabled);
        setBakeryStatus(json.activeBakery.status);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOverview(selectedBakeryId);
  }, [token, user?.role]);

  if (!allowed) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#1C1B18]">{t.owner.title}</h1>
        <p className="text-sm text-[#5C574D]">{t.owner.restricted}</p>
        <button
          type="button"
          onClick={onQuickDemoOwner}
          className="px-6 py-2.5 text-sm font-semibold bg-[#2E4735] text-[#FAF8F3] hover:bg-[#223527] rounded-lg"
        >
          {t.owner.switchToOwnerDemo}
        </button>
      </div>
    );
  }

  async function updateOrderStatus(
    orderId: number,
    status: OrderStatus,
    extra?: { rejectionReason?: string; courierName?: string; estimatedPrepMin?: number },
  ) {
    if (!token) return;
    setNotice('');
    setError('');
    try {
      const res = await fetch(`/api/owner/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          status,
          ...(extra?.rejectionReason ? { rejectionReason: extra.rejectionReason } : {}),
          ...(extra?.courierName ? { courierName: extra.courierName } : {}),
          ...(extra?.estimatedPrepMin ? { estimatedPrepMin: extra.estimatedPrepMin } : {}),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Could not update order');
      setRejectingOrderId(null);
      setRejectReason('');
      setNotice(t.owner.savedNotice);
      await loadOverview(selectedBakeryId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error');
    }
  }

  async function handleAddProduct(e: FormEvent) {
    e.preventDefault();
    if (!token || !data?.activeBakery) return;
    setNotice('');
    setError('');
    try {
      const res = await fetch('/api/owner/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          bakeryId: data.activeBakery.id,
          categoryId: prodCat,
          nameAr: prodNameAr,
          nameEn: prodNameEn,
          nameKu: prodNameKu || undefined,
          priceIqd: Number(prodPrice),
          stockQty: Number(prodStock),
          unitLabel: prodUnit,
          isAvailable: true,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to add product');
      setProdNameAr('');
      setProdNameEn('');
      setProdNameKu('');
      setNotice(t.owner.savedNotice);
      await loadOverview(data.activeBakery.id);
      onDataChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error');
    }
  }

  function startEditProduct(prod: Product) {
    setEditingProd(prod);
    setEditNameAr(prod.nameAr);
    setEditNameEn(prod.nameEn);
    setEditNameKu(prod.nameKu || prod.nameAr);
    setEditPrice(String(prod.priceIqd));
    setEditStock(String(prod.stockQty));
    setEditUnit(prod.unitLabel || '1 pack');
  }

  async function handleSaveProductEdit(e: FormEvent) {
    e.preventDefault();
    if (!token || !editingProd) return;
    setNotice('');
    setError('');
    try {
      const res = await fetch(`/api/owner/products/${editingProd.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          nameAr: editNameAr.trim(),
          nameEn: editNameEn.trim(),
          nameKu: editNameKu.trim() || editNameAr.trim(),
          priceIqd: Number(editPrice),
          stockQty: Number(editStock),
          unitLabel: editUnit.trim() || '1 pack',
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to update product');
      setEditingProd(null);
      setNotice(t.owner.savedNotice);
      await loadOverview(selectedBakeryId);
      onDataChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error');
    }
  }

  async function handleToggleProduct(prod: Product) {
    if (!token) return;
    await fetch(`/api/owner/products/${prod.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ isAvailable: !prod.isAvailable }),
    });
    await loadOverview(selectedBakeryId);
    onDataChanged();
  }

  async function handleDeleteProduct(id: number) {
    if (!token) return;
    const res = await fetch(`/api/owner/products/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      const json = await res.json();
      setError(json.error || 'Delete failed');
      return;
    }
    await loadOverview(selectedBakeryId);
    onDataChanged();
  }

  async function handleAddCategory(e: FormEvent) {
    e.preventDefault();
    if (!token || !data?.activeBakery) return;
    const res = await fetch('/api/owner/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        nameAr: catNameAr,
        nameEn: catNameEn,
        nameKu: catNameKu || undefined,
        bakeryId: data.activeBakery.id,
      }),
    });
    if (res.ok) {
      setCatNameAr('');
      setCatNameEn('');
      setCatNameKu('');
      setNotice(t.owner.savedNotice);
      await loadOverview(data.activeBakery.id);
      onDataChanged();
    }
  }

  async function handleSaveSettings(e: FormEvent) {
    e.preventDefault();
    if (!token || !data?.activeBakery) return;
    setNotice('');
    setError('');
    const res = await fetch(`/api/owner/bakery/${data.activeBakery.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        openingHours: hours,
        prepTimeMin: Number(prepMin),
        deliveryFeeIqd: Number(deliveryFee),
        minOrderIqd: Number(minOrder),
        pickupEnabled,
        deliveryEnabled,
        status: bakeryStatus,
      }),
    });
    if (!res.ok) {
      setError(t.sections.errorTitle);
      return;
    }
    setNotice(t.owner.savedNotice);
    await loadOverview(data.activeBakery.id);
    onDataChanged();
  }

  async function handleRegisterBakery(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    setNotice('');
    setError('');
    try {
      const res = await fetch('/api/owner/bakery', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          nameAr: newBakeryNameAr,
          nameEn: newBakeryNameEn,
          nameKu: newBakeryNameKu || undefined,
          governorateId: newBakeryGov,
          city: newBakeryCity,
          neighborhood: newBakeryHood,
          openingHours: newBakeryHours,
          prepTimeMin: Number(newBakeryPrep),
          deliveryFeeIqd: Number(newBakeryFee),
          minOrderIqd: Number(newBakeryMin),
          pickupEnabled: true,
          deliveryEnabled: true,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Failed to register bakery');
      setNewBakeryNameAr('');
      setNewBakeryNameEn('');
      setNewBakeryNameKu('');
      setNewBakeryCity('');
      setNewBakeryHood('');
      setNotice(t.owner.registerBakerySuccess);
      await loadOverview(json.bakery?.id ?? selectedBakeryId);
      onDataChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error');
    }
  }

  async function handleRunAiInsights() {
    if (!token || !data?.activeBakery) return;
    setAiBusy(true);
    setAiError('');
    setAiBrief(null);
    try {
      const res = await fetch('/api/ai/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ bakeryId: data.activeBakery.id, lang }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'AI service unavailable');
      setAiBrief(json.insights);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'AI service error');
    } finally {
      setAiBusy(false);
    }
  }

  const tabs: Array<{ id: typeof tab; label: string }> = [
    { id: 'overview', label: t.owner.overviewTab },
    { id: 'orders', label: `${t.owner.ordersTab} (${data?.metrics?.pendingOrders ?? 0})` },
    { id: 'products', label: t.owner.productsTab },
    { id: 'settings', label: t.owner.settingsTab },
    { id: 'register', label: t.owner.registerBakeryTab },
    { id: 'ai', label: t.owner.aiTab },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1B18]">{t.owner.title}</h1>
          {data?.activeBakery && (
            <p className="text-sm text-[#5C574D] mt-1">
              {pickLocalized(data.activeBakery, lang)} ·{' '}
              {localizePlace(data.activeBakery.neighborhood, lang)}
              {data.activeBakery.approvalStatus === 'pending' ? ` · ${t.admin.pending}` : ''}
            </p>
          )}
        </div>
        {data && data.bakeries.length > 1 && (
          <select
            value={selectedBakeryId ?? ''}
            onChange={(e) => {
              const id = Number(e.target.value);
              setSelectedBakeryId(id);
              loadOverview(id);
            }}
            className="h-10 px-3 text-xs font-medium bg-[#FFFFFF] border border-[#1C1B18]/15 rounded-md"
          >
            {data.bakeries.map((b) => (
              <option key={b.id} value={b.id}>
                {pickLocalized(b, lang)}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 p-1 bg-[#F2EDE2] rounded-lg overflow-x-auto w-fit max-w-full">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-4 py-2 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 transition-colors ${
              tab === item.id ? 'bg-[#FFFFFF] text-[#1C1B18] shadow-sm' : 'text-[#5C574D]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {notice && (
        <div className="p-3 bg-[#2E4735]/10 text-[#2E4735] text-xs font-medium rounded-lg">
          {notice}
        </div>
      )}
      {error && (
        <div className="p-3 bg-[#9B2C2C]/10 text-[#9B2C2C] text-xs font-medium rounded-lg">
          {error}
        </div>
      )}

      {tab === 'register' && (
        <form
          onSubmit={handleRegisterBakery}
          className="max-w-2xl bg-[#FFFFFF] border border-[#1C1B18]/10 rounded-xl p-6 space-y-4 text-xs"
        >
          <div>
            <h2 className="text-base font-bold text-[#1C1B18]">{t.owner.registerBakeryTitle}</h2>
            <p className="text-xs text-[#5C574D] mt-1">{t.owner.registerBakeryNotice}</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              required
              placeholder={t.owner.bakeryNameAr}
              value={newBakeryNameAr}
              onChange={(e) => setNewBakeryNameAr(e.target.value)}
              className="h-10 px-3 bg-[#FAF8F3] border border-[#1C1B18]/15 rounded-md"
            />
            <input
              required
              placeholder={t.owner.bakeryNameEn}
              value={newBakeryNameEn}
              onChange={(e) => setNewBakeryNameEn(e.target.value)}
              className="h-10 px-3 bg-[#FAF8F3] border border-[#1C1B18]/15 rounded-md"
            />
            <input
              placeholder={t.owner.bakeryNameKu}
              value={newBakeryNameKu}
              onChange={(e) => setNewBakeryNameKu(e.target.value)}
              className="h-10 px-3 bg-[#FAF8F3] border border-[#1C1B18]/15 rounded-md"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select
              value={newBakeryGov}
              onChange={(e) => setNewBakeryGov(e.target.value)}
              aria-label={t.owner.governorateLabel}
              className="h-10 px-3 bg-[#FAF8F3] border border-[#1C1B18]/15 rounded-md"
            >
              {governorates.map((g) => (
                <option key={g.id} value={g.id}>
                  {pickLocalized(g, lang)}
                </option>
              ))}
            </select>
            <input
              required
              placeholder={t.owner.cityLabel}
              value={newBakeryCity}
              onChange={(e) => setNewBakeryCity(e.target.value)}
              className="h-10 px-3 bg-[#FAF8F3] border border-[#1C1B18]/15 rounded-md"
            />
            <input
              required
              placeholder={t.owner.neighborhoodLabel}
              value={newBakeryHood}
              onChange={(e) => setNewBakeryHood(e.target.value)}
              className="h-10 px-3 bg-[#FAF8F3] border border-[#1C1B18]/15 rounded-md"
            />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] text-[#5C574D] mb-1">{t.owner.openingHours}</label>
              <input
                dir="ltr"
                value={newBakeryHours}
                onChange={(e) => setNewBakeryHours(e.target.value)}
                className="w-full h-10 px-3 bg-[#FAF8F3] border border-[#1C1B18]/15 rounded-md tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#5C574D] mb-1">{t.owner.prepMinutes}</label>
              <input
                type="number"
                min={5}
                value={newBakeryPrep}
                onChange={(e) => setNewBakeryPrep(e.target.value)}
                className="w-full h-10 px-3 bg-[#FAF8F3] border border-[#1C1B18]/15 rounded-md tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#5C574D] mb-1">{t.owner.deliveryFee}</label>
              <input
                type="number"
                min={0}
                value={newBakeryFee}
                onChange={(e) => setNewBakeryFee(e.target.value)}
                className="w-full h-10 px-3 bg-[#FAF8F3] border border-[#1C1B18]/15 rounded-md tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11px] text-[#5C574D] mb-1">{t.owner.minOrder}</label>
              <input
                type="number"
                min={0}
                value={newBakeryMin}
                onChange={(e) => setNewBakeryMin(e.target.value)}
                className="w-full h-10 px-3 bg-[#FAF8F3] border border-[#1C1B18]/15 rounded-md tabular-nums"
              />
            </div>
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-6 py-2.5 text-xs font-semibold bg-[#2E4735] text-[#FAF8F3] hover:bg-[#223527] rounded-md"
          >
            <Plus className="w-4 h-4" />
            {t.owner.registerBakeryBtn}
          </button>
        </form>
      )}

      {tab !== 'register' && loading && !data ? (
        <p className="text-sm text-[#5C574D]">{t.sections.loading}</p>
      ) : tab !== 'register' && data?.metrics ? (
        <>
          {tab === 'overview' && (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-5">
              {[
                { label: t.owner.todayOrders, value: String(data.metrics.todayOrders) },
                { label: t.owner.pendingOrders, value: String(data.metrics.pendingOrders) },
                { label: t.owner.preparingOrders, value: String(data.metrics.preparingOrders) },
                { label: t.owner.readyOrders, value: String(data.metrics.readyOrders) },
                { label: t.owner.completedOrders, value: String(data.metrics.completedOrders) },
                { label: t.owner.dailyRevenue, value: formatIqd(data.metrics.dailyRevenueIqd, lang) },
              ].map((stat, i) => (
                <div
                  key={i}
                  className="bg-[#FFFFFF] border border-[#1C1B18]/10 rounded-xl p-5"
                >
                  <p className="text-xs text-[#5C574D]">{stat.label}</p>
                  <p className="text-2xl font-bold tabular-nums text-[#1C1B18] mt-1">{stat.value}</p>
                </div>
              ))}
            </div>
          )}

          {tab === 'orders' && (
            <div className="space-y-3">
              {data.orders.length === 0 ? (
                <p className="text-sm text-[#5C574D]">{t.owner.emptyOrders}</p>
              ) : (
                data.orders.map((ord) => {
                  const next = getNextOrderStatus(
                    ord.status as OrderStatus,
                    ord.fulfillmentType as 'pickup' | 'delivery',
                  );
                  const isRejecting = rejectingOrderId === ord.id;
                  const prepVal = prepInputs[ord.id] ?? String(ord.estimatedPrepMin || 15);
                  const courierVal = courierInputs[ord.id] ?? '';
                  return (
                    <div
                      key={ord.id}
                      className="bg-[#FFFFFF] border border-[#1C1B18]/10 rounded-xl p-5 space-y-3"
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <p className="text-xs text-[#5C574D] tabular-nums">
                            {ord.orderNumber} · {localizePersonName(ord.customerName, lang)} ·{' '}
                            <span dir="ltr">{ord.customerPhone}</span>
                          </p>
                          <p className="text-sm font-bold text-[#1C1B18]">
                            {t.orders.status[ord.status] || ord.status} ·{' '}
                            <span className="text-[#2E4735] tabular-nums">
                              {formatIqd(ord.totalIqd, lang)}
                            </span>
                          </p>
                          <p className="text-xs text-[#5C574D]">
                            {ord.fulfillmentType === 'delivery' ? t.cart.delivery : t.cart.pickup} ·{' '}
                            {ord.items
                              .map(
                                (it) =>
                                  `${it.quantity}× ${pickLocalized({ nameAr: it.productNameAr, nameEn: it.productNameEn, nameKu: it.productNameKu }, lang)}`,
                              )
                              .join(', ')}
                          </p>
                          {ord.courierName && (
                            <p className="text-[11px] text-[#7A4B2A]">
                              {t.orders.courierLabel}: {localizePersonName(ord.courierName, lang)}
                            </p>
                          )}
                          {ord.rejectionReason && (
                            <p className="text-[11px] text-[#9B2C2C]">
                              {t.orders.rejectionReasonLabel}: {localizeNote(ord.rejectionReason, lang)}
                            </p>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {ord.status === 'pending' && (
                            <>
                              <label className="inline-flex items-center gap-1 text-[11px] text-[#5C574D]">
                                {t.owner.prepEstimateLabel}
                                <input
                                  type="number"
                                  min={5}
                                  max={180}
                                  value={prepVal}
                                  onChange={(e) =>
                                    setPrepInputs((prev) => ({ ...prev, [ord.id]: e.target.value }))
                                  }
                                  className="w-16 h-8 px-2 text-xs bg-[#FAF8F3] border border-[#1C1B18]/15 rounded tabular-nums"
                                />
                              </label>
                              <button
                                type="button"
                                onClick={() =>
                                  updateOrderStatus(ord.id, 'accepted', {
                                    estimatedPrepMin: Number(prepVal) || 15,
                                  })
                                }
                                className="inline-flex items-center gap-1 px-4 py-2 text-xs font-semibold bg-[#2E4735] text-[#FAF8F3] rounded-md"
                              >
                                <Check className="w-3.5 h-3.5" />
                                {t.owner.acceptOrder}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setRejectingOrderId(isRejecting ? null : ord.id);
                                  setRejectReason('');
                                }}
                                className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-[#9B2C2C] bg-[#9B2C2C]/10 rounded-md"
                              >
                                <XIcon className="w-3.5 h-3.5" />
                                {t.owner.rejectOrder}
                              </button>
                            </>
                          )}
                          {ord.status !== 'pending' && next && (
                            <>
                              {next === 'courier_assigned' && (
                                <input
                                  type="text"
                                  value={courierVal}
                                  onChange={(e) =>
                                    setCourierInputs((prev) => ({
                                      ...prev,
                                      [ord.id]: e.target.value,
                                    }))
                                  }
                                  placeholder={t.owner.assignCourierPlaceholder}
                                  className="h-8 px-2.5 text-xs bg-[#FAF8F3] border border-[#1C1B18]/15 rounded w-44"
                                />
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  updateOrderStatus(ord.id, next, {
                                    courierName: courierVal.trim() || undefined,
                                    estimatedPrepMin: Number(prepVal) || undefined,
                                  })
                                }
                                className="px-4 py-2 text-xs font-semibold bg-[#2E4735] text-[#FAF8F3] rounded-md"
                              >
                                {t.owner.advanceStatus}: {t.orders.status[next] || next}
                              </button>
                            </>
                          )}
                        </div>
                      </div>

                      {isRejecting && (
                        <div className="pt-3 border-t border-[#1C1B18]/8 flex flex-wrap items-center gap-2">
                          <input
                            type="text"
                            value={rejectReason}
                            onChange={(e) => setRejectReason(e.target.value)}
                            placeholder={t.owner.rejectReasonPlaceholder}
                            className="flex-1 min-w-[200px] h-9 px-3 text-xs bg-[#FAF8F3] border border-[#1C1B18]/15 rounded-md"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateOrderStatus(ord.id, 'rejected', {
                                rejectionReason: rejectReason.trim() || 'Out of stock',
                              })
                            }
                            className="px-4 py-2 text-xs font-semibold bg-[#9B2C2C] text-[#FAF8F3] rounded-md"
                          >
                            {t.owner.confirmReject}
                          </button>
                          <button
                            type="button"
                            onClick={() => setRejectingOrderId(null)}
                            className="px-3 py-2 text-xs font-medium bg-[#F2EDE2] text-[#1C1B18] rounded-md"
                          >
                            {t.owner.cancel}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {tab === 'products' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-8 space-y-4">
                {editingProd && (
                  <form
                    onSubmit={handleSaveProductEdit}
                    className="bg-[#FFFFFF] border border-[#2E4735]/40 rounded-xl p-5 space-y-3 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-[#1C1B18]">
                        {t.owner.editTitle}: {pickLocalized(editingProd, lang)}
                      </h3>
                      <button
                        type="button"
                        onClick={() => setEditingProd(null)}
                        className="text-[#5C574D] hover:text-[#1C1B18]"
                      >
                        <XIcon className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        required
                        placeholder={t.owner.productNameAr}
                        value={editNameAr}
                        onChange={(e) => setEditNameAr(e.target.value)}
                        className="h-9 px-3 bg-[#FAF8F3] border border-[#1C1B18]/15 rounded-md"
                      />
                      <input
                        required
                        placeholder={t.owner.productNameEn}
                        value={editNameEn}
                        onChange={(e) => setEditNameEn(e.target.value)}
                        className="h-9 px-3 bg-[#FAF8F3] border border-[#1C1B18]/15 rounded-md"
                      />
                      <input
                        placeholder={t.owner.productNameKu}
                        value={editNameKu}
                        onChange={(e) => setEditNameKu(e.target.value)}
                        className="h-9 px-3 bg-[#FAF8F3] border border-[#1C1B18]/15 rounded-md"
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        required
                        type="number"
                        min={250}
                        step={250}
                        value={editPrice}
                        onChange={(e) => setEditPrice(e.target.value)}
                        className="h-9 px-3 bg-[#FAF8F3] border border-[#1C1B18]/15 rounded-md tabular-nums"
                      />
                      <input
                        required
                        type="number"
                        min={0}
                        value={editStock}
                        onChange={(e) => setEditStock(e.target.value)}
                        className="h-9 px-3 bg-[#FAF8F3] border border-[#1C1B18]/15 rounded-md tabular-nums"
                      />
                      <input
                        value={editUnit}
                        onChange={(e) => setEditUnit(e.target.value)}
                        placeholder={t.owner.unitLabel}
                        className="h-9 px-3 bg-[#FAF8F3] border border-[#1C1B18]/15 rounded-md"
                      />
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="px-4 py-2 bg-[#2E4735] text-[#FAF8F3] font-semibold rounded-md"
                      >
                        {t.owner.saveChanges}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingProd(null)}
                        className="px-4 py-2 bg-[#F2EDE2] text-[#1C1B18] font-medium rounded-md"
                      >
                        {t.owner.cancel}
                      </button>
                    </div>
                  </form>
                )}

                <div className="bg-[#FFFFFF] border border-[#1C1B18]/10 rounded-xl overflow-x-auto">
                  <table className="w-full text-xs text-start">
                    <thead className="bg-[#FAF8F3] border-b border-[#1C1B18]/10 text-[#5C574D]">
                      <tr>
                        <th className="p-3 text-start font-semibold">{t.owner.productCol}</th>
                        <th className="p-3 text-end font-semibold">{t.owner.priceIqd}</th>
                        <th className="p-3 text-end font-semibold">{t.owner.stockQty}</th>
                        <th className="p-3 text-center font-semibold">{t.owner.available}</th>
                        <th className="p-3 text-end font-semibold" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1C1B18]/8">
                      {data.products.map((prod) => (
                        <tr key={prod.id} className="hover:bg-[#FAF8F3]/60">
                          <td className="p-3 font-medium text-[#1C1B18]">
                            <div>{pickLocalized(prod, lang)}</div>
                            <div className="text-[11px] text-[#5C574D]">
                              {localizeUnitLabel(prod.unitLabel, lang)}
                            </div>
                          </td>
                          <td className="p-3 text-end tabular-nums font-semibold">
                            {formatIqd(prod.priceIqd, lang)}
                          </td>
                          <td className="p-3 text-end tabular-nums">{prod.stockQty}</td>
                          <td className="p-3 text-center">
                            <button
                              type="button"
                              onClick={() => handleToggleProduct(prod)}
                              className={`px-2.5 py-1 rounded text-[11px] font-semibold ${
                                prod.isAvailable
                                  ? 'bg-[#2E4735]/12 text-[#2E4735]'
                                  : 'bg-[#EFEAE0] text-[#5C574D]'
                              }`}
                            >
                              {prod.isAvailable ? t.owner.available : t.owner.unavailable}
                            </button>
                          </td>
                          <td className="p-3 text-end whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => startEditProduct(prod)}
                              aria-label={`${t.owner.editProduct} ${pickLocalized(prod, lang)}`}
                              className="p-1 text-[#5C574D] hover:text-[#2E4735] me-1"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(prod.id)}
                              aria-label={`${t.owner.deleteProduct} ${pickLocalized(prod, lang)}`}
                              className="p-1 text-[#5C574D] hover:text-[#9B2C2C]"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="lg:col-span-4 space-y-5">
                <form
                  onSubmit={handleAddProduct}
                  className="bg-[#FFFFFF] border border-[#1C1B18]/10 rounded-xl p-5 space-y-3"
                >
                  <h3 className="text-sm font-bold text-[#1C1B18]">{t.owner.addProduct}</h3>
                  <input
                    required
                    placeholder={t.owner.productNameAr}
                    value={prodNameAr}
                    onChange={(e) => setProdNameAr(e.target.value)}
                    className="w-full h-9 px-3 text-xs bg-[#FAF8F3] border border-[#1C1B18]/15 rounded-md"
                  />
                  <input
                    required
                    placeholder={t.owner.productNameEn}
                    value={prodNameEn}
                    onChange={(e) => setProdNameEn(e.target.value)}
                    className="w-full h-9 px-3 text-xs bg-[#FAF8F3] border border-[#1C1B18]/15 rounded-md"
                  />
                  <input
                    placeholder={t.owner.productNameKu}
                    value={prodNameKu}
                    onChange={(e) => setProdNameKu(e.target.value)}
                    className="w-full h-9 px-3 text-xs bg-[#FAF8F3] border border-[#1C1B18]/15 rounded-md"
                  />
                  <select
                    value={prodCat}
                    onChange={(e) => setProdCat(e.target.value)}
                    className="w-full h-9 px-3 text-xs bg-[#FAF8F3] border border-[#1C1B18]/15 rounded-md"
                  >
                    {data.categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {pickLocalized(c, lang)}
                      </option>
                    ))}
                  </select>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      required
                      type="number"
                      min={250}
                      step={250}
                      placeholder={t.owner.priceIqd}
                      value={prodPrice}
                      onChange={(e) => setProdPrice(e.target.value)}
                      className="w-full h-9 px-3 text-xs bg-[#FAF8F3] border border-[#1C1B18]/15 rounded-md tabular-nums"
                    />
                    <input
                      required
                      type="number"
                      min={0}
                      placeholder={t.owner.stockQty}
                      value={prodStock}
                      onChange={(e) => setProdStock(e.target.value)}
                      className="w-full h-9 px-3 text-xs bg-[#FAF8F3] border border-[#1C1B18]/15 rounded-md tabular-nums"
                    />
                  </div>
                  <input
                    placeholder={t.owner.unitLabel}
                    value={prodUnit}
                    onChange={(e) => setProdUnit(e.target.value)}
                    className="w-full h-9 px-3 text-xs bg-[#FAF8F3] border border-[#1C1B18]/15 rounded-md"
                  />
                  <button
                    type="submit"
                    className="w-full h-9 text-xs font-semibold bg-[#2E4735] text-[#FAF8F3] rounded-md"
                  >
                    {t.owner.addProduct}
                  </button>
                </form>

                <form
                  onSubmit={handleAddCategory}
                  className="bg-[#FFFFFF] border border-[#1C1B18]/10 rounded-xl p-5 space-y-3"
                >
                  <h3 className="text-sm font-bold text-[#1C1B18]">{t.owner.addCategory}</h3>
                  <input
                    required
                    placeholder={t.owner.productNameAr}
                    value={catNameAr}
                    onChange={(e) => setCatNameAr(e.target.value)}
                    className="w-full h-9 px-3 text-xs bg-[#FAF8F3] border border-[#1C1B18]/15 rounded-md"
                  />
                  <input
                    required
                    placeholder={t.owner.productNameEn}
                    value={catNameEn}
                    onChange={(e) => setCatNameEn(e.target.value)}
                    className="w-full h-9 px-3 text-xs bg-[#FAF8F3] border border-[#1C1B18]/15 rounded-md"
                  />
                  <input
                    placeholder={t.owner.productNameKu}
                    value={catNameKu}
                    onChange={(e) => setCatNameKu(e.target.value)}
                    className="w-full h-9 px-3 text-xs bg-[#FAF8F3] border border-[#1C1B18]/15 rounded-md"
                  />
                  <button
                    type="submit"
                    className="w-full h-9 text-xs font-semibold bg-[#1C1B18] text-[#FAF8F3] rounded-md"
                  >
                    {t.owner.addCategory}
                  </button>
                </form>
              </div>
            </div>
          )}

          {tab === 'settings' && (
            <form
              onSubmit={handleSaveSettings}
              className="max-w-xl bg-[#FFFFFF] border border-[#1C1B18]/10 rounded-xl p-6 space-y-4 text-xs"
            >
              <div>
                <label className="block font-medium text-[#5C574D] mb-1">
                  {t.owner.bakeryStatus}
                </label>
                <select
                  value={bakeryStatus}
                  onChange={(e) => setBakeryStatus(e.target.value as 'open' | 'closed' | 'paused')}
                  className="w-full h-10 px-3 bg-[#FAF8F3] border border-[#1C1B18]/15 rounded-md"
                >
                  <option value="open">{t.bakery.open}</option>
                  <option value="closed">{t.bakery.closed}</option>
                  <option value="paused">{t.bakery.paused}</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-[#5C574D] mb-1">
                    {t.owner.openingHours}
                  </label>
                  <input
                    dir="ltr"
                    value={hours}
                    onChange={(e) => setHours(e.target.value)}
                    className="w-full h-10 px-3 bg-[#FAF8F3] border border-[#1C1B18]/15 rounded-md tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#5C574D] mb-1">
                    {t.owner.prepMinutes}
                  </label>
                  <input
                    type="number"
                    value={prepMin}
                    onChange={(e) => setPrepMin(e.target.value)}
                    className="w-full h-10 px-3 bg-[#FAF8F3] border border-[#1C1B18]/15 rounded-md tabular-nums"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-[#5C574D] mb-1">
                    {t.owner.deliveryFee}
                  </label>
                  <input
                    type="number"
                    value={deliveryFee}
                    onChange={(e) => setDeliveryFee(e.target.value)}
                    className="w-full h-10 px-3 bg-[#FAF8F3] border border-[#1C1B18]/15 rounded-md tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-medium text-[#5C574D] mb-1">
                    {t.owner.minOrder}
                  </label>
                  <input
                    type="number"
                    value={minOrder}
                    onChange={(e) => setMinOrder(e.target.value)}
                    className="w-full h-10 px-3 bg-[#FAF8F3] border border-[#1C1B18]/15 rounded-md tabular-nums"
                  />
                </div>
              </div>
              <div className="flex flex-col gap-2 pt-1">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={pickupEnabled}
                    onChange={(e) => setPickupEnabled(e.target.checked)}
                  />
                  {t.owner.pickupToggle}
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={deliveryEnabled}
                    onChange={(e) => setDeliveryEnabled(e.target.checked)}
                  />
                  {t.owner.deliveryToggle}
                </label>
              </div>
              <button
                type="submit"
                className="px-6 py-2.5 text-xs font-semibold bg-[#2E4735] text-[#FAF8F3] rounded-md"
              >
                {t.owner.saveChanges}
              </button>
            </form>
          )}

          {tab === 'ai' && data.forecast && (
            <div className="space-y-6">
              <div className="p-4 bg-[#F2EDE2] rounded-xl text-xs text-[#5C574D] flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-bold text-sm text-[#1C1B18]">{t.owner.aiHeading}</p>
                  <p className="mt-1">{t.owner.aiDemoBanner}</p>
                  <p className="mt-1 text-[#7A4B2A] font-medium tabular-nums">
                    {t.owner.aiPeakHours}: {data.forecast.peakHours.join(' · ')}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={aiBusy}
                  onClick={handleRunAiInsights}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#2E4735] text-[#FAF8F3] hover:bg-[#223527] rounded-lg whitespace-nowrap"
                >
                  <Sparkles className="w-4 h-4" />
                  {aiBusy ? t.owner.aiGenerating : t.owner.aiRunGemini}
                </button>
              </div>

              {aiError && (
                <p className="p-3 bg-[#9B2C2C]/10 text-[#9B2C2C] text-xs rounded-lg">{aiError}</p>
              )}

              {aiBrief && (
                <div className="bg-[#FFFFFF] border border-[#2E4735]/30 rounded-xl p-6 space-y-3 text-sm">
                  <p className="font-bold text-[#1C1B18]">{aiBrief.summary}</p>
                  <ul className="list-disc ps-5 space-y-1 text-xs text-[#5C574D]">
                    {aiBrief.recommendations.map((rec, i) => (
                      <li key={i}>{rec}</li>
                    ))}
                  </ul>
                  <p className="text-xs text-[#2E4735]">
                    <strong>{t.owner.aiPeakHours}:</strong> {aiBrief.peakHourTip}
                  </p>
                  <p className="text-xs text-[#7A4B2A]">{aiBrief.wasteReductionTip}</p>
                </div>
              )}

              <div className="bg-[#FFFFFF] border border-[#1C1B18]/10 rounded-xl overflow-x-auto">
                <table className="w-full text-xs text-start">
                  <thead className="bg-[#FAF8F3] border-b border-[#1C1B18]/10 text-[#5C574D]">
                    <tr>
                      <th className="p-3 text-start font-semibold">{t.owner.productCol}</th>
                      <th className="p-3 text-end font-semibold">{t.owner.stockQty}</th>
                      <th className="p-3 text-end font-semibold">{t.owner.aiPredicted}</th>
                      <th className="p-3 text-end font-semibold">{t.owner.aiRecommendedBake}</th>
                      <th className="p-3 text-center font-semibold">{t.owner.bakeryStatus}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1C1B18]/8">
                    {data.forecast.items.map((item) => (
                      <tr key={item.productId}>
                        <td className="p-3 font-medium text-[#1C1B18]">
                          {pickLocalized(item, lang)}
                        </td>
                        <td className="p-3 text-end tabular-nums">{item.currentStock}</td>
                        <td className="p-3 text-end tabular-nums font-semibold">
                          {item.predictedDemand}
                        </td>
                        <td className="p-3 text-end tabular-nums font-bold text-[#2E4735]">
                          +{item.recommendedBake}
                        </td>
                        <td className="p-3 text-center font-semibold">
                          {item.status === 'stockout_risk' ? (
                            <span className="text-[#9B2C2C]">{t.owner.aiStockoutRisk}</span>
                          ) : item.status === 'surplus_risk' ? (
                            <span className="text-[#7A4B2A]">{t.owner.aiSurplusRisk}</span>
                          ) : (
                            <span className="text-[#2E4735]">{t.owner.aiBalanced}</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      ) : null}
    </div>
  );
}
