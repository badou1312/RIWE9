import React, { useState, useMemo } from 'react';
import {
  LayoutGrid,
  List,
  SlidersHorizontal,
  RotateCcw,
  Sparkles,
  Search
} from 'lucide-react';
import { Product, Category, Language, ProductVariantColor, SiteSectionsConfig } from '../types';
import { translations } from '../i18n/translations';
import { ProductCard } from './ProductCard';

interface ProductCatalogProps {
  products: Product[];
  categories: Category[];
  currentLang: Language;
  selectedCategory: string;
  onCategoryChange: (slug: string) => void;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onOpenQuickView: (product: Product) => void;
  onAddToCart: (product: Product, colorHex?: string, size?: string) => void;
  sectionConfig?: SiteSectionsConfig['catalogSection'];
}

export const ProductCatalog: React.FC<ProductCatalogProps> = ({
  products,
  categories,
  currentLang,
  selectedCategory,
  onCategoryChange,
  favorites,
  onToggleFavorite,
  onOpenQuickView,
  onAddToCart,
  sectionConfig,
}) => {
  const t = translations[currentLang];
  const isRtl = currentLang === 'ar';

  const [search, setSearch] = useState('');
  const [maxPrice, setMaxPrice] = useState<number>(260);
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [onlyInStock, setOnlyInStock] = useState<boolean>(false);
  const [onlyPromo, setOnlyPromo] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'newest' | 'bestsellers'>('featured');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showMobileFilters, setShowMobileFilters] = useState<boolean>(false);

  // Extract all available colors and sizes from current products
  const allColors = useMemo(() => {
    const map = new Map<string, ProductVariantColor>();
    products.forEach((p) => {
      p.colors.forEach((c) => {
        if (!map.has(c.hex)) map.set(c.hex, c);
      });
    });
    return Array.from(map.values());
  }, [products]);

  const allSizes = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      p.sizes.forEach((s) => set.add(s));
    });
    return Array.from(set);
  }, [products]);

  // Filtered and sorted products
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        // Category
        if (selectedCategory === 'promos') {
          if (!p.isPromo) return false;
        } else if (selectedCategory === 'new') {
          if (!p.isNew) return false;
        } else if (selectedCategory !== 'all' && p.category !== selectedCategory) {
          return false;
        }

        // Search
        if (search.trim()) {
          const q = search.toLowerCase().trim();
          const matchName = p.name.toLowerCase().includes(q) || (p.nameAr && p.nameAr.includes(q));
          const matchDesc = p.description.toLowerCase().includes(q);
          const matchTag = p.tags?.some((tg) => tg.toLowerCase().includes(q));
          if (!matchName && !matchDesc && !matchTag) return false;
        }

        // Price
        if (p.price > maxPrice) return false;

        // Color
        if (selectedColor && !p.colors.some((c) => c.hex === selectedColor)) return false;

        // Size
        if (selectedSize && !p.sizes.includes(selectedSize)) return false;

        // In stock
        if (onlyInStock && (!p.inStock || p.stockCount <= 0)) return false;

        // Promo
        if (onlyPromo && !p.isPromo) return false;

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        if (sortBy === 'newest') return (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0);
        if (sortBy === 'bestsellers') return (b.isBestseller ? 1 : 0) - (a.isBestseller ? 1 : 0);
        return 0; // featured
      });
  }, [products, selectedCategory, search, maxPrice, selectedColor, selectedSize, onlyInStock, onlyPromo, sortBy]);

  const resetFilters = () => {
    setSearch('');
    setMaxPrice(260);
    setSelectedColor('');
    setSelectedSize('');
    setOnlyInStock(false);
    setOnlyPromo(false);
    setSortBy('featured');
    onCategoryChange('all');
  };

  if (sectionConfig && (!sectionConfig.visible || sectionConfig.deleted)) {
    return null;
  }

  return (
    <section id="boutique" className="py-12 sm:py-16 bg-[var(--riwaq-bg)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--riwaq-accent-soft)] uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                {isRtl
                  ? (sectionConfig?.eyebrowAr || "المتجر والكتالوج")
                  : (sectionConfig?.eyebrow || "Boutique & Catalogue")}
              </span>
            </div>
            <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[var(--riwaq-ink)] mt-1">
              {isRtl
                ? (sectionConfig?.titleAr || t.allProducts)
                : (sectionConfig?.title || t.allProducts)}
            </h2>
          </div>

          {/* Quick Category Segmented Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none">
            <button
              onClick={() => onCategoryChange('all')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-[var(--riwaq-cta)] text-[var(--riwaq-cta-text)] shadow-sm'
                  : 'bg-[var(--riwaq-card)] text-[var(--riwaq-ink)] border border-[var(--riwaq-border)] hover:border-[var(--riwaq-accent)]'
              }`}
            >
              {isRtl ? "الكل" : "Tous"}
            </button>
            {categories.map((c) => (
              <button
                key={c.slug}
                onClick={() => onCategoryChange(c.slug)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  selectedCategory === c.slug
                    ? 'bg-[var(--riwaq-cta)] text-[var(--riwaq-cta-text)] shadow-sm'
                    : 'bg-[var(--riwaq-card)] text-[var(--riwaq-ink)] border border-[var(--riwaq-border)] hover:border-[var(--riwaq-accent)]'
                }`}
              >
                {isRtl && c.nameAr ? c.nameAr : c.name}
              </button>
            ))}
            <button
              onClick={() => onCategoryChange('promos')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedCategory === 'promos'
                  ? 'bg-[#C06C54] text-white shadow-sm'
                  : 'bg-[#FDF0EC] text-[#C06C54] border border-[#F5C2B5]'
              }`}
            >
              {t.promotions}
            </button>
          </div>
        </div>

        {/* Toolbar: Filters Toggle, Search, Sort & View Mode */}
        <div className="bg-[var(--riwaq-card)] riwaq-themed-card border border-[var(--riwaq-border)] p-3 sm:p-4 mb-6 sm:mb-8 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 sm:gap-3 w-full sm:flex-1 min-w-0 sm:max-w-md">
            <button
              onClick={() => setShowMobileFilters(!showMobileFilters)}
              className="lg:hidden px-3 py-2 bg-[var(--riwaq-surface)] text-[var(--riwaq-ink)] rounded-xl text-xs font-bold flex items-center gap-1.5 border border-[var(--riwaq-border)] shrink-0"
            >
              <SlidersHorizontal className="w-4 h-4 text-[var(--riwaq-accent)]" />
              <span>Filtres</span>
            </button>

            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 text-[var(--riwaq-muted)] absolute left-3 rtl:left-auto rtl:right-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Rechercher par nom..."
                className="w-full pl-9 pr-3 rtl:pl-3 rtl:pr-9 py-2 text-xs bg-[var(--riwaq-bg)] text-[var(--riwaq-ink)] border border-[var(--riwaq-border)] rounded-xl focus:outline-none focus:border-[var(--riwaq-accent)]"
              />
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto">
            {/* Sort Select */}
            <div className="flex items-center gap-1.5 text-xs text-[var(--riwaq-muted)] w-full sm:w-auto">
              <span className="font-medium shrink-0">{t.sortBy} :</span>
              <select
                value={sortBy}
                onChange={(e: any) => setSortBy(e.target.value)}
                className="w-full sm:w-auto text-xs bg-[var(--riwaq-bg)] border border-[var(--riwaq-border)] rounded-xl px-2.5 py-2 text-[var(--riwaq-ink)] font-medium focus:outline-none"
              >
                <option value="featured">{t.sortFeatured}</option>
                <option value="price-asc">{t.sortPriceAsc}</option>
                <option value="price-desc">{t.sortPriceDesc}</option>
                <option value="newest">{t.sortNewest}</option>
                <option value="bestsellers">{t.sortBestsellers}</option>
              </select>
            </div>

            {/* View Mode Toggle */}
            <div className="hidden sm:flex items-center border border-[var(--riwaq-border)] rounded-xl p-0.5 bg-[var(--riwaq-bg)]">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg transition-colors ${
                  viewMode === 'grid' ? 'bg-[var(--riwaq-card)] shadow-sm text-[var(--riwaq-ink)]' : 'text-[var(--riwaq-muted)] hover:text-[var(--riwaq-ink)]'
                }`}
                title="Grille"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-lg transition-colors ${
                  viewMode === 'list' ? 'bg-[var(--riwaq-card)] shadow-sm text-[var(--riwaq-ink)]' : 'text-[var(--riwaq-muted)] hover:text-[var(--riwaq-ink)]'
                }`}
                title="Liste"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Catalog Main Layout: Sidebar Filters + Products Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Desktop Filter Sidebar / Mobile Collapsible */}
          <aside className={`lg:col-span-3 space-y-6 ${showMobileFilters ? 'block' : 'hidden lg:block'}`}>
            <div className="bg-[var(--riwaq-card)] riwaq-themed-card border border-[var(--riwaq-border)] p-5 space-y-6 shadow-sm sticky top-24">
              <div className="flex items-center justify-between border-b border-[var(--riwaq-border)] pb-3">
                <h3 className="font-serif text-base font-bold text-[var(--riwaq-ink)] flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-[var(--riwaq-accent)]" />
                  <span>Filtres</span>
                </h3>
                <button
                  onClick={resetFilters}
                  className="text-[11px] text-[var(--riwaq-muted)] hover:text-[#C06C54] flex items-center gap-1 transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>{t.resetFilters}</span>
                </button>
              </div>

              {/* Price Filter Slider */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-[var(--riwaq-ink)]">
                  <span>{t.filterByPrice}</span>
                  <span className="font-mono text-[var(--riwaq-accent)] font-bold tabular-nums">
                    Jusqu'à {maxPrice} {t.currency}
                  </span>
                </div>
                <input
                  type="range"
                  min="40"
                  max="260"
                  step="5"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full accent-[var(--riwaq-accent)] cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-[var(--riwaq-muted)] font-mono">
                  <span>40 DT</span>
                  <span>260 DT</span>
                </div>
              </div>

              {/* Colors Filter */}
              {allColors.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-[var(--riwaq-border)]">
                  <span className="text-xs font-semibold text-[var(--riwaq-ink)] block">
                    {t.filterByColor}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => setSelectedColor('')}
                      className={`px-2 py-1 rounded text-[11px] border transition-colors ${
                        selectedColor === ''
                          ? 'bg-[var(--riwaq-cta)] text-[var(--riwaq-cta-text)] border-[var(--riwaq-cta)]'
                          : 'bg-[var(--riwaq-bg)] text-[var(--riwaq-ink)] border-[var(--riwaq-border)]'
                      }`}
                    >
                      Toutes
                    </button>
                    {allColors.map((c) => (
                      <button
                        key={c.hex}
                        onClick={() => setSelectedColor(selectedColor === c.hex ? '' : c.hex)}
                        className={`w-6 h-6 rounded-full border-2 transition-all flex items-center justify-center ${
                          selectedColor === c.hex
                            ? 'border-[var(--riwaq-ink)] scale-110 shadow-sm ring-2 ring-black/10'
                            : 'border-transparent hover:scale-105'
                        }`}
                        style={{ backgroundColor: c.hex }}
                        title={isRtl && c.nameAr ? c.nameAr : c.name}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Sizes Filter */}
              {allSizes.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-[var(--riwaq-border)]">
                  <span className="text-xs font-semibold text-[var(--riwaq-ink)] block">
                    {t.filterBySize}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {allSizes.slice(0, 6).map((sz) => (
                      <button
                        key={sz}
                        onClick={() => setSelectedSize(selectedSize === sz ? '' : sz)}
                        className={`px-2.5 py-1 text-[11px] rounded-lg border transition-colors ${
                          selectedSize === sz
                            ? 'bg-[var(--riwaq-cta)] text-[var(--riwaq-cta-text)] border-[var(--riwaq-cta)]'
                            : 'bg-[var(--riwaq-card)] text-[var(--riwaq-ink)] border-[var(--riwaq-border)] hover:border-[var(--riwaq-accent)]'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Availability Toggles */}
              <div className="space-y-2.5 pt-2 border-t border-[var(--riwaq-border)] text-xs">
                <label className="flex items-center gap-2 text-[var(--riwaq-ink)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={onlyInStock}
                    onChange={(e) => setOnlyInStock(e.target.checked)}
                    className="rounded border-[var(--riwaq-border)] accent-[var(--riwaq-accent)]"
                  />
                  <span>{t.inStockOnly}</span>
                </label>

                <label className="flex items-center gap-2 text-[var(--riwaq-ink)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={onlyPromo}
                    onChange={(e) => setOnlyPromo(e.target.checked)}
                    className="rounded border-[var(--riwaq-border)] accent-[var(--riwaq-accent)]"
                  />
                  <span>{t.onPromoOnly}</span>
                </label>
              </div>
            </div>
          </aside>

          {/* Products Grid Column */}
          <div className="lg:col-span-9 space-y-6">
            <div className="flex items-center justify-between text-xs text-[var(--riwaq-muted)]">
              <span>
                <strong>{filteredProducts.length}</strong> {t.itemsCount} affiché(s)
              </span>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="bg-[var(--riwaq-card)] riwaq-themed-card border border-[var(--riwaq-border)] p-12 text-center space-y-3">
                <p className="text-base font-serif font-bold text-[var(--riwaq-ink)]">
                  {t.noProductsFound}
                </p>
                <button
                  onClick={resetFilters}
                  className="px-4 py-2 bg-[var(--riwaq-cta)] text-[var(--riwaq-cta-text)] text-xs font-semibold rounded-xl hover:opacity-90 transition-colors"
                >
                  {t.resetFilters}
                </button>
              </div>
            ) : viewMode === 'grid' ? (
              <div className="grid grid-cols-2 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-6">
                {filteredProducts.map((prod) => (
                  <ProductCard
                    key={prod.id}
                    product={prod}
                    currentLang={currentLang}
                    isFavorite={favorites.includes(prod.id)}
                    onToggleFavorite={onToggleFavorite}
                    onOpenQuickView={onOpenQuickView}
                    onAddToCart={onAddToCart}
                  />
                ))}
              </div>
            ) : (
              /* List Mode */
              <div className="space-y-4">
                {filteredProducts.map((prod) => (
                  <div
                    key={prod.id}
                    className="flex flex-col sm:flex-row gap-4 p-4 riwaq-themed-card border border-[var(--riwaq-border)] bg-[var(--riwaq-card)] hover:border-[var(--riwaq-accent)] transition-all hover:shadow-md"
                  >
                    <div
                      onClick={() => onOpenQuickView(prod)}
                      className="w-full sm:w-48 aspect-square rounded-xl overflow-hidden bg-[var(--riwaq-surface)] cursor-pointer shrink-0"
                    >
                      <img
                        src={prod.images[0]}
                        alt={prod.name}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>

                    <div className="flex-1 flex flex-col justify-between space-y-3">
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-semibold text-[var(--riwaq-accent)] uppercase">
                            {prod.category}
                          </span>
                          <span className="font-serif text-lg font-bold text-[var(--riwaq-ink)] tabular-nums">
                            {prod.price} {t.currency}
                          </span>
                        </div>
                        <h3
                          onClick={() => onOpenQuickView(prod)}
                          className="font-serif text-lg font-bold text-[var(--riwaq-ink)] cursor-pointer hover:text-[var(--riwaq-accent)]"
                        >
                          {isRtl && prod.nameAr ? prod.nameAr : prod.name}
                        </h3>
                        <p className="text-xs text-[var(--riwaq-muted)] line-clamp-2 mt-1">
                          {isRtl && prod.descriptionAr ? prod.descriptionAr : prod.description}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-[var(--riwaq-border)]">
                        <span className="text-xs text-[var(--riwaq-accent)] font-medium">
                          {prod.inStock ? t.inStockStatus : t.outOfStockStatus}
                        </span>
                        <button
                          onClick={() => onAddToCart(prod)}
                          className="px-4 py-2 bg-[var(--riwaq-cta)] hover:opacity-90 text-[var(--riwaq-cta-text)] text-xs font-semibold rounded-xl"
                        >
                          {t.addToCart}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
