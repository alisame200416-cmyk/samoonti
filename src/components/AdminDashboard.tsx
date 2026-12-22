import { useEffect, useState, type FormEvent } from 'react';
import type { Bakery, Category, Governorate, UserProfile } from '../types';
import type { SupportedLang } from '../utils/bakeryLogic';
import { formatIqd } from '../utils/bakeryLogic';
import { pickLocalized, type TranslationDict } from '../i18n/translations';
import {
  localizeAuditAction,
  localizeAuditDetails,
  localizeComplaintText,
  localizeEntityType,
  localizePersonName,
  localizePlace,
  localizeRole,
} from '../i18n/localizeData';

interface AdminDashboardProps {
  lang: SupportedLang;
  t: TranslationDict;
  user: UserProfile | null;
  token: string | null;
  onQuickDemoAdmin: () => void;
  onDataChanged: () => void;
}

interface AdminData {
  stats: {
    totalUsers: number;
    totalBakeries: number;
    pendingApprovals: number;
    totalOrders: number;
    grossVolumeIqd: number;
    openComplaints: number;
  };
  users: Array<{
    id: number;
    email: string;
    fullName: string;
    role: string;
    governorateId: string | null;
    isDemo: boolean;
    createdAt: string;
  }>;
  bakeries: Bakery[];
  orders: Array<{
    id: number;
    orderNumber: string;
    customerName: string;
    bakeryNameAr?: string;
    bakeryNameEn?: string;
    bakeryNameKu?: string;
    status: string;
    totalIqd: number;
    fulfillmentType: string;
    createdAt: string;
  }>;
  governorates: Governorate[];
  categories: Category[];
  complaints: Array<{
    id: number;
    subject: string;
    details: string;
    status: string;
    createdAt: string;
  }>;
  auditLogs: Array<{
    id: number;
    actorEmail: string;
    action: string;
    entityType: string;
    entityId: string;
    details: string;
    createdAt: string;
  }>;
}

