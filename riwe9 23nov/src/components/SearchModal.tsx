import React, { useState, useEffect, useRef } from 'react';
import { Search, X, ArrowRight } from 'lucide-react';
import { Product, Language } from '../types';
import { translations } from '../i18n/translations';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  onSelectProduct: (product: Product) => void;
  currentLang: Language;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  products,
  onSelectProduct,
  currentLang,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const t = translations[currentLang];
  const isRtl = currentLang === 'ar';

  const cleanQuery = query.toLowerCase().trim();
  const results = cleanQuery
    ? products.filter(
        (p) =>
          p.name.toLowerCase().includes(cleanQuery) ||
          (p.nameAr && p.nameAr.includes(cleanQuery)) ||
          p.description.toLowerCase().includes(cleanQuery) ||
          p.category.toLowerCase().includes(cleanQuery) ||
          (p.tags && p.tags.some((tag) => tag.toLowerCase().includes(cleanQuery)))
      )
    : [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-6 sm:pt-20 p-3 sm:p-4 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-[#EAE4DC] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="p-3.5 sm:p-5 border-b border-[#EAE4DC] flex items-center gap-2.5 sm:gap-3 bg-[#FAF9F6]">
          <Search className="w-5 h-5 text-[#8A9A86] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full bg-transparent text-base text-[#2D2A26] placeholder-[#9E988F] focus:outline-none"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="text-[#9E988F] hover:text-[#2D2A26] p-1.5 shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center text-[#7C756B] hover:text-[#2D2A26] rounded-full hover:bg-[#EFEAE2] transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Results Body */}
        <div className="max-h-[65dvh] sm:max-h-96 overflow-y-auto p-4 sm:p-6">
          {cleanQuery ? (
            results.length > 0 ? (
              <div className="space-y-3">
                <p className="text-xs text-[#7C756B] font-medium">
                  {results.length} {t.itemsCount} trouvé(s) :
                </p>
                {results.map((product) => (
                  <div
                    key={product.id}
                    onClick={() => {
                      onSelectProduct(product);
                      onClose();
                    }}
                    className="flex items-center gap-4 p-2.5 rounded-xl hover:bg-[#F7F4EE] cursor-pointer transition-colors border border-transparent hover:border-[#EAE4DC] group"
                  >
                    <div className="w-14 h-14 rounded-lg overflow-hidden bg-[#FAF9F6] border border-[#EAE4DC] shrink-0">
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs sm:text-sm font-bold text-[#2D2A26] truncate group-hover:text-[#8A9A86] transition-colors">
                        {isRtl && product.nameAr ? product.nameAr : product.name}
                      </h4>
                      <p className="text-[11px] text-[#7C756B] truncate">
                        {product.category.replace(/-/g, ' ')}
                      </p>
                    </div>
                    <div className="text-right rtl:text-left shrink-0">
                      <span className="font-serif text-sm font-bold text-[#2D2A26] tabular-nums">
                        {product.price} {t.currency}
                      </span>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#9E988F] group-hover:text-[#2D2A26] group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-all" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center text-sm text-[#7C756B]">
                {t.noProductsFound}
              </div>
            )
          ) : (
            <div className="space-y-3 text-xs text-[#7C756B]">
              <p className="font-semibold text-[#2D2A26]">Recherches populaires :</p>
              <div className="flex flex-wrap gap-2">
                {["Parure de lit", "Peignoir nid d'abeille", "Boutons bois", "Sandales blanches", "Terracotta"].map((kw) => (
                  <button
                    key={kw}
                    onClick={() => setQuery(kw)}
                    className="px-3 py-1.5 bg-[#F7F4EE] hover:bg-[#EFEAE2] text-[#4A453F] rounded-lg transition-colors"
                  >
                    {kw}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
