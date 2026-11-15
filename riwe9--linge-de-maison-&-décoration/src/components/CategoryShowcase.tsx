import React from 'react';
import { Category, Product, Language, SiteSectionsConfig } from '../types';
import { translations } from '../i18n/translations';
import { ArrowUpRight } from 'lucide-react';

interface CategoryShowcaseProps {
  categories: Category[];
  products?: Product[];
  currentLang: Language;
  onSelectCategory: (categorySlug: string) => void;
  activeCategory: string;
  sectionConfig?: SiteSectionsConfig['categoriesSection'];
}

export const CategoryShowcase: React.FC<CategoryShowcaseProps> = ({
  categories,
  products,
  currentLang,
  onSelectCategory,
  activeCategory,
  sectionConfig,
}) => {
  const t = translations[currentLang];
  const isRtl = currentLang === 'ar';

  if (sectionConfig && (!sectionConfig.visible || sectionConfig.deleted)) {
    return null;
  }

  return (
    <section className="py-12 sm:py-16 bg-[var(--riwaq-bg)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-semibold text-[var(--riwaq-accent-soft)] uppercase tracking-widest">
              {isRtl
                ? (sectionConfig?.eyebrowAr || "تشكيلات حصرية")
                : (sectionConfig?.eyebrow || "Collections Raffinées")}
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[var(--riwaq-ink)] mt-1">
              {isRtl
                ? (sectionConfig?.titleAr || t.exploreCategories)
                : (sectionConfig?.title || t.exploreCategories)}
            </h2>
          </div>
          <p className="text-sm text-[var(--riwaq-muted)] max-w-md">
            {isRtl
              ? (sectionConfig?.subtitleAr || "اختر القسم المناسب لاكتشاف منسوجات استثنائية مصممة خصيصاً لأناقة بيتك.")
              : (sectionConfig?.subtitle || "Des matières nobles sélectionnées pour habiller votre chambre, votre bain et vos moments de détente.")}
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {categories.map((cat) => {
            const isSelected = activeCategory === cat.slug;
            const displayName = isRtl && cat.nameAr ? cat.nameAr : cat.name;
            const displayDesc = isRtl && cat.descriptionAr ? cat.descriptionAr : cat.description;
            const liveCount = products
              ? products.filter((p) => p.category === cat.slug).length
              : (cat.productCount ?? 0);

            return (
              <div
                key={cat.id}
                onClick={() => onSelectCategory(cat.slug)}
                className={`group cursor-pointer riwaq-themed-card overflow-hidden bg-[var(--riwaq-card)] border transition-all duration-300 hover:shadow-lg flex flex-col ${
                  isSelected ? 'border-[var(--riwaq-accent)] ring-2 ring-[var(--riwaq-accent)]/20' : 'border-[var(--riwaq-border)] hover:border-[var(--riwaq-accent-soft)]'
                }`}
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[var(--riwaq-surface)]">
                  <img
                    src={cat.image || '/assets/aistudio/1_7dbe70fd.jpeg'}
                    alt={displayName}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-80 group-hover:opacity-60 transition-opacity"></div>
                  
                  <div className="absolute top-3 right-3 rtl:right-auto rtl:left-3 w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-[#2D2A26] opacity-0 group-hover:opacity-100 transition-all duration-300 shadow-sm">
                    <ArrowUpRight className="w-4 h-4" />
                  </div>

                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <h3 className="font-serif text-base sm:text-lg font-bold leading-tight">
                      {displayName}
                    </h3>
                  </div>
                </div>

                <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between">
                  <p className="text-xs text-[var(--riwaq-muted)] line-clamp-2 leading-relaxed">
                    {displayDesc}
                  </p>
                  <div className="mt-2 pt-2 border-t border-[var(--riwaq-border)] flex items-center justify-between text-[11px] text-[var(--riwaq-accent)] font-medium">
                    <span>{liveCount > 0 ? `${liveCount} ${t.itemsCount}` : t.shop}</span>
                    <span className="group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform">→</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
