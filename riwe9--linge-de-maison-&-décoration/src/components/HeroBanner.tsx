import React from 'react';
import { ArrowRight, Truck, Banknote, Sparkles, Headset } from 'lucide-react';
import { Language, StoreSettings } from '../types';
import { translations } from '../i18n/translations';

interface HeroBannerProps {
  currentLang: Language;
  storeSettings: StoreSettings;
  onCtaClick: () => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({
  currentLang,
  storeSettings,
  onCtaClick,
}) => {
  const t = translations[currentLang];
  const isRtl = currentLang === 'ar';

  const title = isRtl && storeSettings.bannerTitleAr ? storeSettings.bannerTitleAr : storeSettings.bannerTitle;
  const subtitle = isRtl && storeSettings.bannerSubtitleAr ? storeSettings.bannerSubtitleAr : storeSettings.bannerSubtitle;
  const cta = isRtl && storeSettings.bannerCtaAr ? storeSettings.bannerCtaAr : storeSettings.bannerCta;

  return (
    <section className="relative overflow-hidden bg-[#F7F4EE]">
      {/* Banner Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Content Column */}
          <div className="lg:col-span-6 space-y-6 text-center lg:text-left rtl:lg:text-right z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EAE4DC] text-[#70826E] text-xs font-semibold uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isRtl ? "مجموعة ربيع وصيف 2026 الحصرية" : "Collection Signature 2026"}</span>
            </div>

            <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#2D2A26] leading-[1.15] text-balance">
              {title}
            </h1>

            <p className="text-base sm:text-lg text-[#615B52] max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal">
              {subtitle}
            </p>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start rtl:lg:justify-start gap-4">
              <button
                onClick={onCtaClick}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 bg-[#2D2A26] hover:bg-[#3D3A36] text-[#FAF9F6] text-base font-medium rounded-xl shadow-md hover:shadow-lg transition-all active:scale-95 group"
              >
                <span>{cta}</span>
                <ArrowRight className={`w-4 h-4 transition-transform group-hover:translate-x-1 ${isRtl ? 'rotate-180 group-hover:-translate-x-1' : ''}`} />
              </button>

              <div className="text-xs text-[#7C756B] flex items-center gap-2 font-medium">
                <span className="w-2 h-2 rounded-full bg-[#70826E]"></span>
                <span>{isRtl ? "أكثر من 1,400 حريف راضٍ في تونس" : "+1,400 foyers satisfaits en Tunisie"}</span>
              </div>
            </div>
          </div>

          {/* Visual Showcase Column */}
          <div className="lg:col-span-6 relative">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              {/* Main Artistic Frame (Same size as previous photo with pure white background) */}
              <div className="relative rounded-2xl overflow-hidden shadow-xl aspect-[4/5] max-h-[560px] border border-[#EAE4DC] bg-white flex items-center justify-center p-6 sm:p-10 group">
                <img
                  src={storeSettings.bannerImage || "/assets/aistudio/Logo_2_T_d359c70e.png"}
                  alt="رِواق – RIWAQ"
                  className="w-full h-full max-h-[460px] object-contain drop-shadow-md transform group-hover:scale-105 transition-transform duration-700"
                  loading="eager"
                  referrerPolicy="no-referrer"
                />

                <div className="absolute bottom-4 left-4 right-4 text-xs sm:text-sm flex items-center justify-between z-10">
                  <span className="bg-white/95 backdrop-blur-md px-3 py-1 rounded-lg text-[#2D2A26] font-medium border border-[#EAE4DC] shadow-sm">
                    {isRtl ? "تشكيلات رِواق الحصرية 2026" : "Collections Exclusives RIWAQ"}
                  </span>
                  <span className="bg-[#2D2A26] text-[#FAF9F6] px-3 py-1 rounded-lg font-medium shadow-sm">
                    {isRtl ? "أصالة وأناقة" : "Élégance & Confort"}
                  </span>
                </div>
              </div>

              {/* Floating Reassurance Tag */}
              <div className="absolute -bottom-4 -left-4 sm:bottom-6 sm:-left-6 bg-white/95 backdrop-blur-md p-3.5 rounded-xl shadow-xl border border-[#EAE4DC] hidden sm:flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#EAE4DC] flex items-center justify-center text-[#70826E] shrink-0">
                  <Banknote className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#2D2A26]">{isRtl ? "خالص عند الاستلام" : "Paiement à la livraison"}</p>
                  <p className="text-[11px] text-[#7C756B]">{isRtl ? "افحص طلبك براحة تامة" : "Ouvrez et vérifiez votre colis"}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Reassurance Grid Strip */}
      <div className="border-t border-b border-[#EAE4DC] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 lg:gap-8">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#F7F4EE] flex items-center justify-center text-[#70826E] shrink-0">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-[#2D2A26]">{t.freeShippingTitle}</h4>
                <p className="text-[11px] sm:text-xs text-[#7C756B]">{t.freeShippingDesc}</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#F7F4EE] flex items-center justify-center text-[#D4A39D] shrink-0">
                <Banknote className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-[#2D2A26]">{t.codTitle}</h4>
                <p className="text-[11px] sm:text-xs text-[#7C756B]">{t.codDesc}</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#F7F4EE] flex items-center justify-center text-[#70826E] shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-[#2D2A26]">{t.qualityTitle}</h4>
                <p className="text-[11px] sm:text-xs text-[#7C756B]">{t.qualityDesc}</p>
              </div>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#F7F4EE] flex items-center justify-center text-[#C06C54] shrink-0">
                <Headset className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-[#2D2A26]">{t.customerServiceTitle}</h4>
                <p className="text-[11px] sm:text-xs text-[#7C756B]">{t.customerServiceDesc}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
