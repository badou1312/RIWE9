import React, { useState } from 'react';
import {
  ShoppingBag,
  Heart,
  Search,
  Menu,
  X,
  Phone,
  MessageCircle,
  User as UserIcon,
  ShieldCheck,
  Truck
} from 'lucide-react';
import { Language, StoreSettings, UserAccount } from '../types';
import { translations } from '../i18n/translations';

interface HeaderProps {
  currentLang: Language;
  onLanguageChange: (lang: Language) => void;
  cartCount: number;
  favoritesCount: number;
  onOpenCart: () => void;
  onOpenFavorites: () => void;
  onOpenSearch: () => void;
  onOpenAccount: () => void;
  onSelectCategory: (categorySlug: string) => void;
  activeCategory: string;
  storeSettings: StoreSettings;
  currentUser: UserAccount | null;
  onOpenAdmin: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentLang,
  onLanguageChange,
  cartCount,
  favoritesCount,
  onOpenCart,
  onOpenFavorites,
  onOpenSearch,
  onOpenAccount,
  onSelectCategory,
  activeCategory,
  storeSettings,
  currentUser,
  onOpenAdmin,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const t = translations[currentLang];
  const isRtl = currentLang === 'ar';

  const navItems = [
    { label: t.home, slug: 'all' },
    { label: t.bedding, slug: 'linge-de-lit' },
    { label: t.bath, slug: 'bain' },
    { label: t.decor, slug: 'coussins-decoration' },
    { label: t.sandals, slug: 'sandales' },
    { label: t.promotions, slug: 'promos' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#FAF9F6]/95 backdrop-blur-md border-b border-[#EAE4DC] transition-all">
      {/* Top Reassurance & Contact Bar */}
      <div className="bg-[#2D2A26] text-[#F3EFEA] text-xs py-2 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-medium">
            <Truck className="w-3.5 h-3.5 text-[#D4A39D] shrink-0" />
            <span>
              {isRtl
                ? "توصيل لكافة أنحاء تونس (24-48 ساعة) · الدفع نقداً عند الاستلام"
                : "Livraison partout en Tunisie (24-48h) · Paiement à la livraison"}
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <a
              href={`tel:${storeSettings.phone}`}
              className="hidden sm:flex items-center gap-1.5 hover:text-[#D4A39D] transition-colors"
            >
              <Phone className="w-3 h-3 text-[#D4A39D]" />
              <span className="font-mono tabular-nums">{storeSettings.phone}</span>
            </a>
            <a
              href={`https://wa.me/${storeSettings.whatsapp.replace(/[^0-9]/g, '')}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 hover:text-[#25D366] transition-colors font-medium text-[#25D366]"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span className="hidden md:inline">WhatsApp</span>
            </a>

            {/* Language Switcher */}
            <button
              onClick={() => onLanguageChange(currentLang === 'fr' ? 'ar' : 'fr')}
              className="px-2 py-0.5 rounded border border-[#524E48] hover:border-[#D4A39D] text-[#FAF9F6] text-[11px] font-semibold transition-colors uppercase tracking-wider"
              title="Changer de langue / تغيير اللغة"
            >
              {currentLang === 'fr' ? 'العربية (AR)' : 'Français (FR)'}
            </button>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4 md:gap-8">
        {/* Brand Zone */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-[#2D2A26] hover:bg-[#EFEAE2] rounded-lg transition-colors"
            aria-label="Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              onSelectCategory('all');
            }}
            className="group flex items-center gap-2.5 sm:gap-3"
          >
            {/* Official Calligraphic Gold Crest Logo */}
            <div className="relative h-16 sm:h-20 md:h-22 flex items-center shrink-0 py-1">
              <img
                src={storeSettings.logoUrl || "/assets/aistudio/logo1_T_f140b02f.png"}
                alt="رِواق – RIWAQ"
                className="h-16 sm:h-20 md:h-22 w-auto object-contain transition-transform duration-300 group-hover:scale-105 drop-shadow-sm"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="flex flex-col justify-center">
              <div className="flex items-baseline gap-2">
                <span className="font-arabic text-2xl sm:text-3xl font-bold tracking-tight text-[#2D2A26] group-hover:text-[#8A9A86] transition-colors leading-none">
                  {storeSettings.storeNameAr || "رِواق"}
                </span>
                <span className="font-serif text-xs sm:text-sm font-bold tracking-widest text-[#7C756B] uppercase">
                  RIWAQ
                </span>
              </div>
            </div>
          </a>
        </div>

        {/* Navigation Links (Desktop) */}
        <nav className="hidden lg:flex items-center gap-6 xl:gap-8 text-sm font-medium text-[#4A453F]">
          {navItems.map((item) => (
            <button
              key={item.slug}
              onClick={() => onSelectCategory(item.slug)}
              className={`whitespace-nowrap transition-colors relative py-1 hover:text-[#2D2A26] ${
                activeCategory === item.slug
                  ? 'text-[#2D2A26] font-semibold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-[#8A9A86]'
                  : ''
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Functional Actions Zone */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Search Trigger */}
          <button
            onClick={onOpenSearch}
            className="p-2 text-[#4A453F] hover:text-[#2D2A26] hover:bg-[#EFEAE2] rounded-full transition-colors"
            title={t.searchPlaceholder}
            aria-label="Recherche"
          >
            <Search className="w-5 h-5" />
          </button>

          {/* Favorites */}
          <button
            onClick={onOpenFavorites}
            className="relative p-2 text-[#4A453F] hover:text-[#D4A39D] hover:bg-[#EFEAE2] rounded-full transition-colors"
            title={t.favorites}
            aria-label="Favoris"
          >
            <Heart className="w-5 h-5" />
            {favoritesCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-[#D4A39D] text-white text-[10px] font-bold rounded-full flex items-center justify-center tabular-nums">
                {favoritesCount}
              </span>
            )}
          </button>

          {/* User Account / Admin */}
          <button
            onClick={onOpenAccount}
            className="p-2 text-[#4A453F] hover:text-[#2D2A26] hover:bg-[#EFEAE2] rounded-full transition-colors"
            title={currentUser ? currentUser.displayName : t.login}
            aria-label="Compte"
          >
            <UserIcon className="w-5 h-5" />
          </button>

          {/* Admin Back-Office Link */}
          <button
            onClick={onOpenAdmin}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#4A453F] bg-[#EFEAE2] hover:bg-[#E5DED4] rounded-lg transition-colors border border-[#DDD5C9]"
            title="Accéder au panneau d'administration"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#70826E]" />
            <span className="font-semibold">{t.admin}</span>
          </button>

          {/* Cart Button with Count Badge */}
          <button
            onClick={onOpenCart}
            className="flex items-center gap-2 px-3.5 py-2 bg-[#2D2A26] hover:bg-[#3D3A36] text-[#FAF9F6] rounded-xl font-medium text-sm transition-all shadow-sm active:scale-95"
            aria-label="Panier"
          >
            <ShoppingBag className="w-4 h-4 text-[#D4A39D]" />
            <span className="hidden sm:inline font-medium">{t.cart}</span>
            <span className="bg-[#D4A39D] text-[#2D2A26] font-bold text-xs px-2 py-0.5 rounded-full tabular-nums">
              {cartCount}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#EAE4DC] bg-[#FAF9F6] px-4 py-4 space-y-2 shadow-lg">
          <nav className="flex flex-col space-y-1">
            {navItems.map((item) => (
              <button
                key={item.slug}
                onClick={() => {
                  onSelectCategory(item.slug);
                  setMobileMenuOpen(false);
                }}
                className={`text-left rtl:text-right px-3 py-2 text-sm rounded-lg transition-colors ${
                  activeCategory === item.slug
                    ? 'bg-[#EFEAE2] font-semibold text-[#2D2A26]'
                    : 'text-[#4A453F] hover:bg-[#F3EFEA]'
                }`}
              >
                {item.label}
              </button>
            ))}
            <div className="pt-2 border-t border-[#EAE4DC] flex items-center justify-between">
              <button
                onClick={() => {
                  onOpenAdmin();
                  setMobileMenuOpen(false);
                }}
                className="flex items-center gap-2 text-sm font-medium text-[#70826E] py-2 px-3"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>{t.admin}</span>
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};
