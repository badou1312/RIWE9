import React from 'react';
import { X, Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { Product, Language } from '../types';
import { translations } from '../i18n/translations';

interface FavoritesDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  favoriteProducts: Product[];
  onRemoveFavorite: (productId: string) => void;
  onAddToCart: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
  currentLang: Language;
}

export const FavoritesDrawer: React.FC<FavoritesDrawerProps> = ({
  isOpen,
  onClose,
  favoriteProducts,
  onRemoveFavorite,
  onAddToCart,
  onSelectProduct,
  currentLang,
}) => {
  if (!isOpen) return null;

  const t = translations[currentLang];
  const isRtl = currentLang === 'ar';

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <div className={`fixed inset-y-0 ${isRtl ? 'left-0' : 'right-0'} max-w-full flex`}>
        <div className="w-screen max-w-md h-[100dvh] bg-white shadow-2xl flex flex-col border-l border-[#EAE4DC] rtl:border-l-0 rtl:border-r">
          <div className="p-4 sm:p-6 border-b border-[#EAE4DC] flex items-center justify-between bg-[#FAF9F6]">
            <div className="flex items-center gap-2">
              <Heart className="w-5 h-5 text-[#D4A39D] fill-[#D4A39D]" />
              <h2 className="font-serif text-lg sm:text-xl font-bold text-[#2D2A26]">
                {t.favorites}
              </h2>
              <span className="text-xs bg-[#EAE4DC] text-[#2D2A26] px-2 py-0.5 rounded-full font-bold tabular-nums">
                {favoriteProducts.length}
              </span>
            </div>

            <button
              onClick={onClose}
              className="p-2 text-[#7C756B] hover:text-[#2D2A26] rounded-full hover:bg-[#EFEAE2] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            {favoriteProducts.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
                <div className="w-16 h-16 rounded-full bg-[#F7F4EE] flex items-center justify-center text-[#7C756B]">
                  <Heart className="w-8 h-8 text-[#D8CEBF]" />
                </div>
                <p className="text-sm text-[#7C756B]">
                  {isRtl ? "لم تقم بإضافة أي منتج للمفضلة بعد." : "Vous n'avez pas encore d'articles favoris."}
                </p>
              </div>
            ) : (
              favoriteProducts.map((p) => (
                <div
                  key={p.id}
                  className="flex gap-4 p-3 rounded-xl border border-[#EAE4DC] bg-[#FAF9F6]/50 hover:bg-[#FAF9F6] transition-colors"
                >
                  <div
                    onClick={() => {
                      onSelectProduct(p);
                      onClose();
                    }}
                    className="w-20 h-20 rounded-lg overflow-hidden bg-white border border-[#EAE4DC] shrink-0 cursor-pointer"
                  >
                    <img
                      src={p.images[0]}
                      alt={p.name}
                      className="w-full h-full object-cover hover:scale-105 transition-transform"
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h4
                          onClick={() => {
                            onSelectProduct(p);
                            onClose();
                          }}
                          className="font-serif text-sm font-bold text-[#2D2A26] line-clamp-1 cursor-pointer hover:text-[#8A9A86]"
                        >
                          {isRtl && p.nameAr ? p.nameAr : p.name}
                        </h4>
                        <button
                          onClick={() => onRemoveFavorite(p.id)}
                          className="text-[#9E988F] hover:text-[#C06C54] transition-colors p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <p className="font-serif text-sm font-bold text-[#2D2A26] tabular-nums mt-1">
                        {p.price} {t.currency}
                      </p>
                    </div>

                    <button
                      onClick={() => onAddToCart(p)}
                      className="mt-2 py-2 px-3 bg-[#2D2A26] hover:bg-[#3D3A36] text-[#FAF9F6] rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <ShoppingBag className="w-3.5 h-3.5 text-[#D4A39D]" />
                      <span>{t.addToCart}</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
