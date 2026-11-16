import React, { useState, useMemo } from 'react';
import {
  FolderKanban,
  Plus,
  Edit2,
  Trash2,
  Search,
  Upload,
  Image as ImageIcon,
  X,
  CheckCircle,
  AlertCircle,
  Package,
  ArrowRight,
  Link2
} from 'lucide-react';
import { Category, Product } from '../../types';
import { INITIAL_MEDIA_ITEMS } from '../../data/initialData';
import { saveCategory, deleteCategory, saveProduct } from '../../services/storeService';

interface CategoriesManagerProps {
  categories: Category[];
  products: Product[];
  onRefreshData: () => void;
}

const MAX_DATA_URL_LENGTH = 850000;
const DEFAULT_CATEGORY_IMAGE = '/assets/aistudio/1_7dbe70fd.jpeg';

function slugifyCategory(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

function sanitizeFirestoreId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '-').replace(/^-+|-+$/g, '').slice(0, 120);
  return cleaned || `cat_${Date.now()}`;
}

async function compressCategoryImage(file: File): Promise<string> {
  const rawDataUrl: string = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Impossible de lire le fichier image.'));
      }
    };
    reader.onerror = () => reject(new Error('Erreur de lecture du fichier.'));
    reader.readAsDataURL(file);
  });

  if (rawDataUrl.length <= MAX_DATA_URL_LENGTH && (file.type === 'image/png' || file.type === 'image/webp')) {
    return rawDataUrl;
  }

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 1200;
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        const ratio = Math.min(maxDim / width, maxDim / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error("Canvas indisponible pour traiter l'image."));
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);

      let quality = 0.85;
      let output = canvas.toDataURL('image/jpeg', quality);
      while (output.length > MAX_DATA_URL_LENGTH && quality > 0.4) {
        quality -= 0.12;
        output = canvas.toDataURL('image/jpeg', quality);
      }

      if (output.length > MAX_DATA_URL_LENGTH) {
        reject(new Error("L'image reste trop volumineuse après compression. Choisissez un fichier plus léger."));
        return;
      }
      resolve(output);
    };
    img.onerror = () => reject(new Error("Format d'image non reconnu."));
    img.src = rawDataUrl;
  });
}

