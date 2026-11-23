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
import { Category, Language, StoreSettings, UserAccount } from '../types';
import { translations } from '../i18n/translations';
import { INITIAL_SITE_SECTIONS } from '../data/initialData';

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
  categories: Category[];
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
  categories,
  storeSettings,
  currentUser,
  onOpenAdmin,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const t = translations[currentLang];
  const isRtl = currentLang === 'ar';

  const navBarCfg = {
    ...INITIAL_SITE_SECTIONS.categoryNavBar!,
    ...(storeSettings.siteSections?.categoryNavBar || {}),
  };

  const categoryNavItems = categories.map((c) => ({
    label: isRtl && c.nameAr ? c.nameAr : c.name,
    slug: c.slug,
  }));

  const navItems: { label: string; slug: string }[] = [
    ...(navBarCfg.showHomeLink
      ? [{ label: isRtl ? (navBarCfg.homeLabelAr || t.home) : (navBarCfg.homeLabel || t.home), slug: 'all' }]
      : []),
    ...categoryNavItems,
    ...(navBarCfg.showPromosLink
      ? [{ label: isRtl ? (navBarCfg.promosLabelAr || t.promotions) : (navBarCfg.promosLabel || t.promotions), slug: 'promos' }]
      : []),
    ...(navBarCfg.showBlogLink
      ? [{ label: isRtl ? (navBarCfg.blogLabelAr || "نصائح ومقالات") : (navBarCfg.blogLabel || "Conseils & Blog"), slug: 'blog' }]
      : []),
  ];

  const showCategoryBar = navBarCfg.visible && !navBarCfg.deleted;

  const topBar = storeSettings.siteSections?.topBar;
  const showTopBar = topBar ? (topBar.visible && !topBar.deleted) : true;

  return (
    <header
      className="sticky top-0 z-40 backdrop-blur-md border-b border-[var(--riwaq-border)] transition-all"
      style={{ backgroundColor: 'color-mix(in srgb, var(--riwaq-bg) 94%, transparent)' }}
    >
      {/* Top Reassurance & Contact Bar */}
      {showTopBar && (
        <div className="bg-[var(--riwaq-footer-bg)] text-[var(--riwaq-footer-text)] text-[11px] sm:text-xs py-1.5 sm:py-2 px-3 sm:px-8">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2 font-medium min-w-0">
              <Truck className="w-3.5 h-3.5 text-[#D4A39D] shrink-0" />
              <span className="truncate sm:whitespace-normal">
                {isRtl ? (
                  <>
                    <span className="sm:hidden">{topBar?.mobileTextAr || "توصيل لكافة تونس · الدفع عند الاستلام"}</span>
                    <span className="hidden sm:inline">{topBar?.textAr || "توصيل لكافة أنحاء تونس (24-48 ساعة) · الدفع نقداً عند الاستلام"}</span>
                  </>
                ) : (
                  <>
                    <span className="sm:hidden">{topBar?.mobileTextFr || "Livraison Tunisie 24-48h · COD"}</span>
                    <span className="hidden sm:inline">{topBar?.textFr || "Livraison partout en Tunisie (24-48h) · Paiement à la livraison"}</span>
                  </>
                )}
              </span>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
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
                className="flex items-center gap-1 hover:text-[#25D366] transition-colors font-medium text-[#25D366]"
                aria-label="WhatsApp"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span className="hidden md:inline">WhatsApp</span>
              </a>

              {/* Language Switcher */}
              <button
                onClick={() => onLanguageChange(currentLang === 'fr' ? 'ar' : 'fr')}
                className="px-2 py-0.5 rounded border border-[#524E48] hover:border-[#D4A39D] text-[#FAF9F6] text-[10px] sm:text-[11px] font-semibold transition-colors uppercase tracking-wider whitespace-nowrap"
                title="Changer de langue / تغيير اللغة"
              >
                <span className="sm:hidden">{currentLang === 'fr' ? 'AR' : 'FR'}</span>
                <span className="hidden sm:inline">{currentLang === 'fr' ? 'العربية (AR)' : 'Français (FR)'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Brand & Actions Row */}
      <div className="max-w-7xl mx-auto px-3 sm:px-8 py-2 flex items-center justify-between gap-2 sm:gap-4 min-w-0">
        {/* Brand Zone */}
        <div className="flex items-center gap-1.5 sm:gap-3 min-w-0 shrink-0">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-1.5 sm:p-2 -ms-1 sm:ms-0 text-[var(--riwaq-ink)] hover:bg-[var(--riwaq-surface)] rounded-lg transition-colors shrink-0"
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
            className="group flex items-center gap-1.5 sm:gap-3 min-w-0"
          >
            {/* Official Calligraphic Gold Crest Logo */}
            <div className="relative h-10 sm:h-14 flex items-center shrink-0">
              <img
                src={storeSettings.logoUrl || "/assets/aistudio/logo1_T_f140b02f.png"}
                alt="رِواق – RIWAQ"
                className="h-10 sm:h-14 w-auto object-contain transition-transform duration-300 group-hover:scale-105 drop-shadow-sm"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="flex flex-col justify-center min-w-0">
              <div className="flex items-baseline gap-1 sm:gap-2">
                <span className="font-arabic text-xl sm:text-3xl font-bold tracking-tight text-[var(--riwaq-ink)] group-hover:text-[var(--riwaq-accent)] transition-colors leading-none whitespace-nowrap">
                  {storeSettings.storeNameAr || "رِواق"}
                </span>
                <span className="font-serif text-[10px] sm:text-sm font-bold tracking-wider sm:tracking-widest text-[var(--riwaq-muted)] uppercase whitespace-nowrap">
                  RIWAQ
                </span>
              </div>
            </div>
          </a>
        </div>

        {/* Functional Actions Zone */}
        <div className="flex items-center gap-0.5 sm:gap-2.5 shrink-0">
          {/* Search Trigger */}
          <button
            onClick={onOpenSearch}
            className="p-1.5 sm:p-2 text-[var(--riwaq-ink)] hover:bg-[var(--riwaq-surface)] rounded-full transition-colors"
            title={t.searchPlaceholder}
            aria-label="Recherche"
          >
            <Search className="w-[18px] h-[18px] sm:w-5 sm:h-5" />
          </button>

          {/* Favorites */}
          <button
            onClick={onOpenFavorites}
            className="relative p-1.5 sm:p-2 text-[var(--riwaq-ink)] hover:text-[#D4A39D] hover:bg-[var(--riwaq-surface)] rounded-full transition-colors"
            title={t.favorites}
            aria-label="Favoris"
          >
            <Heart className="w-[18px] h-[18px] sm:w-5 sm:h-5" />
            {favoritesCount > 0 && (
              <span className="absolute top-0.5 right-0.5 sm:top-1 sm:right-1 w-3.5 h-3.5 sm:w-4 sm:h-4 bg-[#D4A39D] text-white text-[9px] sm:text-[10px] font-bold rounded-full flex items-center justify-center tabular-nums">
                {favoritesCount}
              </span>
            )}
          </button>

          {/* User Account / Admin */}
          <button
            onClick={onOpenAccount}
            className={`relative p-1.5 sm:p-2 text-[var(--riwaq-ink)] hover:bg-[var(--riwaq-surface)] rounded-full transition-colors ${
              currentUser ? 'bg-[var(--riwaq-surface)] ring-1 ring-[var(--riwaq-accent)]/40' : ''
            }`}
            title={currentUser ? currentUser.displayName : t.login}
            aria-label="Compte"
          >
            <UserIcon className="w-[18px] h-[18px] sm:w-5 sm:h-5" />
            {currentUser && (
              <span className="absolute top-0.5 right-0.5 sm:top-1 sm:right-1 w-2 h-2 rounded-full bg-[var(--riwaq-accent)] ring-2 ring-[var(--riwaq-bg)]" />
            )}
          </button>

          {/* Admin Back-Office Link (Visible only when logged in as admin) */}
          {currentUser?.role === 'admin' && (
            <button
              onClick={onOpenAdmin}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[var(--riwaq-ink)] bg-[var(--riwaq-surface)] hover:opacity-90 rounded-lg transition-colors border border-[var(--riwaq-border)]"
              title="Accéder au panneau d'administration"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[var(--riwaq-accent)]" />
              <span className="font-semibold">{t.admin}</span>
            </button>
          )}

          {/* Cart Button with Count Badge */}
          <button
            onClick={onOpenCart}
            className="ms-0.5 sm:ms-0 flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 bg-[var(--riwaq-cta)] hover:opacity-90 text-[var(--riwaq-cta-text)] rounded-xl font-medium text-xs sm:text-sm transition-all shadow-sm active:scale-95"
            aria-label="Panier"
          >
            <ShoppingBag className="w-4 h-4 text-[#D4A39D] shrink-0" />
            <span className="hidden sm:inline font-medium">{t.cart}</span>
            <span className="bg-[#D4A39D] text-[#2D2A26] font-bold text-[11px] sm:text-xs px-1.5 sm:px-2 py-0.5 rounded-full tabular-nums">
              {cartCount}
            </span>
          </button>
        </div>
      </div>

      {/* Desktop Category Navigation Bar (dedicated row, customizable from Paramètres / Sections) */}
      {showCategoryBar && navItems.length > 0 && (
        <div
          className="hidden lg:block border-t border-[var(--riwaq-border)]/70 transition-colors"
          style={
            navBarCfg.useCustomColors
              ? { backgroundColor: navBarCfg.bgColor, color: navBarCfg.textColor }
              : undefined
          }
        >
          <nav
            aria-label="Catégories principales"
            className={`max-w-7xl mx-auto px-8 py-2 flex flex-wrap items-center gap-x-6 xl:gap-x-8 gap-y-1.5 font-medium ${
              navBarCfg.alignment === 'start' ? 'justify-start' : 'justify-center'
            } ${
              navBarCfg.fontSize === 'xs'
                ? 'text-xs'
                : navBarCfg.fontSize === 'base'
                ? 'text-base'
                : 'text-sm'
            } ${navBarCfg.uppercase ? 'uppercase tracking-wider' : ''} ${
              navBarCfg.useCustomColors ? '' : 'text-[var(--riwaq-ink)] opacity-90'
            }`}
          >
            {navItems.map((item) => {
              const isActive = activeCategory === item.slug;
              const isPill = navBarCfg.itemStyle === 'pills';

              if (isPill) {
                return (
                  <button
                    key={item.slug}
                    onClick={() => onSelectCategory(item.slug)}
                    style={
                      navBarCfg.useCustomColors
                        ? isActive
                          ? { backgroundColor: navBarCfg.activeColor, color: '#FFFFFF' }
                          : { color: navBarCfg.textColor }
                        : undefined
                    }
                    className={`whitespace-nowrap px-3.5 py-1 rounded-full transition-all ${
                      isActive
                        ? navBarCfg.useCustomColors
                          ? 'font-semibold shadow-sm'
                          : 'bg-[var(--riwaq-accent)] text-white font-semibold shadow-sm'
                        : navBarCfg.useCustomColors
                        ? 'hover:opacity-75'
                        : 'hover:bg-[var(--riwaq-surface)] hover:text-[var(--riwaq-accent)]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              }

              return (
                <button
                  key={item.slug}
                  onClick={() => onSelectCategory(item.slug)}
                  style={
                    navBarCfg.useCustomColors
                      ? {
                          color: isActive ? navBarCfg.activeColor : navBarCfg.textColor,
                          borderBottomColor: isActive ? navBarCfg.activeColor : 'transparent',
                        }
                      : undefined
                  }
                  className={`whitespace-nowrap transition-colors relative py-1 ${
                    navBarCfg.useCustomColors
                      ? `border-b-2 ${isActive ? 'font-semibold' : 'hover:opacity-75'}`
                      : `hover:text-[var(--riwaq-accent)] ${
                          isActive
                            ? 'text-[var(--riwaq-ink)] font-semibold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-[var(--riwaq-accent)]'
                            : ''
                        }`
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      )}

      {/* Mobile & Tablet Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[var(--riwaq-border)] bg-[var(--riwaq-bg)] px-4 py-4 space-y-2 shadow-lg max-h-[75dvh] overflow-y-auto">
          <nav className="flex flex-col space-y-1">
            {navItems.map((item) => (
              <button
                key={item.slug}
                onClick={() => {
                  onSelectCategory(item.slug);
                  setMobileMenuOpen(false);
                }}
                className={`text-left rtl:text-right px-3 py-2.5 text-sm rounded-lg transition-colors ${
                  activeCategory === item.slug
                    ? 'bg-[var(--riwaq-surface)] font-semibold text-[var(--riwaq-ink)]'
                    : 'text-[var(--riwaq-ink)] opacity-85 hover:bg-[var(--riwaq-surface)]'
                }`}
              >
                {item.label}
              </button>
            ))}

            <div className="pt-2 mt-1 border-t border-[var(--riwaq-border)] flex flex-col gap-1">
              <button
                onClick={() => {
                  onOpenAccount();
                  setMobileMenuOpen(false);
                }}
                className="flex items-center justify-between text-sm font-medium text-[var(--riwaq-ink)] py-2.5 px-3 rounded-lg hover:bg-[var(--riwaq-surface)]"
              >
                <span className="flex items-center gap-2">
                  <UserIcon className="w-4 h-4 text-[var(--riwaq-accent)]" />
                  <span>{currentUser ? `${t.myAccount} (${currentUser.displayName})` : `${t.login} / ${t.myAccount}`}</span>
                </span>
              </button>

              {currentUser?.role === 'admin' && (
                <button
                  onClick={() => {
                    onOpenAdmin();
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center gap-2 text-sm font-medium text-[var(--riwaq-accent)] py-2.5 px-3 rounded-lg hover:bg-[var(--riwaq-surface)]"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{t.admin}</span>
                </button>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};
