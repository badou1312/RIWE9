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
import { loginUser, registerCustomer, logoutUser } from '../services/authService';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserAccount | null;
  onUserChange: (user: UserAccount | null) => void;
  orders: Order[];
  currentLang: Language;
  onOpenAdmin: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onUserChange,
  orders,
  currentLang,
  onOpenAdmin,
}) => {
  if (!isOpen) return null;

  const t = translations[currentLang];
  const isRtl = currentLang === 'ar';

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // If user is logged in, filter their orders
  const userOrders = currentUser
    ? orders.filter(
        (o) =>
          (currentUser.email && o.notes?.includes(currentUser.email)) ||
          (currentUser.phone && o.phone === currentUser.phone) ||
          (currentUser.displayName && o.clientName.toLowerCase() === currentUser.displayName.toLowerCase())
      )
    : [];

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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div
        className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-[#EAE4DC] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-[#EAE4DC] flex items-center justify-between bg-[#FAF9F6]">
          <div className="flex items-center gap-2.5">
            <img
              src="/assets/aistudio/logo1_T_f140b02f.png"
              alt="رِواق – RIWAQ"
              className="h-12 sm:h-14 w-auto object-contain drop-shadow-sm"
            />
            <h2 className="font-serif text-lg sm:text-xl font-bold text-[#2D2A26]">
              {currentUser ? t.myAccount : (mode === 'login' ? t.login : t.register)}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#7C756B] hover:text-[#2D2A26] rounded-full hover:bg-[#EFEAE2] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {currentUser ? (
            /* Logged in state */
            <div className="space-y-6">
              <div className="flex items-center justify-between p-4 bg-[#F7F4EE] rounded-xl border border-[#EAE4DC]">
                <div>
                  <h3 className="font-serif font-bold text-base text-[#2D2A26]">
                    {currentUser.displayName}
                  </h3>
                  <p className="text-xs text-[#7C756B]">{currentUser.email}</p>
                  {currentUser.role === 'admin' && (
                    <span className="inline-block mt-1 text-[10px] bg-[#70826E] text-white px-2 py-0.5 rounded font-bold uppercase tracking-wider">
                      Administrateur
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {currentUser.role === 'admin' && (
                    <button
                      onClick={() => {
                        onClose();
                        onOpenAdmin();
                      }}
                      className="px-3 py-1.5 bg-[#2D2A26] text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 hover:bg-[#3D3A36]"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 text-[#8A9A86]" />
                      <span>{t.admin}</span>
                    </button>
                  )}

                  <button
                    onClick={handleLogout}
                    className="p-2 text-[#C06C54] hover:bg-[#FDF0EC] rounded-lg transition-colors"
                    title={t.logout}
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Orders History */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-[#2D2A26] uppercase tracking-wider flex items-center gap-2">
                  <Package className="w-4 h-4 text-[#8A9A86]" />
                  <span>{t.myOrders} ({userOrders.length})</span>
                </h4>

                {userOrders.length === 0 ? (
                  <p className="text-xs text-[#7C756B] py-3 text-center bg-[#FAF9F6] rounded-xl">
                    {t.noOrdersYet}
                  </p>
                ) : (
                  <div className="space-y-2 max-h-56 overflow-y-auto">
                    {userOrders.map((ord) => (
                      <div
                        key={ord.id}
                        className="p-3 border border-[#EAE4DC] rounded-xl bg-[#FAF9F6] text-xs flex justify-between items-center"
                      >
                        <div>
                          <p className="font-bold text-[#2D2A26] font-mono">{ord.orderNumber}</p>
                          <p className="text-[11px] text-[#7C756B]">
                            {new Date(ord.createdAt).toLocaleDateString('fr-TN')} · {ord.items.length} article(s)
                          </p>
                        </div>
                        <div className="text-right rtl:text-left">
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
              <div className="flex border-b border-[#EAE4DC] text-xs font-bold">
                <button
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

              {mode === 'login' ? (
                <form onSubmit={handleLogin} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-[#4A453F] mb-1">
                      Email ou nom d'utilisateur
                    </label>
                    <input
                      type="text"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@riwaq.tn"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#8A9A86]"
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
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#8A9A86]"
                    />
                  </div>

                  <div className="text-[11px] text-[#7C756B] bg-[#F7F4EE] p-2.5 rounded-lg">
                    💡 <strong>Astuce Accès Admin :</strong> Pour tester immédiatement l'administration, connectez-vous avec <code>admin@riwaq.tn</code> ou cliquez directement sur le bouton "Administration" dans la barre supérieure.
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 bg-[#2D2A26] hover:bg-[#3D3A36] text-[#FAF9F6] font-semibold text-sm rounded-xl transition-all"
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
                      className="w-full px-3.5 py-2 text-sm bg-white border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#8A9A86]"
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
                      className="w-full px-3.5 py-2 text-sm bg-white border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#8A9A86]"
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
                      className="w-full px-3.5 py-2 text-sm bg-white border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#8A9A86]"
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
                      className="w-full px-3.5 py-2 text-sm bg-white border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#8A9A86]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 bg-[#2D2A26] hover:bg-[#3D3A36] text-[#FAF9F6] font-semibold text-sm rounded-xl transition-all"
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
