import React, { useState, useEffect } from 'react';
import {
  Package,
  ShoppingBag,
  Users,
  Tag,
  Settings,
  Plus,
  Edit2,
  Trash2,
  CheckCircle,
  Truck,
  DollarSign,
  Download,
  Printer,
  MessageCircle,
  Search,
  Filter,
  Eye,
  X,
  Upload,
  RefreshCw,
  Database,
  ArrowLeft,
  Layout,
  HardDrive,
  KeyRound,
  Palette,
  FolderKanban
} from 'lucide-react';
import {
  Product,
  Category,
  Order,
  OrderStatus,
  Promotion,
  StoreSettings,
  Customer,
  Language,
  ProductVariantColor
} from '../../types';
import { translations } from '../../i18n/translations';
import {
  saveProduct,
  deleteProduct,
  updateOrderStatus,
  deleteOrder,
  savePromotion,
  deletePromotion,
  updateStoreSettings,
  getCustomers,
  exportOrdersToCsv,
  syncLocalDataToFirestore
} from '../../services/storeService';
import { testConnection, isFirebaseConfigured, getActiveFirebaseConfig } from '../../firebase/config';
import { isFirebaseSessionActive, loginWithGoogle } from '../../services/authService';
import { SiteSectionsManager } from './SiteSectionsManager';
import { BackupRestoreManager } from './BackupRestoreManager';
import { AdminAccessManager } from './AdminAccessManager';
import { ThemeAndHeroManager } from './ThemeAndHeroManager';
import { CategoriesManager } from './CategoriesManager';
import { CategoryNavBarEditor } from './CategoryNavBarEditor';
import { mergeSiteSections } from '../../services/storeService';

