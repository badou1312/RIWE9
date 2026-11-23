import React, { useState, useEffect } from 'react';
import {
  X,
  Truck,
  Banknote,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Tag,
  Check
} from 'lucide-react';
import { CartItem, Order, Language, StoreSettings } from '../types';
import { TUNISIAN_GOVERNORATES } from '../data/tunisiaData';
import { translations } from '../i18n/translations';
import { createOrder, validatePromoCode } from '../services/storeService';
import { AppliedPromoPayload } from './CartDrawer';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  appliedPromo?: AppliedPromoPayload;
  currentLang: Language;
  storeSettings: StoreSettings;
  onOrderSuccess: (order: Order) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  cartItems,
  appliedPromo,
  currentLang,
  storeSettings,
  onOrderSuccess,
}) => {
  const t = translations[currentLang];
  const isRtl = currentLang === 'ar';

  const [clientName, setClientName] = useState('');
  const [phone, setPhone] = useState('');
  const [phone2, setPhone2] = useState('');
  const [selectedGov, setSelectedGov] = useState('Tunis');
  const [selectedDel, setSelectedDel] = useState('La Marsa');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [activePromo, setActivePromo] = useState<AppliedPromoPayload | undefined>(appliedPromo);
  const [promoInput, setPromoInput] = useState(appliedPromo?.code || '');
  const [promoFeedback, setPromoFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [isCheckingPromo, setIsCheckingPromo] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setActivePromo(appliedPromo);
      setPromoInput(appliedPromo?.code || '');
      setPromoFeedback(null);
    }
  }, [isOpen, appliedPromo]);

  if (!isOpen) return null;

  // Calculations
  const subtotal = cartItems.reduce((acc, it) => acc + it.product.price * it.quantity, 0);
  const discountAmount = activePromo?.discount || 0;
  const isFreeShipping =
    subtotal >= (storeSettings.freeShippingThreshold || 150) || Boolean(activePromo?.freeShipping);
  const shippingFee = isFreeShipping ? 0 : (storeSettings.standardShippingFee || 7);
  const total = Math.max(0, subtotal - discountAmount + shippingFee);

  const handleApplyCheckoutPromo = async () => {
    if (!promoInput.trim()) return;
    setIsCheckingPromo(true);
    setPromoFeedback(null);
    try {
      const res = await validatePromoCode(promoInput, subtotal);
      if (res.valid) {
        const clean = promoInput.trim().toUpperCase();
        setActivePromo({
          code: clean,
          discount: res.discount,
          freeShipping: res.freeShipping,
        });
        setPromoFeedback({
          ok: true,
          text: res.freeShipping
            ? `${t.promoApplied} (${isRtl ? 'توصيل مجاني' : 'Livraison offerte'})`
            : `${t.promoApplied} (-${res.discount} ${t.currency})`,
        });
      } else {
        setActivePromo(undefined);
        setPromoFeedback({ ok: false, text: res.message || t.invalidPromo });
      }
    } catch {
      setPromoFeedback({ ok: false, text: t.invalidPromo });
    } finally {
      setIsCheckingPromo(false);
    }
  };

  const handleRemoveCheckoutPromo = () => {
    setActivePromo(undefined);
    setPromoInput('');
    setPromoFeedback(null);
  };

  // Active delegations for selected governorate
  const currentGovData = TUNISIAN_GOVERNORATES.find((g) => g.name === selectedGov) || TUNISIAN_GOVERNORATES[0];
  const availableDelegations = currentGovData.delegations;

  const handleGovChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newGov = e.target.value;
    setSelectedGov(newGov);
    const govObj = TUNISIAN_GOVERNORATES.find((g) => g.name === newGov);
    if (govObj && govObj.delegations.length > 0) {
      setSelectedDel(govObj.delegations[0].name);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    // Form validations
    if (!clientName.trim()) {
      setErrorMsg(isRtl ? "يرجى كتابة الاسم واللقب" : "Veuillez renseigner votre nom et prénom.");
      return;
    }

    const cleanPhone = phone.replace(/[^0-9]/g, '');
    if (cleanPhone.length < 8) {
      setErrorMsg(isRtl ? "يرجى إدخال رقم هاتف تونسي صحيح (8 أرقام)" : "Veuillez entrer un numéro de téléphone tunisien valide (8 chiffres).");
      return;
    }

    if (!address.trim()) {
      setErrorMsg(isRtl ? "يرجى كتابة عنوان التوصيل بالتفصيل" : "Veuillez préciser votre adresse de livraison complète.");
      return;
    }

    setIsSubmitting(true);

    try {
      const orderItems = cartItems.map((item) => ({
        productId: item.product.id,
        productName: item.product.name,
        productImage: item.product.images[0] || '',
        price: item.product.price,
        quantity: item.quantity,
        colorName: item.selectedColor.name,
        colorHex: item.selectedColor.hex,
        size: item.selectedSize,
      }));

      const newOrder = await createOrder({
        clientName: clientName.trim(),
        phone: cleanPhone,
        phone2: phone2.trim() || undefined,
        governorate: selectedGov,
        delegation: selectedDel,
        address: address.trim(),
        notes: notes.trim() || undefined,
        items: orderItems,
        subtotal,
        shippingFee,
        discountAmount,
        promoCode: activePromo?.code,
        total,
        paymentMethod: 'cod',
      });

      onOrderSuccess(newOrder);
    } catch (err: any) {
      console.error("Order creation failed", err);
      setErrorMsg(err.message || "Une erreur est survenue lors de l'enregistrement de votre commande.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-6 bg-black/60 backdrop-blur-sm overflow-y-auto">
      <div
        className="relative w-full max-w-2xl max-h-[92dvh] flex flex-col bg-white rounded-2xl shadow-2xl border border-[#EAE4DC] overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-[#EAE4DC] flex items-center justify-between bg-[#FAF9F6] shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <ShieldCheck className="w-5 h-5 text-[#70826E] shrink-0" />
            <h2 className="font-serif text-base sm:text-xl font-bold text-[#2D2A26] truncate">
              {t.checkoutTitle}
            </h2>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center text-[#7C756B] hover:text-[#2D2A26] rounded-full hover:bg-[#EFEAE2] transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-6 flex-1 overflow-y-auto">
          {errorMsg && (
            <div className="p-3 bg-[#FDF0EC] border border-[#F5C2B5] text-[#C06C54] rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Section 1: Coordonnées de livraison */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-[#2D2A26] flex items-center gap-2 border-b border-[#F5F2EC] pb-2">
              <Truck className="w-4 h-4 text-[#70826E]" />
              <span>{t.clientInfoTitle}</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Nom et prénom */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#4A453F] mb-1">
                  {t.fullName} *
                </label>
                <input
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Ex : Sarra Mansouri"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#8A9A86] focus:ring-1 focus:ring-[#8A9A86]"
                />
              </div>

              {/* Téléphone principal */}
              <div>
                <label className="block text-xs font-semibold text-[#4A453F] mb-1">
                  {t.phonePrimary} *
                </label>
                <div className="relative">
                  <span className="absolute left-3 rtl:left-auto rtl:right-3 top-1/2 -translate-y-1/2 text-xs text-[#7C756B] font-mono">
                    +216
                  </span>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="29 450 120"
                    maxLength={12}
                    className="w-full pl-14 pr-3.5 rtl:pl-3.5 rtl:pr-14 py-2.5 text-sm bg-white border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#8A9A86] focus:ring-1 focus:ring-[#8A9A86] font-mono tabular-nums"
                  />
                </div>
              </div>

              {/* Téléphone secondaire */}
              <div>
                <label className="block text-xs font-semibold text-[#4A453F] mb-1">
                  {t.phoneSecondary}
                </label>
                <div className="relative">
                  <span className="absolute left-3 rtl:left-auto rtl:right-3 top-1/2 -translate-y-1/2 text-xs text-[#7C756B] font-mono">
                    +216
                  </span>
                  <input
                    type="tel"
                    value={phone2}
                    onChange={(e) => setPhone2(e.target.value)}
                    placeholder="98 123 456 (Optionnel)"
                    maxLength={12}
                    className="w-full pl-14 pr-3.5 rtl:pl-3.5 rtl:pr-14 py-2.5 text-sm bg-white border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#8A9A86] focus:ring-1 focus:ring-[#8A9A86] font-mono tabular-nums"
                  />
                </div>
              </div>

              {/* Gouvernorat (24 wilayas) */}
              <div>
                <label className="block text-xs font-semibold text-[#4A453F] mb-1">
                  {t.governorate} *
                </label>
                <select
                  value={selectedGov}
                  onChange={handleGovChange}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#8A9A86]"
                >
                  {TUNISIAN_GOVERNORATES.map((g) => (
                    <option key={g.name} value={g.name}>
                      {isRtl ? `${g.nameAr} (${g.name})` : `${g.name} - ${g.nameAr}`}
                    </option>
                  ))}
                </select>
              </div>

              {/* Délégation */}
              <div>
                <label className="block text-xs font-semibold text-[#4A453F] mb-1">
                  {t.delegation} *
                </label>
                <select
                  value={selectedDel}
                  onChange={(e) => setSelectedDel(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#8A9A86]"
                >
                  {availableDelegations.map((d) => (
                    <option key={d.name} value={d.name}>
                      {isRtl ? `${d.nameAr} (${d.name})` : d.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Adresse complète */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#4A453F] mb-1">
                  {t.address} *
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Ex : 12 Rue des Roses, Résidence Alyssa, Appartement 3"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#8A9A86]"
                />
              </div>

              {/* Remarques pour le livreur */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#4A453F] mb-1">
                  {t.notes}
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ex : Appeler 30 minutes à l'avance, sonnette en panne..."
                  className="w-full px-3.5 py-2 text-sm bg-white border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#8A9A86] resize-none"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Mode de Paiement */}
          <div className="space-y-3 pt-2">
            <h3 className="text-sm font-bold text-[#2D2A26] flex items-center gap-2 border-b border-[#F5F2EC] pb-2">
              <Banknote className="w-4 h-4 text-[#D4A39D]" />
              <span>{t.paymentMethodTitle}</span>
            </h3>

            <div className="p-4 rounded-xl border-2 border-[#70826E] bg-[#F7F4EE] flex items-start gap-3.5">
              <div className="mt-0.5 text-[#70826E]">
                <CheckCircle2 className="w-5 h-5 fill-[#70826E] text-white" />
              </div>
              <div className="space-y-1">
                <p className="text-xs sm:text-sm font-bold text-[#2D2A26]">
                  {t.paymentMethodCod}
                </p>
                <p className="text-xs text-[#615B52] leading-relaxed">
                  {t.paymentMethodCodNote}
                </p>
              </div>
            </div>
          </div>

          {/* Section 3: Code Promo & Récapitulatif commande */}
          <div className="p-4 bg-[#FAF9F6] rounded-xl border border-[#EAE4DC] space-y-3 text-xs text-[#615B52]">
            <div className="space-y-1.5 pb-2 border-b border-[#EAE4DC]">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-3.5 h-3.5 text-[#9E988F] absolute left-3 rtl:left-auto rtl:right-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                    placeholder={t.promoCodePlaceholder}
                    className="w-full pl-8 pr-3 rtl:pl-3 rtl:pr-8 py-2 text-xs bg-white border border-[#EAE4DC] rounded-lg focus:outline-none focus:border-[#8A9A86] uppercase"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleApplyCheckoutPromo}
                  disabled={isCheckingPromo || !promoInput.trim()}
                  className="px-3.5 py-2 bg-[#2D2A26] text-white text-xs font-semibold rounded-lg hover:bg-[#3D3A36] disabled:opacity-50"
                >
                  {isCheckingPromo ? '...' : t.applyPromo}
                </button>
              </div>
              {activePromo && (
                <div className="flex items-center justify-between text-[11px] text-[#70826E] font-semibold">
                  <span className="flex items-center gap-1">
                    <Check className="w-3 h-3" />
                    {promoFeedback?.text || `${t.promoApplied} (${activePromo.code})`}
                  </span>
                  <button
                    type="button"
                    onClick={handleRemoveCheckoutPromo}
                    className="text-[#C06C54] hover:underline"
                  >
                    {isRtl ? 'إلغاء' : 'Retirer'}
                  </button>
                </div>
              )}
              {promoFeedback && !promoFeedback.ok && (
                <p className="text-[11px] text-[#C06C54] font-medium">{promoFeedback.text}</p>
              )}
            </div>

            <div className="flex justify-between">
              <span>Articles ({cartItems.reduce((a, b) => a + b.quantity, 0)}) :</span>
              <span className="font-semibold text-[#2D2A26] tabular-nums">{subtotal} {t.currency}</span>
            </div>

            {discountAmount > 0 && (
              <div className="flex justify-between text-[#C06C54]">
                <span>Réduction ({activePromo?.code}) :</span>
                <span className="font-bold tabular-nums">-{discountAmount} {t.currency}</span>
              </div>
            )}

            <div className="flex justify-between">
              <span>Frais de livraison :</span>
              <span className="font-semibold text-[#2D2A26] tabular-nums">
                {shippingFee === 0 ? t.free : `${shippingFee} ${t.currency}`}
              </span>
            </div>

            <div className="pt-2 border-t border-[#EAE4DC] flex justify-between text-base font-bold text-[#2D2A26]">
              <span>{t.total} :</span>
              <span className="font-serif text-xl tabular-nums">{total} {t.currency}</span>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-4 px-6 bg-[#2D2A26] hover:bg-[#3D3A36] text-[#FAF9F6] font-bold text-base rounded-xl shadow-lg transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <span>{t.processingOrder}</span>
            ) : (
              <>
                <CheckCircle2 className="w-5 h-5 text-[#70826E]" />
                <span>{t.confirmOrderBtn} ({total} {t.currency})</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
