import React, { useState, useEffect } from 'react';
import {
  Palette,
  Image as ImageIcon,
  Upload,
  CheckCircle,
  RotateCcw,
  Sparkles,
  Maximize2,
  Minimize2,
  AlertCircle,
  Save,
  Eye
} from 'lucide-react';
import { StoreSettings, StoreThemeConfig } from '../../types';
import { DEFAULT_STORE_THEME, THEME_PRESETS, INITIAL_MEDIA_ITEMS } from '../../data/initialData';
import { updateStoreSettings } from '../../services/storeService';

interface ThemeAndHeroManagerProps {
  storeSettings: StoreSettings;
  onRefreshData: () => void;
}

const MAX_DATA_URL_LENGTH = 850000;

async function processUploadedImage(file: File): Promise<string> {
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

  // If transparent PNG / WebP already small enough, keep original to preserve transparency
  if (rawDataUrl.length <= MAX_DATA_URL_LENGTH && (file.type === 'image/png' || file.type === 'image/webp')) {
    return rawDataUrl;
  }

  // Resize/compress via canvas so large photos stay fast and within Firestore limits
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 1400;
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

      let quality = 0.86;
      let output = canvas.toDataURL('image/jpeg', quality);
      while (output.length > MAX_DATA_URL_LENGTH && quality > 0.4) {
        quality -= 0.12;
        output = canvas.toDataURL('image/jpeg', quality);
      }

      if (output.length > MAX_DATA_URL_LENGTH) {
        reject(new Error("L'image reste trop volumineuse après compression. Essayez une image plus légère."));
        return;
      }
      resolve(output);
    };
    img.onerror = () => reject(new Error("Format d'image non reconnu."));
    img.src = rawDataUrl;
  });
}

