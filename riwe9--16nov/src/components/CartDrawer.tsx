import React, { useState, useEffect } from 'react';
import {
  X,
  Trash2,
  ArrowRight,
  ShoppingBag,
  Truck,
  Tag,
  Check
} from 'lucide-react';
import { CartItem, Language, StoreSettings } from '../types';
import { translations } from '../i18n/translations';
import { validatePromoCode } from '../services/storeService';

export interface AppliedPromoPayload {
  code: string;
  discount: number;
  freeShipping?: boolean;
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (cartItemId: string, newQty: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onProceedToCheckout: (appliedPromo?: AppliedPromoPayload) => void;
  currentLang: Language;
  storeSettings: StoreSettings;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToCheckout,
  currentLang,
  storeSettings,
}) => {
  const t = translations[currentLang];
  const isRtl = currentLang === 'ar';

  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [promoDiscount, setPromoDiscount] = useState<number>(0);
  const [promoFreeShipping, setPromoFreeShipping] = useState<boolean>(false);
  const [appliedCode, setAppliedCode] = useState<string>('');
  const [promoError, setPromoError] = useState<string>('');
  const [isApplyingPromo, setIsApplyingPromo] = useState(false);

  // Subtotal
  const subtotal = cartItems.reduce((acc, it) => acc + it.product.price * it.quantity, 0);

  // Re-validate applied promo automatically whenever cart subtotal changes
  useEffect(() => {
    if (!appliedCode) return;
    let cancelled = false;
    validatePromoCode(appliedCode, subtotal)
      .then((res) => {
        if (cancelled) return;
        if (res.valid) {
          setPromoDiscount(res.discount);
          setPromoFreeShipping(res.freeShipping);
          setPromoError('');
        } else {
          setPromoDiscount(0);
          setPromoFreeShipping(false);
          setAppliedCode('');
          setPromoError(res.message || t.invalidPromo);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [subtotal, appliedCode, t.invalidPromo]);

  if (!isOpen) return null;

  // Free shipping threshold logic
  const freeThreshold = storeSettings.freeShippingThreshold || 150;
  const isShippingFree = subtotal >= freeThreshold || promoFreeShipping;
  const shippingFee = isShippingFree ? 0 : (storeSettings.standardShippingFee || 7);

  // Remaining for free shipping
  const remainingForFreeShipping = Math.max(0, freeThreshold - subtotal);
  const freeShippingProgress = Math.min(100, Math.round((subtotal / freeThreshold) * 100));

  // Final Total
  const finalTotal = Math.max(0, subtotal - promoDiscount + shippingFee);

  const handleApplyPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoCodeInput.trim()) return;

    setIsApplyingPromo(true);
    setPromoError('');
    try {
      const res = await validatePromoCode(promoCodeInput, subtotal);
      if (res.valid) {
        setPromoDiscount(res.discount);
        setPromoFreeShipping(res.freeShipping);
        setAppliedCode(promoCodeInput.trim().toUpperCase());
        setPromoError('');
      } else {
        setPromoDiscount(0);
        setPromoFreeShipping(false);
        setAppliedCode('');
        setPromoError(res.message || t.invalidPromo);
      }
    } catch {
      setPromoError(t.invalidPromo);
    } finally {
      setIsApplyingPromo(false);
    }
  };

  const handleRemovePromo = () => {
    setAppliedCode('');
    setPromoDiscount(0);
    setPromoFreeShipping(false);
    setPromoCodeInput('');
    setPromoError('');
  };

  const handleCheckoutClick = () => {
    onProceedToCheckout(
      appliedCode
        ? { code: appliedCode, discount: promoDiscount, freeShipping: promoFreeShipping }
        : undefined
    );
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className={`fixed inset-y-0 ${isRtl ? 'left-0' : 'right-0'} max-w-full flex pl-0 rtl:pl-0 rtl:pr-0`}>
        <div className="w-screen max-w-md h-[100dvh] bg-white shadow-2xl flex flex-col border-l border-[#EAE4DC] rtl:border-l-0 rtl:border-r">
          {/* Header */}
          <div className="p-4 sm:p-6 border-b border-[#EAE4DC] flex items-center justify-between bg-[#FAF9F6]">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-[#2D2A26]" />
              <h2 className="font-serif text-lg sm:text-xl font-bold text-[#2D2A26]">
                {t.myCart}
              </h2>
              <span className="text-xs bg-[#EAE4DC] text-[#2D2A26] px-2 py-0.5 rounded-full font-bold tabular-nums">
                {cartItems.reduce((acc, it) => acc + it.quantity, 0)}
              </span>
            </div>

            <button
              onClick={onClose}
              className="p-2 text-[#7C756B] hover:text-[#2D2A26] rounded-full hover:bg-[#EFEAE2] transition-colors"
              aria-label="Fermer le panier"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Free Shipping Progress bar */}
          <div className="bg-[#F7F4EE] px-4 sm:px-6 py-3 border-b border-[#EAE4DC]">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="flex items-center gap-1.5 font-medium text-[#2D2A26]">
                <Truck className="w-3.5 h-3.5 text-[#70826E]" />
                {isShippingFree ? (
                  <span className="text-[#70826E] font-bold">
                    {isRtl ? "مبارك ! التوصيل مجاني لطلبيتك" : "Félicitations ! Livraison offerte"}
                  </span>
                ) : (
                  <span>
                    {isRtl
                      ? `أضف ${remainingForFreeShipping} د.ت للاستفادة من التوصيل المجاني`
                      : `Ajoutez ${remainingForFreeShipping} DT pour la livraison gratuite`}
                  </span>
                )}
              </span>
              <span className="font-bold text-[#70826E]">{freeShippingProgress}%</span>
            </div>
            <div className="w-full h-1.5 bg-[#EAE4DC] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#70826E] transition-all duration-500 rounded-full"
                style={{ width: `${freeShippingProgress}%` }}
              />
            </div>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            {cartItems.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
                <div className="w-16 h-16 rounded-full bg-[#F7F4EE] flex items-center justify-center text-[#7C756B]">
                  <ShoppingBag className="w-8 h-8 text-[#D8CEBF]" />
                </div>
                <p className="text-sm text-[#7C756B] font-medium">{t.cartEmpty}</p>
                <button
                  onClick={onClose}
                  className="px-6 py-2.5 bg-[#2D2A26] text-[#FAF9F6] text-xs font-semibold rounded-xl hover:bg-[#3D3A36] transition-colors"
                >
                  {t.startShopping}
                </button>
              </div>
            ) : (
              cartItems.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-4 p-3 rounded-xl border border-[#EAE4DC] bg-[#FAF9F6]/50 hover:bg-[#FAF9F6] transition-colors"
                >
                  {/* Thumbnail */}
                  <div className="w-20 h-20 rounded-lg overflow-hidden bg-white border border-[#EAE4DC] shrink-0">
                    <img
                      src={item.product.images[0]}
                      alt={item.product.name}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  {/* Info */}
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-serif text-sm font-bold text-[#2D2A26] line-clamp-1">
                          {isRtl && item.product.nameAr ? item.product.nameAr : item.product.name}
                        </h4>
                        <button
                          onClick={() => onRemoveItem(item.id)}
                          className="text-[#9E988F] hover:text-[#C06C54] transition-colors p-1"
                          title="Supprimer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-[#7C756B] mt-0.5">
                        <span className="flex items-center gap-1">
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-black/10"
                            style={{ backgroundColor: item.selectedColor.hex }}
                          />
                          <span>
                            {isRtl && item.selectedColor.nameAr
                              ? item.selectedColor.nameAr
                              : item.selectedColor.name}
                          </span>
                        </span>
                        <span>·</span>
                        <span>{item.selectedSize}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      {/* Quantity Stepper */}
                      <div className="flex items-center border border-[#EAE4DC] rounded-lg bg-white">
                        <button
                          onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                          className="w-8 h-8 sm:w-7 sm:h-7 flex items-center justify-center text-[#2D2A26] hover:bg-[#F7F4EE] rounded-l font-bold text-xs"
                        >
                          -
                        </button>
                        <span className="w-7 text-center font-bold text-xs tabular-nums text-[#2D2A26]">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                          className="w-8 h-8 sm:w-7 sm:h-7 flex items-center justify-center text-[#2D2A26] hover:bg-[#F7F4EE] rounded-r font-bold text-xs"
                        >
                          +
                        </button>
                      </div>

                      {/* Line Price */}
                      <span className="font-serif text-sm font-bold text-[#2D2A26] tabular-nums">
                        {item.product.price * item.quantity} {t.currency}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer & Checkout Area */}
          {cartItems.length > 0 && (
            <div className="p-4 sm:p-6 border-t border-[#EAE4DC] bg-[#FAF9F6] space-y-4">
              {/* Promo Code Input */}
              <form onSubmit={handleApplyPromo} className="space-y-1">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="w-4 h-4 text-[#9E988F] absolute left-3 rtl:left-auto rtl:right-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={promoCodeInput}
                      onChange={(e) => setPromoCodeInput(e.target.value.toUpperCase())}
                      placeholder={t.promoCodePlaceholder}
                      className="w-full pl-9 pr-3 rtl:pl-3 rtl:pr-9 py-2 text-xs bg-white border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#8A9A86] uppercase"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isApplyingPromo || !promoCodeInput.trim()}
                    className="px-4 py-2 bg-[#2D2A26] text-white text-xs font-semibold rounded-xl hover:bg-[#3D3A36] disabled:opacity-50 transition-colors"
                  >
                    {isApplyingPromo ? "..." : t.applyPromo}
                  </button>
                </div>

                {appliedCode && (
                  <div className="flex items-center justify-between text-[11px] text-[#70826E] font-medium pt-0.5">
                    <p className="flex items-center gap-1">
                      <Check className="w-3 h-3 shrink-0" />
                      <span>
                        {t.promoApplied}{' '}
                        {promoFreeShipping
                          ? `(${isRtl ? 'توصيل مجاني' : 'Livraison offerte'})`
                          : `(-${promoDiscount} ${t.currency})`}
                      </span>
                    </p>
                    <button
                      type="button"
                      onClick={handleRemovePromo}
                      className="text-[#C06C54] hover:underline font-semibold"
                    >
                      {isRtl ? 'إلغاء' : 'Retirer'}
                    </button>
                  </div>
                )}
                {promoError && (
                  <p className="text-[11px] text-[#C06C54] font-medium">{promoError}</p>
                )}
              </form>

              {/* Price Calculations */}
              <div className="space-y-2 text-xs text-[#615B52] pt-2 border-t border-[#EAE4DC]">
                <div className="flex items-center justify-between">
                  <span>{t.subtotal}</span>
                  <span className="font-semibold text-[#2D2A26] tabular-nums">
                    {subtotal} {t.currency}
                  </span>
                </div>

                {promoDiscount > 0 && (
                  <div className="flex items-center justify-between text-[#C06C54]">
                    <span>Réduction ({appliedCode})</span>
                    <span className="font-bold tabular-nums">-{promoDiscount} {t.currency}</span>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  <span>{t.shipping}</span>
                  {shippingFee === 0 ? (
                    <span className="font-bold text-[#70826E] uppercase tracking-wide">
                      {t.free}
                    </span>
                  ) : (
                    <span className="font-semibold text-[#2D2A26] tabular-nums">
                      {shippingFee} {t.currency}
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between text-base font-bold text-[#2D2A26] pt-2 border-t border-[#EAE4DC]">
                  <span>{t.total}</span>
                  <span className="font-serif text-xl tabular-nums text-[#2D2A26]">
                    {finalTotal} {t.currency}
                  </span>
                </div>
              </div>

              {/* Proceed Button */}
              <button
                onClick={handleCheckoutClick}
                className="w-full py-4 bg-[#2D2A26] hover:bg-[#3D3A36] text-[#FAF9F6] font-semibold text-sm rounded-xl flex items-center justify-center gap-2 shadow-lg transition-all active:scale-95 group"
              >
                <span>{t.proceedCheckout}</span>
                <ArrowRight className={`w-4 h-4 transition-transform group-hover:translate-x-1 ${isRtl ? 'rotate-180 group-hover:-translate-x-1' : ''}`} />
              </button>

              <p className="text-center text-[11px] text-[#7C756B]">
                {isRtl
                  ? "الدفع عند الاستلام نقداً · لا يتم طلب أي معلومات بنكية"
                  : "Paiement en espèces à la livraison · Aucune carte bancaire requise"}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
