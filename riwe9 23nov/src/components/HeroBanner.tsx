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

  const heroCfg = storeSettings.siteSections?.heroBanner;
  const showHero = heroCfg ? (heroCfg.visible && !heroCfg.deleted) : true;

  const reassuranceCfg = storeSettings.siteSections?.reassuranceStrip;
  const visibleReassuranceItems = (reassuranceCfg?.items || []).filter((item) => item.visible);
  const showReassurance = reassuranceCfg
    ? (reassuranceCfg.visible && !reassuranceCfg.deleted && visibleReassuranceItems.length > 0)
    : true;

  if (!showHero && !showReassurance) return null;

  const heroFit = storeSettings.theme?.heroImageFit || 'contain';
  const heroFrameBg = storeSettings.theme?.heroFrameBg || '#FFFFFF';

  const renderIcon = (icon: 'truck' | 'banknote' | 'sparkles' | 'headset') => {
    switch (icon) {
      case 'truck':
        return <Truck className="w-4 h-4 sm:w-5 sm:h-5 text-[var(--riwaq-accent)]" />;
      case 'banknote':
        return <Banknote className="w-4 h-4 sm:w-5 sm:h-5 text-[#D4A39D]" />;
      case 'sparkles':
        return <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-[var(--riwaq-accent)]" />;
      case 'headset':
        return <Headset className="w-4 h-4 sm:w-5 sm:h-5 text-[#C06C54]" />;
    }
  };

  return (
    <section className="relative overflow-hidden bg-[var(--riwaq-surface)]">
      {/* Banner Container */}
      {showHero && (
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-6 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Content Column */}
            <div className="lg:col-span-6 space-y-5 sm:space-y-6 text-center lg:text-left rtl:lg:text-right z-10">
              {(heroCfg?.badgeText || heroCfg?.badgeTextAr) !== '' && (
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--riwaq-border)] text-[var(--riwaq-accent)] text-xs font-semibold uppercase tracking-widest">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>
                    {isRtl
                      ? (heroCfg?.badgeTextAr || "مجموعة ربيع وصيف 2026 الحصرية")
                      : (heroCfg?.badgeText || "Collection Signature 2026")}
                  </span>
                </div>
              )}

              <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[var(--riwaq-ink)] leading-[1.15] text-balance">
                {title}
              </h1>

              <p className="text-sm sm:text-lg text-[var(--riwaq-muted)] max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal">
                {subtitle}
              </p>

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start rtl:lg:justify-start gap-4">
                <button
                  onClick={onCtaClick}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-6 sm:px-8 py-3.5 sm:py-4 bg-[var(--riwaq-cta)] hover:opacity-90 text-[var(--riwaq-cta-text)] text-sm sm:text-base font-medium rounded-xl shadow-md hover:shadow-lg transition-all active:scale-95 group"
                >
                  <span>{cta}</span>
                  <ArrowRight className={`w-4 h-4 transition-transform group-hover:translate-x-1 ${isRtl ? 'rotate-180 group-hover:-translate-x-1' : ''}`} />
                </button>

                <div className="text-xs text-[var(--riwaq-muted)] flex items-center gap-2 font-medium">
                  <span className="w-2 h-2 rounded-full bg-[var(--riwaq-accent)]"></span>
                  <span>
                    {isRtl
                      ? (heroCfg?.trustTextAr || "أكثر من 1,400 حريف راضٍ في تونس")
                      : (heroCfg?.trustText || "+1,400 foyers satisfaits en Tunisie")}
                  </span>
                </div>
              </div>
            </div>

            {/* Visual Showcase Column */}
            <div className="lg:col-span-6 relative">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                {/* Main Artistic Frame */}
                <div
                  style={{ backgroundColor: heroFrameBg }}
                  className={`relative riwaq-themed-card overflow-hidden shadow-xl aspect-[4/5] max-h-[420px] sm:max-h-[560px] border border-[var(--riwaq-border)] flex items-center justify-center group ${
                    heroFit === 'cover' ? 'p-0' : 'p-5 sm:p-10'
                  }`}
                >
                  <img
                    src={storeSettings.bannerImage || "/assets/aistudio/Logo_2_T_d359c70e.png"}
                    alt="رِواق – RIWAQ"
                    className={`transform group-hover:scale-105 transition-transform duration-700 ${
                      heroFit === 'cover'
                        ? 'w-full h-full object-cover object-center'
                        : 'w-full h-full max-h-[320px] sm:max-h-[460px] object-contain drop-shadow-md'
                    }`}
                    loading="eager"
                    referrerPolicy="no-referrer"
                  />

                  <div className="absolute bottom-2.5 left-2.5 right-2.5 sm:bottom-4 sm:left-4 sm:right-4 text-[10px] sm:text-sm flex flex-wrap items-center justify-between gap-1.5 sm:gap-2 z-10">
                    <span className="bg-[var(--riwaq-card)]/95 backdrop-blur-md px-2 sm:px-3 py-1 rounded-lg text-[var(--riwaq-ink)] font-medium border border-[var(--riwaq-border)] shadow-sm">
                      {isRtl
                        ? (heroCfg?.imageTagLeftAr || "تشكيلات رِواق الحصرية 2026")
                        : (heroCfg?.imageTagLeft || "Collections Exclusives RIWAQ")}
                    </span>
                    <span className="bg-[var(--riwaq-cta)] text-[var(--riwaq-cta-text)] px-2 sm:px-3 py-1 rounded-lg font-medium shadow-sm">
                      {isRtl
                        ? (heroCfg?.imageTagRightAr || "أصالة وأناقة")
                        : (heroCfg?.imageTagRight || "Élégance & Confort")}
                    </span>
                  </div>
                </div>

                {/* Floating Reassurance Tag */}
                {(heroCfg?.showFloatingCard ?? true) && (
                  <div className="absolute -bottom-4 -left-4 sm:bottom-6 sm:-left-6 bg-[var(--riwaq-card)]/95 backdrop-blur-md p-3.5 rounded-xl shadow-xl border border-[var(--riwaq-border)] hidden sm:flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-[var(--riwaq-surface)] flex items-center justify-center text-[var(--riwaq-accent)] shrink-0">
                      <Banknote className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[var(--riwaq-ink)]">
                        {isRtl
                          ? (heroCfg?.floatingCardTitleAr || "خالص عند الاستلام")
                          : (heroCfg?.floatingCardTitle || "Paiement à la livraison")}
                      </p>
                      <p className="text-[11px] text-[var(--riwaq-muted)]">
                        {isRtl
                          ? (heroCfg?.floatingCardSubtitleAr || "افحص طلبك براحة تامة")
                          : (heroCfg?.floatingCardSubtitle || "Ouvrez et vérifiez votre colis")}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reassurance Grid Strip */}
      {showReassurance && (
        <div className="border-t border-b border-[var(--riwaq-border)] bg-[var(--riwaq-card)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 py-5 sm:py-6">
            <div className={`grid grid-cols-2 ${visibleReassuranceItems.length >= 4 ? 'md:grid-cols-4' : visibleReassuranceItems.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'} gap-4 sm:gap-6 lg:gap-8`}>
              {(visibleReassuranceItems.length > 0 ? visibleReassuranceItems : [
                { id: '1', icon: 'truck' as const, title: t.freeShippingTitle, description: t.freeShippingDesc, visible: true },
                { id: '2', icon: 'banknote' as const, title: t.codTitle, description: t.codDesc, visible: true },
                { id: '3', icon: 'sparkles' as const, title: t.qualityTitle, description: t.qualityDesc, visible: true },
                { id: '4', icon: 'headset' as const, title: t.customerServiceTitle, description: t.customerServiceDesc, visible: true },
              ]).map((item) => (
                <div key={item.id} className="flex items-start sm:items-center gap-2.5 sm:gap-3.5 min-w-0">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[var(--riwaq-surface)] flex items-center justify-center shrink-0">
                    {renderIcon(item.icon)}
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs sm:text-sm font-bold text-[var(--riwaq-ink)] leading-tight">
                      {isRtl && item.titleAr ? item.titleAr : item.title}
                    </h4>
                    <p className="text-[11px] sm:text-xs text-[var(--riwaq-muted)] leading-snug">
                      {isRtl && item.descriptionAr ? item.descriptionAr : item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