export const ThemeAndHeroManager: React.FC<ThemeAndHeroManagerProps> = ({
  storeSettings,
  onRefreshData,
}) => {
  const [bannerImage, setBannerImage] = useState<string>(
    storeSettings.bannerImage || '/assets/aistudio/Logo_2_T_d359c70e.png'
  );
  const [logoUrl, setLogoUrl] = useState<string>(
    storeSettings.logoUrl || '/assets/aistudio/logo1_T_f140b02f.png'
  );
  const [theme, setTheme] = useState<StoreThemeConfig>({
    ...DEFAULT_STORE_THEME,
    ...(storeSettings.theme || {}),
  });

  const [saving, setSaving] = useState(false);
  const [processingImg, setProcessingImg] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setBannerImage(storeSettings.bannerImage || '/assets/aistudio/Logo_2_T_d359c70e.png');
    setLogoUrl(storeSettings.logoUrl || '/assets/aistudio/logo1_T_f140b02f.png');
    setTheme({
      ...DEFAULT_STORE_THEME,
      ...(storeSettings.theme || {}),
    });
  }, [storeSettings]);

  const handleSelectPreset = (presetId: string) => {
    const found = THEME_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    setTheme((prev) => ({
      ...found.theme,
      // Keep user's current hero photo fit & frame preference when switching color theme
      heroImageFit: prev.heroImageFit,
      heroFrameBg: prev.heroFrameBg,
    }));
    setFeedback(null);
  };

  const handleColorChange = (key: keyof StoreThemeConfig, value: string) => {
    setTheme((prev) => ({
      ...prev,
      presetId: 'custom',
      [key]: value,
      ...(key === 'accentColor' ? { accentSoft: value } : {}),
    }));
  };

  const handleUploadHeroFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProcessingImg(true);
    setFeedback(null);
    try {
      const processed = await processUploadedImage(file);
      setBannerImage(processed);
      // Automatically suggest full cover if user uploads a non-PNG photo
      if (file.type !== 'image/png') {
        setTheme((prev) => ({ ...prev, heroImageFit: 'cover' }));
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err?.message || "Erreur lors de l'import de la photo." });
    } finally {
      setProcessingImg(false);
      e.target.value = '';
    }
  };

  const handleSelectGalleryImage = (url: string, category: string) => {
    setBannerImage(url);
    const isBrandLogo = category === 'brand' || url.toLowerCase().includes('logo');
    setTheme((prev) => ({
      ...prev,
      heroImageFit: isBrandLogo ? 'contain' : 'cover',
      heroFrameBg: isBrandLogo ? '#FFFFFF' : prev.bgSecondary,
    }));
    setFeedback(null);
  };

  const handleSaveAll = async () => {
    setSaving(true);
    setFeedback(null);
    try {
      const cleanBanner = bannerImage.trim() || '/assets/aistudio/Logo_2_T_d359c70e.png';
      const cleanLogo = logoUrl.trim() || '/assets/aistudio/logo1_T_f140b02f.png';
      await updateStoreSettings({
        bannerImage: cleanBanner,
        logoUrl: cleanLogo,
        theme,
      });
      onRefreshData();
      setFeedback({
        type: 'success',
        message: 'Thème et photo principale enregistrés et appliqués sur toute la boutique !',
      });
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err?.message || "Erreur lors de l'enregistrement du thème.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = async () => {
    setSaving(true);
    setFeedback(null);
    try {
      const defaultBanner = '/assets/aistudio/Logo_2_T_d359c70e.png';
      const defaultLogo = '/assets/aistudio/logo1_T_f140b02f.png';
      setBannerImage(defaultBanner);
      setLogoUrl(defaultLogo);
      setTheme(DEFAULT_STORE_THEME);
      await updateStoreSettings({
        bannerImage: defaultBanner,
        logoUrl: defaultLogo,
        theme: DEFAULT_STORE_THEME,
      });
      setConfirmReset(false);
      onRefreshData();
      setFeedback({
        type: 'success',
        message: 'Thème et photo principale réinitialisés aux valeurs RIWAQ par défaut.',
      });
    } catch (err: any) {
      setFeedback({
        type: 'error',
        message: err?.message || 'Impossible de réinitialiser les paramètres.',
      });
    } finally {
      setSaving(false);
    }
  };

  const colorPickers: Array<{ key: keyof StoreThemeConfig; label: string; hint: string }> = [
    { key: 'bgPrimary', label: 'Arrière-plan principal', hint: 'Fond général des pages' },
    { key: 'bgSecondary', label: 'Sections secondaires', hint: 'Bannière accueil & avis' },
    { key: 'cardBg', label: 'Fond des cartes', hint: 'Fiches produits & encadrés' },
    { key: 'borderColor', label: 'Bordures & séparateurs', hint: 'Contours fins des cartes' },
    { key: 'textPrimary', label: 'Texte principal', hint: 'Titres et paragraphes' },
    { key: 'textMuted', label: 'Texte secondaire', hint: 'Sous-titres et descriptions' },
    { key: 'accentColor', label: "Couleur d'accent", hint: 'Badges, icônes et liens actifs' },
    { key: 'ctaBg', label: 'Boutons principaux', hint: 'Fond des boutons d’action' },
    { key: 'ctaText', label: 'Texte des boutons', hint: 'Couleur du texte dans CTA' },
    { key: 'footerBg', label: 'Pied de page & TopBar', hint: 'Fond du footer et barre haute' },
  ];

  const previewRadius =
    theme.radiusStyle === 'sharp' ? '6px' : theme.radiusStyle === 'soft' ? '12px' : '16px';

  return (
    <div className="space-y-8 max-w-6xl">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#2D2A26] flex items-center gap-2.5">
            <Palette className="w-6 h-6 text-[#70826E]" />
            <span>Thème & Photo Principale</span>
          </h2>
          <p className="text-xs text-[#7C756B] mt-1">
            Changez l’image d’accueil (import fichier, galerie ou URL) et personnalisez l’identité visuelle du site.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {confirmReset ? (
            <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-xl text-xs">
              <span className="text-amber-900 font-semibold">Réinitialiser ?</span>
              <button
                type="button"
                onClick={handleResetDefaults}
                disabled={saving}
                className="px-2.5 py-1 bg-amber-700 text-white rounded-lg font-bold"
              >
                Confirmer
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-2 py-1 text-[#4A453F] font-semibold"
              >
                Annuler
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 bg-white border border-[#EAE4DC] hover:bg-[#F7F4EE] text-[#4A453F] text-xs font-semibold rounded-xl transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Par défaut</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleSaveAll}
            disabled={saving || processingImg}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#2D2A26] hover:bg-[#3D3A36] text-white text-xs font-bold rounded-xl shadow transition-colors disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Enregistrement...' : 'Appliquer et enregistrer'}</span>
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`p-3.5 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
            feedback.type === 'success'
              ? 'bg-[#EAE4DC] border-[#70826E] text-[#2D2A26]'
              : 'bg-[#FDF0EC] border-[#C06C54] text-[#C06C54]'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle className="w-4 h-4 text-[#70826E] shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* SECTION 1: HERO MAIN PHOTO */}
      <section className="bg-white rounded-2xl border border-[#EAE4DC] p-5 sm:p-6 shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b border-[#F5F2EC] pb-3">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-5 h-5 text-[#70826E]" />
            <div>
              <h3 className="text-sm sm:text-base font-bold text-[#2D2A26]">
                Photo Principale du Site (Bannière d'Accueil)
              </h3>
              <p className="text-[11px] text-[#7C756B]">
                Importez votre propre image, choisissez un visuel du catalogue ou collez un lien direct.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Live Hero Card Preview */}
          <div className="lg:col-span-5 space-y-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#7C756B] flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5" />
              <span>Aperçu du cadre principal</span>
            </span>

            <div
              style={{
                backgroundColor: theme.heroFrameBg || '#FFFFFF',
                borderColor: theme.borderColor,
                borderRadius: previewRadius,
              }}
              className={`relative border shadow-md overflow-hidden aspect-[4/5] max-h-[380px] mx-auto flex items-center justify-center ${
                theme.heroImageFit === 'cover' ? 'p-0' : 'p-5'
              }`}
            >
              <img
                src={bannerImage || '/assets/aistudio/Logo_2_T_d359c70e.png'}
                alt="Aperçu photo principale"
                className={
                  theme.heroImageFit === 'cover'
                    ? 'w-full h-full object-cover object-center'
                    : 'w-full h-full max-h-[290px] object-contain drop-shadow-md'
                }
              />
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 text-[10px]">
                <span
                  style={{ backgroundColor: theme.cardBg, color: theme.textPrimary, borderColor: theme.borderColor }}
                  className="px-2.5 py-1 rounded-lg border font-medium shadow-sm"
                >
                  Collections Exclusives RIWAQ
                </span>
                <span
                  style={{ backgroundColor: theme.ctaBg, color: theme.ctaText }}
                  className="px-2.5 py-1 rounded-lg font-medium shadow-sm"
                >
                  Élégance & Confort
                </span>
              </div>
            </div>
          </div>

          {/* Right: Controls */}
          <div className="lg:col-span-7 space-y-5 text-xs">
            {/* Upload + URL */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl border-2 border-dashed border-[#DDD5C9] bg-[#FAF9F6] hover:bg-[#F7F4EE] cursor-pointer transition-colors text-center">
                <Upload className="w-5 h-5 text-[#70826E]" />
                <span className="font-bold text-[#2D2A26]">
                  {processingImg ? 'Traitement de l’image...' : 'Importer depuis votre appareil'}
                </span>
                <span className="text-[10px] text-[#7C756B]">JPG, PNG ou WebP (optimisation auto)</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleUploadHeroFile}
                  disabled={processingImg}
                  className="hidden"
                />
              </label>

              <div className="p-4 rounded-xl border border-[#EAE4DC] bg-[#FAF9F6] flex flex-col justify-center space-y-2">
                <label className="font-bold text-[#2D2A26] block">
                  Ou URL / Chemin de la photo
                </label>
                <input
                  type="text"
                  value={bannerImage.startsWith('data:') ? '' : bannerImage}
                  onChange={(e) => setBannerImage(e.target.value)}
                  placeholder={bannerImage.startsWith('data:') ? 'Image importée (fichier local)' : 'https://... ou /assets/aistudio/...'}
                  className="w-full px-3 py-2 text-xs bg-white border border-[#EAE4DC] rounded-lg font-mono focus:outline-none focus:border-[#70826E]"
                />
                {bannerImage.startsWith('data:') && (
                  <span className="text-[10px] text-[#70826E] font-semibold">
                    ✓ Image personnalisée importée prête à être enregistrée
                  </span>
                )}
              </div>
            </div>

            {/* Display Fit & Frame Bg */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-[#FAF9F6] border border-[#EAE4DC]">
              <div className="space-y-2">
                <span className="font-bold text-[#2D2A26] block">Mode de cadrage</span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setTheme((prev) => ({ ...prev, heroImageFit: 'contain' }))}
                    className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border font-semibold transition-all ${
                      theme.heroImageFit === 'contain'
                        ? 'bg-[#2D2A26] text-white border-[#2D2A26]'
                        : 'bg-white text-[#4A453F] border-[#EAE4DC]'
                    }`}
                  >
                    <Minimize2 className="w-3.5 h-3.5" />
                    <span>Contenir (Logo)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTheme((prev) => ({ ...prev, heroImageFit: 'cover' }))}
                    className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border font-semibold transition-all ${
                      theme.heroImageFit === 'cover'
                        ? 'bg-[#2D2A26] text-white border-[#2D2A26]'
                        : 'bg-white text-[#4A453F] border-[#EAE4DC]'
                    }`}
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>Plein cadre</span>
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <span className="font-bold text-[#2D2A26] block">Fond du cadre principal</span>
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setTheme((prev) => ({ ...prev, heroFrameBg: '#FFFFFF' }))}
                    className={`px-2.5 py-1.5 rounded-lg border font-semibold ${
                      theme.heroFrameBg === '#FFFFFF'
                        ? 'border-[#2D2A26] bg-white ring-1 ring-[#2D2A26]'
                        : 'border-[#EAE4DC] bg-white'
                    }`}
                  >
                    Blanc pur
                  </button>
                  <button
                    type="button"
                    onClick={() => setTheme((prev) => ({ ...prev, heroFrameBg: theme.bgSecondary }))}
                    className={`px-2.5 py-1.5 rounded-lg border font-semibold ${
                      theme.heroFrameBg === theme.bgSecondary
                        ? 'border-[#2D2A26] bg-[#F7F4EE] ring-1 ring-[#2D2A26]'
                        : 'border-[#EAE4DC] bg-[#F7F4EE]'
                    }`}
                  >
                    Ton du thème
                  </button>
                  <label className="flex items-center gap-1.5 px-2 py-1 rounded-lg border border-[#EAE4DC] bg-white cursor-pointer">
                    <input
                      type="color"
                      value={theme.heroFrameBg || '#FFFFFF'}
                      onChange={(e) => setTheme((prev) => ({ ...prev, heroFrameBg: e.target.value }))}
                      className="w-5 h-5 rounded cursor-pointer border-0 p-0"
                    />
                    <span className="font-mono text-[10px]">{theme.heroFrameBg}</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Built-in Quick Gallery */}
            <div className="space-y-2">
              <span className="font-bold text-[#2D2A26] block">
                Ou choisir rapidement dans la galerie du site :
              </span>
              <div className="grid grid-cols-5 sm:grid-cols-8 gap-2">
                {INITIAL_MEDIA_ITEMS.map((item) => {
                  const isActive = bannerImage === item.url;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectGalleryImage(item.url, item.category)}
                      title={item.name}
                      className={`relative aspect-square rounded-lg overflow-hidden border-2 transition-all bg-[#FAF9F6] ${
                        isActive
                          ? 'border-[#70826E] ring-2 ring-[#70826E]/30 scale-105'
                          : 'border-[#EAE4DC] hover:border-[#8A9A86]'
                      }`}
                    >
                      <img
                        src={item.url}
                        alt={item.name}
                        className={`w-full h-full ${item.category === 'brand' ? 'object-contain p-1 bg-white' : 'object-cover'}`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: SITE THEME & PALETTE */}
      <section className="bg-white rounded-2xl border border-[#EAE4DC] p-5 sm:p-6 shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b border-[#F5F2EC] pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#70826E]" />
            <div>
              <h3 className="text-sm sm:text-base font-bold text-[#2D2A26]">
                Thèmes Prédéfinis & Couleurs du Site
              </h3>
              <p className="text-[11px] text-[#7C756B]">
                Sélectionnez un thème complet en un clic ou ajustez chaque couleur manuellement.
              </p>
            </div>
          </div>
        </div>

        {/* Presets Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {THEME_PRESETS.map((preset) => {
            const isSelected = theme.presetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectPreset(preset.id)}
                className={`text-left p-4 rounded-xl border-2 transition-all space-y-2.5 ${
                  isSelected
                    ? 'border-[#2D2A26] bg-[#FAF9F6] shadow-sm'
                    : 'border-[#EAE4DC] bg-white hover:border-[#C4B9AA]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#2D2A26]">{preset.name}</span>
                  {isSelected && (
                    <span className="text-[10px] px-2 py-0.5 rounded bg-[#2D2A26] text-white font-bold">
                      Sélectionné
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-[#7C756B] leading-snug">{preset.description}</p>
                <div className="flex items-center gap-1.5 pt-1">
                  {[
                    preset.theme.bgPrimary,
                    preset.theme.bgSecondary,
                    preset.theme.accentColor,
                    preset.theme.ctaBg,
                  ].map((swatch, idx) => (
                    <span
                      key={idx}
                      style={{ backgroundColor: swatch }}
                      className="w-6 h-6 rounded-full border border-black/15 shadow-inner"
                    />
                  ))}
                </div>
              </button>
            );
          })}
        </div>

        {/* Live Storefront Mini Preview */}
        <div className="space-y-2">
          <span className="text-xs font-bold text-[#2D2A26] block">
            Aperçu en direct de votre palette
          </span>
          <div
            style={{
              backgroundColor: theme.bgPrimary,
              borderColor: theme.borderColor,
              color: theme.textPrimary,
              borderRadius: previewRadius,
            }}
            className="border p-4 sm:p-5 transition-colors"
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <span
                  style={{ color: theme.accentColor }}
                  className="text-[10px] font-bold uppercase tracking-widest block"
                >
                  Aperçu Collection
                </span>
                <h4
                  style={{
                    fontFamily: theme.headingFont === 'sans' ? 'var(--font-sans)' : 'var(--font-serif)',
                  }}
                  className="text-lg font-bold"
                >
                  {storeSettings.bannerTitle || 'Sublimez votre intérieur avec élégance'}
                </h4>
                <p style={{ color: theme.textMuted }} className="text-xs max-w-md">
                  Exemple d’affichage de vos titres, descriptions et cartes produits avec les couleurs choisies.
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <div
                  style={{
                    backgroundColor: theme.cardBg,
                    borderColor: theme.borderColor,
                    borderRadius: previewRadius,
                  }}
                  className="border px-3.5 py-2.5 text-xs shadow-sm"
                >
                  <span className="font-bold block">Parure Percale</span>
                  <span style={{ color: theme.accentColor }} className="font-mono font-bold">
                    165 DT
                  </span>
                </div>
                <span
                  style={{
                    backgroundColor: theme.ctaBg,
                    color: theme.ctaText,
                    borderRadius: previewRadius,
                  }}
                  className="px-4 py-2.5 text-xs font-bold shadow"
                >
                  Découvrir →
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Typography & Corner Radius */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#F5F2EC]">
          <div className="space-y-2 text-xs">
            <span className="font-bold text-[#2D2A26] block">Police des titres</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTheme((prev) => ({ ...prev, headingFont: 'serif' }))}
                className={`px-3 py-2.5 rounded-xl border font-serif font-bold transition-colors ${
                  theme.headingFont === 'serif'
                    ? 'bg-[#2D2A26] text-white border-[#2D2A26]'
                    : 'bg-[#FAF9F6] text-[#4A453F] border-[#EAE4DC]'
                }`}
              >
                Classique Serif
              </button>
              <button
                type="button"
                onClick={() => setTheme((prev) => ({ ...prev, headingFont: 'sans' }))}
                className={`px-3 py-2.5 rounded-xl border font-sans font-bold transition-colors ${
                  theme.headingFont === 'sans'
                    ? 'bg-[#2D2A26] text-white border-[#2D2A26]'
                    : 'bg-[#FAF9F6] text-[#4A453F] border-[#EAE4DC]'
                }`}
              >
                Moderne Sans
              </button>
            </div>
          </div>

          <div className="space-y-2 text-xs">
            <span className="font-bold text-[#2D2A26] block">Arrondi des cartes</span>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'rounded' as const, label: 'Doux' },
                { id: 'soft' as const, label: 'Modéré' },
                { id: 'sharp' as const, label: 'Droit' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTheme((prev) => ({ ...prev, radiusStyle: opt.id }))}
                  className={`px-3 py-2.5 rounded-xl border font-semibold transition-colors ${
                    theme.radiusStyle === opt.id
                      ? 'bg-[#2D2A26] text-white border-[#2D2A26]'
                      : 'bg-[#FAF9F6] text-[#4A453F] border-[#EAE4DC]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Manual Fine-Tuned Color Pickers */}
        <div className="space-y-3 pt-2 border-t border-[#F5F2EC]">
          <span className="text-xs font-bold text-[#2D2A26] block">
            Personnalisation manuelle des couleurs
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {colorPickers.map((item) => {
              const currentHex = String(theme[item.key] || '#FAF9F6');
              return (
                <label
                  key={item.key}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl border border-[#EAE4DC] bg-[#FAF9F6] cursor-pointer hover:border-[#8A9A86]"
                >
                  <div className="min-w-0">
                    <span className="text-xs font-semibold text-[#2D2A26] block truncate">
                      {item.label}
                    </span>
                    <span className="text-[10px] text-[#7C756B] block truncate">{item.hint}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono text-[10px] text-[#4A453F] uppercase">
                      {currentHex}
                    </span>
                    <input
                      type="color"
                      value={currentHex}
                      onChange={(e) => handleColorChange(item.key, e.target.value)}
                      className="w-7 h-7 rounded-lg border border-[#DDD5C9] cursor-pointer bg-white p-0.5"
                    />
                  </div>
                </label>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
