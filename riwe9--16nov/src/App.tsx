import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Product,
  Category,
  CartItem,
  Order,
  Promotion,
  StoreSettings,
  Language,
  UserAccount,
  ProductVariantColor
} from './types';
import {
  getProducts,
  getCategories,
  getOrders,
  getPromotions,
  getStoreSettings,
  getFavoriteProductIds,
  toggleFavoriteProductId,
  syncLocalDataToFirestore
} from './services/storeService';
import { getCurrentUser, subscribeToAuthChanges, isFirebaseSessionActive } from './services/authService';
import { translations } from './i18n/translations';
import { INITIAL_SITE_SECTIONS, DEFAULT_STORE_THEME } from './data/initialData';

// Components
import { Header } from './components/Header';
import { HeroBanner } from './components/HeroBanner';
import { CategoryShowcase } from './components/CategoryShowcase';
import { ProductCatalog } from './components/ProductCatalog';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer, AppliedPromoPayload } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { OrderSuccessModal } from './components/OrderSuccessModal';
import { FavoritesDrawer } from './components/FavoritesDrawer';
import { SearchModal } from './components/SearchModal';
import { AuthModal } from './components/AuthModal';
import { Footer } from './components/Footer';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { Star, ShieldCheck, Heart, Sparkles, Check } from 'lucide-react';

const CART_STORAGE_KEY = 'dar_alyssa_cart';

