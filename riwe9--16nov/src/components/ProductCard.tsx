import React from 'react';
import { Heart, ShoppingBag, Eye, Star } from 'lucide-react';
import { Product, Language } from '../types';
import { translations } from '../i18n/translations';

interface ProductCardProps {
  product: Product;
  currentLang: Language;
  isFavorite: boolean;
  onToggleFavorite: (productId: string) => void;
  onOpenQuickView: (product: Product) => void;
  onAddToCart: (product: Product, selectedColorHex?: string, selectedSize?: string) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  currentLang,
  isFavorite,
  onToggleFavorite,
  onOpenQuickView,
  onAddToCart,
}) => {
  const t = translations[currentLang];
  const isRtl = currentLang === 'ar';

  const displayName = isRtl && product.nameAr ? product.nameAr : product.name;
  const mainImage = product.images[0] || '/assets/aistudio/1_7dbe70fd.jpeg';
  const secondaryImage = product.images[1] || mainImage;

  return (
    <div className="group relative flex flex-col bg-[var(--riwaq-card)] riwaq-themed-card border border-[var(--riwaq-border)] hover:border-[var(--riwaq-accent)] overflow-hidden transition-all duration-300 hover:shadow-md">
      {/* Product Image Frame */}
      <div
        className="relative aspect-[4/3] sm:aspect-square bg-[var(--riwaq-surface)] overflow-hidden cursor-pointer"
        onClick={() => onOpenQuickView(product)}
      >
        <img
          src={mainImage}
          alt={displayName}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
          referrerPolicy="no-referrer"
        />

        {/* Hover image crossfade if available */}
        {product.images.length > 1 && (
          <img
            src={secondaryImage}
            alt={`${displayName} vue secondaire`}
            className="absolute inset-0 w-full h-full object-cover object-center opacity-0 group-hover:opacity-100 transition-opacity duration-500"
            loading="lazy"
            referrerPolicy="no-referrer"
          />
        )}

        {/* Status Badges */}
        <div className="absolute top-2 left-2 sm:top-3 sm:left-3 rtl:left-auto rtl:right-2 sm:rtl:right-3 flex flex-col gap-1 z-10">
          {product.isPromo && (
            <span className="px-2 py-0.5 rounded-md bg-[#C06C54] text-white text-[10px] sm:text-[11px] font-bold tracking-wide shadow-sm">
              {product.promoPercent ? `-${product.promoPercent}%` : t.promoBadge}
            </span>
          )}
          {product.isNew && !product.isPromo && (
            <span className="px-2 py-0.5 rounded-md bg-[var(--riwaq-accent)] text-white text-[10px] sm:text-[11px] font-bold tracking-wide shadow-sm">
              {t.newBadge}
            </span>
          )}
          {product.isBestseller && !product.isPromo && (
            <span className="px-2 py-0.5 rounded-md bg-[var(--riwaq-cta)] text-[var(--riwaq-cta-text)] text-[10px] sm:text-[11px] font-bold tracking-wide shadow-sm">
              {t.bestsellerBadge}
            </span>
          )}
        </div>

        {/* Floating Quick Action Buttons */}
        <div className="absolute top-2 right-2 sm:top-3 sm:right-3 rtl:right-auto rtl:left-2 sm:rtl:left-3 flex flex-col gap-1.5 z-10">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(product.id);
            }}
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all shadow-sm ${
              isFavorite
                ? 'bg-[#D4A39D] text-white'
                : 'bg-white/90 text-[#4A453F] hover:text-[#D4A39D] hover:bg-white'
            }`}
            title={t.favorites}
            aria-label="Ajouter aux favoris"
          >
            <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onOpenQuickView(product);
            }}
            className="hidden sm:flex w-8 h-8 rounded-full bg-white/90 hover:bg-white text-[#4A453F] hover:text-[#2D2A26] items-center justify-center transition-all shadow-sm opacity-0 group-hover:opacity-100"
            title={t.viewDetails}
            aria-label="Aperçu rapide"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>

        {/* Stock warning pill if low */}
        {product.stockCount <= 5 && product.stockCount > 0 && (
          <div className="absolute bottom-1.5 left-1.5 right-1.5 sm:bottom-2 sm:left-2 sm:right-2 bg-black/60 backdrop-blur-sm text-white text-[9px] sm:text-[10px] text-center py-0.5 sm:py-1 rounded truncate px-1">
            {isRtl ? `بقي ${product.stockCount} قطع فقط` : `Plus que ${product.stockCount} en stock !`}
          </div>
        )}
      </div>

      {/* Product Content Details */}
      <div className="p-2.5 sm:p-4 flex-1 flex flex-col justify-between space-y-2 sm:space-y-3">
        <div className="space-y-1 sm:space-y-1.5">
          {/* Rating */}
          <div className="flex items-center gap-1 text-[11px] sm:text-xs text-[var(--riwaq-muted)]">
            <div className="flex items-center text-[#D4A017]">
              <Star className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-current" />
            </div>
            <span className="font-semibold text-[var(--riwaq-ink)]">{product.rating || 4.9}</span>
            <span>({product.reviewCount || 12})</span>
          </div>

          {/* Product Title */}
          <h3
            onClick={() => onOpenQuickView(product)}
            className="font-serif text-sm sm:text-base font-bold text-[var(--riwaq-ink)] line-clamp-1 hover:text-[var(--riwaq-accent)] cursor-pointer transition-colors"
            title={displayName}
          >
            {displayName}
          </h3>

          {/* Price & Old Price */}
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="font-serif text-base sm:text-lg font-bold text-[var(--riwaq-ink)] tabular-nums">
              {product.price} {t.currency}
            </span>
            {product.oldPrice && (
              <span className="text-[11px] sm:text-xs text-[var(--riwaq-muted)] opacity-75 line-through tabular-nums">
                {product.oldPrice} {t.currency}
              </span>
            )}
          </div>
        </div>

        {/* Available Color Swatches & Sizes Info */}
        <div className="pt-1.5 sm:pt-2 border-t border-[var(--riwaq-border)] flex items-center justify-between text-xs text-[var(--riwaq-muted)]">
          <div className="flex items-center gap-1">
            {product.colors.slice(0, 3).map((col, idx) => (
              <span
                key={idx}
                className="w-3 h-3 rounded-full border border-black/10 shadow-inner"
                style={{ backgroundColor: col.hex }}
                title={isRtl && col.nameAr ? col.nameAr : col.name}
              />
            ))}
            {product.colors.length > 3 && (
              <span className="text-[10px] opacity-80">+{product.colors.length - 3}</span>
            )}
          </div>

          <span className="text-[10px] sm:text-[11px] opacity-80 truncate max-w-[70px]">
            {product.sizes[0]?.split(' ')[0]}
          </span>
        </div>

        {/* Quick Add To Cart Button */}
        <button
          onClick={() => {
            const defaultColor = product.colors[0];
            const defaultSize = product.sizes[0];
            onAddToCart(product, defaultColor?.hex, defaultSize);
          }}
          className="w-full mt-1 sm:mt-2 py-2 sm:py-2.5 px-2.5 sm:px-4 bg-[var(--riwaq-surface)] hover:bg-[var(--riwaq-cta)] text-[var(--riwaq-ink)] hover:text-[var(--riwaq-cta-text)] rounded-xl text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1.5 sm:gap-2 transition-all duration-200 active:scale-95"
        >
          <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{t.addToCart}</span>
        </button>
      </div>
    </div>
  );
};