export const CategoriesManager: React.FC<CategoriesManagerProps> = ({
  categories,
  products,
  onRefreshData,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Add/Edit Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditingExisting, setIsEditingExisting] = useState(false);
  const [originalSlug, setOriginalSlug] = useState<string>('');
  const [slugLockedToName, setSlugLockedToName] = useState(true);
  const [showGalleryPicker, setShowGalleryPicker] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [formState, setFormState] = useState<Category>({
    id: '',
    name: '',
    nameAr: '',
    slug: '',
    image: DEFAULT_CATEGORY_IMAGE,
    description: '',
    descriptionAr: '',
    productCount: 0,
  });

  // Inline Delete Confirmation State
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);
  const [reassignTargetSlug, setReassignTargetSlug] = useState<string>('');
  const [deletingBusy, setDeletingBusy] = useState(false);

  // Live product counts per category slug
  const productCountsBySlug = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of products) {
      counts[p.category] = (counts[p.category] || 0) + 1;
    }
    return counts;
  }, [products]);

  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.nameAr || '').toLowerCase().includes(q) ||
        c.slug.toLowerCase().includes(q) ||
        (c.description || '').toLowerCase().includes(q)
    );
  }, [categories, searchQuery]);

  const showToastFeedback = (type: 'success' | 'error', message: string) => {
    setFeedback({ type, message });
    setTimeout(() => {
      setFeedback((prev) => (prev?.message === message ? null : prev));
    }, 4500);
  };

  const handleOpenCreate = () => {
    setIsEditingExisting(false);
    setOriginalSlug('');
    setSlugLockedToName(true);
    setShowGalleryPicker(false);
    setFormError(null);
    setFormState({
      id: '',
      name: '',
      nameAr: '',
      slug: '',
      image: DEFAULT_CATEGORY_IMAGE,
      description: '',
      descriptionAr: '',
      productCount: 0,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (cat: Category) => {
    setIsEditingExisting(true);
    setOriginalSlug(cat.slug);
    setSlugLockedToName(false);
    setShowGalleryPicker(false);
    setFormError(null);
    setFormState({
      id: cat.id,
      name: cat.name,
      nameAr: cat.nameAr || '',
      slug: cat.slug,
      image: cat.image || DEFAULT_CATEGORY_IMAGE,
      description: cat.description || '',
      descriptionAr: cat.descriptionAr || '',
      productCount: productCountsBySlug[cat.slug] ?? cat.productCount ?? 0,
    });
    setIsModalOpen(true);
  };

  const handleNameFrChange = (val: string) => {
    setFormState((prev) => ({
      ...prev,
      name: val.slice(0, 100),
      slug: !isEditingExisting && slugLockedToName ? slugifyCategory(val) : prev.slug,
    }));
  };

  const handleSlugChange = (val: string) => {
    setSlugLockedToName(false);
    setFormState((prev) => ({
      ...prev,
      slug: slugifyCategory(val).slice(0, 100),
    }));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingImage(true);
    setFormError(null);
    try {
      const dataUrl = await compressCategoryImage(file);
      setFormState((prev) => ({ ...prev, image: dataUrl }));
    } catch (err: any) {
      setFormError(err?.message || "Erreur lors du traitement de l'image.");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const cleanName = formState.name.trim().slice(0, 100);
    if (!cleanName) {
      setFormError('Le nom de la catégorie en français est obligatoire.');
      return;
    }

    const cleanSlug = (formState.slug.trim() || slugifyCategory(cleanName) || `cat-${Date.now()}`).slice(0, 100);
    const duplicate = categories.find(
      (c) => c.slug.toLowerCase() === cleanSlug.toLowerCase() && c.id !== formState.id
    );
    if (duplicate) {
      setFormError(`Une catégorie avec le slug "${cleanSlug}" existe déjà (${duplicate.name}).`);
      return;
    }

    const cleanImage = (formState.image || '').trim();
    if (cleanImage.length > 900000) {
      setFormError("L'image dépasse la taille maximale autorisée (900 Ko).");
      return;
    }

    const finalId = isEditingExisting
      ? sanitizeFirestoreId(formState.id)
      : sanitizeFirestoreId(
          categories.some((c) => c.id === cleanSlug) ? `${cleanSlug}-${Date.now()}` : cleanSlug
        );

    const linkedProducts = isEditingExisting
      ? products.filter((p) => p.category === (originalSlug || cleanSlug))
      : [];

    const payload: Category = {
      id: finalId,
      name: cleanName,
      nameAr: (formState.nameAr || cleanName).trim().slice(0, 100),
      slug: cleanSlug,
      image: cleanImage || DEFAULT_CATEGORY_IMAGE,
      description: (formState.description || '').trim().slice(0, 1000),
      descriptionAr: (formState.descriptionAr || '').trim().slice(0, 1000),
      productCount: linkedProducts.length,
    };

    setSaving(true);
    try {
      await saveCategory(payload);

      // Migrate products if the slug was renamed
      if (isEditingExisting && originalSlug && originalSlug !== cleanSlug && linkedProducts.length > 0) {
        for (const prod of linkedProducts) {
          await saveProduct({ ...prod, category: cleanSlug });
        }
      }

      setIsModalOpen(false);
      onRefreshData();
      showToastFeedback(
        'success',
        isEditingExisting
          ? `Catégorie "${payload.name}" mise à jour.`
          : `Catégorie "${payload.name}" créée et ajoutée à la boutique.`
      );
    } catch (err: any) {
      setFormError(err?.message || "Erreur lors de l'enregistrement de la catégorie.");
    } finally {
      setSaving(false);
    }
  };

  const handleOpenDelete = (cat: Category) => {
    const otherCategories = categories.filter((c) => c.id !== cat.id);
    setReassignTargetSlug(otherCategories[0]?.slug || '');
    setDeletingCategory(cat);
  };

  const handleConfirmDelete = async () => {
    if (!deletingCategory) return;
    setDeletingBusy(true);
    try {
      const affectedProducts = products.filter((p) => p.category === deletingCategory.slug);
      if (affectedProducts.length > 0 && reassignTargetSlug) {
        for (const prod of affectedProducts) {
          await saveProduct({ ...prod, category: reassignTargetSlug });
        }
      }
      await deleteCategory(deletingCategory.id);
      const removedName = deletingCategory.name;
      setDeletingCategory(null);
      onRefreshData();
      showToastFeedback('success', `Catégorie "${removedName}" supprimée.`);
    } catch (err: any) {
      showToastFeedback('error', err?.message || 'Impossible de supprimer cette catégorie.');
    } finally {
      setDeletingBusy(false);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#2D2A26] flex items-center gap-2.5">
            <FolderKanban className="w-6 h-6 text-[#70826E]" />
            <span>Gestion des Catégories</span>
          </h2>
          <p className="text-xs text-[#7C756B] mt-0.5">
            Créez, modifiez ou supprimez les collections affichées dans le menu, l'accueil et le catalogue
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#2D2A26] hover:bg-[#3D3A36] text-white text-xs font-semibold rounded-xl shadow transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Nouvelle Catégorie</span>
        </button>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`p-3.5 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
            feedback.type === 'success'
              ? 'bg-[#EAE4DC] border-[#70826E] text-[#2D2A26]'
              : 'bg-[#FDF0EC] border-[#F5C2B5] text-[#C06C54]'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle className="w-4 h-4 text-[#70826E] shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-[#C06C54] shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Search & Summary Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-[#EAE4DC] shadow-sm">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#7C756B] absolute left-3 rtl:left-auto rtl:right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher une catégorie (Français, Arabe ou slug)..."
            className="w-full pl-9 pr-3.5 rtl:pl-3.5 rtl:pr-9 py-2 text-xs bg-[#FAF9F6] border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#8A9A86]"
          />
        </div>
        <div className="flex items-center gap-3 text-xs text-[#7C756B] px-1 shrink-0">
          <span>
            <strong className="text-[#2D2A26]">{categories.length}</strong> catégorie(s)
          </span>
          <span>·</span>
          <span>
            <strong className="text-[#2D2A26]">{products.length}</strong> produit(s) au total
          </span>
        </div>
      </div>

      {/* Categories Grid */}
      {filteredCategories.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#EAE4DC] p-12 text-center space-y-3">
          <FolderKanban className="w-10 h-10 text-[#C7BEB3] mx-auto" />
          <p className="font-serif text-lg font-bold text-[#2D2A26]">
            {categories.length === 0 ? 'Aucune catégorie configurée' : 'Aucun résultat pour cette recherche'}
          </p>
          <p className="text-xs text-[#7C756B] max-w-md mx-auto">
            Ajoutez votre première catégorie pour organiser vos produits sur la boutique RIWAQ.
          </p>
          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#2D2A26] text-white text-xs font-semibold rounded-xl"
          >
            <Plus className="w-4 h-4" />
            <span>Ajouter une catégorie</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCategories.map((cat) => {
            const liveCount = productCountsBySlug[cat.slug] ?? 0;
            const isDeletingThis = deletingCategory?.id === cat.id;

            return (
              <div
                key={cat.id}
                className="bg-white rounded-2xl border border-[#EAE4DC] overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col"
              >
                {/* Category Card Image */}
                <div className="relative aspect-[4/3] bg-[#F7F4EE] overflow-hidden">
                  <img
                    src={cat.image || DEFAULT_CATEGORY_IMAGE}
                    alt={cat.name}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-white/95 backdrop-blur-sm text-[10px] font-mono font-bold text-[#2D2A26] shadow-sm truncate max-w-[60%]">
                      /{cat.slug}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-[#2D2A26]/85 backdrop-blur-sm text-[10px] font-bold text-white flex items-center gap-1 shrink-0">
                      <Package className="w-3 h-3 text-[#D4A39D]" />
                      <span>{liveCount} art.</span>
                    </span>
                  </div>
                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <h3 className="font-serif text-lg font-bold leading-tight truncate">{cat.name}</h3>
                    {cat.nameAr && (
                      <p className="font-arabic text-xs text-white/90 truncate mt-0.5">{cat.nameAr}</p>
                    )}
                  </div>
                </div>

                {/* Details & Actions */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div className="space-y-1">
                    <p className="text-xs text-[#4A453F] line-clamp-2 min-h-[2rem]">
                      {cat.description || <span className="italic text-[#9E988F]">Aucune description (FR)</span>}
                    </p>
                    {cat.descriptionAr && (
                      <p className="text-[11px] text-[#7C756B] font-arabic line-clamp-1" dir="rtl">
                        {cat.descriptionAr}
                      </p>
                    )}
                  </div>

                  {isDeletingThis ? (
                    <div className="p-3 bg-[#FDF0EC] border border-[#F5C2B5] rounded-xl space-y-2.5 text-xs">
                      <p className="font-bold text-[#C06C54]">
                        Supprimer "{cat.name}" ?
                      </p>
                      {liveCount > 0 && (
                        <div className="space-y-1.5">
                          <p className="text-[11px] text-[#4A453F]">
                            {liveCount} produit(s) utilisent cette catégorie. Réassigner vers :
                          </p>
                          <select
                            value={reassignTargetSlug}
                            onChange={(e) => setReassignTargetSlug(e.target.value)}
                            className="w-full px-2.5 py-1.5 bg-white border border-[#EAE4DC] rounded-lg text-[11px]"
                          >
                            {categories
                              .filter((other) => other.id !== cat.id)
                              .map((other) => (
                                <option key={other.id} value={other.slug}>
                                  {other.name} ({other.slug})
                                </option>
                              ))}
                            <option value="">Ne pas réassigner</option>
                          </select>
                        </div>
                      )}
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={deletingBusy}
                          onClick={handleConfirmDelete}
                          className="flex-1 py-1.5 bg-[#C06C54] hover:bg-[#A95740] text-white rounded-lg font-bold text-[11px] disabled:opacity-50"
                        >
                          {deletingBusy ? 'Suppression...' : 'Confirmer'}
                        </button>
                        <button
                          type="button"
                          disabled={deletingBusy}
                          onClick={() => setDeletingCategory(null)}
                          className="px-3 py-1.5 bg-white border border-[#EAE4DC] text-[#4A453F] rounded-lg font-semibold text-[11px]"
                        >
                          Annuler
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="pt-3 border-t border-[#F5F2EC] flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(cat)}
                        className="flex-1 py-2 px-3 bg-[#FAF9F6] hover:bg-[#F2EDE4] border border-[#EAE4DC] rounded-xl text-xs font-semibold text-[#2D2A26] flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <Edit2 className="w-3.5 h-3.5 text-[#70826E]" />
                        <span>Modifier</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenDelete(cat)}
                        className="py-2 px-3 bg-[#FDF0EC] hover:bg-[#FAE1DA] border border-[#F5C2B5] rounded-xl text-xs font-semibold text-[#C06C54] flex items-center justify-center gap-1.5 transition-colors"
                        title="Supprimer cette catégorie"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Supprimer</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MODAL: CREATE / EDIT CATEGORY */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-[#EAE4DC] overflow-hidden my-auto p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#EAE4DC] pb-3">
              <div className="flex items-center gap-2">
                <FolderKanban className="w-5 h-5 text-[#70826E]" />
                <h3 className="font-serif text-lg font-bold text-[#2D2A26]">
                  {isEditingExisting ? 'Modifier la catégorie' : 'Créer une nouvelle catégorie'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-[#7C756B] hover:text-[#2D2A26]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="p-3 bg-[#FDF0EC] border border-[#F5C2B5] text-[#C06C54] rounded-xl text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSaveCategory} className="space-y-4 max-h-[75vh] overflow-y-auto pr-1 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-[#4A453F] mb-1">
                    Nom de la catégorie (Français) *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={formState.name}
                    onChange={(e) => handleNameFrChange(e.target.value)}
                    placeholder="Ex : Rideaux & Voilages"
                    className="w-full px-3 py-2.5 bg-white border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#8A9A86]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#4A453F] mb-1">
                    Nom de la catégorie (Arabe)
                  </label>
                  <input
                    type="text"
                    maxLength={100}
                    dir="rtl"
                    value={formState.nameAr}
                    onChange={(e) => setFormState({ ...formState, nameAr: e.target.value.slice(0, 100) })}
                    placeholder="مثال : ستائر فاخرة"
                    className="w-full px-3 py-2.5 bg-white border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#8A9A86] font-arabic"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#4A453F] mb-1 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Link2 className="w-3.5 h-3.5 text-[#70826E]" />
                    <span>Identifiant URL (Slug) *</span>
                  </span>
                  {isEditingExisting && originalSlug && originalSlug !== formState.slug && (
                    <span className="text-[10px] text-amber-700 font-medium">
                      Les produits associés seront automatiquement migrés
                    </span>
                  )}
                </label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={formState.slug}
                  onChange={(e) => handleSlugChange(e.target.value)}
                  placeholder="ex: rideaux-voilages"
                  className="w-full px-3 py-2.5 bg-[#FAF9F6] border border-[#EAE4DC] rounded-xl font-mono focus:outline-none focus:border-[#8A9A86]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-[#4A453F] mb-1">
                    Description (Français)
                  </label>
                  <textarea
                    rows={3}
                    maxLength={1000}
                    value={formState.description}
                    onChange={(e) => setFormState({ ...formState, description: e.target.value.slice(0, 1000) })}
                    placeholder="Courte description de la collection..."
                    className="w-full px-3 py-2 bg-white border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#8A9A86] resize-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#4A453F] mb-1">
                    Description (Arabe)
                  </label>
                  <textarea
                    rows={3}
                    maxLength={1000}
                    dir="rtl"
                    value={formState.descriptionAr || ''}
                    onChange={(e) => setFormState({ ...formState, descriptionAr: e.target.value.slice(0, 1000) })}
                    placeholder="وصف مختصر للقسم..."
                    className="w-full px-3 py-2 bg-white border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#8A9A86] font-arabic resize-none"
                  />
                </div>
              </div>

              {/* Image Upload / Gallery / URL + Live Card Preview */}
              <div className="p-4 bg-[#FAF9F6] rounded-2xl border border-[#EAE4DC] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-[#2D2A26] flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4 text-[#70826E]" />
                    <span>Photo de la catégorie</span>
                  </span>
                  <div className="flex items-center gap-2">
                    <label className="px-3 py-1.5 bg-[#2D2A26] hover:bg-[#3D3A36] text-white rounded-xl font-semibold cursor-pointer inline-flex items-center gap-1.5">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploadingImage ? 'Traitement...' : 'Importer photo'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowGalleryPicker((v) => !v)}
                      className="px-3 py-1.5 bg-white border border-[#EAE4DC] hover:bg-[#F2EDE4] text-[#2D2A26] rounded-xl font-semibold"
                    >
                      {showGalleryPicker ? 'Masquer galerie' : 'Galerie RIWAQ'}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                  <div className="sm:col-span-5">
                    <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-white border border-[#EAE4DC] shadow-sm">
                      <img
                        src={formState.image || DEFAULT_CATEGORY_IMAGE}
                        alt="Aperçu catégorie"
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                      <div className="absolute bottom-2.5 left-3 right-3 text-white">
                        <p className="font-serif text-sm font-bold truncate">
                          {formState.name || 'Nom de catégorie'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="sm:col-span-7 space-y-2">
                    <label className="block text-[11px] font-semibold text-[#4A453F]">
                      Ou coller une URL / chemin d'image :
                    </label>
                    <input
                      type="text"
                      value={formState.image}
                      onChange={(e) => setFormState({ ...formState, image: e.target.value })}
                      placeholder="/assets/aistudio/1_7dbe70fd.jpeg ou https://..."
                      className="w-full px-3 py-2 bg-white border border-[#EAE4DC] rounded-xl font-mono text-[11px] focus:outline-none focus:border-[#8A9A86]"
                    />
                    <p className="text-[11px] text-[#7C756B]">
                      Format recommandé : paysage 4:3. Les photos importées sont compressées automatiquement.
                    </p>
                  </div>
                </div>

                {showGalleryPicker && (
                  <div className="pt-3 border-t border-[#EAE4DC]">
                    <p className="text-[11px] font-semibold text-[#4A453F] mb-2">
                      Sélectionner une photo existante de la boutique :
                    </p>
                    <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 max-h-40 overflow-y-auto p-1">
                      {INITIAL_MEDIA_ITEMS.filter((m) => m.category !== 'brand').map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setFormState((prev) => ({ ...prev, image: item.url }));
                            setShowGalleryPicker(false);
                          }}
                          className={`relative aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                            formState.image === item.url
                              ? 'border-[#70826E] ring-2 ring-[#70826E]/30'
                              : 'border-[#EAE4DC] hover:border-[#8A9A86]'
                          }`}
                          title={item.name}
                        >
                          <img src={item.url} alt={item.name} className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-[#EAE4DC] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-[#EAE4DC] rounded-xl font-semibold text-[#4A453F]"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={saving || uploadingImage}
                  className="px-5 py-2 bg-[#2D2A26] hover:bg-[#3D3A36] text-white rounded-xl font-bold flex items-center gap-1.5 disabled:opacity-50"
                >
                  <span>{saving ? 'Enregistrement...' : isEditingExisting ? 'Mettre à jour' : 'Créer la catégorie'}</span>
                  {!saving && <ArrowRight className="w-3.5 h-3.5" />}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
