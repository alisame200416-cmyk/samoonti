import { useEffect, useState, type FormEvent } from 'react';
import { X, LogOut, Shield, Store, User } from 'lucide-react';
import type { Governorate, UserProfile } from '../types';
import type { SupportedLang } from '../utils/bakeryLogic';
import { pickLocalized, type TranslationDict } from '../i18n/translations';
import { localizePersonName, localizeRole } from '../i18n/localizeData';
import { signInWithGoogle, logOutFirebase } from '../lib/firebase';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  lang: SupportedLang;
  t: TranslationDict;
  user: UserProfile | null;
  token: string | null;
  governorates: Governorate[];
  onAuthSuccess: (token: string, user: UserProfile) => void;
  onUserUpdated: (user: UserProfile) => void;
  onSignOut: () => void;
  governorateId: string;
}

export function AuthModal({
  open,
  onClose,
  lang,
  t,
  user,
  token,
  governorates,
  onAuthSuccess,
  onUserUpdated,
  onSignOut,
  governorateId,
}: AuthModalProps) {
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [prefGov, setPrefGov] = useState(user?.governorateId || governorateId || 'baghdad');
  const [prefNeighborhood, setPrefNeighborhood] = useState(user?.neighborhood || '');
  const [prefPhone, setPrefPhone] = useState(user?.phone || '');
  const [prefMsg, setPrefMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setPrefGov(user.governorateId || 'baghdad');
      setPrefNeighborhood(user.neighborhood || '');
      setPrefPhone(user.phone || '');
      setPrefMsg('');
    }
  }, [user, open]);

  if (!open) return null;

  async function handleSavePrefs(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    setBusy(true);
    setPrefMsg('');
    setError('');
    try {
      const res = await fetch('/api/auth/preferences', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          governorateId: prefGov,
          neighborhood: prefNeighborhood,
          phone: prefPhone,
          preferredLanguage: lang,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not save preferences');
      onUserUpdated(data.user);
      setPrefMsg(t.auth.prefsSaved);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed');
    } finally {
      setBusy(false);
    }
  }

  async function handleDemo(role: 'customer' | 'bakery_owner' | 'admin') {
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/auth/demo-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not start demo session');
      onAuthSuccess(data.token, data.user);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Demo login failed');
    } finally {
      setBusy(false);
    }
  }

  async function handleGoogle() {
    setBusy(true);
    setError('');
    try {
      const cred = await signInWithGoogle();
      const idToken = await cred.user.getIdToken();
      const res = await fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${idToken}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to verify Google account');
      onAuthSuccess(idToken, data.user);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-in could not complete.');
    } finally {
      setBusy(false);
    }
  }

  async function handleFormSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const endpoint = tab === 'login' ? '/api/auth/login' : '/api/auth/register';
      const body =
        tab === 'login'
          ? { email, password }
          : { email, password, fullName, phone, governorateId };
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Authentication failed');
      onAuthSuccess(data.token, data.user);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed');
    } finally {
      setBusy(false);
    }
  }

  async function handleSignOut() {
    try {
      await logOutFirebase();
    } catch {
      // ignore if demo session
    }
    onSignOut();
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1B18]/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.auth.title}
    >
      <div className="w-full max-w-md bg-[#FAF8F3] border border-[#1C1B18]/10 rounded-xl shadow-xl overflow-hidden max-h-[90vh] overflow-y-auto animate-fade-up">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1C1B18]/10">
          <h2 className="text-lg font-semibold text-[#1C1B18]">{t.auth.title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.auth.close}
            className="p-1.5 rounded-md text-[#5C574D] hover:text-[#1C1B18] hover:bg-[#F2EDE2]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {user && (
            <div className="p-4 bg-[#FFFFFF] border border-[#1C1B18]/10 rounded-lg space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[11px] text-[#5C574D]">{t.auth.signedInAs}</p>
                  <p className="font-semibold text-sm text-[#1C1B18] truncate">
                    {localizePersonName(user.fullName, lang)}
                  </p>
                  <p className="text-xs text-[#5C574D] truncate">
                    {user.email} · {localizeRole(user.role, lang)}
                    {user.isDemo ? ` · ${t.auth.demoRoleTag}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#7A2E2A] hover:bg-[#7A2E2A]/10 rounded-md shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  {t.nav.signOut}
                </button>
              </div>

              <form onSubmit={handleSavePrefs} className="pt-3 border-t border-[#1C1B18]/8 space-y-2.5">
                <p className="text-xs font-semibold text-[#1C1B18]">{t.auth.prefsTitle}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] text-[#5C574D] mb-1">
                      {t.auth.prefsGovernorate}
                    </label>
                    <select
                      value={prefGov}
                      onChange={(e) => setPrefGov(e.target.value)}
                      className="w-full h-9 px-2.5 text-xs bg-[#FAF8F3] border border-[#1C1B18]/15 rounded-md"
                    >
                      {governorates.map((g) => (
                        <option key={g.id} value={g.id}>
                          {pickLocalized(g, lang)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#5C574D] mb-1">
                      {t.auth.prefsNeighborhood}
                    </label>
                    <input
                      type="text"
                      value={prefNeighborhood}
                      onChange={(e) => setPrefNeighborhood(e.target.value)}
                      className="w-full h-9 px-2.5 text-xs bg-[#FAF8F3] border border-[#1C1B18]/15 rounded-md"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] text-[#5C574D] mb-1">{t.auth.phone}</label>
                  <input
                    type="tel"
                    dir="ltr"
                    value={prefPhone}
                    onChange={(e) => setPrefPhone(e.target.value)}
                    placeholder="+9647701234567"
                    className="w-full h-9 px-2.5 text-xs bg-[#FAF8F3] border border-[#1C1B18]/15 rounded-md"
                  />
                </div>
                {prefMsg && <p className="text-[11px] font-medium text-[#2E4735]">{prefMsg}</p>}
                <button
                  type="submit"
                  disabled={busy}
                  className="px-4 py-1.5 text-xs font-semibold bg-[#2E4735] text-[#FAF8F3] hover:bg-[#223527] rounded-md"
                >
                  {t.auth.prefsSave}
                </button>
              </form>
            </div>
          )}

          {/* Quick Demo Role Switcher */}
          <div className="space-y-2.5">
            <h3 className="text-sm font-semibold text-[#1C1B18]">{t.auth.demoHeading}</h3>
            <p className="text-xs text-[#5C574D] leading-relaxed">{t.auth.demoSub}</p>
            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => handleDemo('customer')}
                className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium bg-[#FFFFFF] border border-[#1C1B18]/12 hover:border-[#2E4735] rounded-lg text-[#1C1B18] transition-colors"
              >
                <User className="w-4 h-4 text-[#2E4735] shrink-0" />
                <span>{t.auth.demoCustomer}</span>
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => handleDemo('bakery_owner')}
                className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium bg-[#FFFFFF] border border-[#1C1B18]/12 hover:border-[#2E4735] rounded-lg text-[#1C1B18] transition-colors"
              >
                <Store className="w-4 h-4 text-[#7A4B2A] shrink-0" />
                <span>{t.auth.demoOwner}</span>
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => handleDemo('admin')}
                className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium bg-[#FFFFFF] border border-[#1C1B18]/12 hover:border-[#2E4735] rounded-lg text-[#1C1B18] transition-colors"
              >
                <Shield className="w-4 h-4 text-[#B88B44] shrink-0" />
                <span>{t.auth.demoAdmin}</span>
              </button>
            </div>
          </div>

          <div className="relative py-1 flex items-center gap-3">
            <div className="h-px flex-1 bg-[#1C1B18]/10" />
            <span className="text-xs text-[#5C574D]">{t.auth.orDivider}</span>
            <div className="h-px flex-1 bg-[#1C1B18]/10" />
          </div>

          {/* Google Sign-In */}
          <button
            type="button"
            disabled={busy}
            onClick={handleGoogle}
            className="w-full h-10 px-4 text-sm font-semibold bg-[#2E4735] text-[#FAF8F3] hover:bg-[#223527] rounded-lg transition-colors"
          >
            {t.auth.googleSignIn}
          </button>

          {/* Email/Password Tabs */}
          <div className="space-y-3 pt-1">
            <div className="flex gap-1 p-1 bg-[#F2EDE2] rounded-lg">
              <button
                type="button"
                onClick={() => setTab('login')}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                  tab === 'login' ? 'bg-[#FFFFFF] text-[#1C1B18] shadow-sm' : 'text-[#5C574D]'
                }`}
              >
                {t.auth.loginTab}
              </button>
              <button
                type="button"
                onClick={() => setTab('register')}
                className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                  tab === 'register' ? 'bg-[#FFFFFF] text-[#1C1B18] shadow-sm' : 'text-[#5C574D]'
                }`}
              >
                {t.auth.registerTab}
              </button>
            </div>

            {error && (
              <p className="text-xs text-[#9B2C2C] bg-[#9B2C2C]/10 px-3 py-2 rounded-md">
                {error}
              </p>
            )}

            <form onSubmit={handleFormSubmit} className="space-y-3">
              {tab === 'register' && (
                <>
                  <div>
                    <label className="block text-xs font-medium text-[#5C574D] mb-1">
                      {t.auth.fullName}
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full h-10 px-3 text-sm bg-[#FFFFFF] border border-[#1C1B18]/15 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2E4735]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#5C574D] mb-1">
                      {t.auth.phone}
                    </label>
                    <input
                      type="tel"
                      required
                      dir="ltr"
                      placeholder="+9647701234567"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full h-10 px-3 text-sm bg-[#FFFFFF] border border-[#1C1B18]/15 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2E4735]"
                    />
                  </div>
                </>
              )}
              <div>
                <label className="block text-xs font-medium text-[#5C574D] mb-1">
                  {t.auth.email}
                </label>
                <input
                  type="email"
                  required
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-10 px-3 text-sm bg-[#FFFFFF] border border-[#1C1B18]/15 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2E4735]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5C574D] mb-1">
                  {t.auth.password}
                </label>
                <input
                  type="password"
                  required
                  dir="ltr"
                  minLength={tab === 'register' ? 8 : 1}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-10 px-3 text-sm bg-[#FFFFFF] border border-[#1C1B18]/15 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2E4735]"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full h-10 text-sm font-semibold bg-[#1C1B18] text-[#FAF8F3] hover:bg-[#33312C] rounded-lg transition-colors"
              >
                {tab === 'login' ? t.auth.submitLogin : t.auth.submitRegister}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
