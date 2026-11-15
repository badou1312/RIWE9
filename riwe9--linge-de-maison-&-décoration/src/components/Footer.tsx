import React, { useState } from 'react';
import {
  Phone,
  MessageCircle,
  Mail,
  MapPin,
  Check,
  Truck,
  Banknote,
  ShieldCheck,
  Heart
} from 'lucide-react';
import { StoreSettings, Language } from '../types';
import { translations } from '../i18n/translations';

interface FooterProps {
  storeSettings: StoreSettings;
  currentLang: Language;
  onSelectCategory: (categorySlug: string) => void;
  onOpenAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  storeSettings,
  currentLang,
  onSelectCategory,
  onOpenAdmin,
}) => {
  const t = translations[currentLang];
  const isRtl = currentLang === 'ar';

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (newsletterEmail.trim()) {
      setSubscribed(true);
      setNewsletterEmail('');
    }
  };

  return (
    <footer className="bg-[#262421] text-[#D8CEBF] border-t border-[#3D3A36] pt-12 sm:pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-12">
        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Col 1: Brand & Bio */}
          <div className="lg:col-span-4 space-y-3">
            <div className="flex items-center gap-4">
              <img
                src={storeSettings.logoUrl || "/assets/aistudio/logo1_T_f140b02f.png"}
                alt="رِواق – RIWAQ"
                className="h-20 sm:h-24 w-auto object-contain shrink-0 drop-shadow-md"
              />
              <div className="flex items-baseline gap-2">
                <span className="font-arabic text-2xl sm:text-3xl font-bold text-[#FAF9F6]">
                  {storeSettings.storeNameAr || "رِواق"}
                </span>
                <span className="font-serif text-xs sm:text-sm font-bold tracking-widest text-[#A89F91] uppercase">
                  RIWAQ
                </span>
              </div>
            </div>
            <p className="text-xs text-[#A89F91] leading-relaxed max-w-sm">
              {t.aboutDesc}
            </p>

            <div className="pt-2 space-y-2 text-xs">
              <a
                href={`tel:${storeSettings.phone}`}
                className="flex items-center gap-2.5 text-[#EFEAE2] hover:text-[#D4A39D] transition-colors"
              >
                <Phone className="w-4 h-4 text-[#D4A39D] shrink-0" />
                <span className="font-mono tabular-nums">{storeSettings.phone}</span>
              </a>

              <a
                href={`https://wa.me/${storeSettings.whatsapp.replace(/[^0-9]/g, '')}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2.5 text-[#25D366] hover:underline"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>WhatsApp : {storeSettings.whatsapp}</span>
              </a>

              <div className="flex items-center gap-2.5 text-[#A89F91]">
                <MapPin className="w-4 h-4 text-[#8A9A86] shrink-0" />
                <span>{storeSettings.address}</span>
              </div>
            </div>
          </div>

          {/* Col 2: Navigation Links */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#FAF9F6]">
              {t.quickLinks}
            </h4>
            <ul className="space-y-2 text-xs text-[#A89F91]">
              <li>
                <button
                  onClick={() => onSelectCategory('all')}
                  className="hover:text-[#FAF9F6] transition-colors"
                >
                  {t.allProducts}
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectCategory('linge-de-lit')}
                  className="hover:text-[#FAF9F6] transition-colors"
                >
                  {t.bedding}
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectCategory('bain')}
                  className="hover:text-[#FAF9F6] transition-colors"
                >
                  {t.bath}
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectCategory('coussins-decoration')}
                  className="hover:text-[#FAF9F6] transition-colors"
                >
                  {t.decor}
                </button>
              </li>
              <li>
                <button
                  onClick={() => onSelectCategory('sandales')}
                  className="hover:text-[#FAF9F6] transition-colors"
                >
                  {t.sandals}
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Reassurance & Tunisia */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#FAF9F6]">
              {t.legalLinks}
            </h4>
            <ul className="space-y-2 text-xs text-[#A89F91]">
              <li className="flex items-center gap-2">
                <Truck className="w-3.5 h-3.5 text-[#8A9A86]" />
                <span>{t.deliveryTunisia}</span>
              </li>
              <li className="flex items-center gap-2">
                <Banknote className="w-3.5 h-3.5 text-[#D4A39D]" />
                <span>{t.paymentGuaranteed}</span>
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-[#8A9A86]" />
                <span>{t.returnPolicy}</span>
              </li>
              <li className="pt-2">
                <button
                  onClick={onOpenAdmin}
                  className="text-xs text-[#8A9A86] hover:underline flex items-center gap-1.5"
                >
                  <span>{t.adminTitle}</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Newsletter */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#FAF9F6]">
              {isRtl ? "النشرة الإخبارية والعروض" : "Offres & Nouveautés"}
            </h4>
            <p className="text-xs text-[#A89F91]">
              {isRtl
                ? "اشترك ليصلك جديد تشكيلاتنا وأكواد الخصم الحصرية في تونس."
                : "Recevez en avant-première nos nouvelles collections et promotions privées."}
            </p>

            {subscribed ? (
              <div className="p-2.5 bg-[#33302B] text-[#70826E] text-xs rounded-xl flex items-center gap-2">
                <Check className="w-4 h-4" />
                <span>{isRtl ? "شكراً لاشتراككم !" : "Merci pour votre inscription !"}</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="space-y-2">
                <div className="flex gap-2">
                  <input
                    type="email"
                    required
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    placeholder="votre@email.com"
                    className="w-full px-3 py-2 text-xs bg-[#33302B] border border-[#4A453F] text-[#FAF9F6] rounded-xl focus:outline-none focus:border-[#8A9A86]"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#FAF9F6] hover:bg-[#EFEAE2] text-[#2D2A26] text-xs font-bold rounded-xl transition-colors shrink-0"
                  >
                    OK
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Bottom Strip */}
        <div className="pt-8 border-t border-[#3D3A36] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#7C756B]">
          <p>© {new Date().getFullYear()} {storeSettings.storeName}. {t.copyright}</p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <span>Conçu avec</span>
              <Heart className="w-3.5 h-3.5 text-[#D4A39D] fill-[#D4A39D]" />
              <span>pour le confort de votre maison</span>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
