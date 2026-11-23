import React, { useState, useEffect } from 'react';
import {
  X,
  Star,
  Check,
  ShoppingBag,
  Zap,
  Truck,
  Heart,
  Share2,
  Copy,
  MessageCircle,
  ExternalLink
} from 'lucide-react';
import { Product, ProductVariantColor, Language } from '../types';
import { translations } from '../i18n/translations';

interface ProductDetailModalProps {
  product: Product | null;
  allProducts: Product[];
  currentLang: Language;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number, selectedColor: ProductVariantColor, selectedSize: string) => void;
  onBuyNow: (product: Product, quantity: number, selectedColor: ProductVariantColor, selectedSize: string) => void;
  isFavorite: boolean;
  onToggleFavorite: (productId: string) => void;
  onSelectProduct: (product: Product) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  allProducts,
  currentLang,
  onClose,
  onAddToCart,
  onBuyNow,
  isFavorite,
  onToggleFavorite,
  onSelectProduct,
}) => {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedColor, setSelectedColor] = useState<ProductVariantColor>(
    product?.colors[0] || { name: 'Défaut', hex: '#FAF9F6' }
  );
  const [selectedSize, setSelectedSize] = useState<string>(product?.sizes[0] || 'Taille Unique');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'details' | 'care' | 'delivery'>('details');
  const [zoomed, setZoomed] = useState(false);
  const [shareMenuOpen, setShareMenuOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (!product) return;
    setSelectedImageIndex(0);
    setSelectedColor(product.colors[0] || { name: 'Défaut', hex: '#FAF9F6' });
    setSelectedSize(product.sizes[0] || 'Taille Unique');
    setQuantity(1);
    setZoomed(false);
    setShareMenuOpen(false);
    setCopiedLink(false);
  }, [product?.id]);

  if (!product) return null;

  const t = translations[currentLang];
  const isRtl = currentLang === 'ar';

  const displayName = isRtl && product.nameAr ? product.nameAr : product.name;
  const displayDesc = isRtl && product.descriptionAr ? product.descriptionAr : product.description;

  const currentImg = product.images[selectedImageIndex] || product.images[0] || '/assets/aistudio/1_7dbe70fd.jpeg';

  // Similar products in same category
  const similarProducts = allProducts
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 3);

  const shareUrl = (() => {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('product', product.slug || product.id);
      return url.toString();
    } catch {
      return window.location.href;
    }
  })();

  const shareText = `${displayName} — ${product.price} ${t.currency}`;

  const copyShareUrl = async () => {
    let success = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
        success = true;
      }
    } catch {
      success = false;
    }

    if (!success) {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = shareUrl;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        success = document.execCommand('copy');
        document.body.removeChild(textarea);
      } catch {
        success = false;
      }
    }

    if (success) {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: displayName,
          text: shareText,
          url: shareUrl,
        });
        setShareMenuOpen(false);
        return;
      } catch {
        // Fallback to copying link if blocked by iframe or cancelled
      }
    }
    await copyShareUrl();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/60 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-white rounded-2xl shadow-2xl overflow-hidden my-auto border border-[#EAE4DC]"
        onClick={(e) => {
          e.stopPropagation();
          if (shareMenuOpen) setShareMenuOpen(false);
        }}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 rtl:right-auto rtl:left-4 z-20 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#2D2A26] flex items-center justify-center shadow-md transition-all active:scale-90"
          aria-label="Fermer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-0 max-h-[90vh] overflow-y-auto">
          {/* Gallery Column */}
          <div className="md:col-span-6 bg-[#F7F4EE] p-4 sm:p-6 flex flex-col justify-between">
            {/* Main Stage with Zoom */}
            <div
              className={`relative rounded-xl overflow-hidden aspect-square cursor-zoom-in border border-[#E8E2D7] bg-white ${
                zoomed ? 'cursor-zoom-out' : ''
              }`}
              onClick={() => setZoomed(!zoomed)}
            >
              <img
                src={currentImg}
                alt={displayName}
                className={`w-full h-full object-cover object-center transition-transform duration-300 ${
                  zoomed ? 'scale-150' : 'scale-100'
                }`}
                referrerPolicy="no-referrer"
              />

              {product.isPromo && (
                <div className="absolute top-3 left-3 rtl:left-auto rtl:right-3 bg-[#C06C54] text-white text-xs font-bold px-3 py-1 rounded-md shadow-sm">
                  {product.promoPercent ? `-${product.promoPercent}%` : t.promoBadge}
                </div>
              )}
            </div>

            {/* Thumbnails Row */}
            {product.images.length > 1 && (
              <div className="flex items-center gap-3 mt-4 overflow-x-auto pb-2">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setSelectedImageIndex(idx);
                      setZoomed(false);
                    }}
                    className={`relative w-16 h-16 rounded-lg overflow-hidden border-2 shrink-0 transition-all ${
                      selectedImageIndex === idx
                        ? 'border-[#8A9A86] ring-2 ring-[#8A9A86]/20'
                        : 'border-[#EAE4DC] opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img}
                      alt={`Miniature ${idx + 1}`}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details & Purchase Column */}
          <div className="md:col-span-6 p-4 sm:p-8 flex flex-col justify-between space-y-5 sm:space-y-6">
            <div className="space-y-4">
              {/* Category & Actions */}
              <div className="flex items-center justify-between text-xs text-[#7C756B]">
                <span className="uppercase tracking-wider font-semibold text-[#8A9A86] truncate">
                  {product.category.replace(/-/g, ' ')}
                </span>

                <div className="relative flex items-center gap-2 pr-10 rtl:pr-0 rtl:pl-10 shrink-0">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShareMenuOpen((prev) => !prev);
                    }}
                    className={`p-1.5 rounded-full transition-colors flex items-center gap-1 ${
                      shareMenuOpen
                        ? 'bg-[#2D2A26] text-white'
                        : 'hover:text-[#2D2A26] hover:bg-[#F7F4EE]'
                    }`}
                    title={isRtl ? 'مشاركة المنتج' : 'Partager cet article'}
                    aria-label="Partager"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleFavorite(product.id)}
                    className={`p-1.5 rounded-full hover:bg-[#F7F4EE] transition-colors ${
                      isFavorite ? 'text-[#D4A39D]' : 'hover:text-[#D4A39D]'
                    }`}
                    title={t.favorites}
                    aria-label={t.favorites}
                  >
                    <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
                  </button>

                  {/* Interactive Share Popover */}
                  {shareMenuOpen && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="absolute top-9 right-0 rtl:right-auto rtl:left-0 z-30 w-[min(16rem,calc(100vw-2.5rem))] bg-white rounded-2xl border border-[#EAE4DC] shadow-xl p-3.5 space-y-2.5 text-xs animate-in fade-in zoom-in-95"
                    >
                      <div className="flex items-center justify-between border-b border-[#F5F2EC] pb-2">
                        <span className="font-bold text-[#2D2A26]">
                          {isRtl ? 'مشاركة المنتج' : 'Partager cet article'}
                        </span>
                        <button
                          type="button"
                          onClick={() => setShareMenuOpen(false)}
                          className="p-0.5 text-[#7C756B] hover:text-[#2D2A26]"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="space-y-1.5">
                        <a
                          href={`https://wa.me/?text=${encodeURIComponent(`${shareText}\n${shareUrl}`)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="w-full px-3 py-2 rounded-xl bg-[#25D366]/10 hover:bg-[#25D366]/20 text-[#15803D] font-semibold flex items-center justify-between transition-colors"
                        >
                          <span className="flex items-center gap-2">
                            <MessageCircle className="w-4 h-4" />
                            <span>WhatsApp</span>
                          </span>
                          <ExternalLink className="w-3.5 h-3.5 opacity-70" />
                        </a>

                        <a
                          href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="w-full px-3 py-2 rounded-xl bg-[#1877F2]/10 hover:bg-[#1877F2]/20 text-[#1877F2] font-semibold flex items-center justify-between transition-colors"
                        >
                          <span className="flex items-center gap-2">
                            <Share2 className="w-4 h-4" />
                            <span>Facebook</span>
                          </span>
                          <ExternalLink className="w-3.5 h-3.5 opacity-70" />
                        </a>

                        <button
                          type="button"
                          onClick={copyShareUrl}
                          className={`w-full px-3 py-2 rounded-xl font-semibold flex items-center justify-between transition-colors ${
                            copiedLink
                              ? 'bg-[#70826E] text-white'
                              : 'bg-[#FAF9F6] hover:bg-[#F2EDE4] text-[#2D2A26] border border-[#EAE4DC]'
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            {copiedLink ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4 text-[#70826E]" />}
                            <span>
                              {copiedLink
                                ? (isRtl ? 'تم نسخ الرابط !' : 'Lien copié !')
                                : (isRtl ? 'نسخ الرابط' : 'Copier le lien')}
                            </span>
                          </span>
                        </button>

                        {typeof navigator !== 'undefined' && typeof navigator.share === 'function' && (
                          <button
                            type="button"
                            onClick={handleNativeShare}
                            className="w-full px-3 py-2 rounded-xl bg-[#FAF9F6] hover:bg-[#F2EDE4] text-[#4A453F] font-medium flex items-center gap-2 border border-[#EAE4DC] transition-colors"
                          >
                            <Share2 className="w-3.5 h-3.5 text-[#8A9A86]" />
                            <span>{isRtl ? 'خيارات أخرى...' : "Autres applications..."}</span>
                          </button>
                        )}
                      </div>

                      <input
                        type="text"
                        readOnly
                        value={shareUrl}
                        onFocus={(e) => e.currentTarget.select()}
                        className="w-full px-2.5 py-1.5 bg-[#FAF9F6] border border-[#EAE4DC] rounded-lg text-[10px] font-mono text-[#7C756B] focus:outline-none"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Title */}
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#2D2A26] leading-tight">
                {displayName}
              </h2>

              {/* Rating */}
              <div className="flex items-center gap-2 text-xs text-[#7C756B]">
                <div className="flex items-center text-[#D4A017]">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>
                <span className="font-semibold text-[#2D2A26]">{product.rating || 4.9}</span>
                <span>({product.reviewCount || 24} avis vérifiés)</span>
              </div>

              {/* Pricing */}
              <div className="flex items-baseline gap-3 pt-1">
                <span className="font-serif text-3xl font-bold text-[#2D2A26] tabular-nums">
                  {product.price} {t.currency}
                </span>
                {product.oldPrice && (
                  <span className="text-base text-[#9E988F] line-through tabular-nums">
                    {product.oldPrice} {t.currency}
                  </span>
                )}
                {product.isPromo && (
                  <span className="text-xs font-semibold text-[#C06C54] bg-[#FDF0EC] px-2 py-0.5 rounded">
                    {isRtl ? "توفير ممتاز" : "Économie immédiate"}
                  </span>
                )}
              </div>

              {/* Description */}
              <p className="text-sm text-[#615B52] leading-relaxed">
                {displayDesc}
              </p>

              {/* Color Selector */}
              {product.colors.length > 0 && (
                <div className="space-y-2 pt-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#2D2A26]">{t.color} :</span>
                    <span className="text-[#7C756B]">
                      {isRtl && selectedColor.nameAr ? selectedColor.nameAr : selectedColor.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {product.colors.map((col, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedColor(col)}
                        className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all ${
                          selectedColor.hex === col.hex
                            ? 'border-[#2D2A26] scale-110 shadow-md ring-2 ring-black/10'
                            : 'border-transparent hover:scale-105'
                        }`}
                        style={{ backgroundColor: col.hex }}
                        title={isRtl && col.nameAr ? col.nameAr : col.name}
                      >
                        {selectedColor.hex === col.hex && (
                          <Check
                            className={`w-3.5 h-3.5 ${
                              col.hex === '#FAF8F5' || col.hex === '#FAF9F6' ? 'text-black' : 'text-white'
                            }`}
                          />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Size Selector */}
              {product.sizes.length > 0 && (
                <div className="space-y-2 pt-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#2D2A26]">{t.size} :</span>
                    <span className="text-[#8A9A86] font-medium">{selectedSize}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map((s) => (
                      <button
                        key={s}
                        onClick={() => setSelectedSize(s)}
                        className={`px-3.5 py-1.5 text-xs font-medium rounded-lg border transition-all ${
                          selectedSize === s
                            ? 'bg-[#2D2A26] text-[#FAF9F6] border-[#2D2A26]'
                            : 'bg-white text-[#4A453F] border-[#EAE4DC] hover:border-[#D8CEBF]'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity Selector */}
              <div className="flex items-center gap-4 pt-2">
                <span className="text-xs font-semibold text-[#2D2A26]">{t.quantity} :</span>
                <div className="inline-flex items-center border border-[#EAE4DC] rounded-lg bg-[#FAF9F6]">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-8 h-8 flex items-center justify-center text-[#2D2A26] hover:bg-[#EFEAE2] rounded-l-lg transition-colors font-bold"
                  >
                    -
                  </button>
                  <span className="w-10 text-center font-bold text-xs tabular-nums text-[#2D2A26]">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-8 h-8 flex items-center justify-center text-[#2D2A26] hover:bg-[#EFEAE2] rounded-r-lg transition-colors font-bold"
                  >
                    +
                  </button>
                </div>

                <div className="text-xs">
                  {product.inStock ? (
                    <span className="text-[#70826E] font-medium flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#70826E]"></span>
                      {t.inStockStatus}
                    </span>
                  ) : (
                    <span className="text-[#C06C54] font-medium">{t.outOfStockStatus}</span>
                  )}
                </div>
              </div>
            </div>

            {/* CTAs */}
            <div className="space-y-3 pt-4 border-t border-[#F5F2EC]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  onClick={() => onAddToCart(product, quantity, selectedColor, selectedSize)}
                  className="w-full py-3.5 px-4 bg-[#F7F4EE] hover:bg-[#EFEAE2] text-[#2D2A26] border border-[#DDD5C9] font-semibold text-sm rounded-xl flex items-center justify-center gap-2 transition-all active:scale-95"
                >
                  <ShoppingBag className="w-4 h-4 text-[#70826E]" />
                  <span>{t.addToCart}</span>
                </button>

                <button
                  onClick={() => onBuyNow(product, quantity, selectedColor, selectedSize)}
                  className="w-full py-3.5 px-4 bg-[#2D2A26] hover:bg-[#3D3A36] text-[#FAF9F6] font-semibold text-sm rounded-xl flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all active:scale-95"
                >
                  <Zap className="w-4 h-4 text-[#D4A39D]" />
                  <span>{t.orderNow}</span>
                </button>
              </div>

              {/* Delivery Assurance */}
              <div className="p-3 bg-[#F7F4EE] rounded-xl text-xs space-y-1.5 border border-[#EAE4DC]">
                <div className="flex items-center gap-2 text-[#2D2A26] font-bold">
                  <Truck className="w-4 h-4 text-[#70826E] shrink-0" />
                  <span>{t.deliveryInfo}</span>
                </div>
                <p className="text-[11px] text-[#7C756B]">
                  {isRtl
                    ? "الدفع نقداً عند استلام الطرد مع إمكانية فحص محتوى الطلبية قبل الدفع."
                    : "Paiement en espèces à la livraison. Droit d'ouverture et de vérification du colis avant paiement."}
                </p>
              </div>
            </div>

            {/* Tabs for Details, Care, Care Instructions */}
            <div className="pt-2">
              <div className="flex border-b border-[#EAE4DC] text-xs font-medium overflow-x-auto whitespace-nowrap">
                <button
                  onClick={() => setActiveTab('details')}
                  className={`py-2 px-3 border-b-2 transition-colors ${
                    activeTab === 'details'
                      ? 'border-[#2D2A26] text-[#2D2A26] font-bold'
                      : 'border-transparent text-[#7C756B] hover:text-[#2D2A26]'
                  }`}
                >
                  {t.composition}
                </button>
                <button
                  onClick={() => setActiveTab('care')}
                  className={`py-2 px-3 border-b-2 transition-colors ${
                    activeTab === 'care'
                      ? 'border-[#2D2A26] text-[#2D2A26] font-bold'
                      : 'border-transparent text-[#7C756B] hover:text-[#2D2A26]'
                  }`}
                >
                  {t.careInstructions}
                </button>
                <button
                  onClick={() => setActiveTab('delivery')}
                  className={`py-2 px-3 border-b-2 transition-colors ${
                    activeTab === 'delivery'
                      ? 'border-[#2D2A26] text-[#2D2A26] font-bold'
                      : 'border-transparent text-[#7C756B] hover:text-[#2D2A26]'
                  }`}
                >
                  {t.freeShippingTitle}
                </button>
              </div>

              <div className="py-3 text-xs text-[#615B52] leading-relaxed">
                {activeTab === 'details' && (
                  <div className="space-y-1">
                    <p><strong>Matière :</strong> {product.details?.composition || "100% Coton peigné haute qualité"}</p>
                    <p><strong>Pack :</strong> {product.details?.dimensions || "Format standard pour literie tunisienne"}</p>
                  </div>
                )}
                {activeTab === 'care' && (
                  <p>{product.details?.care || "Lavage en machine à 40°C. Repassage doux."}</p>
                )}
                {activeTab === 'delivery' && (
                  <p>Livraison sécurisée sous 24h à 48h sur le Grand Tunis, Sousse, Monastir, Sfax, Nabeul et l'ensemble des 24 gouvernorats. Frais : 7 DT (Gratuit dès 150 DT).</p>
                )}
              </div>
            </div>

            {/* Similar Products Recommendation */}
            {similarProducts.length > 0 && (
              <div className="pt-3 border-t border-[#F5F2EC]">
                <h4 className="text-xs font-bold text-[#2D2A26] mb-2">{t.similarProducts}</h4>
                <div className="grid grid-cols-3 gap-2">
                  {similarProducts.map((sp) => (
                    <div
                      key={sp.id}
                      onClick={() => {
                        onSelectProduct(sp);
                        setSelectedImageIndex(0);
                      }}
                      className="group cursor-pointer rounded-lg overflow-hidden border border-[#EAE4DC] hover:border-[#8A9A86] p-1 bg-[#FAF9F6]"
                    >
                      <div className="aspect-square rounded overflow-hidden">
                        <img
                          src={sp.images[0]}
                          alt={sp.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <p className="text-[11px] font-medium text-[#2D2A26] truncate mt-1">
                        {isRtl && sp.nameAr ? sp.nameAr : sp.name}
                      </p>
                      <p className="text-[11px] font-bold text-[#8A9A86] tabular-nums">
                        {sp.price} {t.currency}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
