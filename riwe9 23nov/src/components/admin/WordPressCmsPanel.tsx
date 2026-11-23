import React, { useState, useEffect } from 'react';
import {
  FileText,
  Image as ImageIcon,
  BookOpen,
  Plus,
  Edit2,
  Trash2,
  Download,
  Copy,
  Check,
  Search,
  ExternalLink,
  Sparkles,
  Eye,
  CheckCircle,
  Clock,
  Layers,
  Upload,
  X
} from 'lucide-react';
import { BlogPost, ContentPage, MediaItem, Product, StoreSettings, Language } from '../../types';
import {
  getBlogPosts,
  saveBlogPost,
  deleteBlogPost,
  getContentPages,
  saveContentPage,
  getMediaItems,
  saveMediaItem,
  deleteMediaItem,
  exportWooCommerceCsv
} from '../../services/storeService';

interface WordPressCmsPanelProps {
  activeTab: 'blog' | 'pages' | 'media' | 'woocommerce';
  products: Product[];
  storeSettings: StoreSettings;
  currentLang: Language;
}

export const WordPressCmsPanel: React.FC<WordPressCmsPanelProps> = ({
  activeTab,
  products,
  storeSettings,
  currentLang,
}) => {
  const isRtl = currentLang === 'ar';

  // State for Blog Posts
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
  const [blogSearch, setBlogSearch] = useState('');
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);

  // State for Pages
  const [contentPages, setContentPages] = useState<ContentPage[]>([]);
  const [editingPage, setEditingPage] = useState<ContentPage | null>(null);
  const [isPageSaved, setIsPageSaved] = useState(false);

  // State for Media Library
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
  const [mediaCategoryFilter, setMediaCategoryFilter] = useState<string>('all');
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const [newMediaUrl, setNewMediaUrl] = useState('');
  const [newMediaName, setNewMediaName] = useState('');
  const [showAddMedia, setShowAddMedia] = useState(false);

  // Load initial data
  useEffect(() => {
    getBlogPosts().then(setBlogPosts);
    getContentPages().then(setContentPages);
    getMediaItems().then(setMediaItems);
  }, []);

  // Handlers for Blog
  const handleOpenAddPost = () => {
    setEditingPost({
      id: `post-${Date.now()}`,
      title: '',
      titleAr: '',
      slug: '',
      excerpt: '',
      content: '',
      coverImage: '/assets/aistudio/1_7dbe70fd.jpeg',
      category: 'Conseils Linge',
      author: 'Équipe رِواق',
      publishedAt: new Date().toISOString().slice(0, 10),
      isPublished: true,
      readTimeMinutes: 3,
    });
    setIsPostModalOpen(true);
  };

  const handleSavePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPost) return;
    await saveBlogPost(editingPost);
    const updated = await getBlogPosts();
    setBlogPosts(updated);
    setIsPostModalOpen(false);
    setEditingPost(null);
  };

  const handleDeletePost = async (id: string) => {
    if (confirm("Supprimer définitivement cet article ?")) {
      await deleteBlogPost(id);
      const updated = await getBlogPosts();
      setBlogPosts(updated);
    }
  };

  // Handlers for Content Pages
  const handleSavePage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPage) return;
    await saveContentPage(editingPage);
    const updated = await getContentPages();
    setContentPages(updated);
    setIsPageSaved(true);
    setTimeout(() => setIsPageSaved(false), 3000);
  };

  // Handlers for Media
  const handleCopyUrl = (url: string) => {
    navigator.clipboard.writeText(window.location.origin + url);
    setCopiedUrl(url);
    setTimeout(() => setCopiedUrl(null), 2500);
  };

  const handleAddMedia = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMediaUrl.trim() || !newMediaName.trim()) return;
    const newItem: MediaItem = {
      id: `med-${Date.now()}`,
      name: newMediaName,
      url: newMediaUrl,
      type: 'image/jpeg',
      category: 'bedding',
      uploadedAt: new Date().toISOString().slice(0, 10),
    };
    await saveMediaItem(newItem);
    const updated = await getMediaItems();
    setMediaItems(updated);
    setNewMediaName('');
    setNewMediaUrl('');
    setShowAddMedia(false);
  };

  const handleDeleteMedia = async (id: string) => {
    if (confirm("Retirer ce média de la bibliothèque ?")) {
      await deleteMediaItem(id);
      const updated = await getMediaItems();
      setMediaItems(updated);
    }
  };

  // Filtered Blog Posts
  const filteredPosts = blogPosts.filter((p) => {
    const q = blogSearch.toLowerCase().trim();
    return !q || p.title.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
  });

  // Filtered Media
  const filteredMedia = mediaItems.filter((m) => {
    if (mediaCategoryFilter === 'all') return true;
    return m.category === mediaCategoryFilter;
  });

  return (
    <div className="space-y-6 max-w-6xl">
      {/* TAB 1: BLOG POSTS (WORDPRESS CMS) */}
      {activeTab === 'blog' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EAE4DC] pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold bg-[#2271b1] text-white px-2 py-0.5 rounded tracking-wide uppercase">
                  WordPress CMS
                </span>
                <h2 className="font-serif text-2xl font-bold text-[#2D2A26]">
                  Articles de Blog
                </h2>
              </div>
              <p className="text-xs text-[#7C756B] mt-1">
                Rédigez et publiez vos guides d'entretien, conseils décoration et idées cadeaux pour vos clients en Tunisie
              </p>
            </div>

            <button
              onClick={handleOpenAddPost}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#2271b1] hover:bg-[#135e96] text-white rounded-xl text-xs font-bold transition-all shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Ajouter un article</span>
            </button>
          </div>

          {/* Search bar */}
          <div className="flex items-center gap-3 bg-white p-3 rounded-xl border border-[#EAE4DC] max-w-md">
            <Search className="w-4 h-4 text-[#7C756B]" />
            <input
              type="text"
              value={blogSearch}
              onChange={(e) => setBlogSearch(e.target.value)}
              placeholder="Rechercher un article ou une catégorie..."
              className="w-full text-xs focus:outline-none bg-transparent"
            />
          </div>

          {/* Blog Posts Table */}
          <div className="bg-white rounded-2xl border border-[#EAE4DC] overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left rtl:text-right text-xs">
                <thead className="bg-[#FAF9F6] text-[#7C756B] uppercase font-semibold border-b border-[#EAE4DC]">
                  <tr>
                    <th className="p-3.5">Image & Titre</th>
                    <th className="p-3.5">Catégorie</th>
                    <th className="p-3.5">Auteur</th>
                    <th className="p-3.5">Date</th>
                    <th className="p-3.5">État</th>
                    <th className="p-3.5 text-right rtl:text-left">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAE4DC]">
                  {filteredPosts.map((post) => (
                    <tr key={post.id} className="hover:bg-[#FAF9F6]/60 transition-colors">
                      <td className="p-3.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={post.coverImage}
                            alt={post.title}
                            className="w-12 h-12 rounded-lg object-cover border border-[#EAE4DC] shrink-0"
                          />
                          <div>
                            <p className="font-bold text-[#2D2A26] line-clamp-1">{post.title}</p>
                            <p className="text-[11px] text-[#7C756B] font-arabic line-clamp-1">{post.titleAr}</p>
                            <span className="text-[10px] text-[#A89F91] font-mono">/{post.slug}</span>
                          </div>
                        </div>
                      </td>
                      <td className="p-3.5">
                        <span className="inline-block px-2.5 py-1 bg-[#F2ECE3] text-[#2D2A26] rounded-md font-semibold text-[11px]">
                          {post.category}
                        </span>
                      </td>
                      <td className="p-3.5 text-[#4A453F] font-medium">{post.author}</td>
                      <td className="p-3.5 text-[#7C756B] font-mono">{post.publishedAt}</td>
                      <td className="p-3.5">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                            post.isPublished
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${post.isPublished ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
                          <span>{post.isPublished ? 'Publié' : 'Brouillon'}</span>
                        </span>
                      </td>
                      <td className="p-3.5 text-right rtl:text-left">
                        <div className="flex items-center justify-end rtl:justify-start gap-1">
                          <button
                            onClick={() => {
                              setEditingPost(post);
                              setIsPostModalOpen(true);
                            }}
                            className="p-1.5 text-[#4A453F] hover:text-[#2271b1] hover:bg-[#F2ECE3] rounded-lg transition-colors"
                            title="Modifier"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeletePost(post.id)}
                            className="p-1.5 text-[#4A453F] hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                            title="Supprimer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CONTENT PAGES (WORDPRESS PAGES) */}
      {activeTab === 'pages' && (
        <div className="space-y-6">
          <div className="border-b border-[#EAE4DC] pb-4">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold bg-[#2271b1] text-white px-2 py-0.5 rounded tracking-wide uppercase">
                WordPress CMS
              </span>
              <h2 className="font-serif text-2xl font-bold text-[#2D2A26]">
                Pages de Contenu
              </h2>
            </div>
            <p className="text-xs text-[#7C756B] mt-1">
              Gérez les contenus institutionnels affichés aux clients (Guide des tailles, Livraison dans les 24 gouvernorats, Entretien du linge)
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* List of Pages */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#7C756B]">
                Pages Disponibles
              </h3>
              <div className="space-y-2">
                {contentPages.map((page) => (
                  <button
                    key={page.id}
                    onClick={() => setEditingPage(page)}
                    className={`w-full text-left rtl:text-right p-4 rounded-xl border transition-all ${
                      editingPage?.id === page.id
                        ? 'border-[#2271b1] bg-[#F0F6FB] shadow-sm'
                        : 'border-[#EAE4DC] bg-white hover:border-[#7C756B]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-[#2D2A26]">{page.title}</span>
                      <FileText className="w-4 h-4 text-[#2271b1]" />
                    </div>
                    <p className="text-[11px] text-[#7C756B] font-mono mt-1">/{page.slug}</p>
                    <p className="text-[10px] text-[#A89F91] mt-1 font-arabic">{page.titleAr}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Page Editor Form */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-[#EAE4DC] p-6 shadow-sm">
              {editingPage ? (
                <form onSubmit={handleSavePage} className="space-y-4">
                  <div className="flex items-center justify-between border-b border-[#EAE4DC] pb-3">
                    <h3 className="font-bold text-base text-[#2D2A26]">
                      Édition de : {editingPage.title}
                    </h3>
                    {isPageSaved && (
                      <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                        <CheckCircle className="w-3.5 h-3.5" />
                        <span>Enregistré avec succès !</span>
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#4A453F] mb-1">
                        Titre (Français)
                      </label>
                      <input
                        type="text"
                        value={editingPage.title}
                        onChange={(e) => setEditingPage({ ...editingPage, title: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#2271b1]"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#4A453F] mb-1">
                        Titre (Arabe)
                      </label>
                      <input
                        type="text"
                        value={editingPage.titleAr}
                        onChange={(e) => setEditingPage({ ...editingPage, titleAr: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#2271b1] font-arabic"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#4A453F] mb-1">
                      Contenu de la page (Français)
                    </label>
                    <textarea
                      rows={8}
                      value={editingPage.content}
                      onChange={(e) => setEditingPage({ ...editingPage, content: e.target.value })}
                      className="w-full p-3 text-xs border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#2271b1] leading-relaxed"
                      required
                    />
                  </div>

                  {editingPage.contentAr !== undefined && (
                    <div>
                      <label className="block text-xs font-semibold text-[#4A453F] mb-1">
                        Contenu de la page (Arabe)
                      </label>
                      <textarea
                        rows={5}
                        value={editingPage.contentAr || ''}
                        onChange={(e) => setEditingPage({ ...editingPage, contentAr: e.target.value })}
                        className="w-full p-3 text-xs border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#2271b1] leading-relaxed font-arabic"
                      />
                    </div>
                  )}

                  <div className="pt-2 flex justify-end">
                    <button
                      type="submit"
                      className="px-5 py-2.5 bg-[#2271b1] hover:bg-[#135e96] text-white text-xs font-bold rounded-xl transition-colors shadow-sm"
                    >
                      Enregistrer la page
                    </button>
                  </div>
                </form>
              ) : (
                <div className="py-16 text-center text-[#7C756B] space-y-2">
                  <FileText className="w-10 h-10 mx-auto text-[#A89F91]" />
                  <p className="text-xs">Sélectionnez une page à gauche pour modifier son contenu.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: MEDIA LIBRARY (WORDPRESS MEDIA) */}
      {activeTab === 'media' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EAE4DC] pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold bg-[#2271b1] text-white px-2 py-0.5 rounded tracking-wide uppercase">
                  WordPress Media
                </span>
                <h2 className="font-serif text-2xl font-bold text-[#2D2A26]">
                  Médiathèque
                </h2>
              </div>
              <p className="text-xs text-[#7C756B] mt-1">
                Tous les visuels haute définition du catalogue et de l'identité de marque (cliquez pour copier l'URL)
              </p>
            </div>

            <button
              onClick={() => setShowAddMedia(!showAddMedia)}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#2271b1] hover:bg-[#135e96] text-white rounded-xl text-xs font-bold transition-all shadow-sm"
            >
              <Upload className="w-4 h-4" />
              <span>{showAddMedia ? "Fermer l'ajout" : "Ajouter un média"}</span>
            </button>
          </div>

          {/* Add Media Form Drawer */}
          {showAddMedia && (
            <form onSubmit={handleAddMedia} className="p-4 bg-white rounded-2xl border border-[#2271b1]/30 shadow-sm space-y-3 max-w-xl">
              <h4 className="text-xs font-bold text-[#2D2A26]">Ajouter un nouveau média</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Nom du fichier..."
                  value={newMediaName}
                  onChange={(e) => setNewMediaName(e.target.value)}
                  className="px-3 py-2 text-xs border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#2271b1]"
                  required
                />
                <input
                  type="text"
                  placeholder="URL du média (/assets/aistudio/... ou https://)"
                  value={newMediaUrl}
                  onChange={(e) => setNewMediaUrl(e.target.value)}
                  className="px-3 py-2 text-xs border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#2271b1] font-mono text-[11px]"
                  required
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddMedia(false)}
                  className="px-3 py-1.5 text-xs text-[#7C756B] hover:bg-[#F2ECE3] rounded-lg"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-[#2271b1] text-white text-xs font-bold rounded-lg"
                >
                  Ajouter
                </button>
              </div>
            </form>
          )}

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {['all', 'bedding', 'bath', 'decor', 'sandals', 'brand'].map((cat) => (
              <button
                key={cat}
                onClick={() => setMediaCategoryFilter(cat)}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-colors uppercase tracking-wider text-[11px] ${
                  mediaCategoryFilter === cat
                    ? 'bg-[#2D2A26] text-white'
                    : 'bg-white text-[#7C756B] border border-[#EAE4DC] hover:border-[#2D2A26]'
                }`}
              >
                {cat === 'all' && 'Tous'}
                {cat === 'bedding' && 'Linge de Lit'}
                {cat === 'bath' && 'Bain'}
                {cat === 'decor' && 'Décoration'}
                {cat === 'sandals' && 'Sandales'}
                {cat === 'brand' && 'Identité / Logo'}
              </button>
            ))}
          </div>

          {/* Media Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {filteredMedia.map((m) => (
              <div
                key={m.id}
                className="group relative bg-white rounded-xl border border-[#EAE4DC] overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col"
              >
                <div className="aspect-square bg-[#F7F4EE] overflow-hidden flex items-center justify-center p-2 relative">
                  <img
                    src={m.url}
                    alt={m.name}
                    className="w-full h-full object-contain transform group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button
                      onClick={() => handleCopyUrl(m.url)}
                      className="p-2 bg-white text-[#2D2A26] rounded-lg shadow hover:bg-[#F2ECE3] transition-colors"
                      title="Copier l'URL"
                    >
                      {copiedUrl === m.url ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="p-2.5 space-y-1">
                  <p className="font-bold text-[11px] text-[#2D2A26] line-clamp-1">{m.name}</p>
                  <p className="text-[10px] text-[#7C756B] font-mono truncate">{m.url}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: WOOCOMMERCE EXPORT & INTEGRATION */}
      {activeTab === 'woocommerce' && (
        <div className="space-y-6">
          <div className="border-b border-[#EAE4DC] pb-4">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold bg-[#96588a] text-white px-2 py-0.5 rounded tracking-wide uppercase">
                WooCommerce
              </span>
              <h2 className="font-serif text-2xl font-bold text-[#2D2A26]">
                Passerelle & Exportation WooCommerce
              </h2>
            </div>
            <p className="text-xs text-[#7C756B] mt-1">
              Générez le catalogue complet officiel WooCommerce au format CSV pour l'importer en 1 clic dans n'importe quel site WordPress
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Box 1: One-Click WooCommerce CSV Export */}
            <div className="bg-white p-6 rounded-2xl border border-[#EAE4DC] shadow-sm space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#F6EEF5] text-[#96588a] flex items-center justify-center shrink-0">
                  <Download className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-[#2D2A26]">
                    Export Catalogue WooCommerce (.CSV)
                  </h3>
                  <p className="text-xs text-[#7C756B]">
                    Génère le fichier complet d'importation WooCommerce officiel
                  </p>
                </div>
              </div>

              <div className="p-3 bg-[#FAF9F6] rounded-xl border border-[#EAE4DC] text-xs space-y-1.5 text-[#4A453F]">
                <p className="font-semibold text-[#2D2A26]">Inclus dans l'export officiel :</p>
                <ul className="list-disc list-inside space-y-0.5 text-[11px] text-[#7C756B]">
                  <li>10 produits avec SKUs uniques formatés</li>
                  <li>Prix réguliers et prix réduits en Dinars Tunisiens (DT)</li>
                  <li>Variations complètes de couleurs (noms & hex) et tailles</li>
                  <li>Toutes les photos en haute résolution</li>
                  <li>Catégories, descriptions courtes (arabe) et détaillées (français)</li>
                </ul>
              </div>

              <div className="space-y-2">
                <a
                  href="/woocommerce_products_riwaq.csv"
                  download="woocommerce_products_riwaq.csv"
                  className="w-full py-3.5 px-4 bg-[#96588a] hover:bg-[#7f4675] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-all"
                >
                  <Download className="w-4 h-4" />
                  <span>Télécharger les Produits WooCommerce (.CSV)</span>
                </a>

                <a
                  href="/wordpress_export_riwaq.xml"
                  download="wordpress_export_riwaq.xml"
                  className="w-full py-3 px-4 bg-[#2271b1] hover:bg-[#135e96] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-all"
                >
                  <FileText className="w-4 h-4" />
                  <span>Télécharger Articles & Pages WordPress (.XML)</span>
                </a>
              </div>
            </div>

            {/* Box 2: Tutorial & Integration Info */}
            <div className="bg-white p-6 rounded-2xl border border-[#EAE4DC] shadow-sm space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#F0F6FB] text-[#2271b1] flex items-center justify-center shrink-0">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-[#2D2A26]">
                    Comment importer dans WordPress ?
                  </h3>
                  <p className="text-xs text-[#7C756B]">
                    Étapes simples pour importer vos produits sur un site externe
                  </p>
                </div>
              </div>

              <div className="space-y-2 text-xs text-[#4A453F]">
                <div className="flex items-start gap-2.5 p-2 rounded-lg bg-[#FAF9F6]">
                  <span className="w-5 h-5 rounded-full bg-[#2271b1] text-white flex items-center justify-center text-[10px] font-bold shrink-0">1</span>
                  <span>Sur votre WordPress, rendez-vous dans le menu <strong>WooCommerce &gt; Produits</strong>.</span>
                </div>
                <div className="flex items-start gap-2.5 p-2 rounded-lg bg-[#FAF9F6]">
                  <span className="w-5 h-5 rounded-full bg-[#2271b1] text-white flex items-center justify-center text-[10px] font-bold shrink-0">2</span>
                  <span>Cliquez sur le bouton <strong>Importer</strong> en haut de la page.</span>
                </div>
                <div className="flex items-start gap-2.5 p-2 rounded-lg bg-[#FAF9F6]">
                  <span className="w-5 h-5 rounded-full bg-[#2271b1] text-white flex items-center justify-center text-[10px] font-bold shrink-0">3</span>
                  <span>Sélectionnez le fichier CSV téléchargé depuis ce panneau et cliquez sur <strong>Continuer</strong>.</span>
                </div>
                <div className="flex items-start gap-2.5 p-2 rounded-lg bg-[#FAF9F6]">
                  <span className="w-5 h-5 rounded-full bg-[#2271b1] text-white flex items-center justify-center text-[10px] font-bold shrink-0">4</span>
                  <span>Tous vos produits, variations, photos et prix sont importés automatiquement !</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: ADD / EDIT BLOG POST */}
      {isPostModalOpen && editingPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div
            className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-[#EAE4DC] overflow-hidden my-auto p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#EAE4DC] pb-3">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold bg-[#2271b1] text-white px-2 py-0.5 rounded">WordPress Post</span>
                <h3 className="font-serif text-lg font-bold text-[#2D2A26]">
                  {editingPost.title ? "Modifier l'article" : "Rédiger un nouvel article"}
                </h3>
              </div>
              <button
                onClick={() => setIsPostModalOpen(false)}
                className="p-1.5 text-[#7C756B] hover:text-[#2D2A26] rounded-full hover:bg-[#F2ECE3]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePost} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#4A453F] mb-1">
                    Titre de l'article (Français)
                  </label>
                  <input
                    type="text"
                    value={editingPost.title}
                    onChange={(e) => setEditingPost({ ...editingPost, title: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#2271b1]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4A453F] mb-1">
                    Titre (Arabe)
                  </label>
                  <input
                    type="text"
                    value={editingPost.titleAr}
                    onChange={(e) => setEditingPost({ ...editingPost, titleAr: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#2271b1] font-arabic"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#4A453F] mb-1">
                    Catégorie
                  </label>
                  <select
                    value={editingPost.category}
                    onChange={(e) => setEditingPost({ ...editingPost, category: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#2271b1] bg-white"
                  >
                    <option value="Conseils Linge">Conseils Linge</option>
                    <option value="Mariage & Trousseau">Mariage & Trousseau</option>
                    <option value="Décoration d'Intérieur">Décoration d'Intérieur</option>
                    <option value="Guide d'Achat">Guide d'Achat</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4A453F] mb-1">
                    Auteur
                  </label>
                  <input
                    type="text"
                    value={editingPost.author}
                    onChange={(e) => setEditingPost({ ...editingPost, author: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#2271b1]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#4A453F] mb-1">
                    Slug (URL)
                  </label>
                  <input
                    type="text"
                    value={editingPost.slug}
                    onChange={(e) => setEditingPost({ ...editingPost, slug: e.target.value })}
                    placeholder="mon-article-deco"
                    className="w-full px-3 py-2 text-xs border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#2271b1] font-mono text-[11px]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4A453F] mb-1">
                  Image à la Une (URL de la médiathèque)
                </label>
                <div className="flex items-center gap-3">
                  <img
                    src={editingPost.coverImage}
                    alt="Aperçu"
                    className="w-12 h-12 rounded-lg object-cover border border-[#EAE4DC] shrink-0"
                  />
                  <input
                    type="text"
                    value={editingPost.coverImage}
                    onChange={(e) => setEditingPost({ ...editingPost, coverImage: e.target.value })}
                    placeholder="/assets/aistudio/1_7dbe70fd.jpeg"
                    className="w-full px-3 py-2 text-xs border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#2271b1] font-mono text-[11px]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4A453F] mb-1">
                  Extrait du post
                </label>
                <textarea
                  rows={2}
                  value={editingPost.excerpt}
                  onChange={(e) => setEditingPost({ ...editingPost, excerpt: e.target.value })}
                  className="w-full p-2.5 text-xs border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#2271b1]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#4A453F] mb-1">
                  Contenu principal de l'article
                </label>
                <textarea
                  rows={6}
                  value={editingPost.content}
                  onChange={(e) => setEditingPost({ ...editingPost, content: e.target.value })}
                  className="w-full p-2.5 text-xs border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#2271b1] leading-relaxed"
                  required
                />
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[#EAE4DC]">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingPost.isPublished}
                    onChange={(e) => setEditingPost({ ...editingPost, isPublished: e.target.checked })}
                    className="rounded border-[#EAE4DC] text-[#2271b1] focus:ring-[#2271b1]"
                  />
                  <span className="text-xs font-semibold text-[#2D2A26]">
                    Publier l'article immédiatement
                  </span>
                </label>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsPostModalOpen(false)}
                    className="px-4 py-2 border border-[#EAE4DC] text-xs font-semibold rounded-xl text-[#7C756B] hover:bg-[#F2ECE3]"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-[#2271b1] hover:bg-[#135e96] text-white text-xs font-bold rounded-xl shadow-sm"
                  >
                    Enregistrer l'article
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
