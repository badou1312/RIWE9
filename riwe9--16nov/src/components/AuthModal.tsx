import React, { useState } from 'react';
import {
  X,
  User,
  Lock,
  Phone,
  ShieldCheck,
  CheckCircle,
  LogOut,
  Package
} from 'lucide-react';
import { UserAccount, Order, Language } from '../types';
import { translations } from '../i18n/translations';
import { loginUser, loginWithGoogle, registerCustomer, logoutUser, isFirebaseSessionActive } from '../services/authService';
import { isFirebaseConfigured } from '../firebase/config';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserAccount | null;
  onUserChange: (user: UserAccount | null) => void;
  orders: Order[];
  currentLang: Language;
  onOpenAdmin: () => void;
  logoUrl?: string;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onUserChange,
  orders,
  currentLang,
  onOpenAdmin,
  logoUrl,
}) => {
  const t = translations[currentLang];
  const isRtl = currentLang === 'ar';

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  // If user is logged in, filter their orders
  const userOrders = currentUser
    ? orders.filter(
        (o) =>
          (o.userId && o.userId === currentUser.uid) ||
          (currentUser.email && o.notes?.includes(currentUser.email)) ||
          (currentUser.phone && o.phone === currentUser.phone) ||
          (currentUser.displayName && o.clientName.toLowerCase() === currentUser.displayName.toLowerCase())
      )
    : [];

  const handleGoogleLogin = async () => {
    setErrorMsg('');
    setLoading(true);
    try {
      const user = await loginWithGoogle();
      onUserChange(user);
      if (user.role === 'admin') {
        onOpenAdmin();
      }
    } catch (err: any) {
      setErrorMsg(err?.message || "Connexion Google annulée ou refusée.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      const user = await loginUser(email, password);
      onUserChange(user);
      if (user.role === 'admin') {
        onOpenAdmin();
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Identifiants incorrects.");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);
    try {
      const user = await registerCustomer(name, email, phone, password);
      onUserChange(user);
    } catch (err: any) {
      setErrorMsg(err.message || "Erreur lors de l'inscription.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await logoutUser();
    onUserChange(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/60 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg max-h-[92dvh] flex flex-col bg-white rounded-2xl shadow-2xl border border-[#EAE4DC] overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-3.5 sm:p-5 border-b border-[#EAE4DC] flex items-center justify-between gap-2 bg-[#FAF9F6] shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={logoUrl || "/assets/aistudio/logo1_T_f140b02f.png"}
              alt="رِواق – RIWAQ"
              className="h-9 sm:h-12 w-auto object-contain drop-shadow-sm shrink-0"
              referrerPolicy="no-referrer"
            />
            <h2 className="font-serif text-base sm:text-xl font-bold text-[#2D2A26] truncate">
              {currentUser ? t.myAccount : (mode === 'login' ? t.login : t.register)}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="w-10 h-10 flex items-center justify-center text-[#7C756B] hover:text-[#2D2A26] rounded-full hover:bg-[#EFEAE2] transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1">
          {currentUser ? (
            /* Logged in state */
            <div className="space-y-5">
              <div className="p-4 bg-[#F7F4EE] rounded-xl border border-[#EAE4DC] space-y-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <div className="w-10 h-10 rounded-full bg-[#2D2A26] text-[#FAF9F6] flex items-center justify-center shrink-0">
                      <User className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-serif font-bold text-base text-[#2D2A26] truncate">
                        {currentUser.displayName}
                      </h3>
                      <p className="text-xs text-[#7C756B] break-all">
                        {currentUser.email}
                      </p>
                      {currentUser.role === 'admin' && (
                        <div className="flex flex-wrap items-center gap-1.5 mt-2">
                          <span className="inline-block text-[10px] bg-[#70826E] text-white px-2 py-0.5 rounded font-bold uppercase tracking-wider">
                            Administrateur
                          </span>
                          {isFirebaseConfigured && (
                            <span className={`inline-block text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider ${
                              isFirebaseSessionActive()
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}>
                              {isFirebaseSessionActive() ? 'Firebase Actif' : 'Session Locale'}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Action Buttons Row - Always clearly visible & touch-friendly on mobile */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-3 border-t border-[#EAE4DC]">
                  {currentUser.role === 'admin' && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenAdmin();
                      }}
                      className="flex-1 min-h-[44px] px-4 py-2.5 bg-[#2D2A26] text-white rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#3D3A36] transition-colors"
                    >
                      <ShieldCheck className="w-4 h-4 text-[#8A9A86] shrink-0" />
                      <span>{t.admin}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleLogout}
                    className={`${
                      currentUser.role === 'admin' ? 'sm:w-auto' : 'w-full'
                    } min-h-[44px] px-4 py-2.5 bg-[#FDF0EC] hover:bg-[#FADFD7] text-[#C06C54] border border-[#F5C2B5] rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-colors shrink-0`}
                    title={t.logout}
                    aria-label={t.logout}
                  >
                    <LogOut className="w-4 h-4 shrink-0" />
                    <span>{t.logout}</span>
                  </button>
                </div>
              </div>

              {/* Orders History */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-[#2D2A26] uppercase tracking-wider flex items-center gap-2">
                  <Package className="w-4 h-4 text-[#8A9A86] shrink-0" />
                  <span>{t.myOrders} ({userOrders.length})</span>
                </h4>

                {userOrders.length === 0 ? (
                  <p className="text-xs text-[#7C756B] py-4 px-3 text-center bg-[#FAF9F6] rounded-xl border border-[#EAE4DC]/60">
                    {t.noOrdersYet}
                  </p>
                ) : (
                  <div className="space-y-2.5 max-h-60 overflow-y-auto">
                    {userOrders.map((ord) => (
                      <div
                        key={ord.id}
                        className="p-3 border border-[#EAE4DC] rounded-xl bg-[#FAF9F6] text-xs flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="font-bold text-[#2D2A26] font-mono truncate">{ord.orderNumber}</p>
                          <p className="text-[11px] text-[#7C756B]">
                            {new Date(ord.createdAt).toLocaleDateString('fr-TN')} · {ord.items.length} article(s)
                          </p>
                        </div>
                        <div className="text-right rtl:text-left shrink-0">
                          <span className="font-bold text-[#2D2A26] tabular-nums">
                            {ord.total} {t.currency}
                          </span>
                          <span className="block text-[10px] text-[#70826E] font-semibold uppercase mt-0.5">
                            {ord.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* Login / Register Form */
            <div className="space-y-4">
              {/* Tab Selector */}
              <div className="flex border-b border-[#EAE4DC] text-xs sm:text-sm font-bold">
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className={`flex-1 py-2.5 text-center border-b-2 transition-colors ${
                    mode === 'login'
                      ? 'border-[#2D2A26] text-[#2D2A26]'
                      : 'border-transparent text-[#7C756B]'
                  }`}
                >
                  {t.login}
                </button>
                <button
                  type="button"
                  onClick={() => setMode('register')}
                  className={`flex-1 py-2.5 text-center border-b-2 transition-colors ${
                    mode === 'register'
                      ? 'border-[#2D2A26] text-[#2D2A26]'
                      : 'border-transparent text-[#7C756B]'
                  }`}
                >
                  {t.register}
                </button>
              </div>

              {errorMsg && (
                <div className="p-3 bg-[#FDF0EC] border border-[#F5C2B5] text-[#C06C54] rounded-xl text-xs">
                  {errorMsg}
                </div>
              )}

              {isFirebaseConfigured && (
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={handleGoogleLogin}
                    disabled={loading}
                    className="w-full min-h-[44px] py-2.5 px-4 bg-white hover:bg-[#FAF9F6] text-[#2D2A26] border border-[#DDD5C9] rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2.5 shadow-sm transition-colors disabled:opacity-50"
                  >
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z" />
                      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z" />
                      <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z" />
                      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z" />
                    </svg>
                    <span>Continuer avec Google (Firebase)</span>
                  </button>

                  <div className="relative flex items-center py-1">
                    <div className="flex-grow border-t border-[#EAE4DC]" />
                    <span className="shrink-0 mx-3 text-[10px] uppercase tracking-wider text-[#9E988F] font-semibold">
                      ou par email
                    </span>
                    <div className="flex-grow border-t border-[#EAE4DC]" />
                  </div>
                </div>
              )}

              {mode === 'login' ? (
                <form onSubmit={handleLogin} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-[#4A453F] mb-1">
                      Email ou Identifiant
                    </label>
                    <input
                      type="text"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="votre@email.com ou identifiant"
                      className="w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm bg-white border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#8A9A86]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#4A453F] mb-1">
                      Mot de passe
                    </label>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm bg-white border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#8A9A86]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full min-h-[44px] py-3 bg-[#2D2A26] hover:bg-[#3D3A36] text-[#FAF9F6] font-semibold text-sm rounded-xl transition-all"
                  >
                    {loading ? "..." : t.login}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleRegister} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#4A453F] mb-1">
                      {t.fullName} *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Sarra Mansouri"
                      className="w-full min-h-[44px] px-3.5 py-2 text-base sm:text-sm bg-white border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#8A9A86]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#4A453F] mb-1">
                      Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="sarra@gmail.com"
                      className="w-full min-h-[44px] px-3.5 py-2 text-base sm:text-sm bg-white border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#8A9A86]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#4A453F] mb-1">
                      {t.phonePrimary}
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="29450120"
                      className="w-full min-h-[44px] px-3.5 py-2 text-base sm:text-sm bg-white border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#8A9A86]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#4A453F] mb-1">
                      Mot de passe *
                    </label>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full min-h-[44px] px-3.5 py-2 text-base sm:text-sm bg-white border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#8A9A86]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full min-h-[44px] py-3 bg-[#2D2A26] hover:bg-[#3D3A36] text-[#FAF9F6] font-semibold text-sm rounded-xl transition-all"
                  >
                    {loading ? "..." : t.register}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