interface AdminDashboardProps {
  products: Product[];
  categories: Category[];
  orders: Order[];
  promotions: Promotion[];
  storeSettings: StoreSettings;
  currentLang: Language;
  onRefreshData: () => void;
  onClose: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  products,
  categories,
  orders,
  promotions,
  storeSettings,
  currentLang,
  onRefreshData,
  onClose,
}) => {
  const t = translations[currentLang];
  const isRtl = currentLang === 'ar';

  const [activeTab, setActiveTab] = useState<'overview' | 'products' | 'categories' | 'orders' | 'customers' | 'promotions' | 'sections' | 'theme' | 'backup' | 'access' | 'settings'>('overview');

  // Overview KPIs
  const totalRevenue = orders.filter((o) => o.status !== 'cancelled').reduce((acc, o) => acc + o.total, 0);
  const pendingOrders = orders.filter((o) => o.status === 'pending');
  const confirmedOrders = orders.filter((o) => o.status === 'confirmed');
  const processingOrders = orders.filter((o) => o.status === 'processing');
  const shippedOrders = orders.filter((o) => o.status === 'shipped');
  const deliveredOrders = orders.filter((o) => o.status === 'delivered');
  const inStockProducts = products.filter((p) => p.inStock);
  const outOfStockProducts = products.filter((p) => !p.inStock || p.stockCount === 0);

  // Customers state
  const [customers, setCustomers] = useState<Customer[]>([]);
  useEffect(() => {
    getCustomers().then(setCustomers);
  }, [orders]);

  // Product Editing / Creation Modal
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [productFormImages, setProductFormImages] = useState<string[]>([]);
  const [productFormColors, setProductFormColors] = useState<ProductVariantColor[]>([]);
  const [productFormSizes, setProductFormSizes] = useState<string[]>([]);

  // Order Details Modal
  const [inspectingOrder, setInspectingOrder] = useState<Order | null>(null);
  const [orderSearchQuery, setOrderSearchQuery] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all');

  // Promotion Form Modal
  const [isPromoModalOpen, setIsPromoModalOpen] = useState(false);
  const [editingPromo, setEditingPromo] = useState<Partial<Promotion>>({
    code: '',
    type: 'percent',
    value: 10,
    minAmount: 100,
    isActive: true,
  });
  const [promoError, setPromoError] = useState<string | null>(null);
  const [savingPromo, setSavingPromo] = useState(false);

  // Settings State Form
  const [settingsForm, setSettingsForm] = useState<StoreSettings>(storeSettings);
  const [settingsSavedMsg, setSettingsSavedMsg] = useState(false);

  useEffect(() => {
    setSettingsForm(storeSettings);
  }, [storeSettings]);

  // Firebase test connection & sync state
  const [firebaseStatus, setFirebaseStatus] = useState<{ testing: boolean; message?: string; connected?: boolean }>({
    testing: false,
  });
  const [syncingFirestore, setSyncingFirestore] = useState(false);
  const [syncResultMsg, setSyncResultMsg] = useState<string | null>(null);
  const activeFirebaseConfig = getActiveFirebaseConfig();
  const [showFirebaseModal, setShowFirebaseModal] = useState(false);

  // Handlers for Products
  const handleOpenAddProduct = () => {
    setEditingProduct({
      id: `prod_${Date.now()}`,
      name: '',
      nameAr: '',
      slug: '',
      description: '',
      category: categories[0]?.slug || 'linge-de-lit',
      price: 150,
      oldPrice: 180,
      isPromo: false,
      isNew: true,
      isBestseller: false,
      inStock: true,
      stockCount: 10,
    });
    setProductFormImages(['/assets/aistudio/1_7dbe70fd.jpeg']);
    setProductFormColors([
      { name: 'Vert Sauge', hex: '#8A9A86' },
      { name: 'Blanc Crème', hex: '#FAF8F5' },
    ]);
    setProductFormSizes(['1 Place (160x200)', '2 Places (220x240)', 'King Size (240x260)']);
    setIsProductModalOpen(true);
  };

  const handleOpenEditProduct = (prod: Product) => {
    setEditingProduct(prod);
    setProductFormImages([...prod.images]);
    setProductFormColors([...prod.colors]);
    setProductFormSizes([...prod.sizes]);
    setIsProductModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct?.name || !editingProduct?.price) return;

    const fullProduct: Product = {
      id: editingProduct.id || `prod_${Date.now()}`,
      name: editingProduct.name,
      nameAr: editingProduct.nameAr || editingProduct.name,
      slug: editingProduct.slug || editingProduct.name.toLowerCase().replace(/[^a-z0-9]/g, '-'),
      description: editingProduct.description || '',
      category: editingProduct.category || categories[0]?.slug || 'linge-de-lit',
      price: Number(editingProduct.price),
      oldPrice: editingProduct.oldPrice ? Number(editingProduct.oldPrice) : undefined,
      isPromo: editingProduct.isPromo || false,
      promoPercent: editingProduct.isPromo && editingProduct.oldPrice
        ? Math.round(((Number(editingProduct.oldPrice) - Number(editingProduct.price)) / Number(editingProduct.oldPrice)) * 100)
        : undefined,
      isNew: editingProduct.isNew || false,
      isBestseller: editingProduct.isBestseller || false,
      images: productFormImages.length > 0 ? productFormImages : ['/assets/aistudio/1_7dbe70fd.jpeg'],
      colors: productFormColors,
      sizes: productFormSizes,
      inStock: (editingProduct.stockCount || 0) > 0,
      stockCount: Number(editingProduct.stockCount) || 0,
      createdAt: editingProduct.createdAt || new Date().toISOString(),
    };

    await saveProduct(fullProduct);
    setIsProductModalOpen(false);
    onRefreshData();
  };

  const handleDeleteProduct = async (id: string) => {
    if (confirm("Êtes-vous sûr de vouloir supprimer ce produit ?")) {
      await deleteProduct(id);
      onRefreshData();
    }
  };

  // Image Upload handler (supports local file reader)
  const handleImageFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setProductFormImages((prev) => [...prev, event.target!.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  // Orders Filter
  const filteredOrders = orders.filter((o) => {
    const matchStatus = orderStatusFilter === 'all' || o.status === orderStatusFilter;
    const cleanQ = orderSearchQuery.toLowerCase().trim();
    const matchQuery =
      !cleanQ ||
      o.orderNumber.toLowerCase().includes(cleanQ) ||
      o.clientName.toLowerCase().includes(cleanQ) ||
      o.phone.includes(cleanQ) ||
      o.governorate.toLowerCase().includes(cleanQ);
    return matchStatus && matchQuery;
  });

  const handleUpdateStatus = async (orderId: string, newStatus: OrderStatus) => {
    await updateOrderStatus(orderId, newStatus);
    onRefreshData();
    if (inspectingOrder && inspectingOrder.id === orderId) {
      setInspectingOrder((prev) => (prev ? { ...prev, status: newStatus } : null));
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    if (confirm("Supprimer cette commande définitivement ?")) {
      await deleteOrder(orderId);
      setInspectingOrder(null);
      onRefreshData();
    }
  };

  // Save Settings
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateStoreSettings(settingsForm);
    setSettingsSavedMsg(true);
    setTimeout(() => setSettingsSavedMsg(false), 3000);
    onRefreshData();
  };

  // Save or Update Promotion
  const handleSavePromo = async (e: React.FormEvent) => {
    e.preventDefault();
    setPromoError(null);
    const cleanCode = (editingPromo.code || '').trim().toUpperCase();
    if (!cleanCode) {
      setPromoError('Veuillez saisir un code promo (ex: ETE2026).');
      return;
    }

    const promoType = editingPromo.type || 'percent';
    const rawValue = promoType === 'free_shipping' ? 0 : Number(editingPromo.value ?? 0);
    if (promoType !== 'free_shipping' && (Number.isNaN(rawValue) || rawValue <= 0)) {
      setPromoError('La valeur de la réduction doit être supérieure à 0.');
      return;
    }
    if (promoType === 'percent' && rawValue > 100) {
      setPromoError('Un pourcentage ne peut pas dépasser 100%.');
      return;
    }

    const rawMin = editingPromo.minAmount !== undefined && editingPromo.minAmount !== null && String(editingPromo.minAmount) !== ''
      ? Math.max(0, Number(editingPromo.minAmount))
      : undefined;

    const fullPromo: Promotion = {
      id: editingPromo.id || `promo_${Date.now()}`,
      code: cleanCode,
      type: promoType,
      value: promoType === 'percent' ? Math.min(100, Math.max(0, rawValue)) : Math.max(0, rawValue),
      minAmount: rawMin && rawMin > 0 ? rawMin : undefined,
      startDate: editingPromo.startDate || new Date().toISOString(),
      endDate: editingPromo.endDate || '2027-12-31T23:59:59Z',
      isActive: editingPromo.isActive ?? true,
      usageCount: editingPromo.usageCount ?? 0,
    };

    setSavingPromo(true);
    try {
      await savePromotion(fullPromo);
      setIsPromoModalOpen(false);
      onRefreshData();
    } catch (err: any) {
      setPromoError(err?.message || "Erreur lors de l'enregistrement du code promo.");
    } finally {
      setSavingPromo(false);
    }
  };

  const handleTogglePromoActive = async (promo: Promotion) => {
    await savePromotion({ ...promo, isActive: !promo.isActive });
    onRefreshData();
  };

  // Test Firebase
  const handleTestFirebase = async () => {
    setFirebaseStatus({ testing: true });
    const res = await testConnection();
    setFirebaseStatus({ testing: false, connected: res.connected, message: res.message });
  };

  // Sync existing local data to Cloud Firestore without losing any data
  const handleSyncToFirestore = async () => {
    setSyncingFirestore(true);
    setSyncResultMsg(null);
    try {
      if (!isFirebaseSessionActive()) {
        await loginWithGoogle();
      }
      const counts = await syncLocalDataToFirestore();
      const totalSynced = counts.products + counts.categories + counts.promotions + counts.orders + (counts.settings ? 1 : 0);
      setSyncResultMsg(
        totalSynced > 0
          ? `Synchronisation réussie : ${counts.products} produit(s), ${counts.categories} catégorie(s), ${counts.promotions} promo(s), ${counts.orders} commande(s)${counts.settings ? ' et les paramètres' : ''} envoyés vers Firestore.`
          : 'Toutes vos données locales sont déjà à jour dans Cloud Firestore.'
      );
      onRefreshData();
    } catch (err: any) {
      setSyncResultMsg(err?.message || 'Erreur lors de la synchronisation Firestore.');
    } finally {
      setSyncingFirestore(false);
    }
  };

  return (
    <div className={`fixed inset-0 z-50 bg-[#FAF9F6] text-[#2D2A26] flex flex-col overflow-hidden ${inspectingOrder ? 'print:static print:inset-auto print:h-auto print:overflow-visible print:bg-white print:block' : ''}`}>
      {/* Admin Top Header */}
      <header className={`bg-[#2D2A26] text-white px-4 sm:px-8 py-3 flex items-center justify-between border-b border-[#3D3A36] shrink-0 ${inspectingOrder ? 'print:hidden' : ''}`}>
        <div className="flex items-center gap-3">
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-[#3D3A36] rounded-lg transition-colors text-[#D8CEBF]"
            title="Retour à la boutique"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-3">
            <img
              src={storeSettings.logoUrl || "/assets/aistudio/logo1_T_f140b02f.png"}
              alt="رِواق – RIWAQ"
              className="h-11 sm:h-12 w-auto object-contain drop-shadow"
            />
            <div className="flex items-baseline gap-1.5">
              <span className="font-arabic text-lg font-bold tracking-tight">
                {storeSettings.storeNameAr || "رِواق"}
              </span>
              <span className="font-serif text-xs font-semibold text-[#A89F91]">
                RIWAQ
              </span>
            </div>
            <span className="text-[11px] bg-[#70826E] text-white px-2 py-0.5 rounded font-semibold uppercase">
              Admin
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs">
          {/* Firebase Connection Pill */}
          <button
            onClick={() => setShowFirebaseModal(true)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-colors ${
              isFirebaseConfigured
                ? 'bg-[#70826E]/20 border-[#70826E] text-[#9FB39D]'
                : 'bg-amber-950/40 border-amber-600/50 text-amber-200'
            }`}
            title="Statut et configuration Firebase"
          >
            <Database className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Firebase :</span>
            <span className="font-bold">
              {isFirebaseConfigured ? "Connecté" : "Local / Prêt"}
            </span>
          </button>

          <button
            onClick={onClose}
            className="px-3 py-1.5 bg-[#4A453F] hover:bg-[#5C564F] rounded-lg text-white font-medium transition-colors"
          >
            Voir la Boutique
          </button>
        </div>
      </header>

      {/* Main Admin Content Body with Sidebar Tabs */}
      <div className={`flex-1 flex flex-col md:flex-row overflow-hidden ${inspectingOrder ? 'print:hidden' : ''}`}>
        {/* Sidebar Nav */}
        <aside className="w-full md:w-60 bg-white border-b md:border-b-0 md:border-r border-[#EAE4DC] flex flex-col justify-between shrink-0">
          <nav className="p-2 sm:p-3 flex md:flex-col gap-1 overflow-x-auto md:overflow-y-auto">
            <button
              onClick={() => setActiveTab('overview')}
              className={`shrink-0 md:w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                activeTab === 'overview'
                  ? 'bg-[#2D2A26] text-white shadow-sm'
                  : 'text-[#4A453F] hover:bg-[#F7F4EE]'
              }`}
            >
              <DollarSign className="w-4 h-4 text-[#8A9A86]" />
              <span>{t.tabOverview}</span>
            </button>

            <button
              onClick={() => setActiveTab('products')}
              className={`shrink-0 md:w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                activeTab === 'products'
                  ? 'bg-[#2D2A26] text-white shadow-sm'
                  : 'text-[#4A453F] hover:bg-[#F7F4EE]'
              }`}
            >
              <Package className="w-4 h-4 text-[#8A9A86]" />
              <span>{t.tabProducts}</span>
              <span className="ml-auto rtl:ml-0 rtl:mr-auto text-[10px] opacity-75 font-mono">
                {products.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('categories')}
              className={`shrink-0 md:w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                activeTab === 'categories'
                  ? 'bg-[#2D2A26] text-white shadow-sm'
                  : 'text-[#4A453F] hover:bg-[#F7F4EE]'
              }`}
            >
              <FolderKanban className="w-4 h-4 text-[#8A9A86]" />
              <span>Catégories</span>
              <span className="ml-auto rtl:ml-0 rtl:mr-auto text-[10px] opacity-75 font-mono">
                {categories.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('orders')}
              className={`shrink-0 md:w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                activeTab === 'orders'
                  ? 'bg-[#2D2A26] text-white shadow-sm'
                  : 'text-[#4A453F] hover:bg-[#F7F4EE]'
              }`}
            >
              <ShoppingBag className="w-4 h-4 text-[#8A9A86]" />
              <span>{t.tabOrders}</span>
              {pendingOrders.length > 0 && (
                <span className="ml-auto rtl:ml-0 rtl:mr-auto bg-[#C06C54] text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                  {pendingOrders.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('customers')}
              className={`shrink-0 md:w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                activeTab === 'customers'
                  ? 'bg-[#2D2A26] text-white shadow-sm'
                  : 'text-[#4A453F] hover:bg-[#F7F4EE]'
              }`}
            >
              <Users className="w-4 h-4 text-[#8A9A86]" />
              <span>{t.tabCustomers}</span>
            </button>

            <button
              onClick={() => setActiveTab('promotions')}
              className={`shrink-0 md:w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                activeTab === 'promotions'
                  ? 'bg-[#2D2A26] text-white shadow-sm'
                  : 'text-[#4A453F] hover:bg-[#F7F4EE]'
              }`}
            >
              <Tag className="w-4 h-4 text-[#8A9A86]" />
              <span>{t.tabPromotions}</span>
            </button>

            <button
              onClick={() => setActiveTab('sections')}
              className={`shrink-0 md:w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                activeTab === 'sections'
                  ? 'bg-[#2D2A26] text-white shadow-sm'
                  : 'text-[#4A453F] hover:bg-[#F7F4EE]'
              }`}
            >
              <Layout className="w-4 h-4 text-[#8A9A86]" />
              <span>Sections du Site</span>
            </button>

            <button
              onClick={() => setActiveTab('theme')}
              className={`shrink-0 md:w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                activeTab === 'theme'
                  ? 'bg-[#2D2A26] text-white shadow-sm'
                  : 'text-[#4A453F] hover:bg-[#F7F4EE]'
              }`}
            >
              <Palette className="w-4 h-4 text-[#8A9A86]" />
              <span>Thème & Photo</span>
            </button>

            <button
              onClick={() => setActiveTab('backup')}
              className={`shrink-0 md:w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                activeTab === 'backup'
                  ? 'bg-[#2D2A26] text-white shadow-sm'
                  : 'text-[#4A453F] hover:bg-[#F7F4EE]'
              }`}
            >
              <HardDrive className="w-4 h-4 text-[#8A9A86]" />
              <span>Sauvegarde (.json)</span>
            </button>

            <button
              onClick={() => setActiveTab('access')}
              className={`shrink-0 md:w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                activeTab === 'access'
                  ? 'bg-[#2D2A26] text-white shadow-sm'
                  : 'text-[#4A453F] hover:bg-[#F7F4EE]'
              }`}
            >
              <KeyRound className="w-4 h-4 text-[#8A9A86]" />
              <span>Accès Admin</span>
            </button>

            <button
              onClick={() => setActiveTab('settings')}
              className={`shrink-0 md:w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                activeTab === 'settings'
                  ? 'bg-[#2D2A26] text-white shadow-sm'
                  : 'text-[#4A453F] hover:bg-[#F7F4EE]'
              }`}
            >
              <Settings className="w-4 h-4 text-[#8A9A86]" />
              <span>{t.tabSettings}</span>
            </button>
          </nav>

          <div className="hidden md:block p-3 border-t border-[#EAE4DC] text-[11px] text-[#7C756B] space-y-1">
            <p className="font-semibold text-[#2D2A26]">Devise : Dinar Tunisien</p>
            <p>100% Persistant & Rétrocompatible</p>
          </div>
        </aside>

        {/* Tab Views Container */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-8">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6 max-w-6xl">
              <div>
                <h2 className="font-serif text-2xl font-bold text-[#2D2A26]">
                  {t.adminTitle}
                </h2>
                <p className="text-xs text-[#7C756B]">
                  Performances commerciales en Tunisie et suivi des expéditions
                </p>
              </div>

              {/* KPI Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 bg-white rounded-2xl border border-[#EAE4DC] shadow-sm">
                  <span className="text-xs text-[#7C756B] font-medium block">
                    {t.revenue}
                  </span>
                  <span className="font-serif text-2xl font-bold text-[#2D2A26] tabular-nums mt-1 block">
                    {totalRevenue} {t.currency}
                  </span>
                  <span className="text-[11px] text-[#70826E] font-medium mt-1 block">
                    {deliveredOrders.length} commandes livrées
                  </span>
                </div>

                <div className="p-4 bg-white rounded-2xl border border-[#EAE4DC] shadow-sm">
                  <span className="text-xs text-[#7C756B] font-medium block">
                    {t.pendingOrders}
                  </span>
                  <span className="font-serif text-2xl font-bold text-[#C06C54] tabular-nums mt-1 block">
                    {pendingOrders.length}
                  </span>
                  <span className="text-[11px] text-[#7C756B] mt-1 block">
                    À contacter sur WhatsApp
                  </span>
                </div>

                <div className="p-4 bg-white rounded-2xl border border-[#EAE4DC] shadow-sm">
                  <span className="text-xs text-[#7C756B] font-medium block">
                    {t.ordersTotal}
                  </span>
                  <span className="font-serif text-2xl font-bold text-[#2D2A26] tabular-nums mt-1 block">
                    {orders.length}
                  </span>
                  <span className="text-[11px] text-[#8A9A86] font-medium mt-1 block">
                    {confirmedOrders.length + processingOrders.length + shippedOrders.length} en cours
                  </span>
                </div>

                <div className="p-4 bg-white rounded-2xl border border-[#EAE4DC] shadow-sm">
                  <span className="text-xs text-[#7C756B] font-medium block">
                    Inventaire
                  </span>
                  <span className="font-serif text-2xl font-bold text-[#2D2A26] tabular-nums mt-1 block">
                    {products.length}
                  </span>
                  <span className="text-[11px] text-[#70826E] font-medium mt-1 block">
                    {inStockProducts.length} en stock · {outOfStockProducts.length} rupture
                  </span>
                </div>
              </div>

              {/* Quick Orders Pipeline */}
              <div className="bg-white rounded-2xl border border-[#EAE4DC] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-lg font-bold text-[#2D2A26]">
                    Dernières commandes reçues
                  </h3>
                  <button
                    onClick={() => setActiveTab('orders')}
                    className="text-xs font-semibold text-[#8A9A86] hover:underline"
                  >
                    Voir toutes les commandes →
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left rtl:text-right">
                    <thead className="border-b border-[#EAE4DC] text-[#7C756B] font-semibold">
                      <tr>
                        <th className="py-2.5 px-3">N° Commande</th>
                        <th className="py-2.5 px-3">Client</th>
                        <th className="py-2.5 px-3">Gouvernorat</th>
                        <th className="py-2.5 px-3">Total DT</th>
                        <th className="py-2.5 px-3">Statut</th>
                        <th className="py-2.5 px-3">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F5F2EC]">
                      {orders.slice(0, 5).map((ord) => (
                        <tr key={ord.id} className="hover:bg-[#FAF9F6]">
                          <td className="py-3 px-3 font-mono font-bold text-[#2D2A26]">{ord.orderNumber}</td>
                          <td className="py-3 px-3">{ord.clientName} ({ord.phone})</td>
                          <td className="py-3 px-3">{ord.governorate} - {ord.delegation}</td>
                          <td className="py-3 px-3 font-bold tabular-nums">{ord.total} {t.currency}</td>
                          <td className="py-3 px-3">
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-[#F7F4EE] text-[#4A453F]">
                              {ord.status}
                            </span>
                          </td>
                          <td className="py-3 px-3">
                            <button
                              onClick={() => {
                                setInspectingOrder(ord);
                                setActiveTab('orders');
                              }}
                              className="text-[#8A9A86] font-semibold hover:underline"
                            >
                              Détails
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PRODUCTS MANAGEMENT */}
          {activeTab === 'products' && (
            <div className="space-y-6 max-w-6xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-[#2D2A26]">
                    {t.tabProducts}
                  </h2>
                  <p className="text-xs text-[#7C756B]">
                    Gérez les stocks, prix en DT, photographies et variantes de linge de lit
                  </p>
                </div>

                <button
                  onClick={handleOpenAddProduct}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#2D2A26] hover:bg-[#3D3A36] text-white text-xs font-semibold rounded-xl shadow transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>{t.addProduct}</span>
                </button>
              </div>

              {/* Products Table */}
              <div className="bg-white rounded-2xl border border-[#EAE4DC] overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left rtl:text-right">
                    <thead className="bg-[#FAF9F6] border-b border-[#EAE4DC] text-[#7C756B] font-semibold">
                      <tr>
                        <th className="py-3 px-4">Photo</th>
                        <th className="py-3 px-4">Nom du produit</th>
                        <th className="py-3 px-4">Catégorie</th>
                        <th className="py-3 px-4">Prix (DT)</th>
                        <th className="py-3 px-4">Promo</th>
                        <th className="py-3 px-4">Stock</th>
                        <th className="py-3 px-4">Statut</th>
                        <th className="py-3 px-4 text-right rtl:text-left">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F5F2EC]">
                      {products.map((prod) => (
                        <tr key={prod.id} className="hover:bg-[#FAF9F6] transition-colors">
                          <td className="py-3 px-4">
                            <div className="w-12 h-12 rounded-lg overflow-hidden bg-[#FAF9F6] border border-[#EAE4DC]">
                              <img
                                src={prod.images[0]}
                                alt={prod.name}
                                className="w-full h-full object-cover"
                                referrerPolicy="no-referrer"
                              />
                            </div>
                          </td>
                          <td className="py-3 px-4 font-semibold text-[#2D2A26]">
                            <p className="line-clamp-1">{prod.name}</p>
                            <span className="text-[10px] text-[#7C756B] font-normal font-arabic">
                              {prod.nameAr}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-[#7C756B]">
                            {prod.category}
                          </td>
                          <td className="py-3 px-4 font-bold tabular-nums">
                            {prod.price} DT
                            {prod.oldPrice && (
                              <span className="block text-[10px] text-[#9E988F] line-through font-normal">
                                {prod.oldPrice} DT
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            {prod.isPromo ? (
                              <span className="bg-[#FDF0EC] text-[#C06C54] px-2 py-0.5 rounded font-bold text-[10px]">
                                {prod.promoPercent ? `-${prod.promoPercent}%` : "OUI"}
                              </span>
                            ) : (
                              <span className="text-[#9E988F]">-</span>
                            )}
                          </td>
                          <td className="py-3 px-4 tabular-nums font-semibold">
                            {prod.stockCount} pcs
                          </td>
                          <td className="py-3 px-4">
                            {prod.inStock ? (
                              <span className="text-[#70826E] font-bold">Actif</span>
                            ) : (
                              <span className="text-[#C06C54] font-bold">Épuisé</span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-right rtl:text-left space-x-2 rtl:space-x-reverse">
                            <button
                              onClick={() => handleOpenEditProduct(prod)}
                              className="p-1.5 hover:bg-[#F7F4EE] rounded text-[#4A453F] hover:text-[#2D2A26]"
                              title="Modifier"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(prod.id)}
                              className="p-1.5 hover:bg-[#FDF0EC] rounded text-[#C06C54]"
                              title="Supprimer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: ORDERS MANAGEMENT */}
          {activeTab === 'orders' && (
            <div className="space-y-6 max-w-6xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-[#2D2A26]">
                    {t.tabOrders}
                  </h2>
                  <p className="text-xs text-[#7C756B]">
                    Traitement des commandes avec paiement à la livraison (Cash on Delivery)
                  </p>
                </div>

                <button
                  onClick={() => exportOrdersToCsv(orders)}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-[#EAE4DC] hover:bg-[#F7F4EE] text-[#2D2A26] text-xs font-semibold rounded-xl shadow-sm transition-colors"
                >
                  <Download className="w-4 h-4 text-[#70826E]" />
                  <span>{t.exportCsv}</span>
                </button>
              </div>

              {/* Filter and Search Bar */}
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#7C756B] absolute left-3 rtl:left-auto rtl:right-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={orderSearchQuery}
                    onChange={(e) => setOrderSearchQuery(e.target.value)}
                    placeholder="Rechercher par N° commande, nom client, tél (+216), ville..."
                    className="w-full pl-9 pr-3.5 rtl:pl-3.5 rtl:pr-9 py-2 text-xs bg-white border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#8A9A86]"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-[#7C756B]" />
                  <select
                    value={orderStatusFilter}
                    onChange={(e) => setOrderStatusFilter(e.target.value)}
                    className="text-xs bg-white border border-[#EAE4DC] rounded-xl px-3 py-2 focus:outline-none"
                  >
                    <option value="all">Tous les statuts</option>
                    <option value="pending">En attente</option>
                    <option value="confirmed">Confirmée</option>
                    <option value="processing">En préparation</option>
                    <option value="shipped">Expédiée</option>
                    <option value="delivered">Livrée</option>
                    <option value="cancelled">Annulée</option>
                  </select>
                </div>
              </div>

              {/* Orders Table */}
              <div className="bg-white rounded-2xl border border-[#EAE4DC] overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left rtl:text-right">
                    <thead className="bg-[#FAF9F6] border-b border-[#EAE4DC] text-[#7C756B] font-semibold">
                      <tr>
                        <th className="py-3 px-4">N° Commande</th>
                        <th className="py-3 px-4">Date</th>
                        <th className="py-3 px-4">Client</th>
                        <th className="py-3 px-4">Téléphone</th>
                        <th className="py-3 px-4">Gouvernorat</th>
                        <th className="py-3 px-4">Montant Total</th>
                        <th className="py-3 px-4">Statut</th>
                        <th className="py-3 px-4 text-right rtl:text-left">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F5F2EC]">
                      {filteredOrders.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="py-8 text-center text-xs text-[#7C756B]">
                            Aucune commande trouvée.
                          </td>
                        </tr>
                      ) : (
                        filteredOrders.map((ord) => (
                          <tr key={ord.id} className="hover:bg-[#FAF9F6] transition-colors">
                            <td className="py-3 px-4 font-mono font-bold text-[#2D2A26]">
                              {ord.orderNumber}
                            </td>
                            <td className="py-3 px-4 text-[#7C756B]">
                              {new Date(ord.createdAt).toLocaleDateString('fr-TN')}
                            </td>
                            <td className="py-3 px-4 font-semibold text-[#2D2A26]">
                              {ord.clientName}
                            </td>
                            <td className="py-3 px-4 font-mono tabular-nums">
                              {ord.phone}
                            </td>
                            <td className="py-3 px-4 text-[#7C756B]">
                              {ord.governorate} ({ord.delegation})
                            </td>
                            <td className="py-3 px-4 font-bold tabular-nums">
                              {ord.total} DT
                            </td>
                            <td className="py-3 px-4">
                              <select
                                value={ord.status}
                                onChange={(e) => handleUpdateStatus(ord.id, e.target.value as OrderStatus)}
                                className={`text-[11px] font-bold uppercase rounded-lg px-2.5 py-1 border transition-colors cursor-pointer ${
                                  ord.status === 'delivered'
                                    ? 'bg-[#EAE4DC] text-[#70826E] border-[#70826E]'
                                    : ord.status === 'shipped'
                                    ? 'bg-blue-50 text-blue-700 border-blue-200'
                                    : ord.status === 'pending'
                                    ? 'bg-amber-50 text-amber-700 border-amber-200'
                                    : ord.status === 'cancelled'
                                    ? 'bg-red-50 text-red-700 border-red-200'
                                    : 'bg-[#F7F4EE] text-[#4A453F] border-[#EAE4DC]'
                                }`}
                              >
                                <option value="pending">En attente</option>
                                <option value="confirmed">Confirmée</option>
                                <option value="processing">En préparation</option>
                                <option value="shipped">Expédiée</option>
                                <option value="delivered">Livrée</option>
                                <option value="cancelled">Annulée</option>
                              </select>
                            </td>
                            <td className="py-3 px-4 text-right rtl:text-left space-x-2 rtl:space-x-reverse">
                              <button
                                onClick={() => setInspectingOrder(ord)}
                                className="px-2.5 py-1 bg-[#F7F4EE] hover:bg-[#EFEAE2] text-[#2D2A26] rounded-lg font-semibold text-[11px]"
                              >
                                Examiner
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: CUSTOMERS */}
          {activeTab === 'customers' && (
            <div className="space-y-6 max-w-6xl">
              <div>
                <h2 className="font-serif text-2xl font-bold text-[#2D2A26]">
                  {t.tabCustomers}
                </h2>
                <p className="text-xs text-[#7C756B]">
                  Répertoire des acheteurs et fidélité
                </p>
              </div>

              <div className="bg-white rounded-2xl border border-[#EAE4DC] overflow-hidden shadow-sm">
                <table className="w-full text-xs text-left rtl:text-right">
                  <thead className="bg-[#FAF9F6] border-b border-[#EAE4DC] text-[#7C756B] font-semibold">
                    <tr>
                      <th className="py-3 px-4">Client</th>
                      <th className="py-3 px-4">Téléphone</th>
                      <th className="py-3 px-4">Région</th>
                      <th className="py-3 px-4">Nb Commandes</th>
                      <th className="py-3 px-4">Total Achats (DT)</th>
                      <th className="py-3 px-4">Dernière commande</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F5F2EC]">
                    {customers.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-xs text-[#7C756B]">
                          Aucun client pour le moment.
                        </td>
                      </tr>
                    ) : (
                      customers.map((c) => (
                        <tr key={c.id} className="hover:bg-[#FAF9F6]">
                          <td className="py-3 px-4 font-bold text-[#2D2A26]">{c.name}</td>
                          <td className="py-3 px-4 font-mono tabular-nums">{c.phone}</td>
                          <td className="py-3 px-4">{c.governorate} ({c.delegation})</td>
                          <td className="py-3 px-4 font-bold">{c.totalOrders}</td>
                          <td className="py-3 px-4 font-bold tabular-nums">{c.totalSpent} DT</td>
                          <td className="py-3 px-4 text-[#7C756B]">
                            {c.lastOrderDate ? new Date(c.lastOrderDate).toLocaleDateString('fr-TN') : '-'}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 5: PROMOTIONS */}
          {activeTab === 'promotions' && (
            <div className="space-y-6 max-w-4xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-[#2D2A26]">
                    {t.tabPromotions}
                  </h2>
                  <p className="text-xs text-[#7C756B]">
                    Créez, modifiez ou activez des codes promotionnels utilisables dans le panier et au paiement
                  </p>
                </div>

                <button
                  onClick={() => {
                    setPromoError(null);
                    setEditingPromo({
                      id: `promo_${Date.now()}`,
                      code: '',
                      type: 'percent',
                      value: 10,
                      minAmount: 100,
                      startDate: new Date().toISOString(),
                      endDate: '2027-12-31T23:59:59Z',
                      isActive: true,
                      usageCount: 0,
                    });
                    setIsPromoModalOpen(true);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#2D2A26] hover:bg-[#3D3A36] text-white text-xs font-semibold rounded-xl shadow transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Nouveau Code Promo</span>
                </button>
              </div>

              {isFirebaseConfigured && !isFirebaseSessionActive() && (
                <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-900">
                  <span>
                    Connectez votre compte Google Admin pour que vos nouveaux codes promo soient synchronisés avec Cloud Firestore pour tous vos clients.
                  </span>
                  <button
                    type="button"
                    onClick={handleSyncToFirestore}
                    disabled={syncingFirestore}
                    className="px-3 py-1.5 bg-[#2D2A26] text-white rounded-lg font-bold shrink-0"
                  >
                    {syncingFirestore ? 'Connexion...' : 'Connecter & Synchroniser'}
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {promotions.map((p) => {
                  const isExpired = Boolean(p.endDate && new Date(p.endDate).getTime() < Date.now());
                  return (
                    <div
                      key={p.id}
                      className={`p-4 bg-white rounded-2xl border flex justify-between items-start gap-3 shadow-sm ${
                        p.isActive && !isExpired ? 'border-[#EAE4DC]' : 'border-amber-200 bg-amber-50/20'
                      }`}
                    >
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono font-bold text-base text-[#2D2A26]">
                            {p.code}
                          </span>
                          <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
                            !p.isActive
                              ? 'bg-red-50 text-red-600'
                              : isExpired
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-[#EAE4DC] text-[#70826E]'
                          }`}>
                            {!p.isActive ? 'Inactif' : isExpired ? 'Expiré' : 'Actif'}
                          </span>
                        </div>
                        <p className="text-xs text-[#7C756B]">
                          Réduction :{' '}
                          <strong className="text-[#2D2A26]">
                            {p.type === 'percent'
                              ? `${p.value}%`
                              : p.type === 'fixed'
                              ? `${p.value} DT`
                              : 'Livraison Offerte'}
                          </strong>
                        </p>
                        {p.minAmount ? (
                          <p className="text-[11px] text-[#9E988F]">
                            Minimum de commande : {p.minAmount} DT
                          </p>
                        ) : (
                          <p className="text-[11px] text-[#9E988F]">Sans minimum de commande</p>
                        )}
                        {p.endDate && (
                          <p className="text-[11px] text-[#9E988F]">
                            Valable jusqu’au {new Date(p.endDate).toLocaleDateString('fr-TN')}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleTogglePromoActive(p)}
                          className="px-2 py-1 text-[11px] font-semibold rounded-lg border border-[#EAE4DC] hover:bg-[#F7F4EE] text-[#4A453F]"
                          title={p.isActive ? 'Désactiver ce code' : 'Activer ce code'}
                        >
                          {p.isActive ? 'Désactiver' : 'Activer'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setPromoError(null);
                            setEditingPromo({ ...p });
                            setIsPromoModalOpen(true);
                          }}
                          className="p-1.5 text-[#4A453F] hover:bg-[#F7F4EE] rounded-lg"
                          title="Modifier ce code"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            if (confirm(`Supprimer le code ${p.code} ?`)) {
                              await deletePromotion(p.id);
                              onRefreshData();
                            }
                          }}
                          className="p-1.5 text-[#C06C54] hover:bg-[#FDF0EC] rounded-lg"
                          title="Supprimer ce code"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 2B: CATEGORIES MANAGEMENT */}
          {activeTab === 'categories' && (
            <CategoriesManager
              categories={categories}
              products={products}
              onRefreshData={onRefreshData}
            />
          )}

          {/* TAB 6: SITE SECTIONS MANAGER */}
          {activeTab === 'sections' && (
            <SiteSectionsManager
              storeSettings={storeSettings}
              categories={categories}
              onRefreshData={onRefreshData}
              onOpenCategoriesTab={() => setActiveTab('categories')}
            />
          )}

          {/* TAB 6B: THEME & HERO PHOTO */}
          {activeTab === 'theme' && (
            <ThemeAndHeroManager
              storeSettings={storeSettings}
              onRefreshData={onRefreshData}
            />
          )}

          {/* TAB 7: BACKUP & RESTORE (.json) */}
          {activeTab === 'backup' && (
            <BackupRestoreManager
              products={products}
              categories={categories}
              orders={orders}
              promotions={promotions}
              onRefreshData={onRefreshData}
            />
          )}

          {/* TAB 8: ADMIN ACCESS CREDENTIALS */}
          {activeTab === 'access' && <AdminAccessManager />}

          {/* TAB 9: SETTINGS & CONTENT */}
          {activeTab === 'settings' && (
            <div className="space-y-6 max-w-4xl">
              <div>
                <h2 className="font-serif text-2xl font-bold text-[#2D2A26]">
                  {t.tabSettings}
                </h2>
                <p className="text-xs text-[#7C756B]">
                  Personnalisez sans coder le nom, la bannière, les frais de livraison et les contacts de votre boutique
                </p>
              </div>

              {settingsSavedMsg && (
                <div className="p-3 bg-[#EAE4DC] border border-[#70826E] text-[#70826E] rounded-xl text-xs font-bold flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" />
                  <span>Modifications enregistrées avec succès !</span>
                </div>
              )}

              <form onSubmit={handleSaveSettings} className="bg-white rounded-2xl border border-[#EAE4DC] p-6 space-y-6 shadow-sm">
                {/* Store Identity */}
                <div className="space-y-4">
                  <h3 className="text-sm font-bold text-[#2D2A26] border-b border-[#F5F2EC] pb-2">
                    Identité de la Boutique
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#4A453F] mb-1">
                        Nom de la boutique (Français)
                      </label>
                      <input
                        type="text"
                        value={settingsForm.storeName}
                        onChange={(e) => setSettingsForm({ ...settingsForm, storeName: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#8A9A86]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#4A453F] mb-1">
                        Nom de la boutique (Arabe)
                      </label>
                      <input
                        type="text"
                        value={settingsForm.storeNameAr || ''}
                        onChange={(e) => setSettingsForm({ ...settingsForm, storeNameAr: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#8A9A86] font-arabic"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#4A453F] mb-1">
                        Slogan
                      </label>
                      <input
                        type="text"
                        value={settingsForm.storeTagline}
                        onChange={(e) => setSettingsForm({ ...settingsForm, storeTagline: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#8A9A86]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#4A453F] mb-1">
                        Logo de la marque (URL ou asset)
                      </label>
                      <div className="flex items-center gap-4">
                        <div className="h-24 w-24 bg-[#2D2A26] rounded-2xl flex items-center justify-center p-2 border border-[#4A453F] shrink-0 shadow-md">
                          <img
                            src={settingsForm.logoUrl || "/assets/aistudio/logo1_T_f140b02f.png"}
                            alt="Logo preview"
                            className="h-20 w-auto object-contain max-w-full drop-shadow"
                          />
                        </div>
                        <input
                          type="text"
                          value={settingsForm.logoUrl || ''}
                          onChange={(e) => setSettingsForm({ ...settingsForm, logoUrl: e.target.value })}
                          placeholder="/assets/aistudio/logo1_T_f140b02f.png"
                          className="w-full px-3 py-2 text-xs border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#8A9A86] font-mono text-[11px]"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Banner Content */}
                <div className="space-y-4">
                  <h3 className="text-sm font-bold text-[#2D2A26] border-b border-[#F5F2EC] pb-2">
                    Bannière Principale d'Accueil
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#4A453F] mb-1">
                        Titre de la bannière
                      </label>
                      <input
                        type="text"
                        value={settingsForm.bannerTitle}
                        onChange={(e) => setSettingsForm({ ...settingsForm, bannerTitle: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#8A9A86]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#4A453F] mb-1">
                        Sous-titre de la bannière
                      </label>
                      <textarea
                        rows={2}
                        value={settingsForm.bannerSubtitle}
                        onChange={(e) => setSettingsForm({ ...settingsForm, bannerSubtitle: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#8A9A86]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#4A453F] mb-1">
                        Texte du bouton CTA
                      </label>
                      <input
                        type="text"
                        value={settingsForm.bannerCta}
                        onChange={(e) => setSettingsForm({ ...settingsForm, bannerCta: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#8A9A86]"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <label className="block text-xs font-semibold text-[#4A453F]">
                          Image de la bannière (URL ou chemin d'asset)
                        </label>
                        <button
                          type="button"
                          onClick={() => setActiveTab('theme')}
                          className="text-[11px] font-bold text-[#70826E] hover:underline flex items-center gap-1"
                        >
                          <Palette className="w-3 h-3" />
                          <span>Importer une photo ou changer le thème →</span>
                        </button>
                      </div>
                      <input
                        type="text"
                        value={settingsForm.bannerImage}
                        onChange={(e) => setSettingsForm({ ...settingsForm, bannerImage: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#8A9A86] font-mono text-[11px]"
                      />
                    </div>
                  </div>
                </div>

                {/* Category Navigation Bar Customization */}
                <div className="space-y-4">
                  <div className="border-b border-[#F5F2EC] pb-2">
                    <h3 className="text-sm font-bold text-[#2D2A26]">
                      Barre de Navigation des Catégories (Menu Principal)
                    </h3>
                    <p className="text-[11px] text-[#7C756B] mt-0.5">
                      Personnalisez l’affichage, les libellés (Accueil, Promotions, Blog), le style et les couleurs de la barre des catégories.
                    </p>
                  </div>
                  <CategoryNavBarEditor
                    value={settingsForm.siteSections?.categoryNavBar}
                    categories={categories}
                    onOpenCategoriesTab={() => setActiveTab('categories')}
                    onChange={(nextNavBar) => {
                      const merged = mergeSiteSections(settingsForm.siteSections);
                      setSettingsForm({
                        ...settingsForm,
                        siteSections: {
                          ...merged,
                          categoryNavBar: nextNavBar,
                        },
                      });
                    }}
                  />
                </div>

                {/* Delivery & Rates in Tunisia */}
                <div className="space-y-4">
                  <h3 className="text-sm font-bold text-[#2D2A26] border-b border-[#F5F2EC] pb-2">
                    Frais de Livraison en Tunisie
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#4A453F] mb-1">
                        Frais standard (DT)
                      </label>
                      <input
                        type="number"
                        value={settingsForm.standardShippingFee}
                        onChange={(e) => setSettingsForm({ ...settingsForm, standardShippingFee: Number(e.target.value) })}
                        className="w-full px-3 py-2 text-xs border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#8A9A86]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#4A453F] mb-1">
                        Livraison gratuite à partir de (DT)
                      </label>
                      <input
                        type="number"
                        value={settingsForm.freeShippingThreshold}
                        onChange={(e) => setSettingsForm({ ...settingsForm, freeShippingThreshold: Number(e.target.value) })}
                        className="w-full px-3 py-2 text-xs border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#8A9A86]"
                      />
                    </div>
                  </div>
                </div>

                {/* Contact Tunisia */}
                <div className="space-y-4">
                  <h3 className="text-sm font-bold text-[#2D2A26] border-b border-[#F5F2EC] pb-2">
                    Coordonnées Commerciales
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#4A453F] mb-1">
                        Téléphone
                      </label>
                      <input
                        type="text"
                        value={settingsForm.phone}
                        onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#EAE4DC] rounded-xl focus:outline-none font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#4A453F] mb-1">
                        WhatsApp
                      </label>
                      <input
                        type="text"
                        value={settingsForm.whatsapp}
                        onChange={(e) => setSettingsForm({ ...settingsForm, whatsapp: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#EAE4DC] rounded-xl focus:outline-none font-mono"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-[#4A453F] mb-1">
                        Adresse
                      </label>
                      <input
                        type="text"
                        value={settingsForm.address}
                        onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#EAE4DC] rounded-xl focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="px-6 py-3 bg-[#2D2A26] text-white font-bold text-xs rounded-xl hover:bg-[#3D3A36] transition-colors"
                >
                  {t.saveChanges}
                </button>
              </form>
            </div>
          )}
        </main>
      </div>

      {/* MODAL: ADD / EDIT PRODUCT */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div
            className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-[#EAE4DC] overflow-hidden my-auto p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#EAE4DC] pb-3">
              <h3 className="font-serif text-lg font-bold text-[#2D2A26]">
                {editingProduct?.name ? "Modifier le produit" : "Ajouter un nouveau produit"}
              </h3>
              <button
                onClick={() => setIsProductModalOpen(false)}
                className="p-1.5 text-[#7C756B] hover:text-[#2D2A26]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4 max-h-[75vh] overflow-y-auto pr-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#4A453F] mb-1">
                    Nom du produit *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingProduct?.name || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-[#EAE4DC] rounded-xl focus:outline-none focus:border-[#8A9A86]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#4A453F] mb-1">
                    Nom en Arabe
                  </label>
                  <input
                    type="text"
                    value={editingProduct?.nameAr || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, nameAr: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-[#EAE4DC] rounded-xl focus:outline-none font-arabic"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4A453F] mb-1">
                    Catégorie
                  </label>
                  <select
                    value={editingProduct?.category || categories[0]?.slug}
                    onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-[#EAE4DC] rounded-xl focus:outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4A453F] mb-1">
                    Prix de vente (DT) *
                  </label>
                  <input
                    type="number"
                    required
                    value={editingProduct?.price || 0}
                    onChange={(e) => setEditingProduct({ ...editingProduct, price: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-xs border border-[#EAE4DC] rounded-xl focus:outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4A453F] mb-1">
                    Ancien Prix si Promo (DT)
                  </label>
                  <input
                    type="number"
                    value={editingProduct?.oldPrice || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, oldPrice: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-xs border border-[#EAE4DC] rounded-xl focus:outline-none font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#4A453F] mb-1">
                    Quantité en stock
                  </label>
                  <input
                    type="number"
                    value={editingProduct?.stockCount || 0}
                    onChange={(e) => setEditingProduct({ ...editingProduct, stockCount: Number(e.target.value) })}
                    className="w-full px-3 py-2 text-xs border border-[#EAE4DC] rounded-xl focus:outline-none font-mono"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#4A453F] mb-1">
                    Description détaillée
                  </label>
                  <textarea
                    rows={3}
                    value={editingProduct?.description || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-[#EAE4DC] rounded-xl focus:outline-none resize-none"
                  />
                </div>

                {/* Image upload / URL management */}
                <div className="sm:col-span-2 space-y-2">
                  <label className="block text-xs font-semibold text-[#4A453F]">
                    Photos du produit
                  </label>
                  <div className="flex flex-wrap gap-2 items-center">
                    {productFormImages.map((img, i) => (
                      <div key={i} className="relative w-16 h-16 rounded-lg overflow-hidden border border-[#EAE4DC]">
                        <img src={img} alt="Aperçu" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setProductFormImages(productFormImages.filter((_, idx) => idx !== i))}
                          className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-0.5"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}

                    <label className="w-16 h-16 rounded-lg border-2 border-dashed border-[#DDD5C9] flex flex-col items-center justify-center cursor-pointer hover:bg-[#F7F4EE] text-[#7C756B]">
                      <Upload className="w-4 h-4" />
                      <span className="text-[9px] mt-0.5">Upload</span>
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={handleImageFileUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                {/* Checkbox Badges */}
                <div className="sm:col-span-2 flex items-center gap-6 pt-2">
                  <label className="flex items-center gap-2 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingProduct?.isPromo || false}
                      onChange={(e) => setEditingProduct({ ...editingProduct, isPromo: e.target.checked })}
                      className="rounded border-[#EAE4DC] text-[#70826E] focus:ring-[#70826E]"
                    />
                    <span>En Promotion</span>
                  </label>

                  <label className="flex items-center gap-2 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingProduct?.isNew || false}
                      onChange={(e) => setEditingProduct({ ...editingProduct, isNew: e.target.checked })}
                      className="rounded border-[#EAE4DC] text-[#70826E] focus:ring-[#70826E]"
                    />
                    <span>Nouveauté</span>
                  </label>

                  <label className="flex items-center gap-2 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingProduct?.isBestseller || false}
                      onChange={(e) => setEditingProduct({ ...editingProduct, isBestseller: e.target.checked })}
                      className="rounded border-[#EAE4DC] text-[#70826E] focus:ring-[#70826E]"
                    />
                    <span>Bestseller</span>
                  </label>
                </div>
              </div>

              <div className="pt-4 border-t border-[#EAE4DC] flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsProductModalOpen(false)}
                  className="px-4 py-2 border border-[#EAE4DC] rounded-xl text-xs font-semibold text-[#4A453F]"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-[#2D2A26] hover:bg-[#3D3A36] text-white rounded-xl text-xs font-bold"
                >
                  Enregistrer le produit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ORDER INSPECTION */}
      {inspectingOrder && (
        <div className="printable-order-slip fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto print:static print:inset-auto print:p-0 print:bg-white print:block print:overflow-visible">
          <div
            className="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-[#EAE4DC] overflow-hidden my-auto p-6 space-y-4 print:max-w-none print:w-full print:shadow-none print:border-none print:rounded-none print:p-0 print:my-0 print:overflow-visible"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Brand Print Header */}
            <div className="hidden print:flex items-center justify-between border-b border-[#EAE4DC] pb-4">
              <div className="flex items-center gap-3">
                <img
                  src={storeSettings.logoUrl || "/assets/aistudio/logo1_T_f140b02f.png"}
                  alt="رِواق – RIWAQ"
                  className="h-14 w-auto object-contain"
                />
                <div>
                  <p className="font-arabic text-xl font-bold text-[#2D2A26]">
                    {storeSettings.storeNameAr || "رِواق"} · <span className="font-serif text-sm">RIWAQ</span>
                  </p>
                  <p className="text-[11px] text-[#7C756B]">{storeSettings.address}</p>
                  <p className="text-[11px] text-[#7C756B]">Tél : {storeSettings.phone}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#7C756B]">Bon de Livraison</p>
                <p className="font-mono text-base font-bold text-[#2D2A26]">{inspectingOrder.orderNumber}</p>
                <p className="text-[11px] text-[#7C756B]">
                  {new Date(inspectingOrder.createdAt).toLocaleString('fr-TN')}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between border-b border-[#EAE4DC] pb-3 print:hidden">
              <div>
                <h3 className="font-mono text-base font-bold text-[#2D2A26]">
                  Bon de Commande : {inspectingOrder.orderNumber}
                </h3>
                <p className="text-[11px] text-[#7C756B]">
                  Date : {new Date(inspectingOrder.createdAt).toLocaleString('fr-TN')}
                </p>
              </div>
              <button
                onClick={() => setInspectingOrder(null)}
                className="p-1.5 text-[#7C756B] hover:text-[#2D2A26] print:hidden"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 max-h-[70vh] overflow-y-auto text-xs print:max-h-none print:overflow-visible">
              {/* Client Info Card */}
              <div className="p-3 bg-[#FAF9F6] rounded-xl border border-[#EAE4DC] space-y-1.5">
                <h4 className="font-bold text-[#2D2A26]">Destinataire :</h4>
                <p><strong>Nom :</strong> {inspectingOrder.clientName}</p>
                <p><strong>Téléphone :</strong> <a href={`tel:${inspectingOrder.phone}`} className="text-[#70826E] font-bold underline print:no-underline print:text-[#2D2A26]">{inspectingOrder.phone}</a> {inspectingOrder.phone2 ? `(Alt : ${inspectingOrder.phone2})` : ''}</p>
                <p><strong>Gouvernorat :</strong> {inspectingOrder.governorate} — {inspectingOrder.delegation}</p>
                <p><strong>Adresse :</strong> {inspectingOrder.address}</p>
                {inspectingOrder.notes && (
                  <p className="text-[#C06C54]"><strong>Instructions :</strong> {inspectingOrder.notes}</p>
                )}
              </div>

              {/* Items List */}
              <div className="space-y-2">
                <h4 className="font-bold text-[#2D2A26]">Articles commandés :</h4>
                <div className="border border-[#EAE4DC] rounded-xl divide-y divide-[#F5F2EC]">
                  {inspectingOrder.items.map((it, i) => (
                    <div key={i} className="p-2.5 flex justify-between items-center">
                      <div>
                        <p className="font-bold text-[#2D2A26]">{it.productName}</p>
                        <p className="text-[11px] text-[#7C756B]">Taille : {it.size} · Couleur : {it.colorName}</p>
                      </div>
                      <div className="text-right">
                        <span className="font-bold">x{it.quantity}</span>
                        <span className="block font-mono font-bold tabular-nums">{it.price * it.quantity} DT</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Financial Totals Summary */}
              <div className="p-3 bg-[#FAF9F6] rounded-xl border border-[#EAE4DC] space-y-1 text-[#7C756B]">
                <div className="flex justify-between">
                  <span>Sous-total :</span>
                  <span className="font-mono font-semibold text-[#2D2A26]">{inspectingOrder.subtotal} DT</span>
                </div>
                {inspectingOrder.discountAmount > 0 && (
                  <div className="flex justify-between text-[#C06C54]">
                    <span>Réduction {inspectingOrder.promoCode ? `(${inspectingOrder.promoCode})` : ''} :</span>
                    <span className="font-mono font-bold">-{inspectingOrder.discountAmount} DT</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Frais de livraison :</span>
                  <span className="font-mono font-semibold text-[#2D2A26]">
                    {inspectingOrder.shippingFee === 0 ? 'Gratuit' : `${inspectingOrder.shippingFee} DT`}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#EAE4DC] text-sm font-bold text-[#2D2A26]">
                  <span>Total à encaisser (COD) :</span>
                  <span className="font-mono">{inspectingOrder.total} DT</span>
                </div>
              </div>

              {/* Status Update Strip (Hidden on print) */}
              <div className="p-3 bg-[#F7F4EE] rounded-xl border border-[#EAE4DC] flex items-center justify-between print:hidden">
                <span className="font-bold">Changer le statut :</span>
                <select
                  value={inspectingOrder.status}
                  onChange={(e) => handleUpdateStatus(inspectingOrder.id, e.target.value as OrderStatus)}
                  className="font-bold uppercase text-xs p-1.5 bg-white border border-[#EAE4DC] rounded-lg"
                >
                  <option value="pending">En attente</option>
                  <option value="confirmed">Confirmée</option>
                  <option value="processing">En préparation</option>
                  <option value="shipped">Expédiée</option>
                  <option value="delivered">Livrée</option>
                  <option value="cancelled">Annulée</option>
                </select>
              </div>

              {/* Actions (Never printed) */}
              <div className="grid grid-cols-2 gap-3 pt-2 print:hidden">
                <a
                  href={`https://wa.me/216${inspectingOrder.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                    `Bonjour ${inspectingOrder.clientName}, c'est رِواق – RIWAQ au sujet de votre commande ${inspectingOrder.orderNumber} de ${inspectingOrder.total} DT...`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="py-2.5 bg-[#25D366] text-white rounded-xl text-center font-bold flex items-center justify-center gap-1.5"
                >
                  <MessageCircle className="w-4 h-4 fill-current" />
                  <span>WhatsApp Client</span>
                </a>

                <button
                  onClick={() => window.print()}
                  className="py-2.5 bg-[#2D2A26] text-white rounded-xl font-bold flex items-center justify-center gap-1.5"
                >
                  <Printer className="w-4 h-4" />
                  <span>Imprimer le Bon</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: FIREBASE CONFIGURATION & DIAGNOSTIC */}
      {showFirebaseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div
            className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-[#EAE4DC] overflow-hidden my-auto p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#EAE4DC] pb-3">
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-[#8A9A86]" />
                <h3 className="font-serif text-lg font-bold text-[#2D2A26]">
                  État de la Connexion Firebase
                </h3>
              </div>
              <button onClick={() => setShowFirebaseModal(false)}>
                <X className="w-5 h-5 text-[#7C756B]" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="p-4 bg-[#FAF9F6] rounded-xl border border-[#EAE4DC] space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#4A453F]">Statut Cloud Firestore :</span>
                  <span className={`px-2 py-0.5 rounded font-bold uppercase text-[10px] ${
                    isFirebaseConfigured ? 'bg-[#EAE4DC] text-[#70826E]' : 'bg-amber-100 text-amber-800'
                  }`}>
                    {isFirebaseConfigured ? "Projet Firebase Actif" : "Non Configuré"}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#4A453F]">Session Firebase Auth :</span>
                  <span className={`px-2 py-0.5 rounded font-bold uppercase text-[10px] ${
                    isFirebaseSessionActive() ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                  }`}>
                    {isFirebaseSessionActive() ? "Google Auth Vérifié" : "Connexion Google Requise pour Écrire"}
                  </span>
                </div>

                <div className="pt-1 border-t border-[#EAE4DC] space-y-1 text-[11px] text-[#7C756B] font-mono">
                  <p>Projet : <span className="text-[#2D2A26] font-semibold">{activeFirebaseConfig.projectId}</span></p>
                  <p className="truncate">Base : <span className="text-[#2D2A26]">{activeFirebaseConfig.firestoreDatabaseId}</span></p>
                </div>

                <p className="text-[#7C756B] text-[11px] leading-relaxed">
                  Liaison active avec Cloud Firestore, Firebase Authentication et les règles de sécurité déployées. Aucune donnée existante n'est perdue lors de la synchronisation.
                </p>

                <div className="pt-2 flex flex-wrap gap-2">
                  <button
                    onClick={handleTestFirebase}
                    disabled={firebaseStatus.testing}
                    className="px-3 py-2 bg-[#2D2A26] text-white rounded-lg font-bold flex items-center gap-1.5"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${firebaseStatus.testing ? 'animate-spin' : ''}`} />
                    <span>Tester la connexion</span>
                  </button>

                  <button
                    onClick={handleSyncToFirestore}
                    disabled={syncingFirestore}
                    className="px-3 py-2 bg-[#70826E] hover:bg-[#5E705C] text-white rounded-lg font-bold flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <Database className={`w-3.5 h-3.5 ${syncingFirestore ? 'animate-pulse' : ''}`} />
                    <span>{syncingFirestore ? 'Synchronisation...' : 'Synchroniser vers Firestore'}</span>
                  </button>
                </div>

                {firebaseStatus.message && (
                  <p className={`mt-2 font-medium text-[11px] ${firebaseStatus.connected ? 'text-green-700' : 'text-amber-700'}`}>
                    {firebaseStatus.message}
                  </p>
                )}

                {syncResultMsg && (
                  <p className="mt-2 font-medium text-[11px] text-[#2D2A26] bg-white p-2.5 rounded-lg border border-[#EAE4DC]">
                    {syncResultMsg}
                  </p>
                )}
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => setShowFirebaseModal(false)}
                  className="px-4 py-2 border border-[#EAE4DC] rounded-xl text-xs font-semibold text-[#4A453F]"
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* MODAL: ADD / EDIT PROMOTION */}
      {isPromoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div
            className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-[#EAE4DC] overflow-hidden my-auto p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#EAE4DC] pb-3">
              <div className="flex items-center gap-2">
                <Tag className="w-4 h-4 text-[#8A9A86]" />
                <h3 className="font-serif text-lg font-bold text-[#2D2A26]">
                  {promotions.some((p) => p.id === editingPromo.id)
                    ? 'Modifier le code promo'
                    : 'Nouveau code promo'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsPromoModalOpen(false)}
                className="p-1.5 text-[#7C756B] hover:text-[#2D2A26]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {promoError && (
              <div className="p-3 bg-[#FDF0EC] border border-[#F5C2B5] text-[#C06C54] rounded-xl text-xs font-semibold">
                {promoError}
              </div>
            )}

            <form onSubmit={handleSavePromo} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-[#4A453F] mb-1">
                  Code promo *
                </label>
                <input
                  type="text"
                  required
                  value={editingPromo.code || ''}
                  onChange={(e) =>
                    setEditingPromo({ ...editingPromo, code: e.target.value.toUpperCase().replace(/\s+/g, '') })
                  }
                  placeholder="Ex : RIWAQ15"
                  maxLength={50}
                  className="w-full px-3 py-2.5 bg-white border border-[#EAE4DC] rounded-xl font-mono font-bold uppercase focus:outline-none focus:border-[#8A9A86]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#4A453F] mb-1">
                    Type de remise
                  </label>
                  <select
                    value={editingPromo.type || 'percent'}
                    onChange={(e) => {
                      const nextType = e.target.value as Promotion['type'];
                      setEditingPromo({
                        ...editingPromo,
                        type: nextType,
                        value: nextType === 'free_shipping' ? 0 : editingPromo.value || 10,
                      });
                    }}
                    className="w-full px-3 py-2.5 bg-white border border-[#EAE4DC] rounded-xl focus:outline-none"
                  >
                    <option value="percent">Pourcentage (%)</option>
                    <option value="fixed">Montant fixe (DT)</option>
                    <option value="free_shipping">Livraison gratuite</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-[#4A453F] mb-1">
                    {editingPromo.type === 'percent'
                      ? 'Réduction (%)'
                      : editingPromo.type === 'fixed'
                      ? 'Réduction (DT)'
                      : 'Livraison offerte'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={editingPromo.type === 'percent' ? 100 : undefined}
                    disabled={editingPromo.type === 'free_shipping'}
                    value={editingPromo.type === 'free_shipping' ? 0 : editingPromo.value ?? 0}
                    onChange={(e) =>
                      setEditingPromo({ ...editingPromo, value: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2.5 bg-white border border-[#EAE4DC] rounded-xl font-mono disabled:bg-[#FAF9F6] disabled:text-[#9E988F]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#4A453F] mb-1">
                  Minimum de commande (DT) — optionnel
                </label>
                <input
                  type="number"
                  min={0}
                  value={editingPromo.minAmount ?? ''}
                  onChange={(e) =>
                    setEditingPromo({
                      ...editingPromo,
                      minAmount: e.target.value === '' ? undefined : Number(e.target.value),
                    })
                  }
                  placeholder="0 = aucun minimum"
                  className="w-full px-3 py-2.5 bg-white border border-[#EAE4DC] rounded-xl font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#4A453F] mb-1">
                  Date d’expiration
                </label>
                <input
                  type="date"
                  value={(editingPromo.endDate || '2027-12-31').slice(0, 10)}
                  onChange={(e) =>
                    setEditingPromo({
                      ...editingPromo,
                      endDate: e.target.value ? `${e.target.value}T23:59:59Z` : undefined,
                    })
                  }
                  className="w-full px-3 py-2.5 bg-white border border-[#EAE4DC] rounded-xl font-mono"
                />
              </div>

              <label className="flex items-center gap-2 cursor-pointer font-semibold text-[#2D2A26] pt-1">
                <input
                  type="checkbox"
                  checked={editingPromo.isActive ?? true}
                  onChange={(e) => setEditingPromo({ ...editingPromo, isActive: e.target.checked })}
                  className="rounded border-[#EAE4DC] text-[#70826E]"
                />
                <span>Code promo actif immédiatement</span>
              </label>

              <div className="pt-3 border-t border-[#EAE4DC] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsPromoModalOpen(false)}
                  className="px-4 py-2 border border-[#EAE4DC] rounded-xl font-semibold text-[#4A453F]"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={savingPromo}
                  className="px-5 py-2 bg-[#2D2A26] hover:bg-[#3D3A36] text-white rounded-xl font-bold disabled:opacity-50"
                >
                  {savingPromo ? 'Enregistrement...' : 'Enregistrer le code'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
