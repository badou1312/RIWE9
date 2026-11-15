import React from 'react';
import { Category, Language } from '../types';
import { translations } from '../i18n/translations';
import { ArrowUpRight } from 'lucide-react';

interface CategoryShowcaseProps {
  categories: Category[];
  currentLang: Language;
  onSelectCategory: (categorySlug: string) => void;
  activeCategory: string;
}

export const CategoryShowcase: React.FC<CategoryShowcaseProps> = ({
  categories,
  currentLang,
  onSelectCategory,
  activeCategory,
}) => {
  const t = translations[currentLang];
  const isRtl = currentLang === 'ar';

  return (
    <section className="py-12 sm:py-16 bg-[#FAF9F6]">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-semibold text-[#8A9A86] uppercase tracking-widest">
              {isRtl ? "تشكيلات حصرية" : "Collections Raffinées"}
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#2D2A26] mt-1">
              {t.exploreCategories}
            </h2>
          </div>
          <p className="text-sm text-[#7C756B] max-w-md">
            {isRtl
              ? "اختر القسم المناسب لاكتشاف منسوجات استثنائية مصممة خصيصاً لأناقة بيتك."
              : "Des matières nobles sélectionnées pour habiller votre chambre, votre bain et vos moments de détente."}
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {categories.map((cat) => {
            const isSelected = activeCategory === cat.slug;
            const displayName = isRtl && cat.nameAr ? cat.nameAr : cat.name;
            const displayDesc = isRtl && cat.descriptionAr ? cat.descriptionAr : cat.description;

            return (
              <div
                key={cat.id}
                onClick={() => onSelectCategory(cat.slug)}
                className={`group cursor-pointer rounded-2xl overflow-hidden bg-white border transition-all duration-300 hover:shadow-lg flex flex-col ${
                  isSelected ? 'border-[#8A9A86] ring-2 ring-[#8A9A86]/20' : 'border-[#EAE4DC] hover:border-[#D8CEBF]'
                }`}
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[#F3EFEA]">
                  <img
                    src={cat.image}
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
                  <p className="text-xs text-[#7C756B] line-clamp-2 leading-relaxed">
                    {displayDesc}
                  </p>
                  <div className="mt-2 pt-2 border-t border-[#F5F2EC] flex items-center justify-between text-[11px] text-[#8A9A86] font-medium">
                    <span>{cat.productCount ? `${cat.productCount} ${t.itemsCount}` : t.shop}</span>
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
