import React, { useState, useEffect, useCallback } from 'react';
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
  toggleFavoriteProductId
} from './services/storeService';
import { getCurrentUser, subscribeToAuthChanges } from './services/authService';
import { translations } from './i18n/translations';

// Components
import { Header } from './components/Header';
import { HeroBanner } from './components/HeroBanner';
import { CategoryShowcase } from './components/CategoryShowcase';
import { ProductCatalog } from './components/ProductCatalog';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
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
  const [checkoutPromo, setCheckoutPromo] = useState<{ code: string; discount: number } | undefined>();

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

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
    } catch (e) {
      console.error("Error loading store data", e);
    }
  }, []);

  useEffect(() => {
    loadStoreData();
    getCurrentUser().then(setCurrentUser);
    const unsubscribe = subscribeToAuthChanges(setCurrentUser);

    // Check URL hash for admin route (/admin or #admin)
    if (window.location.hash === '#admin' || window.location.pathname === '/admin') {
      setIsAdminOpen(true);
    }

    const handleHash = () => {
      if (window.location.hash === '#admin') setIsAdminOpen(true);
    };
    window.addEventListener('hashchange', handleHash);

    return () => {
      unsubscribe();
      window.removeEventListener('hashchange', handleHash);
    };
  }, [loadStoreData]);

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
  const handleProceedToCheckout = (promo?: { code: string; discount: number }) => {
    setCheckoutPromo(promo);
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  const handleOrderSuccess = (order: Order) => {
    setIsCheckoutOpen(false);
    setCartItems([]);
    setSuccessOrder(order);
    loadStoreData();
  };

  // Favorite Products list
  const favoriteProducts = products.filter((p) => favorites.includes(p.id));

  // Total cart badge counter
  const cartBadgeCount = cartItems.reduce((acc, it) => acc + it.quantity, 0);

  return (
    <div className={`min-h-screen bg-[#FAF9F6] text-[#2D2A26] flex flex-col font-sans ${isRtl ? 'rtl' : 'ltr'}`}>
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 rtl:right-auto rtl:left-6 z-50 bg-[#2D2A26] text-[#FAF9F6] px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 text-xs font-semibold animate-in fade-in slide-in-from-bottom-2">
          <Check className="w-4 h-4 text-[#D4A39D]" />
          <span>{toastMessage}</span>
        </div>
      )}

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
        storeSettings={storeSettings}
        currentUser={currentUser}
        onOpenAdmin={() => setIsAdminOpen(true)}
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
          currentLang={currentLang}
          onSelectCategory={(slug) => {
            setSelectedCategory(slug);
            const el = document.getElementById('boutique');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}
          activeCategory={selectedCategory}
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
        />

        {/* Why Choose Us & Customer Reviews */}
        <section className="py-16 bg-[#F7F4EE] border-t border-[#EAE4DC]">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-12">
            <div className="text-center max-w-2xl mx-auto space-y-2">
              <span className="text-xs font-semibold text-[#8A9A86] uppercase tracking-widest">
                {isRtl ? "آراء حرفائنا في تونس" : "Confiance & Satisfaction"}
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#2D2A26]">
                {isRtl ? "ماذا يقول حرفاؤنا الكرام ؟" : "Ce que disent nos clients"}
              </h2>
              <p className="text-xs sm:text-sm text-[#7C756B]">
                {isRtl
                  ? "أكثر من 1,400 منزل في كامل تراب الجمهورية التونسية اختاروا رِواق لراحة غرفهم."
                  : "Des retours authentiques de clients livrés à Tunis, Sousse, Sfax, Nabeul et Bizerte."}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 bg-white rounded-2xl border border-[#EAE4DC] shadow-sm space-y-3">
                <div className="flex items-center text-[#D4A017]">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="text-xs text-[#4A453F] leading-relaxed italic">
                  « La parure "Sauge Botanique avec les boutons en bois" est encore plus magnifique en vrai ! La qualité du coton est remarquable, le livreur était très ponctuel à La Marsa. Je recommande les yeux fermés. »
                </p>
                <div className="pt-2 border-t border-[#F5F2EC] flex items-center justify-between text-xs">
                  <span className="font-bold text-[#2D2A26]">Myriam K.</span>
                  <span className="text-[#8A9A86]">La Marsa, Tunis</span>
                </div>
              </div>

              <div className="p-6 bg-white rounded-2xl border border-[#EAE4DC] shadow-sm space-y-3">
                <div className="flex items-center text-[#D4A017]">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="text-xs text-[#4A453F] leading-relaxed italic">
                  « Le peignoir nid d'abeille vert sauge est d'un confort incroyable ! Coton doux, séchage rapide et présentation soignée avec le lien en raphia. Paiement cash très rassurant. »
                </p>
                <div className="pt-2 border-t border-[#F5F2EC] flex items-center justify-between text-xs">
                  <span className="font-bold text-[#2D2A26]">Henda B.</span>
                  <span className="text-[#8A9A86]">Sousse Ville</span>
                </div>
              </div>

              <div className="p-6 bg-white rounded-2xl border border-[#EAE4DC] shadow-sm space-y-3">
                <div className="flex items-center text-[#D4A017]">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <p className="text-xs text-[#4A453F] leading-relaxed italic">
                  « Commandé les sandales plates en cuir blanc avec une parure terracotta : reçu en 48h à Sfax. La pointure 38 correspond parfaitement et la parure ne rétrécit pas au lavage ! »
                </p>
                <div className="pt-2 border-t border-[#F5F2EC] flex items-center justify-between text-xs">
                  <span className="font-bold text-[#2D2A26]">Leila T.</span>
                  <span className="text-[#8A9A86]">Sfax</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <Footer
        storeSettings={storeSettings}
        currentLang={currentLang}
        onSelectCategory={(slug) => {
          setSelectedCategory(slug);
          const el = document.getElementById('boutique');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }}
        onOpenAdmin={() => setIsAdminOpen(true)}
      />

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
      />

      {/* FULLSCREEN ADMIN DASHBOARD */}
      {isAdminOpen && (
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
