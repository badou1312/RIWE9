import React from 'react';
import { Category, CategoryNavBarConfig } from '../../types';
import { INITIAL_SITE_SECTIONS } from '../../data/initialData';
import { FolderKanban, Eye, EyeOff, RotateCcw } from 'lucide-react';

interface CategoryNavBarEditorProps {
  value?: CategoryNavBarConfig;
  categories: Category[];
  onChange: (next: CategoryNavBarConfig) => void;
  onOpenCategoriesTab?: () => void;
}

export const CategoryNavBarEditor: React.FC<CategoryNavBarEditorProps> = ({
  value,
  categories,
  onChange,
  onOpenCategoriesTab,
}) => {
  const cfg: CategoryNavBarConfig = {
    ...INITIAL_SITE_SECTIONS.categoryNavBar!,
    ...(value || {}),
  };

  const patch = (partial: Partial<CategoryNavBarConfig>) => {
    onChange({ ...cfg, ...partial });
  };

  const previewItems = [
    ...(cfg.showHomeLink ? [cfg.homeLabel || 'Accueil'] : []),
    ...categories.map((c) => c.name),
    ...(cfg.showPromosLink ? [cfg.promosLabel || 'Promotions'] : []),
    ...(cfg.showBlogLink ? [cfg.blogLabel || 'Conseils & Blog'] : []),
  ];

  return (
    <div className="space-y-4 text-xs">
      {/* Live Preview */}
      <div className="rounded-xl border border-[#EAE4DC] overflow-hidden bg-white">
        <div className="px-3 py-1.5 bg-[#FAF9F6] border-b border-[#EAE4DC] flex items-center justify-between text-[11px] text-[#7C756B]">
          <span className="font-semibold">Aperçu en direct de la barre des catégories (PC)</span>
          {onOpenCategoriesTab && (
            <button
              type="button"
              onClick={onOpenCategoriesTab}
              className="font-bold text-[#70826E] hover:underline flex items-center gap-1"
            >
              <FolderKanban className="w-3 h-3" />
              <span>Modifier / ajouter des catégories →</span>
            </button>
          )}
        </div>
        {cfg.visible && !cfg.deleted ? (
          <div
            className="px-4 py-2.5 border-t border-[#EAE4DC]/40 transition-colors"
            style={
              cfg.useCustomColors
                ? { backgroundColor: cfg.bgColor, color: cfg.textColor }
                : { backgroundColor: '#FAF9F6', color: '#2D2A26' }
            }
          >
            <div
              className={`flex flex-wrap items-center gap-x-5 gap-y-1.5 font-medium ${
                cfg.alignment === 'start' ? 'justify-start' : 'justify-center'
              } ${
                cfg.fontSize === 'xs'
                  ? 'text-[11px]'
                  : cfg.fontSize === 'base'
                  ? 'text-sm'
                  : 'text-xs'
              } ${cfg.uppercase ? 'uppercase tracking-wider' : ''}`}
            >
              {previewItems.map((label, idx) => {
                const isFirst = idx === 0;
                if (cfg.itemStyle === 'pills') {
                  return (
                    <span
                      key={idx}
                      style={
                        isFirst
                          ? { backgroundColor: cfg.useCustomColors ? cfg.activeColor : '#70826E', color: '#FFFFFF' }
                          : undefined
                      }
                      className={`px-2.5 py-0.5 rounded-full ${isFirst ? 'font-semibold' : 'opacity-85'}`}
                    >
                      {label}
                    </span>
                  );
                }
                return (
                  <span
                    key={idx}
                    style={
                      isFirst
                        ? {
                            color: cfg.useCustomColors ? cfg.activeColor : '#2D2A26',
                            borderBottom: `2px solid ${cfg.useCustomColors ? cfg.activeColor : '#70826E'}`,
                          }
                        : undefined
                    }
                    className={`py-0.5 ${isFirst ? 'font-semibold' : 'opacity-85'}`}
                  >
                    {label}
                  </span>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="px-4 py-3 text-center text-[#7C756B] italic bg-[#FAF9F6]">
            La barre de navigation des catégories est actuellement masquée sur PC.
          </div>
        )}
      </div>

      {/* Visibility & Quick Reset */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-[#FAF9F6] rounded-xl border border-[#EAE4DC]">
        <label className="flex items-center gap-2 cursor-pointer font-semibold text-[#2D2A26]">
          <input
            type="checkbox"
            checked={cfg.visible && !cfg.deleted}
            onChange={(e) => patch({ visible: e.target.checked, deleted: false })}
            className="rounded border-[#EAE4DC] text-[#70826E]"
          />
          <span className="flex items-center gap-1.5">
            {cfg.visible && !cfg.deleted ? (
              <Eye className="w-3.5 h-3.5 text-[#70826E]" />
            ) : (
              <EyeOff className="w-3.5 h-3.5 text-amber-600" />
            )}
            <span>Afficher la barre de navigation des catégories en mode PC</span>
          </span>
        </label>

        <button
          type="button"
          onClick={() => onChange({ ...INITIAL_SITE_SECTIONS.categoryNavBar! })}
          className="px-2.5 py-1 bg-white border border-[#EAE4DC] hover:bg-[#EFEAE2] rounded-lg text-[11px] font-semibold text-[#4A453F] flex items-center gap-1"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Réinitialiser la barre</span>
        </button>
      </div>

      {/* Special Links Toggles & Labels (FR / AR) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* Accueil */}
        <div className="p-3 bg-white rounded-xl border border-[#EAE4DC] space-y-2">
          <label className="flex items-center justify-between font-bold text-[#2D2A26] cursor-pointer">
            <span>Lien « Accueil »</span>
            <input
              type="checkbox"
              checked={cfg.showHomeLink}
              onChange={(e) => patch({ showHomeLink: e.target.checked })}
              className="rounded border-[#EAE4DC] text-[#70826E]"
            />
          </label>
          <input
            type="text"
            value={cfg.homeLabel}
            onChange={(e) => patch({ homeLabel: e.target.value })}
            placeholder="Texte FR (ex: Accueil)"
            disabled={!cfg.showHomeLink}
            className="w-full px-2.5 py-1.5 border border-[#EAE4DC] rounded-lg disabled:opacity-50"
          />
          <input
            type="text"
            dir="rtl"
            value={cfg.homeLabelAr}
            onChange={(e) => patch({ homeLabelAr: e.target.value })}
            placeholder="النص بالعربية"
            disabled={!cfg.showHomeLink}
            className="w-full px-2.5 py-1.5 border border-[#EAE4DC] rounded-lg font-arabic disabled:opacity-50"
          />
        </div>

        {/* Promotions */}
        <div className="p-3 bg-white rounded-xl border border-[#EAE4DC] space-y-2">
          <label className="flex items-center justify-between font-bold text-[#2D2A26] cursor-pointer">
            <span>Lien « Promotions »</span>
            <input
              type="checkbox"
              checked={cfg.showPromosLink}
              onChange={(e) => patch({ showPromosLink: e.target.checked })}
              className="rounded border-[#EAE4DC] text-[#70826E]"
            />
          </label>
          <input
            type="text"
            value={cfg.promosLabel}
            onChange={(e) => patch({ promosLabel: e.target.value })}
            placeholder="Texte FR (ex: Promotions)"
            disabled={!cfg.showPromosLink}
            className="w-full px-2.5 py-1.5 border border-[#EAE4DC] rounded-lg disabled:opacity-50"
          />
          <input
            type="text"
            dir="rtl"
            value={cfg.promosLabelAr}
            onChange={(e) => patch({ promosLabelAr: e.target.value })}
            placeholder="النص بالعربية"
            disabled={!cfg.showPromosLink}
            className="w-full px-2.5 py-1.5 border border-[#EAE4DC] rounded-lg font-arabic disabled:opacity-50"
          />
        </div>

        {/* Conseils & Blog */}
        <div className="p-3 bg-white rounded-xl border border-[#EAE4DC] space-y-2">
          <label className="flex items-center justify-between font-bold text-[#2D2A26] cursor-pointer">
            <span>Lien « Blog »</span>
            <input
              type="checkbox"
              checked={cfg.showBlogLink}
              onChange={(e) => patch({ showBlogLink: e.target.checked })}
              className="rounded border-[#EAE4DC] text-[#70826E]"
            />
          </label>
          <input
            type="text"
            value={cfg.blogLabel}
            onChange={(e) => patch({ blogLabel: e.target.value })}
            placeholder="Texte FR (ex: Conseils & Blog)"
            disabled={!cfg.showBlogLink}
            className="w-full px-2.5 py-1.5 border border-[#EAE4DC] rounded-lg disabled:opacity-50"
          />
          <input
            type="text"
            dir="rtl"
            value={cfg.blogLabelAr}
            onChange={(e) => patch({ blogLabelAr: e.target.value })}
            placeholder="النص بالعربية"
            disabled={!cfg.showBlogLink}
            className="w-full px-2.5 py-1.5 border border-[#EAE4DC] rounded-lg font-arabic disabled:opacity-50"
          />
        </div>
      </div>

      {/* Layout & Style Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block font-semibold text-[#4A453F] mb-1">Alignement des liens</label>
          <select
            value={cfg.alignment}
            onChange={(e) => patch({ alignment: e.target.value as 'center' | 'start' })}
            className="w-full px-3 py-2 bg-white border border-[#EAE4DC] rounded-xl"
          >
            <option value="center">Centré</option>
            <option value="start">Aligné au début (gauche/droite)</option>
          </select>
        </div>

        <div>
          <label className="block font-semibold text-[#4A453F] mb-1">Taille du texte</label>
          <select
            value={cfg.fontSize}
            onChange={(e) => patch({ fontSize: e.target.value as 'xs' | 'sm' | 'base' })}
            className="w-full px-3 py-2 bg-white border border-[#EAE4DC] rounded-xl"
          >
            <option value="xs">Compact (12px)</option>
            <option value="sm">Standard (14px)</option>
            <option value="base">Grand (16px)</option>
          </select>
        </div>

        <div>
          <label className="block font-semibold text-[#4A453F] mb-1">Style du lien actif</label>
          <select
            value={cfg.itemStyle}
            onChange={(e) => patch({ itemStyle: e.target.value as 'underline' | 'pills' })}
            className="w-full px-3 py-2 bg-white border border-[#EAE4DC] rounded-xl"
          >
            <option value="underline">Souligné classique</option>
            <option value="pills">Boutons arrondis (Pilules)</option>
          </select>
        </div>
      </div>

      {/* Uppercase & Custom Colors */}
      <div className="p-3 bg-[#FAF9F6] rounded-xl border border-[#EAE4DC] space-y-3">
        <div className="flex flex-wrap items-center gap-6">
          <label className="flex items-center gap-2 cursor-pointer font-semibold text-[#2D2A26]">
            <input
              type="checkbox"
              checked={cfg.uppercase}
              onChange={(e) => patch({ uppercase: e.target.checked })}
              className="rounded border-[#EAE4DC] text-[#70826E]"
            />
            <span>Afficher les liens en MAJUSCULES</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer font-semibold text-[#2D2A26]">
            <input
              type="checkbox"
              checked={cfg.useCustomColors}
              onChange={(e) => patch({ useCustomColors: e.target.checked })}
              className="rounded border-[#EAE4DC] text-[#70826E]"
            />
            <span>Personnaliser les couleurs de cette barre</span>
          </label>
        </div>

        {cfg.useCustomColors && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[#EAE4DC]">
            <label className="flex items-center justify-between gap-2 bg-white px-3 py-2 rounded-xl border border-[#EAE4DC]">
              <span className="font-medium text-[#4A453F]">Fond de la barre</span>
              <input
                type="color"
                value={cfg.bgColor}
                onChange={(e) => patch({ bgColor: e.target.value })}
                className="w-8 h-7 rounded cursor-pointer border-0 bg-transparent"
              />
            </label>
            <label className="flex items-center justify-between gap-2 bg-white px-3 py-2 rounded-xl border border-[#EAE4DC]">
              <span className="font-medium text-[#4A453F]">Couleur du texte</span>
              <input
                type="color"
                value={cfg.textColor}
                onChange={(e) => patch({ textColor: e.target.value })}
                className="w-8 h-7 rounded cursor-pointer border-0 bg-transparent"
              />
            </label>
            <label className="flex items-center justify-between gap-2 bg-white px-3 py-2 rounded-xl border border-[#EAE4DC]">
              <span className="font-medium text-[#4A453F]">Couleur lien actif</span>
              <input
                type="color"
                value={cfg.activeColor}
                onChange={(e) => patch({ activeColor: e.target.value })}
                className="w-8 h-7 rounded cursor-pointer border-0 bg-transparent"
              />
            </label>
          </div>
        )}
      </div>
    </div>
  );
};
