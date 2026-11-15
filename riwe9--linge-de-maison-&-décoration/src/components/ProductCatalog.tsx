import React, { useState, useMemo } from 'react';
import {
  LayoutGrid,
  List,
  SlidersHorizontal,
  RotateCcw,
  Sparkles,
  Search
} from 'lucide-react';
import { Product, Category, Language, ProductVariantColor } from '../types';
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

  return (
    <section id="boutique" className="py-12 sm:py-16 bg-[#FAF9F6]">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#8A9A86] uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isRtl ? "المتجر والكتالوج" : "Boutique & Catalogue"}</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#2D2A26] mt-1">
              {t.allProducts}
            </h2>
          </div>

          {/* Quick Category Segmented Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none">
            <button
              onClick={() => onCategoryChange('all')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-[#2D2A26] text-white shadow-sm'
                  : 'bg-white text-[#4A453F] border border-[#EAE4DC] hover:border-[#8A9A86]'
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
                    ? 'bg-[#2D2A26] text-white shadow-sm'
                    : 'bg-white text-[#4A453F] border border-[#EAE4DC] hover:border-[#8A9A86]'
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
        <div className="bg-white rounded-2xl border border-[#EAE4DC] p-3 sm:p-4 mb-8 shadow-sm flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-[200px] max-w-md">
            <button
              onClick={() => setShowMobileFilters(!showMobileFilters)}
              className="lg:hidden px-3 py-2 bg-[#F7F4EE] hover:bg-[#EFEAE2] text-[#2D2A26] rounded-xl text-xs font-bold flex items-center gap-2 border border-[#EAE4DC]"
            >
              <SlidersHorizontal className="w-4 h-4 text-[#8A9A86]" />
              <span>Filtres</span>
            </button>

            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#7C756B] absolute left-3 rtl:left-auto rtl:right-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Rechercher par nom..."
                className="w-full pl-9 pr-3 rtl:pl-3 rtl:pr-9 py-2 text-xs bg-[#FAF9F6] border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#8A9A86]"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Sort Select */}
            <div className="flex items-center gap-1.5 text-xs text-[#7C756B]">
              <span className="hidden sm:inline font-medium">{t.sortBy} :</span>
              <select
                value={sortBy}
                onChange={(e: any) => setSortBy(e.target.value)}
                className="text-xs bg-[#FAF9F6] border border-[#EAE4DC] rounded-xl px-2.5 py-2 text-[#2D2A26] font-medium focus:outline-none"
              >
                <option value="featured">{t.sortFeatured}</option>
                <option value="price-asc">{t.sortPriceAsc}</option>
                <option value="price-desc">{t.sortPriceDesc}</option>
                <option value="newest">{t.sortNewest}</option>
                <option value="bestsellers">{t.sortBestsellers}</option>
              </select>
            </div>

            {/* View Mode Toggle */}
            <div className="hidden sm:flex items-center border border-[#EAE4DC] rounded-xl p-0.5 bg-[#FAF9F6]">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg transition-colors ${
                  viewMode === 'grid' ? 'bg-white shadow-sm text-[#2D2A26]' : 'text-[#7C756B] hover:text-[#2D2A26]'
                }`}
                title="Grille"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-1.5 rounded-lg transition-colors ${
                  viewMode === 'list' ? 'bg-white shadow-sm text-[#2D2A26]' : 'text-[#7C756B] hover:text-[#2D2A26]'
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
            <div className="bg-white rounded-2xl border border-[#EAE4DC] p-5 space-y-6 shadow-sm sticky top-24">
              <div className="flex items-center justify-between border-b border-[#F5F2EC] pb-3">
                <h3 className="font-serif text-base font-bold text-[#2D2A26] flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-[#8A9A86]" />
                  <span>Filtres</span>
                </h3>
                <button
                  onClick={resetFilters}
                  className="text-[11px] text-[#7C756B] hover:text-[#C06C54] flex items-center gap-1 transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>{t.resetFilters}</span>
                </button>
              </div>

              {/* Price Filter Slider */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-[#2D2A26]">
                  <span>{t.filterByPrice}</span>
                  <span className="font-mono text-[#70826E] font-bold tabular-nums">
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
                  className="w-full accent-[#70826E] cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-[#9E988F] font-mono">
                  <span>40 DT</span>
                  <span>260 DT</span>
                </div>
              </div>

              {/* Colors Filter */}
              {allColors.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-[#F5F2EC]">
                  <span className="text-xs font-semibold text-[#2D2A26] block">
                    {t.filterByColor}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => setSelectedColor('')}
                      className={`px-2 py-1 rounded text-[11px] border transition-colors ${
                        selectedColor === ''
                          ? 'bg-[#2D2A26] text-white border-[#2D2A26]'
                          : 'bg-[#FAF9F6] text-[#4A453F] border-[#EAE4DC]'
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
                            ? 'border-[#2D2A26] scale-110 shadow-sm ring-2 ring-black/10'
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
                <div className="space-y-2 pt-2 border-t border-[#F5F2EC]">
                  <span className="text-xs font-semibold text-[#2D2A26] block">
                    {t.filterBySize}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {allSizes.slice(0, 6).map((sz) => (
                      <button
                        key={sz}
                        onClick={() => setSelectedSize(selectedSize === sz ? '' : sz)}
                        className={`px-2.5 py-1 text-[11px] rounded-lg border transition-colors ${
                          selectedSize === sz
                            ? 'bg-[#2D2A26] text-white border-[#2D2A26]'
                            : 'bg-white text-[#4A453F] border-[#EAE4DC] hover:border-[#8A9A86]'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Availability Toggles */}
              <div className="space-y-2.5 pt-2 border-t border-[#F5F2EC] text-xs">
                <label className="flex items-center gap-2 text-[#4A453F] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={onlyInStock}
                    onChange={(e) => setOnlyInStock(e.target.checked)}
                    className="rounded border-[#EAE4DC] text-[#70826E] focus:ring-[#70826E]"
                  />
                  <span>{t.inStockOnly}</span>
                </label>

                <label className="flex items-center gap-2 text-[#4A453F] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={onlyPromo}
                    onChange={(e) => setOnlyPromo(e.target.checked)}
                    className="rounded border-[#EAE4DC] text-[#70826E] focus:ring-[#70826E]"
                  />
                  <span>{t.onPromoOnly}</span>
                </label>
              </div>
            </div>
          </aside>

          {/* Products Grid Column */}
          <div className="lg:col-span-9 space-y-6">
            <div className="flex items-center justify-between text-xs text-[#7C756B]">
              <span>
                <strong>{filteredProducts.length}</strong> {t.itemsCount} affiché(s)
              </span>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#EAE4DC] p-12 text-center space-y-3">
                <p className="text-base font-serif font-bold text-[#2D2A26]">
                  {t.noProductsFound}
                </p>
                <button
                  onClick={resetFilters}
                  className="px-4 py-2 bg-[#2D2A26] text-white text-xs font-semibold rounded-xl hover:bg-[#3D3A36] transition-colors"
                >
                  {t.resetFilters}
                </button>
              </div>
            ) : viewMode === 'grid' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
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
                    className="flex flex-col sm:flex-row gap-4 p-4 rounded-2xl border border-[#EAE4DC] bg-white hover:border-[#8A9A86] transition-all hover:shadow-md"
                  >
                    <div
                      onClick={() => onOpenQuickView(prod)}
                      className="w-full sm:w-48 aspect-square rounded-xl overflow-hidden bg-[#F7F4EE] cursor-pointer shrink-0"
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
                          <span className="text-[11px] font-semibold text-[#8A9A86] uppercase">
                            {prod.category}
                          </span>
                          <span className="font-serif text-lg font-bold text-[#2D2A26] tabular-nums">
                            {prod.price} {t.currency}
                          </span>
                        </div>
                        <h3
                          onClick={() => onOpenQuickView(prod)}
                          className="font-serif text-lg font-bold text-[#2D2A26] cursor-pointer hover:text-[#8A9A86]"
                        >
                          {isRtl && prod.nameAr ? prod.nameAr : prod.name}
                        </h3>
                        <p className="text-xs text-[#7C756B] line-clamp-2 mt-1">
                          {isRtl && prod.descriptionAr ? prod.descriptionAr : prod.description}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-[#F5F2EC]">
                        <span className="text-xs text-[#70826E] font-medium">
                          {prod.inStock ? t.inStockStatus : t.outOfStockStatus}
                        </span>
                        <button
                          onClick={() => onAddToCart(prod)}
                          className="px-4 py-2 bg-[#2D2A26] hover:bg-[#3D3A36] text-white text-xs font-semibold rounded-xl"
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