export default function App() {
  // Localization
  const [currentLang, setCurrentLang] = useState<Language>('fr');
  const isRtl = currentLang === 'ar';

  useEffect(() => {
    document.documentElement.setAttribute('dir', isRtl ? 'rtl' : 'ltr');
    document.documentElement.lang = currentLang;
  }, [currentLang, isRtl]);

  // Core Data States
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [storeSettings, setStoreSettings] = useState<StoreSettings>({
    storeName: "رِواق",
    storeTagline: "",
    storeNameAr: "رِواق",
    storeTaglineAr: "",
    logoUrl: "/assets/aistudio/logo1_T_f140b02f.png",
    bannerTitle: "Sublimez votre intérieur avec élégance",
    bannerSubtitle: "Découvrez notre sélection de textiles et accessoires soigneusement choisis pour votre confort.",
    bannerCta: "Découvrir la collection",
    bannerTitleAr: "أناقة منزلك تبدأ من هنا",
    bannerSubtitleAr: "لمسة أناقة تجعل منزلك أكثر دفئاً مع تشكيلة مفروشات رِواق الفاخرة.",
    bannerCtaAr: "تسوقوا التشكيلة الآن",
    bannerImage: "/assets/aistudio/Logo_2_T_d359c70e.png",
    phone: "+216 29 450 120",
    whatsapp: "+216 29 450 120",
    email: "contact@riwaq.tn",
    address: "Avenue Habib Bourguiba, La Marsa, Tunis",
    facebookUrl: "https://facebook.com/riwaq.officiel",
    instagramUrl: "https://instagram.com/riwaq.home",
    standardShippingFee: 7,
    freeShippingThreshold: 150,
    siteSections: INITIAL_SITE_SECTIONS,
    theme: DEFAULT_STORE_THEME,
  });

  // User and Favorites
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);

  // Cart State with LocalStorage sync
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const stored = localStorage.getItem(CART_STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
  }, [cartItems]);

  // Selected Category filter
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Modals
  const [activeProductModal, setActiveProductModal] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isFavoritesOpen, setIsFavoritesOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [successOrder, setSuccessOrder] = useState<Order | null>(null);

  // Applied coupon for checkout
  const [checkoutPromo, setCheckoutPromo] = useState<AppliedPromoPayload | undefined>();

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const deepLinkHandledRef = useRef(false);

  // Fetch all initial data
  const loadStoreData = useCallback(async () => {
    try {
      const [prods, cats, ords, promos, settings] = await Promise.all([
        getProducts(),
        getCategories(),
        getOrders(),
        getPromotions(),
        getStoreSettings(),
      ]);
      setProducts(prods);
      setCategories(cats);
      setOrders(ords);
      setPromotions(promos);
      setStoreSettings(settings);
      setFavorites(getFavoriteProductIds());

      if (!deepLinkHandledRef.current) {
        deepLinkHandledRef.current = true;
        const sharedProdKey = new URLSearchParams(window.location.search).get('product');
        if (sharedProdKey) {
          const matched = prods.find(
            (p) => p.id === sharedProdKey || p.slug === sharedProdKey
          );
          if (matched) {
            setActiveProductModal(matched);
          }
        }
      }
    } catch (e) {
      console.error("Error loading store data", e);
    }
  }, []);

  const handleOpenAdmin = useCallback(() => {
    if (currentUser?.role === 'admin') {
      setIsAdminOpen(true);
    } else {
      setIsAuthOpen(true);
    }
  }, [currentUser]);

  useEffect(() => {
    loadStoreData();
    getCurrentUser().then((user) => {
      setCurrentUser(user);
      // Check URL hash or path for discreet admin route (/admin, #admin, ?admin)
      const isAdminRoute =
        window.location.hash === '#admin' ||
        window.location.pathname === '/admin' ||
        new URLSearchParams(window.location.search).has('admin');
      if (isAdminRoute) {
        if (user?.role === 'admin') {
          setIsAdminOpen(true);
        } else {
          setIsAuthOpen(true);
        }
      }
    });
    const unsubscribe = subscribeToAuthChanges(setCurrentUser);

    const handleHash = () => {
      if (window.location.hash === '#admin') {
        getCurrentUser().then((user) => {
          if (user?.role === 'admin') {
            setIsAdminOpen(true);
          } else {
            setIsAuthOpen(true);
          }
        });
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        getCurrentUser().then((user) => {
          if (user?.role === 'admin') {
            setIsAdminOpen(true);
          } else {
            setIsAuthOpen(true);
          }
        });
      }
    };

    window.addEventListener('hashchange', handleHash);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      unsubscribe();
      window.removeEventListener('hashchange', handleHash);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [loadStoreData]);

  // Reload Firestore orders & ensure initial local data is synced when Firebase user changes
  useEffect(() => {
    if (!currentUser) return;
    if (currentUser.role === 'admin' && isFirebaseSessionActive()) {
      syncLocalDataToFirestore()
        .then(() => loadStoreData())
        .catch(() => loadStoreData());
    } else {
      loadStoreData();
    }
  }, [currentUser?.uid, currentUser?.role, loadStoreData]);

  // Favorite handler
  const handleToggleFavorite = (productId: string) => {
    const updated = toggleFavoriteProductId(productId);
    setFavorites(updated);
    const added = updated.includes(productId);
    showToast(added ? "Ajouté à vos favoris !" : "Retiré de vos favoris.");
  };

  // Add to Cart handler
  const handleAddToCart = (
    product: Product,
    quantity: number = 1,
    selectedColor?: ProductVariantColor,
    selectedSize?: string
  ) => {
    const color = selectedColor || product.colors[0] || { name: 'Standard', hex: '#FAF9F6' };
    const size = selectedSize || product.sizes[0] || 'Standard';
    const cartItemId = `${product.id}_${color.hex}_${size}`;

    setCartItems((prev) => {
      const existingIndex = prev.findIndex((item) => item.id === cartItemId);
      if (existingIndex >= 0) {
        const next = [...prev];
        next[existingIndex].quantity += quantity;
        return next;
      } else {
        return [
          ...prev,
          {
            id: cartItemId,
            product,
            quantity,
            selectedColor: color,
            selectedSize: size,
          },
        ];
      }
    });

    showToast(`${product.name} ajouté au panier !`);
  };

  // Buy Now (Direct Checkout) handler
  const handleBuyNow = (
    product: Product,
    quantity: number = 1,
    selectedColor: ProductVariantColor,
    selectedSize: string
  ) => {
    handleAddToCart(product, quantity, selectedColor, selectedSize);
    setActiveProductModal(null);
    setCheckoutPromo(undefined);
    setIsCheckoutOpen(true);
  };

  // Cart quantity controls
  const handleUpdateCartQuantity = (cartItemId: string, newQty: number) => {
    if (newQty <= 0) {
      handleRemoveCartItem(cartItemId);
    } else {
      setCartItems((prev) =>
        prev.map((it) => (it.id === cartItemId ? { ...it, quantity: newQty } : it))
      );
    }
  };

  const handleRemoveCartItem = (cartItemId: string) => {
    setCartItems((prev) => prev.filter((it) => it.id !== cartItemId));
  };

  // Checkout transitions
  const handleProceedToCheckout = (promo?: AppliedPromoPayload) => {
    setCheckoutPromo(promo);
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  const handleOrderSuccess = (order: Order) => {
    setIsCheckoutOpen(false);
    setCheckoutPromo(undefined);
    setCartItems([]);
    setSuccessOrder(order);
    loadStoreData();
  };

  // Favorite Products list
  const favoriteProducts = products.filter((p) => favorites.includes(p.id));

  // Total cart badge counter
  const cartBadgeCount = cartItems.reduce((acc, it) => acc + it.quantity, 0);

  // Active storefront theme tokens
  const activeTheme = { ...DEFAULT_STORE_THEME, ...(storeSettings.theme || {}) };
  const radiusValue =
    activeTheme.radiusStyle === 'sharp'
      ? '0.375rem'
      : activeTheme.radiusStyle === 'soft'
      ? '0.75rem'
      : '1rem';

  const storefrontThemeVars = {
    '--riwaq-bg': activeTheme.bgPrimary,
    '--riwaq-surface': activeTheme.bgSecondary,
    '--riwaq-card': activeTheme.cardBg,
    '--riwaq-border': activeTheme.borderColor,
    '--riwaq-ink': activeTheme.textPrimary,
    '--riwaq-muted': activeTheme.textMuted,
    '--riwaq-accent': activeTheme.accentColor,
    '--riwaq-accent-soft': activeTheme.accentSoft,
    '--riwaq-cta': activeTheme.ctaBg,
    '--riwaq-cta-text': activeTheme.ctaText,
    '--riwaq-footer-bg': activeTheme.footerBg,
    '--riwaq-footer-text': activeTheme.footerText,
    '--riwaq-hero-frame-bg': activeTheme.heroFrameBg,
    '--riwaq-radius': radiusValue,
  } as React.CSSProperties;

  return (
    <div
      style={storefrontThemeVars}
      className={`min-h-screen overflow-x-clip bg-[var(--riwaq-bg)] text-[var(--riwaq-ink)] flex flex-col font-sans print:min-h-0 print:bg-white print:block ${isRtl ? 'rtl' : 'ltr'}`}
    >
      {/* Toast Notification */}
      {toastMessage && (
        <div className="print:hidden fixed bottom-6 right-6 rtl:right-auto rtl:left-6 z-50 bg-[var(--riwaq-cta)] text-[var(--riwaq-cta-text)] px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 text-xs font-semibold animate-in fade-in slide-in-from-bottom-2">
          <Check className="w-4 h-4 text-[#D4A39D]" />
          <span>{toastMessage}</span>
        </div>
      )}

      <div
        data-heading-font={activeTheme.headingFont || 'serif'}
        data-radius={activeTheme.radiusStyle || 'rounded'}
        className={`riwaq-storefront flex flex-col flex-1 ${successOrder || isAdminOpen ? 'print:hidden' : ''}`}
      >
        {/* Header */}
      <Header
        currentLang={currentLang}
        onLanguageChange={setCurrentLang}
        cartCount={cartBadgeCount}
        favoritesCount={favorites.length}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenFavorites={() => setIsFavoritesOpen(true)}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenAccount={() => setIsAuthOpen(true)}
        onSelectCategory={(slug) => {
          setSelectedCategory(slug);
          const el = document.getElementById('boutique');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }}
        activeCategory={selectedCategory}
        categories={categories}
        storeSettings={storeSettings}
        currentUser={currentUser}
        onOpenAdmin={handleOpenAdmin}
      />

      {/* Main Page Layout */}
      <main className="flex-1">
        {/* Hero Section */}
        <HeroBanner
          currentLang={currentLang}
          storeSettings={storeSettings}
          onCtaClick={() => {
            const el = document.getElementById('boutique');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}
        />

        {/* Visual Category Navigation */}
        <CategoryShowcase
          categories={categories}
          products={products}
          currentLang={currentLang}
          onSelectCategory={(slug) => {
            setSelectedCategory(slug);
            const el = document.getElementById('boutique');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}
          activeCategory={selectedCategory}
          sectionConfig={storeSettings.siteSections?.categoriesSection}
        />

        {/* Main Product Catalog & Filters */}
        <ProductCatalog
          products={products}
          categories={categories}
          currentLang={currentLang}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          favorites={favorites}
          onToggleFavorite={handleToggleFavorite}
          onOpenQuickView={setActiveProductModal}
          onAddToCart={(p, c, s) => {
            const col = p.colors.find((colItem) => colItem.hex === c) || p.colors[0];
            handleAddToCart(p, 1, col, s);
          }}
          sectionConfig={storeSettings.siteSections?.catalogSection}
        />

        {/* Custom Sections added by Admin */}
        {(storeSettings.siteSections?.customSections || [])
          .filter((sec) => sec.visible)
          .map((sec) => {
            const bgClasses =
              sec.backgroundStyle === 'dark'
                ? 'bg-[var(--riwaq-footer-bg)] text-[var(--riwaq-footer-text)] border-t border-[var(--riwaq-border)]'
                : sec.backgroundStyle === 'sand'
                ? 'bg-[var(--riwaq-surface)] text-[var(--riwaq-ink)] border-t border-[var(--riwaq-border)]'
                : sec.backgroundStyle === 'white'
                ? 'bg-[var(--riwaq-card)] text-[var(--riwaq-ink)] border-t border-[var(--riwaq-border)]'
                : 'bg-[var(--riwaq-bg)] text-[var(--riwaq-ink)] border-t border-[var(--riwaq-border)]';
            const subTextClass = sec.backgroundStyle === 'dark' ? 'opacity-80' : 'text-[var(--riwaq-muted)]';

            return (
              <section key={sec.id} className={`py-12 sm:py-16 ${bgClasses}`}>
                <div className="max-w-5xl mx-auto px-4 sm:px-8 text-center space-y-4">
                  {(sec.eyebrow || sec.eyebrowAr) && (
                    <span className="text-xs font-semibold text-[var(--riwaq-accent-soft)] uppercase tracking-widest block">
                      {isRtl && sec.eyebrowAr ? sec.eyebrowAr : sec.eyebrow}
                    </span>
                  )}
                  <h2 className="font-serif text-2xl sm:text-3xl font-bold">
                    {isRtl && sec.titleAr ? sec.titleAr : sec.title}
                  </h2>
                  <p className={`text-xs sm:text-sm max-w-2xl mx-auto leading-relaxed whitespace-pre-line ${subTextClass}`}>
                    {isRtl && sec.bodyAr ? sec.bodyAr : sec.body}
                  </p>
                  {(sec.ctaLabel || sec.ctaLabelAr) && (
                    <div className="pt-2">
                      <button
                        onClick={() => {
                          if (sec.ctaCategorySlug) {
                            setSelectedCategory(sec.ctaCategorySlug);
                          }
                          const el = document.getElementById('boutique');
                          if (el) el.scrollIntoView({ behavior: 'smooth' });
                        }}
                        className={`px-6 py-3 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                          sec.backgroundStyle === 'dark'
                            ? 'bg-[var(--riwaq-card)] text-[var(--riwaq-ink)] hover:opacity-90'
                            : 'bg-[var(--riwaq-cta)] text-[var(--riwaq-cta-text)] hover:opacity-90'
                        }`}
                      >
                        {isRtl && sec.ctaLabelAr ? sec.ctaLabelAr : sec.ctaLabel}
                      </button>
                    </div>
                  )}
                </div>
              </section>
            );
          })}

        {/* Why Choose Us & Customer Reviews */}
        {(() => {
          const testSec = storeSettings.siteSections?.testimonialsSection || INITIAL_SITE_SECTIONS.testimonialsSection;
          const visibleReviews = (testSec.items || []).filter((r) => r.visible);
          if (!testSec.visible || testSec.deleted || visibleReviews.length === 0) {
            return null;
          }
          return (
            <section className="py-16 bg-[var(--riwaq-surface)] border-t border-[var(--riwaq-border)]">
              <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-12">
                <div className="text-center max-w-2xl mx-auto space-y-2">
                  <span className="text-xs font-semibold text-[var(--riwaq-accent-soft)] uppercase tracking-widest">
                    {isRtl ? (testSec.eyebrowAr || "آراء حرفائنا في تونس") : (testSec.eyebrow || "Confiance & Satisfaction")}
                  </span>
                  <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[var(--riwaq-ink)]">
                    {isRtl ? (testSec.titleAr || "ماذا يقول حرفاؤنا الكرام ؟") : (testSec.title || "Ce que disent nos clients")}
                  </h2>
                  <p className="text-xs sm:text-sm text-[var(--riwaq-muted)]">
                    {isRtl
                      ? (testSec.subtitleAr || "أكثر من 1,400 منزل في كامل تراب الجمهورية التونسية اختاروا رِواق لراحة غرفهم.")
                      : (testSec.subtitle || "Des retours authentiques de clients livrés à Tunis, Sousse, Sfax, Nabeul et Bizerte.")}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {visibleReviews.map((rev) => (
                    <div key={rev.id} className="p-6 bg-[var(--riwaq-card)] riwaq-themed-card border border-[var(--riwaq-border)] shadow-sm space-y-3 flex flex-col justify-between">
                      <div className="space-y-3">
                        <div className="flex items-center text-[#D4A017]">
                          {[...Array(Math.max(1, Math.min(5, rev.rating || 5)))].map((_, i) => (
                            <Star key={i} className="w-4 h-4 fill-current" />
                          ))}
                        </div>
                        <p className="text-xs text-[var(--riwaq-ink)] opacity-90 leading-relaxed italic">
                          {isRtl && rev.commentAr ? rev.commentAr : rev.comment}
                        </p>
                      </div>
                      <div className="pt-2 border-t border-[var(--riwaq-border)] flex items-center justify-between text-xs">
                        <span className="font-bold text-[var(--riwaq-ink)]">{rev.author}</span>
                        <span className="text-[var(--riwaq-accent-soft)]">{rev.location}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          );
        })()}
      </main>

      {/* Footer */}
      <Footer
        storeSettings={storeSettings}
        categories={categories}
        currentLang={currentLang}
        onSelectCategory={(slug) => {
          setSelectedCategory(slug);
          const el = document.getElementById('boutique');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }}
        onOpenAdmin={handleOpenAdmin}
        isAdmin={currentUser?.role === 'admin'}
        />
      </div>

      {/* MODAL: PRODUCT DETAILS */}
      <ProductDetailModal
        product={activeProductModal}
        allProducts={products}
        currentLang={currentLang}
        onClose={() => setActiveProductModal(null)}
        onAddToCart={(p, q, c, s) => {
          handleAddToCart(p, q, c, s);
          setActiveProductModal(null);
        }}
        onBuyNow={handleBuyNow}
        isFavorite={activeProductModal ? favorites.includes(activeProductModal.id) : false}
        onToggleFavorite={handleToggleFavorite}
        onSelectProduct={setActiveProductModal}
      />

      {/* DRAWER: CART */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onProceedToCheckout={handleProceedToCheckout}
        currentLang={currentLang}
        storeSettings={storeSettings}
      />

      {/* MODAL: CHECKOUT */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cartItems={cartItems}
        appliedPromo={checkoutPromo}
        currentLang={currentLang}
        storeSettings={storeSettings}
        onOrderSuccess={handleOrderSuccess}
      />

      {/* MODAL: ORDER SUCCESS */}
      <OrderSuccessModal
        isOpen={Boolean(successOrder)}
        order={successOrder}
        onClose={() => setSuccessOrder(null)}
        currentLang={currentLang}
        storeSettings={storeSettings}
      />

      {/* DRAWER: FAVORITES */}
      <FavoritesDrawer
        isOpen={isFavoritesOpen}
        onClose={() => setIsFavoritesOpen(false)}
        favoriteProducts={favoriteProducts}
        onRemoveFavorite={handleToggleFavorite}
        onAddToCart={(p) => {
          handleAddToCart(p);
          setIsFavoritesOpen(false);
          setIsCartOpen(true);
        }}
        onSelectProduct={setActiveProductModal}
        currentLang={currentLang}
      />

      {/* MODAL: SEARCH */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        products={products}
        onSelectProduct={setActiveProductModal}
        currentLang={currentLang}
      />

      {/* MODAL: AUTH & ACCOUNT */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        currentUser={currentUser}
        onUserChange={setCurrentUser}
        orders={orders}
        currentLang={currentLang}
        onOpenAdmin={() => {
          setIsAuthOpen(false);
          setIsAdminOpen(true);
        }}
        logoUrl={storeSettings.logoUrl}
      />

      {/* FULLSCREEN ADMIN DASHBOARD (Protected) */}
      {isAdminOpen && currentUser?.role === 'admin' && (
        <AdminDashboard
          products={products}
          categories={categories}
          orders={orders}
          promotions={promotions}
          storeSettings={storeSettings}
          currentLang={currentLang}
          onRefreshData={loadStoreData}
          onClose={() => setIsAdminOpen(false)}
        />
      )}
    </div>
  );
}
