import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './lib/firebase';
import { TRANSLATIONS, pickLocalized } from './i18n/translations';
import { localizePersonName } from './i18n/localizeData';
import type { SupportedLang } from './utils/bakeryLogic';
import type {
  AppView,
  Bakery,
  BakeryDetailPayload,
  CartLine,
  Category,
  Governorate,
  Order,
  Product,
  RealMapBakery,
  UserProfile,
} from './types';
import { Header } from './components/Header';
import { CustomerHome } from './components/CustomerHome';
import { BakeryDetail } from './components/BakeryDetail';
import { CartDrawer } from './components/CartDrawer';
import { OrdersView } from './components/OrdersView';
import { OwnerDashboard } from './components/OwnerDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { AuthModal } from './components/AuthModal';
import { IraqMap } from './components/IraqMap';
import { PWAInstallButton, OfflineBanner } from './components/PWAInstallButton';
import { LegalModal, type LegalTab } from './components/LegalModal';
import { LaunchSplash } from './components/LaunchSplash';

export default function App() {
  const [lang, setLangState] = useState<SupportedLang>(() => {
    const saved = typeof window !== 'undefined' ? window.localStorage.getItem('samoonti_lang') : null;
    return saved === 'en' || saved === 'ku' || saved === 'ar' ? saved : 'ar';
  });
  const [view, setView] = useState<AppView>('home');

  const [governorates, setGovernorates] = useState<Governorate[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [bakeries, setBakeries] = useState<Bakery[]>([]);
  const [realBakeries, setRealBakeries] = useState<RealMapBakery[]>([]);
  const [showRealBakeries, setShowRealBakeries] = useState(true);
  const [loadingRealBakeries, setLoadingRealBakeries] = useState(false);
  const [popularProducts, setPopularProducts] = useState<Product[]>([]);
  const [selectedGov, setSelectedGov] = useState<string>('all');
  const [selectedCat, setSelectedCat] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [openOnly, setOpenOnly] = useState(false);
  const [deliveryOnly, setDeliveryOnly] = useState(false);
  const [pickupOnly, setPickupOnly] = useState(false);
  const [sortBy, setSortBy] = useState('smart');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeBakeryDetail, setActiveBakeryDetail] = useState<BakeryDetailPayload | null>(null);
  const [recentBakeryIds, setRecentBakeryIds] = useState<number[]>([]);

  // Auth held strictly in React memory (never raw tokens in localStorage)
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  // Cart & Orders (cart persisted safely in localStorage across refreshes)
  const [cart, setCart] = useState<CartLine[]>(() => {
    try {
      const saved = typeof window !== 'undefined' ? window.localStorage.getItem('samoonti_cart') : null;
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [switchConflict, setSwitchConflict] = useState<{
    product: Product;
    bakery: Bakery;
    qty: number;
  } | null>(null);
  const [myOrders, setMyOrders] = useState<Order[]>([]);
  const [toast, setToast] = useState('');
  const [legalTab, setLegalTab] = useState<LegalTab | null>(null);
  const prevOrderStatusRef = useRef<Map<number, string>>(new Map());

  const t = TRANSLATIONS[lang];

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 3200);
  }, []);

  // Sync HTML lang + dir attribute + document title for full RTL/LTR support
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'en' ? 'ltr' : 'rtl';
    document.title = TRANSLATIONS[lang].pageTitle;
    window.localStorage.setItem('samoonti_lang', lang);
  }, [lang]);

  useEffect(() => {
    try {
      window.localStorage.setItem('samoonti_cart', JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  // Listen for active Firebase Auth sessions seamlessly
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) return;
      try {
        const idToken = await fbUser.getIdToken();
        const res = await fetch('/api/auth/me', {
          headers: { Authorization: `Bearer ${idToken}` },
        });
        if (res.ok) {
          const data = await res.json();
          setToken(idToken);
          setUser(data.user);
        }
      } catch {
        // ignore passive sync failure
      }
    });
    return () => unsub();
  }, []);

  const loadMeta = useCallback(async () => {
    const res = await fetch('/api/meta');
    if (res.ok) {
      const data = await res.json();
      setGovernorates(data.governorates ?? []);
      setCategories(data.categories ?? []);
    }
  }, []);

  const loadBakeries = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const activeGov = governorates.find((g) => g.id === selectedGov);
      const params = new URLSearchParams();
      if (selectedGov !== 'all') params.set('governorate', selectedGov);
      if (selectedCat !== 'all') params.set('category', selectedCat);
      if (searchQuery.trim()) params.set('search', searchQuery.trim());
      if (openOnly) params.set('openOnly', 'true');
      if (deliveryOnly) params.set('deliveryOnly', 'true');
      if (pickupOnly) params.set('pickupOnly', 'true');
      params.set('sort', sortBy);
      if (activeGov) {
        params.set('lat', String(activeGov.lat));
        params.set('lng', String(activeGov.lng));
      }
      const res = await fetch(`/api/bakeries?${params.toString()}`);
      if (!res.ok) throw new Error('Failed to load bakeries');
      const data = await res.json();
      setBakeries(data.bakeries ?? []);
      setPopularProducts(data.popularProducts ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error');
    } finally {
      setLoading(false);
    }
  }, [selectedGov, selectedCat, searchQuery, openOnly, deliveryOnly, pickupOnly, sortBy, governorates]);

  const loadOrders = useCallback(async () => {
    if (!token) {
      setMyOrders([]);
      prevOrderStatusRef.current = new Map();
      return;
    }
    const res = await fetch('/api/orders/mine', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const data = await res.json();
      const nextOrders: Order[] = data.orders ?? [];
      const prevMap = prevOrderStatusRef.current;
      if (prevMap.size > 0) {
        for (const o of nextOrders) {
          const oldStatus = prevMap.get(o.id);
          if (oldStatus && oldStatus !== o.status) {
            const label = t.orders.status[o.status] || o.status;
            showToast(`${t.orders.statusUpdatedToast} · ${o.orderNumber}: ${label}`);
            break;
          }
        }
      }
      const nextMap = new Map<number, string>();
      for (const o of nextOrders) nextMap.set(o.id, o.status);
      prevOrderStatusRef.current = nextMap;
      setMyOrders(nextOrders);
    }
  }, [token, showToast, t.orders.status, t.orders.statusUpdatedToast]);

  useEffect(() => {
    loadMeta();
  }, [loadMeta]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadBakeries();
    }, 120);
    return () => window.clearTimeout(timer);
  }, [loadBakeries]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  // Fetch real Iraqi bakeries from OpenStreetMap when viewing the map
  useEffect(() => {
    if (view !== 'map' || !showRealBakeries) return;
    let cancelled = false;
    setLoadingRealBakeries(true);
    const params = new URLSearchParams({ governorate: selectedGov, lang });
    fetch(`/api/map/real-bakeries?${params.toString()}`)
      .then((r) => (r.ok ? r.json() : { bakeries: [] }))
      .then((data) => {
        if (!cancelled) setRealBakeries(Array.isArray(data.bakeries) ? data.bakeries : []);
      })
      .catch(() => {
        if (!cancelled) setRealBakeries([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingRealBakeries(false);
      });
    return () => {
      cancelled = true;
    };
  }, [view, selectedGov, lang, showRealBakeries]);

  // Live polling for active orders so customers immediately see status updates
  const hasActiveOrders = myOrders.some(
    (o) => !['completed', 'delivered', 'rejected'].includes(o.status),
  );
  useEffect(() => {
    if (!token || !hasActiveOrders) return;
    const id = window.setInterval(() => {
      loadOrders();
    }, 15_000);
    return () => window.clearInterval(id);
  }, [token, hasActiveOrders, loadOrders]);

  const handleReorder = async (order: Order) => {
    try {
      const res = await fetch(`/api/bakeries/${order.bakeryId}`);
      if (!res.ok) {
        showToast(t.orders.reorderUnavailable);
        return;
      }
      const detail: BakeryDetailPayload = await res.json();
      const lines: CartLine[] = [];
      for (const item of order.items) {
        const prod = detail.products.find((p) => p.id === item.productId && p.isAvailable && p.stockQty > 0);
        if (prod) {
          lines.push({
            product: prod,
            bakeryId: detail.bakery.id,
            bakeryNameAr: detail.bakery.nameAr,
            bakeryNameEn: detail.bakery.nameEn,
            bakeryNameKu: detail.bakery.nameKu,
            deliveryFeeIqd: detail.bakery.deliveryFeeIqd,
            minOrderIqd: detail.bakery.minOrderIqd,
            deliveryEnabled: detail.bakery.deliveryEnabled,
            pickupEnabled: detail.bakery.pickupEnabled,
            quantity: Math.min(prod.stockQty, Math.max(1, item.quantity)),
          });
        }
      }
      if (lines.length === 0) {
        showToast(t.orders.reorderUnavailable);
        return;
      }
      setCart(lines);
      setCartOpen(true);
      showToast(t.orders.reorderAdded);
    } catch {
      showToast(t.orders.reorderUnavailable);
    }
  };

  const openBakery = async (bakeryId: number) => {
    try {
      const res = await fetch(`/api/bakeries/${bakeryId}`);
      if (!res.ok) return;
      const data: BakeryDetailPayload = await res.json();
      setActiveBakeryDetail(data);
      setView('bakery');
      setRecentBakeryIds((prev) => [bakeryId, ...prev.filter((x) => x !== bakeryId)].slice(0, 4));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      showToast(t.sections.errorTitle);
    }
  };

  const addProductToCart = (product: Product, bakery: Bakery, qty = 1) => {
    if (cart.length > 0 && cart[0].bakeryId !== bakery.id) {
      setSwitchConflict({ product, bakery, qty });
      return;
    }
    setCart((prev) => {
      const existing = prev.find((l) => l.product.id === product.id);
      if (existing) {
        return prev.map((l) =>
          l.product.id === product.id
            ? { ...l, quantity: Math.min(product.stockQty || 50, l.quantity + qty) }
            : l,
        );
      }
      return [
        ...prev,
        {
          product,
          bakeryId: bakery.id,
          bakeryNameAr: bakery.nameAr,
          bakeryNameEn: bakery.nameEn,
          bakeryNameKu: bakery.nameKu,
          deliveryFeeIqd: bakery.deliveryFeeIqd,
          minOrderIqd: bakery.minOrderIqd,
          deliveryEnabled: bakery.deliveryEnabled,
          pickupEnabled: bakery.pickupEnabled,
          quantity: qty,
        },
      ];
    });
    showToast(`${t.bakery.addToCart}: ${pickLocalized(product, lang)}`);
  };

  const handleQuickAdd = (product: Product) => {
    const b = bakeries.find((bk) => bk.id === product.bakeryId);
    if (b) {
      addProductToCart(product, b, 1);
    } else {
      openBakery(product.bakeryId);
    }
  };

  const startQuickDemo = async (role: 'customer' | 'bakery_owner' | 'admin') => {
    const res = await fetch('/api/auth/demo-session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role }),
    });
    if (res.ok) {
      const data = await res.json();
      setToken(data.token);
      setUser(data.user);
      showToast(`${t.auth.demoRoleTag}: ${localizePersonName(data.user.fullName, lang)}`);
    }
  };

  const cartCount = cart.reduce((sum, l) => sum + l.quantity, 0);
  const mapGov = governorates.find((g) => g.id === selectedGov) ?? governorates[0];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F3] text-[#1C1B18]">
      <LaunchSplash lang={lang} />
      <Header
        view={view}
        setView={(v) => {
          setView(v);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        lang={lang}
        setLang={(nextLang) => {
          setLangState(nextLang);
          if (token) {
            fetch('/api/auth/preferences', {
              method: 'PATCH',
              headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
              body: JSON.stringify({ preferredLanguage: nextLang }),
            }).catch(() => {});
          }
        }}
        t={t}
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
        onOpenAuth={() => setAuthModalOpen(true)}
        user={user}
      />

      <main className="flex-1">
        {view === 'home' && (
          <CustomerHome
            lang={lang}
            t={t}
            governorates={governorates}
            categories={categories}
            bakeries={bakeries}
            popularProducts={popularProducts}
            selectedGov={selectedGov}
            setSelectedGov={setSelectedGov}
            selectedCat={selectedCat}
            setSelectedCat={setSelectedCat}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            openOnly={openOnly}
            setOpenOnly={setOpenOnly}
            deliveryOnly={deliveryOnly}
            setDeliveryOnly={setDeliveryOnly}
            pickupOnly={pickupOnly}
            setPickupOnly={setPickupOnly}
            sortBy={sortBy}
            setSortBy={setSortBy}
            loading={loading}
            error={error}
            onRetry={loadBakeries}
            onOpenBakery={openBakery}
            onOpenMap={() => setView('map')}
            onQuickAddProduct={handleQuickAdd}
            onResetFilters={() => {
              setSelectedGov('all');
              setSelectedCat('all');
              setSearchQuery('');
              setOpenOnly(false);
              setDeliveryOnly(false);
              setPickupOnly(false);
              setSortBy('smart');
            }}
            recentBakeryIds={recentBakeryIds}
            activeOrdersCount={
              myOrders.filter((o) => !['completed', 'delivered', 'rejected'].includes(o.status))
                .length
            }
            onOpenOrders={() => setView('orders')}
          />
        )}

        {view === 'bakery' && activeBakeryDetail && (
          <BakeryDetail
            detail={activeBakeryDetail}
            lang={lang}
            t={t}
            user={user}
            token={token}
            onBack={() => setView('home')}
            onAddToCart={(prod, qty) => addProductToCart(prod, activeBakeryDetail.bakery, qty)}
            onReviewAdded={() => openBakery(activeBakeryDetail.bakery.id)}
            onRequireAuth={() => setAuthModalOpen(true)}
            onNotify={showToast}
          />
        )}

        {view === 'map' && (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1B18]">{t.map.title}</h1>
                <p className="text-sm text-[#5C574D] mt-1">{t.map.subtitle}</p>
              </div>
              <div className="flex flex-wrap items-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowRealBakeries((v) => !v)}
                  className={`h-10 px-3.5 text-xs font-semibold rounded-md border transition-colors whitespace-nowrap ${
                    showRealBakeries
                      ? 'bg-[#B88B44]/15 border-[#B88B44] text-[#7A4B2A]'
                      : 'bg-[#FFFFFF] border-[#1C1B18]/15 text-[#5C574D]'
                  }`}
                >
                  {loadingRealBakeries
                    ? lang === 'en'
                      ? 'Loading real bakeries...'
                      : lang === 'ku'
                        ? 'بارکردنی نانەواخانە ڕاستەقینەکان...'
                        : 'جارٍ تحميل المخابز الحقيقية...'
                    : lang === 'en'
                      ? `${showRealBakeries ? 'Hide' : 'Show'} real bakeries (${realBakeries.length})`
                      : lang === 'ku'
                        ? `${showRealBakeries ? 'شاردنەوەی' : 'پیشاندانی'} نانەواخانە ڕاستەقینەکان (${realBakeries.length})`
                        : `${showRealBakeries ? 'إخفاء' : 'إظهار'} المخابز الحقيقية (${realBakeries.length})`}
                </button>
                <div className="sm:w-52">
                  <label className="block text-xs font-medium text-[#5C574D] mb-1">
                    {t.map.governorateFocus}
                  </label>
                  <select
                    value={selectedGov}
                    onChange={(e) => setSelectedGov(e.target.value)}
                    className="w-full h-10 px-3 text-xs font-medium bg-[#FFFFFF] border border-[#1C1B18]/15 rounded-md"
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
            </div>
            <IraqMap
              centerLat={mapGov?.lat ?? 33.3152}
              centerLng={mapGov?.lng ?? 44.3661}
              zoom={selectedGov === 'all' ? 6 : 12}
              bakeries={bakeries}
              realBakeries={showRealBakeries ? realBakeries : []}
              governorates={governorates}
              lang={lang}
              t={t}
              onSelectBakery={openBakery}
              onSelectGovernorate={(govId) => setSelectedGov(govId)}
              onNotify={showToast}
              heightClass="h-[520px]"
            />
          </section>
        )}

        {view === 'orders' && (
          <OrdersView
            orders={myOrders}
            lang={lang}
            t={t}
            user={user}
            token={token}
            onRequireAuth={() => setAuthModalOpen(true)}
            onRefresh={loadOrders}
            onReorder={handleReorder}
            onNotify={showToast}
          />
        )}

        {view === 'owner' && (
          <OwnerDashboard
            lang={lang}
            t={t}
            user={user}
            token={token}
            governorates={governorates}
            onQuickDemoOwner={() => startQuickDemo('bakery_owner')}
            onDataChanged={() => {
              loadMeta();
              loadBakeries();
            }}
          />
        )}

        {view === 'admin' && (
          <AdminDashboard
            lang={lang}
            t={t}
            user={user}
            token={token}
            onQuickDemoAdmin={() => startQuickDemo('admin')}
            onDataChanged={() => {
              loadMeta();
              loadBakeries();
            }}
          />
        )}
      </main>

      <footer className="border-t border-[#1C1B18]/10 bg-[#F2EDE2]/60 pb-20 lg:pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs text-[#5C574D]">
          <div className="space-y-2">
            <p className="font-bold text-[#1C1B18]">
              {t.brandName} · {t.tagline}
            </p>
            <p>{t.footer.mission}</p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setLegalTab('privacy')}
                className="text-[#2E4735] hover:underline font-medium"
              >
                {t.footer.privacy}
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => setLegalTab('terms')}
                className="text-[#2E4735] hover:underline font-medium"
              >
                {t.footer.terms}
              </button>
              <PWAInstallButton lang={lang} />
            </div>
          </div>
          <div className="md:text-end space-y-1">
            <p>{t.footer.copyright}</p>
            <p className="text-[11px]">{t.footer.demoDisclaimer}</p>
          </div>
        </div>
      </footer>

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        lang={lang}
        t={t}
        cart={cart}
        user={user}
        token={token}
        onUpdateQty={(productId, qty) => {
          if (qty <= 0) {
            setCart((prev) => prev.filter((l) => l.product.id !== productId));
            return;
          }
          setCart((prev) =>
            prev.map((l) => (l.product.id === productId ? { ...l, quantity: qty } : l)),
          );
        }}
        onRemove={(productId) => setCart((prev) => prev.filter((l) => l.product.id !== productId))}
        onClearCart={() => setCart([])}
        onOrderCreated={() => {
          loadOrders();
          loadBakeries();
          setView('orders');
        }}
        onRequireAuth={() => setAuthModalOpen(true)}
      />

      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        lang={lang}
        t={t}
        user={user}
        token={token}
        governorates={governorates}
        onAuthSuccess={(tok, usr) => {
          setToken(tok);
          setUser(usr);
        }}
        onUserUpdated={(usr) => setUser(usr)}
        onSignOut={() => {
          setToken(null);
          setUser(null);
          setMyOrders([]);
        }}
        governorateId={selectedGov === 'all' ? 'baghdad' : selectedGov}
      />

      {/* Single-Bakery Cart Conflict Confirmation Modal */}
      {switchConflict && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1B18]/45 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm bg-[#FAF8F3] border border-[#1C1B18]/10 rounded-xl p-6 space-y-4 shadow-xl">
            <h3 className="text-base font-bold text-[#1C1B18]">{t.cart.title}</h3>
            <p className="text-xs text-[#5C574D] leading-relaxed">{t.cart.singleBakeryNotice}</p>
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setSwitchConflict(null)}
                className="px-4 py-2 text-xs font-medium bg-[#F2EDE2] text-[#1C1B18] rounded-md"
              >
                {t.auth.close}
              </button>
              <button
                type="button"
                onClick={() => {
                  const { product, bakery, qty } = switchConflict;
                  setCart([
                    {
                      product,
                      bakeryId: bakery.id,
                      bakeryNameAr: bakery.nameAr,
                      bakeryNameEn: bakery.nameEn,
                      bakeryNameKu: bakery.nameKu,
                      deliveryFeeIqd: bakery.deliveryFeeIqd,
                      minOrderIqd: bakery.minOrderIqd,
                      deliveryEnabled: bakery.deliveryEnabled,
                      pickupEnabled: bakery.pickupEnabled,
                      quantity: qty,
                    },
                  ]);
                  setSwitchConflict(null);
                  showToast(`${t.bakery.addToCart}: ${pickLocalized(product, lang)}`);
                }}
                className="px-4 py-2 text-xs font-semibold bg-[#2E4735] text-[#FAF8F3] rounded-md"
              >
                {t.cart.clearAndAdd}
              </button>
            </div>
          </div>
        </div>
      )}

      <LegalModal
        openTab={legalTab}
        onChangeTab={setLegalTab}
        onClose={() => setLegalTab(null)}
        lang={lang}
      />

      <OfflineBanner lang={lang} />

      {/* Subtle Toast Feedback */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-16 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 bg-[#1C1B18] text-[#FAF8F3] text-xs font-semibold rounded-lg shadow-lg animate-fade-up whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
