import React, { useEffect } from 'react';
import {
  CheckCircle,
  MessageCircle,
  Printer,
  ShoppingBag,
  Truck,
  Phone
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { Order, Language, StoreSettings } from '../types';
import { translations } from '../i18n/translations';

interface OrderSuccessModalProps {
  order: Order | null;
  isOpen: boolean;
  onClose: () => void;
  currentLang: Language;
  storeSettings: StoreSettings;
}

export const OrderSuccessModal: React.FC<OrderSuccessModalProps> = ({
  order,
  isOpen,
  onClose,
  currentLang,
  storeSettings,
}) => {
  useEffect(() => {
    if (isOpen) {
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#8A9A86', '#D4A39D', '#C06C54', '#2D2A26'],
        });
      } catch (e) {
        // Safe fallback
      }
    }
  }, [isOpen]);

  if (!isOpen || !order) return null;

  const t = translations[currentLang];
  const isRtl = currentLang === 'ar';

  const cleanWhatsapp = storeSettings.whatsapp.replace(/[^0-9]/g, '');
  const brandTitle = storeSettings.storeNameAr || "رِواق";
  const whatsappMessage = encodeURIComponent(
    isRtl
      ? `مرحباً ${brandTitle} ! أؤكد طلبيتي رقم ${order.orderNumber} بمبلغ ${order.total} د.ت باسم ${order.clientName} (${order.governorate}، ${order.delegation}). شكراً !`
      : `Bonjour ${brandTitle} – RIWAQ ! Je confirme ma commande N° ${order.orderNumber} d'un montant de ${order.total} DT pour ${order.clientName} (${order.governorate}, ${order.delegation}). Merci !`
  );
  const whatsappUrl = `https://wa.me/${cleanWhatsapp}?text=${whatsappMessage}`;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-sm overflow-y-auto">
      <div
        className="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-[#EAE4DC] overflow-hidden my-auto p-6 sm:p-8 space-y-6 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Brand Crest & Success Icon */}
        <div className="flex flex-col items-center justify-center gap-2">
          <img
            src={storeSettings.logoUrl || "/assets/aistudio/logo1_T_f140b02f.png"}
            alt="رِواق – RIWAQ"
            className="h-24 sm:h-28 w-auto object-contain mx-auto drop-shadow-sm"
          />
          <div className="w-12 h-12 rounded-full bg-[#EAE4DC] flex items-center justify-center text-[#70826E] mt-1">
            <CheckCircle className="w-7 h-7" />
          </div>
        </div>

        {/* Title */}
        <div className="space-y-1">
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#2D2A26]">
            {t.orderSuccessTitle}
          </h2>
          <p className="text-xs sm:text-sm text-[#7C756B] max-w-md mx-auto">
            {t.orderSuccessMsg}
          </p>
        </div>

        {/* Order Number Badge */}
        <div className="p-4 bg-[#F7F4EE] rounded-xl border border-[#EAE4DC] inline-block w-full">
          <span className="text-xs text-[#7C756B] uppercase tracking-wider block font-medium">
            {t.orderNumber}
          </span>
          <span className="font-mono text-xl sm:text-2xl font-bold text-[#2D2A26] tracking-wide">
            {order.orderNumber}
          </span>
          <div className="flex items-center justify-center gap-2 mt-2 text-xs text-[#70826E] font-medium">
            <Truck className="w-3.5 h-3.5" />
            <span>Livraison à {order.delegation}, {order.governorate}</span>
          </div>
        </div>

        {/* Items Summary Table */}
        <div className="text-left rtl:text-right border border-[#EAE4DC] rounded-xl p-4 bg-[#FAF9F6] space-y-2 text-xs">
          <h4 className="font-bold text-[#2D2A26] border-b border-[#EAE4DC] pb-1.5 flex items-center justify-between">
            <span>{t.orderSummary}</span>
            <span className="font-mono">{order.total} {t.currency} (COD)</span>
          </h4>

          <div className="space-y-2 max-h-40 overflow-y-auto">
            {order.items.map((it, idx) => (
              <div key={idx} className="flex justify-between items-center text-[#4A453F]">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[#2D2A26]">x{it.quantity}</span>
                  <span className="line-clamp-1">{it.productName} ({it.size}, {it.colorName})</span>
                </div>
                <span className="font-mono tabular-nums font-semibold shrink-0">
                  {it.price * it.quantity} {t.currency}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-[#EAE4DC] space-y-1 text-[#7C756B]">
            <div className="flex justify-between">
              <span>Sous-total :</span>
              <span className="tabular-nums font-semibold">{order.subtotal} {t.currency}</span>
            </div>
            {order.discountAmount > 0 && (
              <div className="flex justify-between text-[#C06C54]">
                <span>Réduction :</span>
                <span className="tabular-nums font-bold">-{order.discountAmount} {t.currency}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Frais de livraison :</span>
              <span className="tabular-nums font-semibold">
                {order.shippingFee === 0 ? "Gratuit" : `${order.shippingFee} ${t.currency}`}
              </span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3 pt-2">
          {/* WhatsApp Direct Confirmation Button */}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="w-full py-3.5 px-4 bg-[#25D366] hover:bg-[#20BD5A] text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all"
          >
            <MessageCircle className="w-5 h-5 fill-current" />
            <span>{t.whatsappConfirmBtn}</span>
          </a>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handlePrint}
              className="py-3 px-4 bg-[#F7F4EE] hover:bg-[#EFEAE2] text-[#2D2A26] border border-[#DDD5C9] font-semibold text-xs rounded-xl flex items-center justify-center gap-2 transition-colors"
            >
              <Printer className="w-4 h-4" />
              <span>{t.printInvoice}</span>
            </button>

            <button
              onClick={onClose}
              className="py-3 px-4 bg-[#2D2A26] hover:bg-[#3D3A36] text-[#FAF9F6] font-semibold text-xs rounded-xl flex items-center justify-center gap-2 transition-colors"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{t.continueShopping}</span>
            </button>
          </div>

          <div className="flex items-center justify-center gap-2 text-xs text-[#7C756B] pt-2">
            <Phone className="w-3.5 h-3.5 text-[#70826E]" />
            <span>Une question ? Appelez le <strong>{storeSettings.phone}</strong></span>
          </div>
        </div>
      </div>
    </div>
  );
};
