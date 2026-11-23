import React, { useState, useEffect } from 'react';
import {
  Eye,
  EyeOff,
  Trash2,
  Edit3,
  Plus,
  RotateCcw,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  Star,
  Layout,
  Sparkles
} from 'lucide-react';
import {
  StoreSettings,
  SiteSectionsConfig,
  TestimonialItem,
  ReassuranceItem,
  CustomSection,
  Category
} from '../../types';
import { INITIAL_SITE_SECTIONS } from '../../data/initialData';
import { mergeSiteSections, updateStoreSettings, saveCategory, deleteCategory } from '../../services/storeService';
import { CategoryNavBarEditor } from './CategoryNavBarEditor';

interface SiteSectionsManagerProps {
  storeSettings: StoreSettings;
  categories: Category[];
  onRefreshData: () => void;
  onOpenCategoriesTab?: () => void;
}

type SectionKey =
  | 'topBar'
  | 'categoryNavBar'
  | 'heroBanner'
  | 'reassuranceStrip'
  | 'categoriesSection'
  | 'catalogSection'
  | 'testimonialsSection'
  | 'footerSection';

export const SiteSectionsManager: React.FC<SiteSectionsManagerProps> = ({
  storeSettings,
  categories,
  onRefreshData,
  onOpenCategoriesTab,
}) => {
  const [settingsDraft, setSettingsDraft] = useState<StoreSettings>(storeSettings);
  const [sections, setSections] = useState<SiteSectionsConfig>(() =>
    mergeSiteSections(storeSettings.siteSections)
  );
  const [expandedSection, setExpandedSection] = useState<string | null>('testimonialsSection');
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null);
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editingCatName, setEditingCatName] = useState<string>('');
  const [editingCatNameAr, setEditingCatNameAr] = useState<string>('');

  useEffect(() => {
    setSettingsDraft(storeSettings);
    setSections(mergeSiteSections(storeSettings.siteSections));
  }, [storeSettings]);

  const persistSections = async (
    nextSections: SiteSectionsConfig,
    nextSettings: StoreSettings = settingsDraft,
    feedbackMsg: string = 'Sections du site mises à jour avec succès !'
  ) => {
    setSaving(true);
    try {
      await updateStoreSettings({
        ...nextSettings,
        siteSections: nextSections,
      });
      setSavedBanner(feedbackMsg);
      setTimeout(() => setSavedBanner(null), 3500);
      onRefreshData();
    } finally {
      setSaving(false);
    }
  };

  const toggleVisibility = async (key: SectionKey) => {
    const current = sections[key]!;
    const nextSections: SiteSectionsConfig = {
      ...sections,
      [key]: {
        ...current,
        visible: !current.visible,
        deleted: false,
      },
    };
    setSections(nextSections);
    await persistSections(
      nextSections,
      settingsDraft,
      !current.visible ? 'Section affichée sur la boutique.' : 'Section masquée sur la boutique.'
    );
  };

  const deleteBuiltinSection = async (key: SectionKey) => {
    const current = sections[key]!;
    const nextSections: SiteSectionsConfig = {
      ...sections,
      [key]: {
        ...current,
        visible: false,
        deleted: true,
      },
    };
    setSections(nextSections);
    setConfirmDeleteKey(null);
    if (expandedSection === key) setExpandedSection(null);
    await persistSections(nextSections, settingsDraft, 'Section supprimée de la page publique.');
  };

  const restoreBuiltinSection = async (key: SectionKey) => {
    const nextSections: SiteSectionsConfig = {
      ...sections,
      [key]: {
        ...sections[key]!,
        visible: true,
        deleted: false,
      },
    };
    setSections(nextSections);
    await persistSections(nextSections, settingsDraft, 'Section restaurée et visible.');
  };

  const resetAllSectionsToDefault = async () => {
    const fresh = mergeSiteSections(INITIAL_SITE_SECTIONS);
    setSections(fresh);
    await persistSections(fresh, settingsDraft, 'Toutes les sections ont été restaurées par défaut.');
  };

  // Testimonials CRUD
  const addTestimonial = () => {
    const newItem: TestimonialItem = {
      id: `rev_${Date.now()}`,
      author: 'Nouveau Client',
      location: 'Tunis',
      rating: 5,
      comment: '« Très satisfait(e) de la qualité du linge RIWAQ et de la livraison rapide ! »',
      commentAr: 'جودة ممتازة وتوصيل سريع، أنصح به بشدة.',
      visible: true,
    };
    setSections((prev) => ({
      ...prev,
      testimonialsSection: {
        ...prev.testimonialsSection,
        visible: true,
        deleted: false,
        items: [...prev.testimonialsSection.items, newItem],
      },
    }));
  };

  const updateTestimonial = (id: string, patch: Partial<TestimonialItem>) => {
    setSections((prev) => ({
      ...prev,
      testimonialsSection: {
        ...prev.testimonialsSection,
        items: prev.testimonialsSection.items.map((it) => (it.id === id ? { ...it, ...patch } : it)),
      },
    }));
  };

  const removeTestimonial = (id: string) => {
    setSections((prev) => ({
      ...prev,
      testimonialsSection: {
        ...prev.testimonialsSection,
        items: prev.testimonialsSection.items.filter((it) => it.id !== id),
      },
    }));
  };

  // Reassurance Items CRUD
  const addReassuranceItem = () => {
    const newItem: ReassuranceItem = {
      id: `reassure_${Date.now()}`,
      icon: 'sparkles',
      title: 'Nouvelle garantie',
      titleAr: 'ضمان جديد',
      description: 'Description de votre avantage client',
      descriptionAr: 'وصف الميزة للعملاء',
      visible: true,
    };
    setSections((prev) => ({
      ...prev,
      reassuranceStrip: {
        ...prev.reassuranceStrip,
        visible: true,
        deleted: false,
        items: [...prev.reassuranceStrip.items, newItem],
      },
    }));
  };

  const updateReassuranceItem = (id: string, patch: Partial<ReassuranceItem>) => {
    setSections((prev) => ({
      ...prev,
      reassuranceStrip: {
        ...prev.reassuranceStrip,
        items: prev.reassuranceStrip.items.map((it) => (it.id === id ? { ...it, ...patch } : it)),
      },
    }));
  };

  const removeReassuranceItem = (id: string) => {
    setSections((prev) => ({
      ...prev,
      reassuranceStrip: {
        ...prev.reassuranceStrip,
        items: prev.reassuranceStrip.items.filter((it) => it.id !== id),
      },
    }));
  };

  // Custom Sections CRUD
  const addCustomSection = () => {
    const newSec: CustomSection = {
      id: `sec_${Date.now()}`,
      eyebrow: 'Savoir-faire Tunisien',
      eyebrowAr: 'خبرة تونسية',
      title: 'Nouvelle section personnalisée',
      titleAr: 'قسم مخصص جديد',
      body: 'Présentez ici une offre spéciale, votre histoire ou un message important pour vos visiteurs.',
      bodyAr: 'اكتب هنا عرضاً خاصاً أو نصاً تعريفياً لمتجرك.',
      ctaLabel: 'Découvrir',
      ctaLabelAr: 'اكتشف الآن',
      ctaCategorySlug: 'all',
      backgroundStyle: 'white',
      visible: true,
    };
    const nextSections = {
      ...sections,
      customSections: [...(sections.customSections || []), newSec],
    };
    setSections(nextSections);
    setExpandedSection(newSec.id);
  };

  const updateCustomSection = (id: string, patch: Partial<CustomSection>) => {
    setSections((prev) => ({
      ...prev,
      customSections: (prev.customSections || []).map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  };

  const deleteCustomSection = async (id: string) => {
    const nextSections: SiteSectionsConfig = {
      ...sections,
      customSections: (sections.customSections || []).filter((s) => s.id !== id),
    };
    setSections(nextSections);
    await persistSections(nextSections, settingsDraft, 'Section personnalisée supprimée.');
  };

  const sectionCards: {
    key: SectionKey;
    label: string;
    desc: string;
  }[] = [
    {
      key: 'topBar',
      label: '1. Bandeau Supérieur (Livraison & Annonces)',
      desc: 'La barre sombre tout en haut du site avec le message de livraison et WhatsApp',
    },
    {
      key: 'categoryNavBar',
      label: '2. Barre de Navigation des Catégories (En-tête PC)',
      desc: 'Barre des catégories sous le logo : visibilité, libellés (Accueil, Promotions, Blog), style et couleurs',
    },
    {
      key: 'heroBanner',
      label: '3. Bannière Principale d’Accueil (Hero)',
      desc: 'Titre principal, sous-titre, bouton d’action, image principale et étiquettes',
    },
    {
      key: 'reassuranceStrip',
      label: '4. Bandeau des Garanties (4 Engagements)',
      desc: 'Livraison 24-48h, Paiement à la livraison, Qualité supérieure, Service client',
    },
    {
      key: 'categoriesSection',
      label: '5. Vitrine des Catégories',
      desc: 'Section « Explorer par catégorie » et gestion des catégories affichées',
    },
    {
      key: 'catalogSection',
      label: '6. Boutique & Catalogue Produits',
      desc: 'En-tête et affichage de la grille complète des produits et filtres',
    },
    {
      key: 'testimonialsSection',
      label: '7. Avis Clients (« Ce que disent nos clients »)',
      desc: 'Titres et cartes d’avis clients (ajouter, modifier, masquer ou supprimer chaque avis)',
    },
    {
      key: 'footerSection',
      label: '8. Pied de Page & Newsletter',
      desc: 'Description marque, bloc d’inscription newsletter et mention bas de page',
    },
  ];

  const deletedSections = sectionCards.filter((s) => sections[s.key]?.deleted);

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#2D2A26]">
            Gestion complète des Sections du Site
          </h2>
          <p className="text-xs text-[#7C756B]">
            Modifiez les textes, masquez temporairement ou supprimez n’importe quelle section de la boutique (y compris « Ce que disent nos clients »).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={addCustomSection}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-[#EAE4DC] hover:bg-[#F7F4EE] text-[#2D2A26] text-xs font-semibold rounded-xl shadow-sm"
          >
            <Plus className="w-3.5 h-3.5 text-[#70826E]" />
            <span>Ajouter une section</span>
          </button>

          <button
            type="button"
            onClick={() => persistSections(sections, settingsDraft)}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#2D2A26] hover:bg-[#3D3A36] text-white text-xs font-bold rounded-xl shadow disabled:opacity-50"
          >
            <CheckCircle className="w-3.5 h-3.5 text-[#8A9A86]" />
            <span>{saving ? 'Enregistrement...' : 'Enregistrer tout'}</span>
          </button>
        </div>
      </div>

      {savedBanner && (
        <div className="p-3 bg-[#EAE4DC] border border-[#70826E] text-[#2D2A26] rounded-xl text-xs font-bold flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-[#70826E] shrink-0" />
          <span>{savedBanner}</span>
        </div>
      )}

      {/* Active & Hidden Built-in Sections */}
      <div className="space-y-3">
        {sectionCards
          .filter((s) => !sections[s.key]?.deleted)
          .map((secMeta) => {
            const sec = sections[secMeta.key]!;
            const isExpanded = expandedSection === secMeta.key;

            return (
              <div
                key={secMeta.key}
                className={`bg-white rounded-2xl border transition-all overflow-hidden shadow-sm ${
                  sec.visible ? 'border-[#EAE4DC]' : 'border-amber-200 bg-amber-50/20'
                }`}
              >
                {/* Section Row Header */}
                <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Layout className="w-4 h-4 text-[#8A9A86] shrink-0" />
                      <h3 className="font-serif text-sm sm:text-base font-bold text-[#2D2A26]">
                        {secMeta.label}
                      </h3>
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                          sec.visible
                            ? 'bg-[#EAE4DC] text-[#70826E]'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {sec.visible ? 'Visible' : 'Masquée'}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#7C756B]">{secMeta.desc}</p>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleVisibility(secMeta.key)}
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition-colors ${
                        sec.visible
                          ? 'bg-[#FAF9F6] border-[#EAE4DC] text-[#4A453F] hover:bg-[#EFEAE2]'
                          : 'bg-[#70826E] border-[#70826E] text-white'
                      }`}
                      title={sec.visible ? 'Masquer cette section' : 'Afficher cette section'}
                    >
                      {sec.visible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      <span>{sec.visible ? 'Masquer' : 'Afficher'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setExpandedSection(isExpanded ? null : secMeta.key)}
                      className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[#2D2A26] text-white flex items-center gap-1.5 hover:bg-[#3D3A36]"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Modifier</span>
                      {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>

                    {confirmDeleteKey === secMeta.key ? (
                      <div className="flex items-center gap-1 bg-[#FDF0EC] border border-[#F5C2B5] px-2 py-1 rounded-lg">
                        <button
                          type="button"
                          onClick={() => deleteBuiltinSection(secMeta.key)}
                          className="text-[11px] font-bold text-[#C06C54] hover:underline px-1"
                        >
                          Confirmer
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteKey(null)}
                          className="text-[11px] text-[#7C756B] px-1"
                        >
                          Annuler
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteKey(secMeta.key)}
                        className="p-1.5 text-[#C06C54] hover:bg-[#FDF0EC] rounded-lg border border-transparent hover:border-[#F5C2B5]"
                        title="Supprimer cette section"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Expanded Inline Editor */}
                {isExpanded && (
                  <div className="border-t border-[#EAE4DC] bg-[#FAF9F6] p-4 sm:p-5 space-y-4 text-xs">
                    {secMeta.key === 'topBar' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block font-semibold text-[#4A453F] mb-1">Texte Desktop (Français)</label>
                          <input
                            type="text"
                            value={sections.topBar.textFr}
                            onChange={(e) => setSections({ ...sections, topBar: { ...sections.topBar, textFr: e.target.value } })}
                            className="w-full px-3 py-2 bg-white border border-[#EAE4DC] rounded-xl"
                          />
                        </div>
                        <div>
                          <label className="block font-semibold text-[#4A453F] mb-1">Texte Desktop (Arabe)</label>
                          <input
                            type="text"
                            value={sections.topBar.textAr}
                            onChange={(e) => setSections({ ...sections, topBar: { ...sections.topBar, textAr: e.target.value } })}
                            className="w-full px-3 py-2 bg-white border border-[#EAE4DC] rounded-xl font-arabic"
                          />
                        </div>
                        <div>
                          <label className="block font-semibold text-[#4A453F] mb-1">Texte Mobile (Français)</label>
                          <input
                            type="text"
                            value={sections.topBar.mobileTextFr}
                            onChange={(e) => setSections({ ...sections, topBar: { ...sections.topBar, mobileTextFr: e.target.value } })}
                            className="w-full px-3 py-2 bg-white border border-[#EAE4DC] rounded-xl"
                          />
                        </div>
                        <div>
                          <label className="block font-semibold text-[#4A453F] mb-1">Texte Mobile (Arabe)</label>
                          <input
                            type="text"
                            value={sections.topBar.mobileTextAr}
                            onChange={(e) => setSections({ ...sections, topBar: { ...sections.topBar, mobileTextAr: e.target.value } })}
                            className="w-full px-3 py-2 bg-white border border-[#EAE4DC] rounded-xl font-arabic"
                          />
                        </div>
                      </div>
                    )}

                    {secMeta.key === 'categoryNavBar' && (
                      <CategoryNavBarEditor
                        value={sections.categoryNavBar}
                        categories={categories}
                        onOpenCategoriesTab={onOpenCategoriesTab}
                        onChange={(nextNavBar) => setSections({ ...sections, categoryNavBar: nextNavBar })}
                      />
                    )}

                    {secMeta.key === 'heroBanner' && (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block font-semibold text-[#4A453F] mb-1">Titre principal (FR)</label>
                            <input
                              type="text"
                              value={settingsDraft.bannerTitle}
                              onChange={(e) => setSettingsDraft({ ...settingsDraft, bannerTitle: e.target.value })}
                              className="w-full px-3 py-2 bg-white border border-[#EAE4DC] rounded-xl"
                            />
                          </div>
                          <div>
                            <label className="block font-semibold text-[#4A453F] mb-1">Titre principal (AR)</label>
                            <input
                              type="text"
                              value={settingsDraft.bannerTitleAr || ''}
                              onChange={(e) => setSettingsDraft({ ...settingsDraft, bannerTitleAr: e.target.value })}
                              className="w-full px-3 py-2 bg-white border border-[#EAE4DC] rounded-xl font-arabic"
                            />
                          </div>
                          <div>
                            <label className="block font-semibold text-[#4A453F] mb-1">Sous-titre (FR)</label>
                            <textarea
                              rows={2}
                              value={settingsDraft.bannerSubtitle}
                              onChange={(e) => setSettingsDraft({ ...settingsDraft, bannerSubtitle: e.target.value })}
                              className="w-full px-3 py-2 bg-white border border-[#EAE4DC] rounded-xl"
                            />
                          </div>
                          <div>
                            <label className="block font-semibold text-[#4A453F] mb-1">Sous-titre (AR)</label>
                            <textarea
                              rows={2}
                              value={settingsDraft.bannerSubtitleAr || ''}
                              onChange={(e) => setSettingsDraft({ ...settingsDraft, bannerSubtitleAr: e.target.value })}
                              className="w-full px-3 py-2 bg-white border border-[#EAE4DC] rounded-xl font-arabic"
                            />
                          </div>
                          <div>
                            <label className="block font-semibold text-[#4A453F] mb-1">Bouton CTA (FR)</label>
                            <input
                              type="text"
                              value={settingsDraft.bannerCta}
                              onChange={(e) => setSettingsDraft({ ...settingsDraft, bannerCta: e.target.value })}
                              className="w-full px-3 py-2 bg-white border border-[#EAE4DC] rounded-xl"
                            />
                          </div>
                          <div>
                            <label className="block font-semibold text-[#4A453F] mb-1">Bouton CTA (AR)</label>
                            <input
                              type="text"
                              value={settingsDraft.bannerCtaAr || ''}
                              onChange={(e) => setSettingsDraft({ ...settingsDraft, bannerCtaAr: e.target.value })}
                              className="w-full px-3 py-2 bg-white border border-[#EAE4DC] rounded-xl font-arabic"
                            />
                          </div>
                          <div>
                            <label className="block font-semibold text-[#4A453F] mb-1">Badge Collection (FR)</label>
                            <input
                              type="text"
                              value={sections.heroBanner.badgeText}
                              onChange={(e) => setSections({ ...sections, heroBanner: { ...sections.heroBanner, badgeText: e.target.value } })}
                              className="w-full px-3 py-2 bg-white border border-[#EAE4DC] rounded-xl"
                            />
                          </div>
                          <div>
                            <label className="block font-semibold text-[#4A453F] mb-1">Image principale (URL / Asset)</label>
                            <input
                              type="text"
                              value={settingsDraft.bannerImage}
                              onChange={(e) => setSettingsDraft({ ...settingsDraft, bannerImage: e.target.value })}
                              className="w-full px-3 py-2 bg-white border border-[#EAE4DC] rounded-xl font-mono text-[11px]"
                            />
                          </div>
                          <div>
                            <label className="block font-semibold text-[#4A453F] mb-1">Étiquette gauche sur photo (FR)</label>
                            <input
                              type="text"
                              value={sections.heroBanner.imageTagLeft}
                              onChange={(e) => setSections({ ...sections, heroBanner: { ...sections.heroBanner, imageTagLeft: e.target.value } })}
                              className="w-full px-3 py-2 bg-white border border-[#EAE4DC] rounded-xl"
                            />
                          </div>
                          <div>
                            <label className="block font-semibold text-[#4A453F] mb-1">Étiquette droite sur photo (FR)</label>
                            <input
                              type="text"
                              value={sections.heroBanner.imageTagRight}
                              onChange={(e) => setSections({ ...sections, heroBanner: { ...sections.heroBanner, imageTagRight: e.target.value } })}
                              className="w-full px-3 py-2 bg-white border border-[#EAE4DC] rounded-xl"
                            />
                          </div>
                        </div>

                        <label className="flex items-center gap-2 cursor-pointer font-semibold text-[#2D2A26]">
                          <input
                            type="checkbox"
                            checked={sections.heroBanner.showFloatingCard}
                            onChange={(e) => setSections({ ...sections, heroBanner: { ...sections.heroBanner, showFloatingCard: e.target.checked } })}
                            className="rounded border-[#EAE4DC] text-[#70826E]"
                          />
                          <span>Afficher la carte flottante « Paiement à la livraison » sur l’image</span>
                        </label>
                      </div>
                    )}

                    {secMeta.key === 'reassuranceStrip' && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[#2D2A26]">Éléments du bandeau garanties :</span>
                          <button
                            type="button"
                            onClick={addReassuranceItem}
                            className="px-2.5 py-1 bg-[#2D2A26] text-white rounded-lg text-[11px] font-semibold flex items-center gap-1"
                          >
                            <Plus className="w-3 h-3" />
                            <span>Ajouter</span>
                          </button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {sections.reassuranceStrip.items.map((item) => (
                            <div key={item.id} className="p-3 bg-white rounded-xl border border-[#EAE4DC] space-y-2">
                              <div className="flex items-center justify-between gap-2">
                                <select
                                  value={item.icon}
                                  onChange={(e) => updateReassuranceItem(item.id, { icon: e.target.value as ReassuranceItem['icon'] })}
                                  className="px-2 py-1 border border-[#EAE4DC] rounded-lg text-[11px] bg-[#FAF9F6]"
                                >
                                  <option value="truck">Icône Camion</option>
                                  <option value="banknote">Icône Paiement</option>
                                  <option value="sparkles">Icône Qualité</option>
                                  <option value="headset">Icône Support</option>
                                </select>
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => updateReassuranceItem(item.id, { visible: !item.visible })}
                                    className="px-2 py-1 rounded border border-[#EAE4DC] text-[10px] font-bold"
                                  >
                                    {item.visible ? 'Visible' : 'Masqué'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => removeReassuranceItem(item.id)}
                                    className="p-1 text-[#C06C54] hover:bg-[#FDF0EC] rounded"
                                    title="Supprimer cet élément"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                              <input
                                type="text"
                                value={item.title}
                                onChange={(e) => updateReassuranceItem(item.id, { title: e.target.value })}
                                placeholder="Titre (FR)"
                                className="w-full px-2.5 py-1.5 border border-[#EAE4DC] rounded-lg font-semibold"
                              />
                              <input
                                type="text"
                                value={item.description}
                                onChange={(e) => updateReassuranceItem(item.id, { description: e.target.value })}
                                placeholder="Description (FR)"
                                className="w-full px-2.5 py-1.5 border border-[#EAE4DC] rounded-lg text-[#7C756B]"
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {secMeta.key === 'categoriesSection' && (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block font-semibold text-[#4A453F] mb-1">Sur-titre (FR)</label>
                            <input
                              type="text"
                              value={sections.categoriesSection.eyebrow}
                              onChange={(e) => setSections({ ...sections, categoriesSection: { ...sections.categoriesSection, eyebrow: e.target.value } })}
                              className="w-full px-3 py-2 bg-white border border-[#EAE4DC] rounded-xl"
                            />
                          </div>
                          <div>
                            <label className="block font-semibold text-[#4A453F] mb-1">Titre (FR)</label>
                            <input
                              type="text"
                              value={sections.categoriesSection.title}
                              onChange={(e) => setSections({ ...sections, categoriesSection: { ...sections.categoriesSection, title: e.target.value } })}
                              className="w-full px-3 py-2 bg-white border border-[#EAE4DC] rounded-xl"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="block font-semibold text-[#4A453F] mb-1">Sous-titre (FR)</label>
                            <input
                              type="text"
                              value={sections.categoriesSection.subtitle}
                              onChange={(e) => setSections({ ...sections, categoriesSection: { ...sections.categoriesSection, subtitle: e.target.value } })}
                              className="w-full px-3 py-2 bg-white border border-[#EAE4DC] rounded-xl"
                            />
                          </div>
                        </div>

                        {/* Individual Categories quick editor */}
                        <div className="pt-3 border-t border-[#EAE4DC] space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-bold text-[#2D2A26]">Catégories existantes ({categories.length}) :</span>
                            {onOpenCategoriesTab && (
                              <button
                                type="button"
                                onClick={onOpenCategoriesTab}
                                className="text-[11px] font-bold text-[#70826E] hover:underline"
                              >
                                Créer / Gérer photos & slugs →
                              </button>
                            )}
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {categories.map((cat) => (
                              <div key={cat.id} className="p-2.5 bg-white rounded-xl border border-[#EAE4DC] flex items-center justify-between gap-2">
                                {editingCatId === cat.id ? (
                                  <div className="flex-1 space-y-1.5">
                                    <input
                                      type="text"
                                      value={editingCatName}
                                      onChange={(e) => setEditingCatName(e.target.value)}
                                      placeholder="Nom (FR)"
                                      className="w-full px-2 py-1 border border-[#8A9A86] rounded-lg text-xs font-semibold"
                                    />
                                    <input
                                      type="text"
                                      value={editingCatNameAr}
                                      onChange={(e) => setEditingCatNameAr(e.target.value)}
                                      placeholder="Nom (AR)"
                                      className="w-full px-2 py-1 border border-[#EAE4DC] rounded-lg text-xs font-arabic"
                                    />
                                    <div className="flex items-center gap-1.5">
                                      <button
                                        type="button"
                                        onClick={async () => {
                                          if (editingCatName.trim()) {
                                            await saveCategory({
                                              ...cat,
                                              name: editingCatName.trim(),
                                              nameAr: editingCatNameAr.trim() || cat.nameAr,
                                            });
                                            setEditingCatId(null);
                                            onRefreshData();
                                          }
                                        }}
                                        className="px-2.5 py-1 bg-[#70826E] text-white rounded-lg text-[11px] font-bold"
                                      >
                                        Valider
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setEditingCatId(null)}
                                        className="px-2.5 py-1 bg-[#FAF9F6] border border-[#EAE4DC] text-[#4A453F] rounded-lg text-[11px]"
                                      >
                                        Annuler
                                      </button>
                                    </div>
                                  </div>
                                ) : (
                                  <>
                                    <div className="min-w-0">
                                      <p className="font-bold text-[#2D2A26] truncate">{cat.name}</p>
                                      <p className="text-[10px] text-[#7C756B] font-arabic truncate">{cat.nameAr}</p>
                                    </div>
                                    <div className="flex items-center gap-1 shrink-0">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setEditingCatId(cat.id);
                                          setEditingCatName(cat.name);
                                          setEditingCatNameAr(cat.nameAr || '');
                                        }}
                                        className="p-1.5 text-[#4A453F] hover:bg-[#F7F4EE] rounded"
                                        title="Renommer"
                                      >
                                        <Edit3 className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={async () => {
                                          await deleteCategory(cat.id);
                                          onRefreshData();
                                        }}
                                        className="p-1.5 text-[#C06C54] hover:bg-[#FDF0EC] rounded"
                                        title="Supprimer cette catégorie"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {secMeta.key === 'catalogSection' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block font-semibold text-[#4A453F] mb-1">Sur-titre (FR)</label>
                          <input
                            type="text"
                            value={sections.catalogSection.eyebrow}
                            onChange={(e) => setSections({ ...sections, catalogSection: { ...sections.catalogSection, eyebrow: e.target.value } })}
                            className="w-full px-3 py-2 bg-white border border-[#EAE4DC] rounded-xl"
                          />
                        </div>
                        <div>
                          <label className="block font-semibold text-[#4A453F] mb-1">Titre Catalogue (FR)</label>
                          <input
                            type="text"
                            value={sections.catalogSection.title}
                            onChange={(e) => setSections({ ...sections, catalogSection: { ...sections.catalogSection, title: e.target.value } })}
                            className="w-full px-3 py-2 bg-white border border-[#EAE4DC] rounded-xl"
                          />
                        </div>
                        <div>
                          <label className="block font-semibold text-[#4A453F] mb-1">Sur-titre (AR)</label>
                          <input
                            type="text"
                            value={sections.catalogSection.eyebrowAr}
                            onChange={(e) => setSections({ ...sections, catalogSection: { ...sections.catalogSection, eyebrowAr: e.target.value } })}
                            className="w-full px-3 py-2 bg-white border border-[#EAE4DC] rounded-xl font-arabic"
                          />
                        </div>
                        <div>
                          <label className="block font-semibold text-[#4A453F] mb-1">Titre Catalogue (AR)</label>
                          <input
                            type="text"
                            value={sections.catalogSection.titleAr}
                            onChange={(e) => setSections({ ...sections, catalogSection: { ...sections.catalogSection, titleAr: e.target.value } })}
                            className="w-full px-3 py-2 bg-white border border-[#EAE4DC] rounded-xl font-arabic"
                          />
                        </div>
                      </div>
                    )}

                    {secMeta.key === 'testimonialsSection' && (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block font-semibold text-[#4A453F] mb-1">Sur-titre (FR)</label>
                            <input
                              type="text"
                              value={sections.testimonialsSection.eyebrow}
                              onChange={(e) => setSections({ ...sections, testimonialsSection: { ...sections.testimonialsSection, eyebrow: e.target.value } })}
                              className="w-full px-3 py-2 bg-white border border-[#EAE4DC] rounded-xl"
                            />
                          </div>
                          <div>
                            <label className="block font-semibold text-[#4A453F] mb-1">Titre de la section (FR)</label>
                            <input
                              type="text"
                              value={sections.testimonialsSection.title}
                              onChange={(e) => setSections({ ...sections, testimonialsSection: { ...sections.testimonialsSection, title: e.target.value } })}
                              className="w-full px-3 py-2 bg-white border border-[#EAE4DC] rounded-xl"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="block font-semibold text-[#4A453F] mb-1">Sous-titre (FR)</label>
                            <input
                              type="text"
                              value={sections.testimonialsSection.subtitle}
                              onChange={(e) => setSections({ ...sections, testimonialsSection: { ...sections.testimonialsSection, subtitle: e.target.value } })}
                              className="w-full px-3 py-2 bg-white border border-[#EAE4DC] rounded-xl"
                            />
                          </div>
                          <div>
                            <label className="block font-semibold text-[#4A453F] mb-1">Titre de la section (AR)</label>
                            <input
                              type="text"
                              value={sections.testimonialsSection.titleAr}
                              onChange={(e) => setSections({ ...sections, testimonialsSection: { ...sections.testimonialsSection, titleAr: e.target.value } })}
                              className="w-full px-3 py-2 bg-white border border-[#EAE4DC] rounded-xl font-arabic"
                            />
                          </div>
                          <div>
                            <label className="block font-semibold text-[#4A453F] mb-1">Sous-titre (AR)</label>
                            <input
                              type="text"
                              value={sections.testimonialsSection.subtitleAr}
                              onChange={(e) => setSections({ ...sections, testimonialsSection: { ...sections.testimonialsSection, subtitleAr: e.target.value } })}
                              className="w-full px-3 py-2 bg-white border border-[#EAE4DC] rounded-xl font-arabic"
                            />
                          </div>
                        </div>

                        {/* Individual Testimonial Cards */}
                        <div className="pt-3 border-t border-[#EAE4DC] space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-[#2D2A26]">
                              Avis clients affichés ({sections.testimonialsSection.items.filter((i) => i.visible).length}/{sections.testimonialsSection.items.length}) :
                            </span>
                            <button
                              type="button"
                              onClick={addTestimonial}
                              className="px-3 py-1.5 bg-[#70826E] text-white rounded-lg text-[11px] font-bold flex items-center gap-1"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>Ajouter un avis</span>
                            </button>
                          </div>

                          <div className="space-y-3">
                            {sections.testimonialsSection.items.map((rev, idx) => (
                              <div key={rev.id} className={`p-3.5 bg-white rounded-xl border space-y-2.5 ${rev.visible ? 'border-[#EAE4DC]' : 'border-amber-200 opacity-75'}`}>
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="font-bold text-[#2D2A26]">Avis #{idx + 1}</span>
                                  <div className="flex items-center gap-2">
                                    <div className="flex items-center gap-1 text-[#D4A017]">
                                      {[1, 2, 3, 4, 5].map((starVal) => (
                                        <button
                                          key={starVal}
                                          type="button"
                                          onClick={() => updateTestimonial(rev.id, { rating: starVal })}
                                        >
                                          <Star className={`w-3.5 h-3.5 ${starVal <= rev.rating ? 'fill-current' : 'text-[#DDD5C9]'}`} />
                                        </button>
                                      ))}
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => updateTestimonial(rev.id, { visible: !rev.visible })}
                                      className={`px-2 py-1 rounded text-[10px] font-bold border ${
                                        rev.visible ? 'bg-[#EAE4DC] text-[#70826E] border-[#70826E]/30' : 'bg-amber-100 text-amber-800 border-amber-300'
                                      }`}
                                    >
                                      {rev.visible ? 'Visible' : 'Masqué'}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => removeTestimonial(rev.id)}
                                      className="p-1 text-[#C06C54] hover:bg-[#FDF0EC] rounded"
                                      title="Supprimer cet avis"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                  <input
                                    type="text"
                                    value={rev.author}
                                    onChange={(e) => updateTestimonial(rev.id, { author: e.target.value })}
                                    placeholder="Nom du client (ex: Myriam K.)"
                                    className="px-2.5 py-1.5 border border-[#EAE4DC] rounded-lg font-semibold"
                                  />
                                  <input
                                    type="text"
                                    value={rev.location}
                                    onChange={(e) => updateTestimonial(rev.id, { location: e.target.value })}
                                    placeholder="Ville / Gouvernorat"
                                    className="px-2.5 py-1.5 border border-[#EAE4DC] rounded-lg"
                                  />
                                  <textarea
                                    rows={2}
                                    value={rev.comment}
                                    onChange={(e) => updateTestimonial(rev.id, { comment: e.target.value })}
                                    placeholder="Témoignage (Français)"
                                    className="sm:col-span-2 px-2.5 py-1.5 border border-[#EAE4DC] rounded-lg"
                                  />
                                  <textarea
                                    rows={2}
                                    value={rev.commentAr || ''}
                                    onChange={(e) => updateTestimonial(rev.id, { commentAr: e.target.value })}
                                    placeholder="Témoignage (Arabe - optionnel)"
                                    className="sm:col-span-2 px-2.5 py-1.5 border border-[#EAE4DC] rounded-lg font-arabic"
                                  />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {secMeta.key === 'footerSection' && (
                      <div className="space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block font-semibold text-[#4A453F] mb-1">Description marque (FR)</label>
                            <textarea
                              rows={2}
                              value={sections.footerSection.aboutDesc}
                              onChange={(e) => setSections({ ...sections, footerSection: { ...sections.footerSection, aboutDesc: e.target.value } })}
                              className="w-full px-3 py-2 bg-white border border-[#EAE4DC] rounded-xl"
                            />
                          </div>
                          <div>
                            <label className="block font-semibold text-[#4A453F] mb-1">Description marque (AR)</label>
                            <textarea
                              rows={2}
                              value={sections.footerSection.aboutDescAr}
                              onChange={(e) => setSections({ ...sections, footerSection: { ...sections.footerSection, aboutDescAr: e.target.value } })}
                              className="w-full px-3 py-2 bg-white border border-[#EAE4DC] rounded-xl font-arabic"
                            />
                          </div>
                        </div>

                        <label className="flex items-center gap-2 cursor-pointer font-semibold text-[#2D2A26]">
                          <input
                            type="checkbox"
                            checked={sections.footerSection.newsletterVisible}
                            onChange={(e) => setSections({ ...sections, footerSection: { ...sections.footerSection, newsletterVisible: e.target.checked } })}
                            className="rounded border-[#EAE4DC] text-[#70826E]"
                          />
                          <span>Afficher le bloc Newsletter (« Offres & Nouveautés »)</span>
                        </label>

                        {sections.footerSection.newsletterVisible && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <input
                              type="text"
                              value={sections.footerSection.newsletterTitle}
                              onChange={(e) => setSections({ ...sections, footerSection: { ...sections.footerSection, newsletterTitle: e.target.value } })}
                              placeholder="Titre Newsletter (FR)"
                              className="px-3 py-2 bg-white border border-[#EAE4DC] rounded-xl"
                            />
                            <input
                              type="text"
                              value={sections.footerSection.newsletterDesc}
                              onChange={(e) => setSections({ ...sections, footerSection: { ...sections.footerSection, newsletterDesc: e.target.value } })}
                              placeholder="Description Newsletter (FR)"
                              className="px-3 py-2 bg-white border border-[#EAE4DC] rounded-xl"
                            />
                          </div>
                        )}

                        <div>
                          <label className="block font-semibold text-[#4A453F] mb-1">Mention bas de page</label>
                          <input
                            type="text"
                            value={sections.footerSection.bottomNote}
                            onChange={(e) => setSections({ ...sections, footerSection: { ...sections.footerSection, bottomNote: e.target.value } })}
                            className="w-full px-3 py-2 bg-white border border-[#EAE4DC] rounded-xl"
                          />
                        </div>
                      </div>
                    )}

                    <div className="pt-2 flex justify-end">
                      <button
                        type="button"
                        onClick={() => persistSections(sections, settingsDraft)}
                        disabled={saving}
                        className="px-4 py-2 bg-[#2D2A26] hover:bg-[#3D3A36] text-white rounded-xl font-bold text-xs"
                      >
                        {saving ? 'Enregistrement...' : 'Enregistrer cette section'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
      </div>

      {/* Custom Sections */}
      {(sections.customSections || []).length > 0 && (
        <div className="space-y-3 pt-2">
          <h3 className="font-serif text-lg font-bold text-[#2D2A26] flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#8A9A86]" />
            <span>Sections personnalisées ({sections.customSections.length})</span>
          </h3>
          {sections.customSections.map((sec) => {
            const isExpanded = expandedSection === sec.id;
            return (
              <div key={sec.id} className="bg-white rounded-2xl border border-[#EAE4DC] overflow-hidden shadow-sm">
                <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-serif font-bold text-sm text-[#2D2A26]">{sec.title}</h4>
                      <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${sec.visible ? 'bg-[#EAE4DC] text-[#70826E]' : 'bg-amber-100 text-amber-800'}`}>
                        {sec.visible ? 'Visible' : 'Masquée'}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#7C756B] line-clamp-1">{sec.body}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={async () => {
                        const next = {
                          ...sections,
                          customSections: sections.customSections.map((s) =>
                            s.id === sec.id ? { ...s, visible: !s.visible } : s
                          ),
                        };
                        setSections(next);
                        await persistSections(next, settingsDraft);
                      }}
                      className="px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-[#EAE4DC] bg-[#FAF9F6]"
                    >
                      {sec.visible ? 'Masquer' : 'Afficher'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setExpandedSection(isExpanded ? null : sec.id)}
                      className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-[#2D2A26] text-white"
                    >
                      Modifier
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteCustomSection(sec.id)}
                      className="p-1.5 text-[#C06C54] hover:bg-[#FDF0EC] rounded-lg"
                      title="Supprimer cette section"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-[#EAE4DC] bg-[#FAF9F6] p-4 space-y-3 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={sec.eyebrow || ''}
                        onChange={(e) => updateCustomSection(sec.id, { eyebrow: e.target.value })}
                        placeholder="Sur-titre (FR)"
                        className="px-3 py-2 bg-white border border-[#EAE4DC] rounded-xl"
                      />
                      <select
                        value={sec.backgroundStyle}
                        onChange={(e) => updateCustomSection(sec.id, { backgroundStyle: e.target.value as CustomSection['backgroundStyle'] })}
                        className="px-3 py-2 bg-white border border-[#EAE4DC] rounded-xl"
                      >
                        <option value="cream">Fond Crème (#FAF9F6)</option>
                        <option value="sand">Fond Sable (#F7F4EE)</option>
                        <option value="white">Fond Blanc</option>
                        <option value="dark">Fond Sombre (#2D2A26)</option>
                      </select>
                      <input
                        type="text"
                        value={sec.title}
                        onChange={(e) => updateCustomSection(sec.id, { title: e.target.value })}
                        placeholder="Titre (FR)"
                        className="px-3 py-2 bg-white border border-[#EAE4DC] rounded-xl font-bold"
                      />
                      <input
                        type="text"
                        value={sec.titleAr || ''}
                        onChange={(e) => updateCustomSection(sec.id, { titleAr: e.target.value })}
                        placeholder="Titre (AR)"
                        className="px-3 py-2 bg-white border border-[#EAE4DC] rounded-xl font-arabic"
                      />
                      <textarea
                        rows={3}
                        value={sec.body}
                        onChange={(e) => updateCustomSection(sec.id, { body: e.target.value })}
                        placeholder="Contenu (FR)"
                        className="px-3 py-2 bg-white border border-[#EAE4DC] rounded-xl"
                      />
                      <textarea
                        rows={3}
                        value={sec.bodyAr || ''}
                        onChange={(e) => updateCustomSection(sec.id, { bodyAr: e.target.value })}
                        placeholder="Contenu (AR)"
                        className="px-3 py-2 bg-white border border-[#EAE4DC] rounded-xl font-arabic"
                      />
                      <input
                        type="text"
                        value={sec.ctaLabel || ''}
                        onChange={(e) => updateCustomSection(sec.id, { ctaLabel: e.target.value })}
                        placeholder="Texte du bouton (optionnel)"
                        className="px-3 py-2 bg-white border border-[#EAE4DC] rounded-xl"
                      />
                      <select
                        value={sec.ctaCategorySlug || 'all'}
                        onChange={(e) => updateCustomSection(sec.id, { ctaCategorySlug: e.target.value })}
                        className="px-3 py-2 bg-white border border-[#EAE4DC] rounded-xl"
                      >
                        <option value="all">Lien bouton : Tous les produits</option>
                        {categories.map((c) => (
                          <option key={c.id} value={c.slug}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => persistSections(sections, settingsDraft)}
                        className="px-4 py-2 bg-[#2D2A26] text-white rounded-xl font-bold"
                      >
                        Enregistrer
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Recoverable Deleted Sections */}
      {deletedSections.length > 0 && (
        <div className="p-4 bg-[#FAF9F6] rounded-2xl border border-[#EAE4DC] space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#7C756B]">
              Sections supprimées ({deletedSections.length})
            </span>
            <button
              type="button"
              onClick={resetAllSectionsToDefault}
              className="text-xs font-semibold text-[#70826E] hover:underline flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Tout réinitialiser par défaut</span>
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {deletedSections.map((s) => (
              <button
                key={s.key}
                type="button"
                onClick={() => restoreBuiltinSection(s.key)}
                className="px-3 py-1.5 bg-white border border-[#EAE4DC] hover:border-[#70826E] rounded-lg text-xs font-medium text-[#2D2A26] flex items-center gap-1.5"
              >
                <RotateCcw className="w-3 h-3 text-[#70826E]" />
                <span>Restaurer : {s.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