export function AdminDashboard({
  lang,
  t,
  user,
  token,
  onQuickDemoAdmin,
  onDataChanged,
}: AdminDashboardProps) {
  const [tab, setTab] = useState<
    'overview' | 'bakeries' | 'users' | 'orders' | 'categories' | 'governorates' | 'complaints' | 'audit'
  >('overview');
  const [data, setData] = useState<AdminData | null>(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState('');
  const [feeInputs, setFeeInputs] = useState<Record<string, string>>({});

  // New platform category form
  const [catAr, setCatAr] = useState('');
  const [catEn, setCatEn] = useState('');
  const [catKu, setCatKu] = useState('');

  const isAdmin = user?.role === 'admin';

  async function loadAdmin() {
    if (!token || !isAdmin) return;
    setLoading(true);
    try {
      const res = await fetch('/api/admin/overview', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const json: AdminData = await res.json();
        setData(json);
        const fees: Record<string, string> = {};
        for (const g of json.governorates) fees[g.id] = String(g.deliveryBaseFeeIqd);
        setFeeInputs(fees);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAdmin();
  }, [token, isAdmin]);

  if (!isAdmin) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#1C1B18]">{t.admin.title}</h1>
        <p className="text-sm text-[#5C574D]">{t.admin.restricted}</p>
        <button
          type="button"
          onClick={onQuickDemoAdmin}
          className="px-6 py-2.5 text-sm font-semibold bg-[#2E4735] text-[#FAF8F3] rounded-lg"
        >
          {t.admin.switchToAdminDemo}
        </button>
      </div>
    );
  }

  async function updateBakery(id: number, payload: { approvalStatus?: string; isVerified?: boolean }) {
    if (!token) return;
    setNotice('');
    await fetch(`/api/admin/bakeries/${id}/approval`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    });
    setNotice(t.owner.savedNotice);
    await loadAdmin();
    onDataChanged();
  }

  async function toggleGov(g: Governorate) {
    if (!token) return;
    setNotice('');
    await fetch(`/api/admin/governorates/${g.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ isActive: !g.isActive }),
    });
    setNotice(t.owner.savedNotice);
    await loadAdmin();
    onDataChanged();
  }

  async function saveGovFee(g: Governorate) {
    if (!token) return;
    const fee = Math.max(0, Number(feeInputs[g.id] ?? g.deliveryBaseFeeIqd));
    setNotice('');
    const res = await fetch(`/api/admin/governorates/${g.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ deliveryBaseFeeIqd: fee }),
    });
    if (res.ok) {
      setNotice(t.admin.feeSaved);
      await loadAdmin();
      onDataChanged();
    }
  }

  async function resolveComplaint(id: number, status: 'in_review' | 'resolved') {
    if (!token) return;
    setNotice('');
    await fetch(`/api/admin/complaints/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status }),
    });
    setNotice(t.owner.savedNotice);
    await loadAdmin();
  }

  async function handleAddCategory(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    setNotice('');
    const res = await fetch('/api/admin/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        nameAr: catAr,
        nameEn: catEn,
        nameKu: catKu || undefined,
      }),
    });
    if (res.ok) {
      setCatAr('');
      setCatEn('');
      setCatKu('');
      setNotice(t.admin.catAdded);
      await loadAdmin();
      onDataChanged();
    }
  }

  const tabs: Array<{ id: typeof tab; label: string }> = [
    { id: 'overview', label: t.admin.overviewTab },
    { id: 'bakeries', label: `${t.admin.bakeriesTab} (${data?.stats.pendingApprovals ?? 0})` },
    { id: 'users', label: `${t.admin.usersTab} (${data?.stats.totalUsers ?? 0})` },
    { id: 'orders', label: `${t.admin.ordersTab} (${data?.stats.totalOrders ?? 0})` },
    { id: 'categories', label: t.admin.categoriesTab },
    { id: 'governorates', label: t.admin.governoratesTab },
    { id: 'complaints', label: `${t.admin.complaintsTab} (${data?.stats.openComplaints ?? 0})` },
    { id: 'audit', label: t.admin.auditTab },
  ];

  const q = search.trim().toLowerCase();
  const govName = (govId: string | null) => {
    const g = data?.governorates.find((x) => x.id === govId);
    return g ? pickLocalized(g, lang) : govId || '—';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#1C1B18]">{t.admin.title}</h1>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t.admin.searchPlaceholder}
          className="h-9 px-3 text-xs bg-[#FFFFFF] border border-[#1C1B18]/15 rounded-md w-56"
        />
      </div>

      <div className="flex items-center gap-1 p-1 bg-[#F2EDE2] rounded-lg overflow-x-auto w-fit max-w-full">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md whitespace-nowrap shrink-0 transition-colors ${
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

      {loading && !data ? (
        <p className="text-sm text-[#5C574D]">{t.sections.loading}</p>
      ) : data ? (
        <>
          {tab === 'overview' && (
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              {[
                { label: t.admin.totalUsers, value: data.stats.totalUsers },
                { label: t.admin.totalBakeries, value: data.stats.totalBakeries },
                { label: t.admin.pendingApprovals, value: data.stats.pendingApprovals },
                { label: t.admin.totalOrders, value: data.stats.totalOrders },
                { label: t.admin.grossVolume, value: formatIqd(data.stats.grossVolumeIqd, lang) },
              ].map((s, i) => (
                <div
                  key={i}
                  className="bg-[#FFFFFF] border border-[#1C1B18]/10 rounded-xl p-5"
                >
                  <p className="text-xs text-[#5C574D]">{s.label}</p>
                  <p className="text-2xl font-bold tabular-nums text-[#1C1B18] mt-1">{s.value}</p>
                </div>
              ))}
            </div>
          )}

          {tab === 'bakeries' && (
            <div className="bg-[#FFFFFF] border border-[#1C1B18]/10 rounded-xl overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-[#FAF8F3] border-b border-[#1C1B18]/10 text-[#5C574D]">
                  <tr>
                    <th className="p-3 text-start font-semibold">{t.admin.colBakery}</th>
                    <th className="p-3 text-start font-semibold">{t.admin.colGovernorate}</th>
                    <th className="p-3 text-center font-semibold">{t.admin.colStatus}</th>
                    <th className="p-3 text-end font-semibold" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1C1B18]/8">
                  {data.bakeries
                    .filter((b) =>
                      !q ? true : `${b.nameAr} ${b.nameEn} ${b.city}`.toLowerCase().includes(q),
                    )
                    .map((b) => (
                      <tr key={b.id}>
                        <td className="p-3 font-semibold text-[#1C1B18]">
                          {pickLocalized(b, lang)}
                        </td>
                        <td className="p-3 text-[#5C574D]">
                          {localizePlace(b.city, lang)} · {localizePlace(b.neighborhood, lang)}
                        </td>
                        <td className="p-3 text-center font-medium">
                          {b.approvalStatus === 'approved'
                            ? t.admin.approved
                            : b.approvalStatus === 'rejected'
                              ? t.admin.rejected
                              : t.admin.pending}{' '}
                          {b.isVerified ? `· ${t.admin.verified}` : ''}
                        </td>
                        <td className="p-3 text-end space-x-2 space-x-reverse whitespace-nowrap">
                          {b.approvalStatus !== 'approved' && (
                            <button
                              type="button"
                              onClick={() =>
                                updateBakery(b.id, { approvalStatus: 'approved', isVerified: true })
                              }
                              className="px-3 py-1 bg-[#2E4735] text-[#FAF8F3] rounded font-semibold"
                            >
                              {t.admin.approve}
                            </button>
                          )}
                          {b.approvalStatus !== 'rejected' && (
                            <button
                              type="button"
                              onClick={() => updateBakery(b.id, { approvalStatus: 'rejected' })}
                              className="px-3 py-1 bg-[#9B2C2C]/10 text-[#9B2C2C] rounded font-semibold"
                            >
                              {t.admin.reject}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => updateBakery(b.id, { isVerified: !b.isVerified })}
                            className="px-3 py-1 bg-[#F2EDE2] text-[#1C1B18] rounded font-semibold"
                          >
                            {b.isVerified ? t.admin.unverify : t.admin.verify}
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'users' && (
            <div className="bg-[#FFFFFF] border border-[#1C1B18]/10 rounded-xl overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-[#FAF8F3] border-b border-[#1C1B18]/10 text-[#5C574D]">
                  <tr>
                    <th className="p-3 text-start font-semibold">{t.cart.customerName}</th>
                    <th className="p-3 text-start font-semibold">{t.admin.colEmail}</th>
                    <th className="p-3 text-start font-semibold">{t.admin.colRole}</th>
                    <th className="p-3 text-start font-semibold">{t.admin.colGovernorate}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1C1B18]/8">
                  {data.users
                    .filter((u) =>
                      !q ? true : `${u.fullName} ${u.email} ${u.role}`.toLowerCase().includes(q),
                    )
                    .map((u) => (
                      <tr key={u.id}>
                        <td className="p-3 font-semibold text-[#1C1B18]">
                          {localizePersonName(u.fullName, lang)}
                        </td>
                        <td className="p-3 text-[#5C574D]" dir="ltr">
                          {u.email}
                        </td>
                        <td className="p-3 text-[#2E4735] font-medium">
                          {localizeRole(u.role, lang)}
                        </td>
                        <td className="p-3 text-[#5C574D]">{govName(u.governorateId)}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'orders' && (
            <div className="bg-[#FFFFFF] border border-[#1C1B18]/10 rounded-xl overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-[#FAF8F3] border-b border-[#1C1B18]/10 text-[#5C574D]">
                  <tr>
                    <th className="p-3 text-start font-semibold">{t.admin.colOrder}</th>
                    <th className="p-3 text-start font-semibold">{t.admin.colBakery}</th>
                    <th className="p-3 text-start font-semibold">{t.cart.customerName}</th>
                    <th className="p-3 text-center font-semibold">{t.admin.colStatus}</th>
                    <th className="p-3 text-end font-semibold">{t.admin.colAmount}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1C1B18]/8">
                  {data.orders
                    .filter((o) =>
                      !q ? true : `${o.orderNumber} ${o.customerName} ${o.status}`.toLowerCase().includes(q),
                    )
                    .map((o) => (
                      <tr key={o.id}>
                        <td className="p-3 font-semibold tabular-nums text-[#1C1B18]">
                          {o.orderNumber}
                        </td>
                        <td className="p-3 text-[#1C1B18]">
                          {pickLocalized(
                            {
                              nameAr: o.bakeryNameAr,
                              nameEn: o.bakeryNameEn,
                              nameKu: o.bakeryNameKu,
                            },
                            lang,
                          )}
                        </td>
                        <td className="p-3 text-[#5C574D]">
                          {localizePersonName(o.customerName, lang)}
                        </td>
                        <td className="p-3 text-center font-medium text-[#2E4735]">
                          {t.orders.status[o.status] || o.status}
                        </td>
                        <td className="p-3 text-end tabular-nums font-bold text-[#1C1B18]">
                          {formatIqd(o.totalIqd, lang)}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'categories' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-3 h-fit">
                {data.categories.map((cat) => (
                  <div
                    key={cat.id}
                    className="bg-[#FFFFFF] border border-[#1C1B18]/10 rounded-xl p-4"
                  >
                    <p className="text-sm font-semibold text-[#1C1B18]">
                      {pickLocalized(cat, lang)}
                    </p>
                  </div>
                ))}
              </div>
              <form
                onSubmit={handleAddCategory}
                className="lg:col-span-5 bg-[#FFFFFF] border border-[#1C1B18]/10 rounded-xl p-5 space-y-3 h-fit text-xs"
              >
                <h3 className="text-sm font-bold text-[#1C1B18]">{t.admin.addPlatformCategory}</h3>
                <input
                  required
                  placeholder={t.admin.catNameAr}
                  value={catAr}
                  onChange={(e) => setCatAr(e.target.value)}
                  className="w-full h-10 px-3 bg-[#FAF8F3] border border-[#1C1B18]/15 rounded-md"
                />
                <input
                  required
                  placeholder={t.admin.catNameEn}
                  value={catEn}
                  onChange={(e) => setCatEn(e.target.value)}
                  className="w-full h-10 px-3 bg-[#FAF8F3] border border-[#1C1B18]/15 rounded-md"
                />
                <input
                  placeholder={t.admin.catNameKu}
                  value={catKu}
                  onChange={(e) => setCatKu(e.target.value)}
                  className="w-full h-10 px-3 bg-[#FAF8F3] border border-[#1C1B18]/15 rounded-md"
                />
                <button
                  type="submit"
                  className="w-full h-10 font-semibold bg-[#2E4735] text-[#FAF8F3] hover:bg-[#223527] rounded-md"
                >
                  {t.admin.addPlatformCategory}
                </button>
              </form>
            </div>
          )}

          {tab === 'governorates' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {data.governorates
                .filter((g) =>
                  !q ? true : `${g.nameAr} ${g.nameEn} ${g.nameKu}`.toLowerCase().includes(q),
                )
                .map((g) => (
                  <div
                    key={g.id}
                    className="bg-[#FFFFFF] border border-[#1C1B18]/10 rounded-xl p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-[#1C1B18]">{pickLocalized(g, lang)}</p>
                      <button
                        type="button"
                        onClick={() => toggleGov(g)}
                        className={`px-3 py-1 text-xs font-semibold rounded-md ${
                          g.isActive
                            ? 'bg-[#2E4735] text-[#FAF8F3]'
                            : 'bg-[#EFEAE0] text-[#5C574D]'
                        }`}
                      >
                        {g.isActive ? t.admin.active : t.admin.inactive}
                      </button>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-[#5C574D] shrink-0">{t.admin.baseDeliveryFee}</span>
                      <input
                        type="number"
                        min={0}
                        step={250}
                        value={feeInputs[g.id] ?? String(g.deliveryBaseFeeIqd)}
                        onChange={(e) =>
                          setFeeInputs((prev) => ({ ...prev, [g.id]: e.target.value }))
                        }
                        className="w-24 h-8 px-2 bg-[#FAF8F3] border border-[#1C1B18]/15 rounded tabular-nums"
                      />
                      <button
                        type="button"
                        onClick={() => saveGovFee(g)}
                        className="px-2.5 h-8 bg-[#F2EDE2] hover:bg-[#E7E0D1] text-[#1C1B18] font-semibold rounded shrink-0"
                      >
                        {t.admin.saveFee}
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          )}

          {tab === 'complaints' && (
            <div className="space-y-3">
              {data.complaints.length === 0 ? (
                <p className="text-sm text-[#5C574D]">{t.admin.noComplaints}</p>
              ) : (
                data.complaints.map((c) => (
                  <div
                    key={c.id}
                    className="bg-[#FFFFFF] border border-[#1C1B18]/10 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#1C1B18]">
                        {localizeComplaintText(c.subject, lang)}
                      </p>
                      <p className="text-xs text-[#5C574D] mt-1">
                        {localizeComplaintText(c.details, lang)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-[#5C574D]">
                        {c.status === 'resolved'
                          ? t.admin.resolved
                          : c.status === 'in_review'
                            ? t.admin.inReview
                            : t.admin.open}
                      </span>
                      {c.status === 'open' && (
                        <button
                          type="button"
                          onClick={() => resolveComplaint(c.id, 'in_review')}
                          className="px-3 py-1.5 text-xs font-semibold bg-[#F2EDE2] text-[#1C1B18] rounded-md"
                        >
                          {t.admin.inReview}
                        </button>
                      )}
                      {c.status !== 'resolved' && (
                        <button
                          type="button"
                          onClick={() => resolveComplaint(c.id, 'resolved')}
                          className="px-3 py-1.5 text-xs font-semibold bg-[#2E4735] text-[#FAF8F3] rounded-md"
                        >
                          {t.admin.resolveComplaint}
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'audit' && (
            <div className="bg-[#FFFFFF] border border-[#1C1B18]/10 rounded-xl overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-[#FAF8F3] border-b border-[#1C1B18]/10 text-[#5C574D]">
                  <tr>
                    <th className="p-3 text-start font-semibold">{t.admin.auditAction}</th>
                    <th className="p-3 text-start font-semibold">{t.admin.auditActor}</th>
                    <th className="p-3 text-start font-semibold">{t.admin.auditTarget}</th>
                    <th className="p-3 text-start font-semibold">{t.admin.auditDetails}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1C1B18]/8">
                  {data.auditLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="p-3 font-semibold text-[#1C1B18]">
                        {localizeAuditAction(log.action, lang)}
                      </td>
                      <td className="p-3 text-[#5C574D]" dir="ltr">
                        {log.actorEmail}
                      </td>
                      <td className="p-3 tabular-nums text-[#5C574D]">
                        {localizeEntityType(log.entityType, lang)} #{log.entityId}
                      </td>
                      <td className="p-3 text-[#5C574D]">
                        {localizeAuditDetails(log.details, lang)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      ) : null}
    </div>
  );
}
