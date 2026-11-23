import {
  Product,
  Category,
  Order,
  OrderStatus,
  Promotion,
  StoreSettings,
  Customer,
  BlogPost,
  ContentPage,
  MediaItem,
  SiteSectionsConfig,
  StoreBackupPayload,
  StoreThemeConfig
} from '../types';
import {
  INITIAL_PRODUCTS,
  INITIAL_CATEGORIES,
  INITIAL_PROMOTIONS,
  INITIAL_STORE_SETTINGS,
  INITIAL_SITE_SECTIONS,
  DEFAULT_STORE_THEME,
  INITIAL_BLOG_POSTS,
  INITIAL_CONTENT_PAGES,
  INITIAL_MEDIA_ITEMS
} from '../data/initialData';
import { db, auth, handleFirestoreError, OperationType, isFirebaseConfigured } from '../firebase/config';
import { isAdminEmail } from './authService';
import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  deleteDoc,
  query,
  orderBy,
  where
} from 'firebase/firestore';

function stripUndefined<T>(obj: T): T {
  if (Array.isArray(obj)) {
    return obj.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (obj !== null && typeof obj === 'object') {
    const clean: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(obj)) {
      if (v !== undefined) {
        clean[k] = stripUndefined(v);
      }
    }
    return clean as T;
  }
  return obj;
}

const STORAGE_KEYS = {
  PRODUCTS: 'dar_alyssa_products',
  CATEGORIES: 'dar_alyssa_categories',
  ORDERS: 'dar_alyssa_orders',
  PROMOTIONS: 'dar_alyssa_promotions',
  SETTINGS: 'dar_alyssa_settings',
  FAVORITES: 'dar_alyssa_favorites',
  BLOG_POSTS: 'riwaq_blog_posts',
  PAGES: 'riwaq_content_pages',
  MEDIA: 'riwaq_media_items',
};

// Initialize localStorage with initial data if empty
function initializeLocalStorage() {
  if (!localStorage.getItem(STORAGE_KEYS.PRODUCTS)) {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(INITIAL_PRODUCTS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.CATEGORIES)) {
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(INITIAL_CATEGORIES));
  }
  if (!localStorage.getItem(STORAGE_KEYS.PROMOTIONS)) {
    localStorage.setItem(STORAGE_KEYS.PROMOTIONS, JSON.stringify(INITIAL_PROMOTIONS));
  } else {
    try {
      const existingPromos: Promotion[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.PROMOTIONS)!);
      let changed = false;
      const migratedPromos = existingPromos.map((p) => {
        if (p.id === 'promo-ramadan' && p.endDate === '2026-05-31T23:59:59Z') {
          changed = true;
          return { ...p, endDate: '2027-12-31T23:59:59Z' };
        }
        return p;
      });
      if (changed) {
        localStorage.setItem(STORAGE_KEYS.PROMOTIONS, JSON.stringify(migratedPromos));
      }
    } catch {}
  }
  if (!localStorage.getItem(STORAGE_KEYS.SETTINGS)) {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(INITIAL_STORE_SETTINGS));
  } else if (!localStorage.getItem('riwaq_v2_hero_migrated')) {
    // Non-destructive one-time migration if previously saved with legacy brand name
    try {
      const existingSettings = JSON.parse(localStorage.getItem(STORAGE_KEYS.SETTINGS)!);
      const migrated = {
        ...existingSettings,
        storeName: existingSettings.storeName || "رِواق",
        storeNameAr: existingSettings.storeNameAr || "رِواق",
        logoUrl: existingSettings.logoUrl || "/assets/aistudio/logo1_T_f140b02f.png",
        bannerImage: existingSettings.bannerImage || "/assets/aistudio/Logo_2_T_d359c70e.png",
      };
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(migrated));
      localStorage.setItem('riwaq_v2_hero_migrated', '1');
    } catch {}
  }
  if (!localStorage.getItem(STORAGE_KEYS.ORDERS)) {
    // Generate 3 sample real orders so admin dashboard is alive right away
    const sampleOrders: Order[] = [
      {
        id: "order-101",
        orderNumber: "RIWAQ-2026-101",
        clientName: "Sarra Mansouri",
        phone: "29450120",
        governorate: "Tunis",
        delegation: "La Marsa",
        address: "14 Rue des Orangers, La Marsa Plage",
        notes: "Appeler avant la livraison svp",
        items: [
          {
            productId: "parure-amour-delicat",
            productName: "Parure de Lit \"Amour Délicat\" en Percale de Coton",
            productImage: "/assets/aistudio/1_7dbe70fd.jpeg",
            price: 165,
            quantity: 1,
            colorName: "Blanc Crème & Cœurs",
            colorHex: "#FAF8F5",
            size: "2 Places (220x240 cm)"
          }
        ],
        subtotal: 165,
        shippingFee: 0,
        discountAmount: 0,
        total: 165,
        paymentMethod: "cod",
        status: "processing",
        createdAt: "2026-02-18T14:20:00Z"
      },
      {
        id: "order-102",
        orderNumber: "DAR-2026-102",
        clientName: "Mohamed Ben Ali",
        phone: "98234567",
        governorate: "Sousse",
        delegation: "Kantaoui",
        address: "Résidence Les Jardins du Port, Appt B4",
        notes: "",
        items: [
          {
            productId: "peignoir-nid-abeille-sauge",
            productName: "Peignoir de Bain Luxe Nid d'Abeille & Serviette Assortie",
            productImage: "/assets/aistudio/11_83318101.jpeg",
            price: 135,
            quantity: 1,
            colorName: "Vert Sauge Pur",
            colorHex: "#8A9A86",
            size: "Taille L/XL (Ample & Confort)"
          }
        ],
        subtotal: 135,
        shippingFee: 7,
        discountAmount: 0,
        total: 142,
        paymentMethod: "cod",
        status: "shipped",
        createdAt: "2026-02-17T09:15:00Z"
      },
      {
        id: "order-103",
        orderNumber: "DAR-2026-103",
        clientName: "Inès Trabelsi",
        phone: "55876543",
        governorate: "Sfax",
        delegation: "Sfax Ville",
        address: "Route de Téniour km 3",
        notes: "Livraison le matin de préférence",
        items: [
          {
            productId: "sandales-plates-cuir-blanc",
            productName: "Sandales Plates Cuir Tressé \"Élégance Blanche & Camel\"",
            productImage: "/assets/aistudio/5_75ea3dac.jpeg",
            price: 79,
            quantity: 1,
            colorName: "Blanc Craie & Camel",
            colorHex: "#F8F7F4",
            size: "38"
          },
          {
            productId: "taie-rose-poudre-mauve",
            productName: "Taie d'Oreiller Volantée \"Rose Poudré & Flore Romantique\"",
            productImage: "/assets/aistudio/2_7d8e15c6.jpeg",
            price: 48,
            quantity: 1,
            colorName: "Rose Poudré Fleuri",
            colorHex: "#D4A39D",
            size: "Format Rectangle (50x70 cm)"
          }
        ],
        subtotal: 127,
        shippingFee: 7,
        discountAmount: 0,
        total: 134,
        paymentMethod: "cod",
        status: "delivered",
        createdAt: "2026-02-15T11:00:00Z"
      }
    ];
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(sampleOrders));
  }
  if (!localStorage.getItem(STORAGE_KEYS.BLOG_POSTS)) {
    localStorage.setItem(STORAGE_KEYS.BLOG_POSTS, JSON.stringify(INITIAL_BLOG_POSTS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.PAGES)) {
    localStorage.setItem(STORAGE_KEYS.PAGES, JSON.stringify(INITIAL_CONTENT_PAGES));
  }
  if (!localStorage.getItem(STORAGE_KEYS.MEDIA)) {
    localStorage.setItem(STORAGE_KEYS.MEDIA, JSON.stringify(INITIAL_MEDIA_ITEMS));
  }
}

initializeLocalStorage();

// ==========================================
// PRODUCTS SERVICE
// ==========================================
export async function getProducts(): Promise<Product[]> {
  if (isFirebaseConfigured && db) {
    try {
      const colRef = collection(db, 'products');
      const snap = await getDocs(colRef);
      if (!snap.empty) {
        const firestoreProducts: Product[] = [];
        snap.forEach((d) => firestoreProducts.push(d.data() as Product));
        // Cache to local
        localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(firestoreProducts));
        return firestoreProducts;
      }
    } catch (e) {
      handleFirestoreError(e, OperationType.LIST, 'products');
    }
  }

  // Fallback to synchronized local storage
  const raw = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
  return raw ? JSON.parse(raw) : INITIAL_PRODUCTS;
}

export async function saveProduct(product: Product): Promise<void> {
  // Update local storage
  const current = await getProducts();
  const index = current.findIndex((p) => p.id === product.id);
  let updated: Product[];
  if (index >= 0) {
    updated = [...current];
    updated[index] = { ...product, updatedAt: new Date().toISOString() };
  } else {
    updated = [{ ...product, createdAt: new Date().toISOString() }, ...current];
  }
  localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(updated));

  // Sync to Firestore if configured and authenticated
  if (isFirebaseConfigured && db && auth?.currentUser) {
    try {
      const productToSave = stripUndefined({
        ...product,
        updatedAt: new Date().toISOString(),
        createdAt: product.createdAt || new Date().toISOString(),
      });
      await setDoc(doc(db, 'products', product.id), productToSave);
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, `products/${product.id}`);
    }
  }
}

export async function deleteProduct(productId: string): Promise<void> {
  const current = await getProducts();
  const updated = current.filter((p) => p.id !== productId);
  localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(updated));

  if (isFirebaseConfigured && db && auth?.currentUser) {
    try {
      await deleteDoc(doc(db, 'products', productId));
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, `products/${productId}`);
    }
  }
}

// ==========================================
// CATEGORIES SERVICE
// ==========================================
export async function getCategories(): Promise<Category[]> {
  if (isFirebaseConfigured && db) {
    try {
      const colRef = collection(db, 'categories');
      const snap = await getDocs(colRef);
      if (!snap.empty) {
        const firestoreCats: Category[] = [];
        snap.forEach((d) => firestoreCats.push(d.data() as Category));
        localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(firestoreCats));
        return firestoreCats;
      }
    } catch (e) {
      handleFirestoreError(e, OperationType.LIST, 'categories');
    }
  }
  const raw = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
  return raw ? JSON.parse(raw) : INITIAL_CATEGORIES;
}

export async function saveCategory(category: Category): Promise<void> {
  const current = await getCategories();
  const index = current.findIndex((c) => c.id === category.id);
  let updated: Category[];
  if (index >= 0) {
    updated = [...current];
    updated[index] = category;
  } else {
    updated = [...current, category];
  }
  localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(updated));

  if (isFirebaseConfigured && db && auth?.currentUser) {
    try {
      await setDoc(doc(db, 'categories', category.id), stripUndefined(category));
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, `categories/${category.id}`);
    }
  }
}

export async function deleteCategory(categoryId: string): Promise<void> {
  const current = await getCategories();
  const updated = current.filter((c) => c.id !== categoryId);
  localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(updated));

  if (isFirebaseConfigured && db && auth?.currentUser) {
    try {
      await deleteDoc(doc(db, 'categories', categoryId));
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, `categories/${categoryId}`);
    }
  }
}

// ==========================================
// ORDERS SERVICE (CASH ON DELIVERY)
// ==========================================
export async function getOrders(): Promise<Order[]> {
  const fbUser = auth?.currentUser;
  if (isFirebaseConfigured && db && fbUser) {
    try {
      const isVerifiedAdmin = isAdminEmail(fbUser.email) && fbUser.emailVerified;
      const q = isVerifiedAdmin
        ? query(collection(db, 'orders'), orderBy('createdAt', 'desc'))
        : query(collection(db, 'orders'), where('userId', '==', fbUser.uid));
      const snap = await getDocs(q);
      if (!snap.empty) {
        const firestoreOrders: Order[] = [];
        snap.forEach((d) => firestoreOrders.push(d.data() as Order));
        firestoreOrders.sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(firestoreOrders));
        return firestoreOrders;
      }
    } catch (e) {
      handleFirestoreError(e, OperationType.LIST, 'orders');
    }
  }
  const raw = localStorage.getItem(STORAGE_KEYS.ORDERS);
  return raw ? JSON.parse(raw) : [];
}

export async function createOrder(orderData: Omit<Order, 'id' | 'orderNumber' | 'createdAt' | 'status'>): Promise<Order> {
  const uniqueSuffix = Math.floor(1000 + Math.random() * 9000);
  const now = new Date();
  const orderId = `order_${Date.now()}`;
  const orderNumber = `RIWAQ-${now.getFullYear()}-${uniqueSuffix}`;

  const fullOrder: Order = stripUndefined({
    ...orderData,
    id: orderId,
    orderNumber,
    status: 'pending' as OrderStatus,
    userId: orderData.userId || auth?.currentUser?.uid,
    createdAt: now.toISOString(),
  });

  // Save to local storage
  const rawOrders = localStorage.getItem(STORAGE_KEYS.ORDERS);
  const currentOrders: Order[] = rawOrders ? JSON.parse(rawOrders) : [];
  const updatedOrders = [fullOrder, ...currentOrders];
  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updatedOrders));

  // Sync to Firestore (guests & signed-in customers can create pending COD orders)
  if (isFirebaseConfigured && db) {
    try {
      await setDoc(doc(db, 'orders', orderId), fullOrder);
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, `orders/${orderId}`);
    }
  }

  return fullOrder;
}

export async function updateOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
  const currentOrders = await getOrders();
  const updatedAt = new Date().toISOString();
  const updatedOrders = currentOrders.map((o) =>
    o.id === orderId ? { ...o, status, updatedAt } : o
  );
  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updatedOrders));

  if (isFirebaseConfigured && db && auth?.currentUser) {
    try {
      await setDoc(doc(db, 'orders', orderId), { status, updatedAt }, { merge: true });
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `orders/${orderId}`);
    }
  }
}

export async function deleteOrder(orderId: string): Promise<void> {
  const current = await getOrders();
  const updated = current.filter((o) => o.id !== orderId);
  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updated));

  if (isFirebaseConfigured && db && auth?.currentUser) {
    try {
      await deleteDoc(doc(db, 'orders', orderId));
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, `orders/${orderId}`);
    }
  }
}

// ==========================================
// PROMOTIONS SERVICE
// ==========================================
export async function getPromotions(): Promise<Promotion[]> {
  if (isFirebaseConfigured && db) {
    try {
      const snap = await getDocs(collection(db, 'promotions'));
      if (!snap.empty) {
        const firestorePromos: Promotion[] = [];
        snap.forEach((d) => firestorePromos.push(d.data() as Promotion));
        localStorage.setItem(STORAGE_KEYS.PROMOTIONS, JSON.stringify(firestorePromos));
        return firestorePromos;
      }
    } catch (e) {
      handleFirestoreError(e, OperationType.LIST, 'promotions');
    }
  }
  const raw = localStorage.getItem(STORAGE_KEYS.PROMOTIONS);
  return raw ? JSON.parse(raw) : INITIAL_PROMOTIONS;
}

export async function savePromotion(promo: Promotion): Promise<void> {
  const current = await getPromotions();
  const index = current.findIndex((p) => p.id === promo.id);
  let updated: Promotion[];
  if (index >= 0) {
    updated = [...current];
    updated[index] = promo;
  } else {
    updated = [promo, ...current];
  }
  localStorage.setItem(STORAGE_KEYS.PROMOTIONS, JSON.stringify(updated));

  if (isFirebaseConfigured && db && auth?.currentUser) {
    try {
      await setDoc(doc(db, 'promotions', promo.id), stripUndefined(promo));
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, `promotions/${promo.id}`);
    }
  }
}

export async function deletePromotion(promoId: string): Promise<void> {
  const current = await getPromotions();
  const updated = current.filter((p) => p.id !== promoId);
  localStorage.setItem(STORAGE_KEYS.PROMOTIONS, JSON.stringify(updated));

  if (isFirebaseConfigured && db && auth?.currentUser) {
    try {
      await deleteDoc(doc(db, 'promotions', promoId));
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, `promotions/${promoId}`);
    }
  }
}

export interface PromoValidationResult {
  valid: boolean;
  discount: number;
  freeShipping: boolean;
  promo?: Promotion;
  message?: string;
}

export async function validatePromoCode(
  code: string,
  subtotal: number
): Promise<PromoValidationResult> {
  const promos = await getPromotions();
  const cleanCode = code.trim().toUpperCase();
  const promo = promos.find((p) => p.code.trim().toUpperCase() === cleanCode);

  if (!promo) {
    return { valid: false, discount: 0, freeShipping: false, message: "Code promo invalide ou introuvable." };
  }

  if (!promo.isActive) {
    return { valid: false, discount: 0, freeShipping: false, message: "Ce code promo est actuellement désactivé." };
  }

  const now = Date.now();
  if (promo.startDate) {
    const startMs = new Date(promo.startDate).getTime();
    if (!Number.isNaN(startMs) && now < startMs) {
      return { valid: false, discount: 0, freeShipping: false, message: "Ce code promo n'est pas encore actif." };
    }
  }

  if (promo.endDate) {
    const endMs = new Date(promo.endDate).getTime();
    if (!Number.isNaN(endMs) && now > endMs) {
      return { valid: false, discount: 0, freeShipping: false, message: "Ce code promo est expiré." };
    }
  }

  if (promo.minAmount && subtotal < promo.minAmount) {
    return {
      valid: false,
      discount: 0,
      freeShipping: false,
      message: `Minimum de commande requis : ${promo.minAmount} DT`,
    };
  }

  let discount = 0;
  let freeShipping = false;

  if (promo.type === 'percent') {
    discount = Math.round((subtotal * promo.value) / 100);
  } else if (promo.type === 'fixed') {
    discount = Math.min(promo.value, subtotal);
  } else if (promo.type === 'free_shipping') {
    discount = 0;
    freeShipping = true;
  }

  return {
    valid: true,
    discount,
    freeShipping,
    promo,
    message: freeShipping ? "Livraison gratuite activée !" : "Code promo activé !",
  };
}

// ==========================================
// STORE SETTINGS SERVICE
// ==========================================
export function mergeSiteSections(sections?: Partial<SiteSectionsConfig>): SiteSectionsConfig {
  const base = INITIAL_SITE_SECTIONS;
  if (!sections) return base;
  return {
    topBar: { ...base.topBar, ...(sections.topBar || {}) },
    categoryNavBar: { ...base.categoryNavBar!, ...(sections.categoryNavBar || {}) },
    heroBanner: { ...base.heroBanner, ...(sections.heroBanner || {}) },
    reassuranceStrip: {
      ...base.reassuranceStrip,
      ...(sections.reassuranceStrip || {}),
      items: sections.reassuranceStrip?.items ?? base.reassuranceStrip.items,
    },
    categoriesSection: { ...base.categoriesSection, ...(sections.categoriesSection || {}) },
    catalogSection: { ...base.catalogSection, ...(sections.catalogSection || {}) },
    testimonialsSection: {
      ...base.testimonialsSection,
      ...(sections.testimonialsSection || {}),
      items: sections.testimonialsSection?.items ?? base.testimonialsSection.items,
    },
    footerSection: { ...base.footerSection, ...(sections.footerSection || {}) },
    customSections: sections.customSections ?? base.customSections,
  };
}

export function mergeStoreTheme(theme?: Partial<StoreThemeConfig>): StoreThemeConfig {
  return {
    ...DEFAULT_STORE_THEME,
    ...(theme || {}),
  };
}

export async function getStoreSettings(): Promise<StoreSettings> {
  if (isFirebaseConfigured && db) {
    try {
      const snap = await getDoc(doc(db, 'settings', 'store'));
      if (snap.exists()) {
        const rawFs = snap.data() as StoreSettings;
        const firestoreSettings: StoreSettings = {
          ...rawFs,
          firebaseConfigured: isFirebaseConfigured,
          siteSections: mergeSiteSections(rawFs.siteSections),
          theme: mergeStoreTheme(rawFs.theme),
        };
        localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(firestoreSettings));
        return firestoreSettings;
      }
    } catch (e) {
      handleFirestoreError(e, OperationType.GET, 'settings/store');
    }
  }
  const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
  if (raw) {
    const parsed = JSON.parse(raw) as StoreSettings;
    if (!parsed.logoUrl) {
      parsed.logoUrl = "/assets/aistudio/logo1_T_f140b02f.png";
    }
    return {
      ...parsed,
      firebaseConfigured: isFirebaseConfigured,
      siteSections: mergeSiteSections(parsed.siteSections),
      theme: mergeStoreTheme(parsed.theme),
    };
  }
  return {
    ...INITIAL_STORE_SETTINGS,
    firebaseConfigured: isFirebaseConfigured,
    siteSections: mergeSiteSections(INITIAL_SITE_SECTIONS),
    theme: mergeStoreTheme(DEFAULT_STORE_THEME),
  };
}

export async function updateStoreSettings(settings: Partial<StoreSettings>): Promise<StoreSettings> {
  const current = await getStoreSettings();
  const updated: StoreSettings = stripUndefined({
    ...current,
    ...settings,
    firebaseConfigured: isFirebaseConfigured,
  });
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updated));

  if (isFirebaseConfigured && db && auth?.currentUser) {
    try {
      await setDoc(doc(db, 'settings', 'store'), updated, { merge: true });
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, 'settings/store');
    }
  }

  return updated;
}

// ==========================================
// NON-DESTRUCTIVE SYNC LOCAL -> FIRESTORE
// ==========================================
export async function syncLocalDataToFirestore(): Promise<{
  products: number;
  categories: number;
  promotions: number;
  orders: number;
  settings: boolean;
}> {
  if (!isFirebaseConfigured || !db || !auth?.currentUser) {
    throw new Error("Veuillez vous connecter avec votre compte Google administrateur pour synchroniser vers Cloud Firestore.");
  }

  const counts = { products: 0, categories: 0, promotions: 0, orders: 0, settings: false };

  const localProducts: Product[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.PRODUCTS) || '[]');
  for (const prod of localProducts) {
    const ref = doc(db, 'products', prod.id);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, stripUndefined(prod));
      counts.products++;
    }
  }

  const localCategories: Category[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.CATEGORIES) || '[]');
  for (const cat of localCategories) {
    const ref = doc(db, 'categories', cat.id);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, stripUndefined(cat));
      counts.categories++;
    }
  }

  const localPromos: Promotion[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.PROMOTIONS) || '[]');
  for (const promo of localPromos) {
    const ref = doc(db, 'promotions', promo.id);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, stripUndefined(promo));
      counts.promotions++;
    }
  }

  const localOrders: Order[] = JSON.parse(localStorage.getItem(STORAGE_KEYS.ORDERS) || '[]');
  for (const ord of localOrders) {
    const ref = doc(db, 'orders', ord.id);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, stripUndefined(ord));
      counts.orders++;
    }
  }

  const rawSettings = localStorage.getItem(STORAGE_KEYS.SETTINGS);
  if (rawSettings) {
    const settingsRef = doc(db, 'settings', 'store');
    const settingsSnap = await getDoc(settingsRef);
    if (!settingsSnap.exists()) {
      const parsedSettings = stripUndefined({
        ...(JSON.parse(rawSettings) as StoreSettings),
        firebaseConfigured: true,
      });
      await setDoc(settingsRef, parsedSettings);
      counts.settings = true;
    }
  }

  return counts;
}

// ==========================================
// FULL LOCAL BACKUP (.json) & RESTORATION
// ==========================================
export async function exportFullStoreBackup(): Promise<StoreBackupPayload> {
  const [products, categories, orders, promotions, storeSettings, blogPosts, contentPages, mediaItems] =
    await Promise.all([
      getProducts(),
      getCategories(),
      getOrders(),
      getPromotions(),
      getStoreSettings(),
      getBlogPosts(),
      getContentPages(),
      getMediaItems(),
    ]);

  return {
    backupVersion: '1.0',
    appName: 'RIWAQ',
    exportedAt: new Date().toISOString(),
    data: {
      products,
      categories,
      orders,
      promotions,
      storeSettings,
      blogPosts,
      contentPages,
      mediaItems,
      favorites: getFavoriteProductIds(),
    },
  };
}

export async function downloadStoreBackupJson(): Promise<StoreBackupPayload> {
  const backup = await exportFullStoreBackup();
  const jsonString = JSON.stringify(backup, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 16);
  const link = document.createElement('a');
  link.href = url;
  link.download = `riwaq_sauvegarde_${timestamp}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return backup;
}

export function parseAndValidateBackupJson(jsonText: string): StoreBackupPayload {
  let parsed: any;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw new Error("Le fichier sélectionné n'est pas un fichier JSON valide.");
  }

  if (!parsed || typeof parsed !== 'object' || !parsed.data || typeof parsed.data !== 'object') {
    throw new Error("Format de sauvegarde invalide : propriété 'data' manquante.");
  }

  const d = parsed.data;
  if (!Array.isArray(d.products) || !Array.isArray(d.categories) || !d.storeSettings || typeof d.storeSettings !== 'object') {
    throw new Error("Sauvegarde incomplète : les produits, catégories ou paramètres sont manquants.");
  }

  return {
    backupVersion: String(parsed.backupVersion || '1.0'),
    appName: String(parsed.appName || 'RIWAQ'),
    exportedAt: String(parsed.exportedAt || new Date().toISOString()),
    data: {
      products: d.products,
      categories: d.categories,
      orders: Array.isArray(d.orders) ? d.orders : [],
      promotions: Array.isArray(d.promotions) ? d.promotions : [],
      storeSettings: {
        ...d.storeSettings,
        siteSections: mergeSiteSections(d.storeSettings.siteSections),
        theme: mergeStoreTheme(d.storeSettings.theme),
      },
      blogPosts: Array.isArray(d.blogPosts) ? d.blogPosts : undefined,
      contentPages: Array.isArray(d.contentPages) ? d.contentPages : undefined,
      mediaItems: Array.isArray(d.mediaItems) ? d.mediaItems : undefined,
      favorites: Array.isArray(d.favorites) ? d.favorites : undefined,
    },
  };
}

export async function restoreStoreBackup(
  backup: StoreBackupPayload,
  syncToFirebase: boolean = true
): Promise<{
  products: number;
  categories: number;
  orders: number;
  promotions: number;
  syncedToFirebase: boolean;
}> {
  const { data } = backup;

  localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(data.products));
  localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(data.categories));
  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(data.orders));
  localStorage.setItem(STORAGE_KEYS.PROMOTIONS, JSON.stringify(data.promotions));
  localStorage.setItem(
    STORAGE_KEYS.SETTINGS,
    JSON.stringify({
      ...data.storeSettings,
      firebaseConfigured: isFirebaseConfigured,
      siteSections: mergeSiteSections(data.storeSettings.siteSections),
      theme: mergeStoreTheme(data.storeSettings.theme),
    })
  );

  if (data.blogPosts) {
    localStorage.setItem(STORAGE_KEYS.BLOG_POSTS, JSON.stringify(data.blogPosts));
  }
  if (data.contentPages) {
    localStorage.setItem(STORAGE_KEYS.PAGES, JSON.stringify(data.contentPages));
  }
  if (data.mediaItems) {
    localStorage.setItem(STORAGE_KEYS.MEDIA, JSON.stringify(data.mediaItems));
  }
  if (data.favorites) {
    localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(data.favorites));
  }

  let syncedToFirebase = false;
  if (syncToFirebase && isFirebaseConfigured && db && auth?.currentUser) {
    try {
      for (const prod of data.products) {
        await setDoc(doc(db, 'products', prod.id), stripUndefined(prod));
      }
      for (const cat of data.categories) {
        await setDoc(doc(db, 'categories', cat.id), stripUndefined(cat));
      }
      for (const promo of data.promotions) {
        await setDoc(doc(db, 'promotions', promo.id), stripUndefined(promo));
      }
      for (const ord of data.orders) {
        await setDoc(doc(db, 'orders', ord.id), stripUndefined(ord));
      }
      await setDoc(
        doc(db, 'settings', 'store'),
        stripUndefined({
          ...data.storeSettings,
          firebaseConfigured: true,
          siteSections: mergeSiteSections(data.storeSettings.siteSections),
        })
      );
      syncedToFirebase = true;
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, 'backup/restore');
    }
  }

  return {
    products: data.products.length,
    categories: data.categories.length,
    orders: data.orders.length,
    promotions: data.promotions.length,
    syncedToFirebase,
  };
}

// ==========================================
// CUSTOMERS & STATS
// ==========================================
export async function getCustomers(): Promise<Customer[]> {
  const orders = await getOrders();
  const customerMap = new Map<string, Customer>();

  orders.forEach((o) => {
    const key = o.phone.trim();
    if (!key) return;

    if (!customerMap.has(key)) {
      customerMap.set(key, {
        id: `cust_${key}`,
        name: o.clientName,
        phone: o.phone,
        governorate: o.governorate,
        delegation: o.delegation,
        address: o.address,
        totalOrders: 1,
        totalSpent: o.total,
        lastOrderDate: o.createdAt,
      });
    } else {
      const existing = customerMap.get(key)!;
      existing.totalOrders += 1;
      existing.totalSpent += o.total;
      if (new Date(o.createdAt) > new Date(existing.lastOrderDate || 0)) {
        existing.lastOrderDate = o.createdAt;
      }
    }
  });

  return Array.from(customerMap.values());
}

// ==========================================
// FAVORITES (WISHLIST)
// ==========================================
export function getFavoriteProductIds(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.FAVORITES);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function toggleFavoriteProductId(productId: string): string[] {
  const current = getFavoriteProductIds();
  const exists = current.includes(productId);
  const updated = exists ? current.filter((id) => id !== productId) : [...current, productId];
  localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(updated));
  return updated;
}

// ==========================================
// EXPORT TO CSV
// ==========================================
export function exportOrdersToCsv(orders: Order[]): void {
  const headers = [
    'N Commande',
    'Date',
    'Client',
    'Téléphone',
    'Gouvernorat',
    'Délégation',
    'Adresse',
    'Sous-total DT',
    'Frais Livraison DT',
    'Total DT',
    'Statut',
    'Articles',
  ];

  const rows = orders.map((o) => [
    `"${o.orderNumber}"`,
    `"${new Date(o.createdAt).toLocaleDateString('fr-TN')}"`,
    `"${o.clientName.replace(/"/g, '""')}"`,
    `"${o.phone}"`,
    `"${o.governorate}"`,
    `"${o.delegation}"`,
    `"${o.address.replace(/"/g, '""')}"`,
    o.subtotal,
    o.shippingFee,
    o.total,
    `"${o.status}"`,
    `"${o.items.map((it) => `${it.productName} (${it.size}, ${it.colorName}) x${it.quantity}`).join(' | ')}"`,
  ]);

  const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `commandes_riwaq_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// ==========================================
// WORDPRESS CMS SERVICES (Blog, Pages, Media)
// ==========================================

export async function getBlogPosts(): Promise<BlogPost[]> {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.BLOG_POSTS);
    if (raw) return JSON.parse(raw);
    return INITIAL_BLOG_POSTS;
  } catch {
    return INITIAL_BLOG_POSTS;
  }
}

export async function saveBlogPost(post: BlogPost): Promise<void> {
  const posts = await getBlogPosts();
  const idx = posts.findIndex((p) => p.id === post.id);
  let updated: BlogPost[];
  if (idx >= 0) {
    updated = [...posts];
    updated[idx] = post;
  } else {
    updated = [post, ...posts];
  }
  localStorage.setItem(STORAGE_KEYS.BLOG_POSTS, JSON.stringify(updated));
}

export async function deleteBlogPost(id: string): Promise<void> {
  const posts = await getBlogPosts();
  const updated = posts.filter((p) => p.id !== id);
  localStorage.setItem(STORAGE_KEYS.BLOG_POSTS, JSON.stringify(updated));
}

export async function getContentPages(): Promise<ContentPage[]> {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PAGES);
    if (raw) return JSON.parse(raw);
    return INITIAL_CONTENT_PAGES;
  } catch {
    return INITIAL_CONTENT_PAGES;
  }
}

export async function saveContentPage(page: ContentPage): Promise<void> {
  const pages = await getContentPages();
  const idx = pages.findIndex((p) => p.id === page.id);
  let updated: ContentPage[];
  if (idx >= 0) {
    updated = [...pages];
    updated[idx] = page;
  } else {
    updated = [page, ...pages];
  }
  localStorage.setItem(STORAGE_KEYS.PAGES, JSON.stringify(updated));
}

export async function getMediaItems(): Promise<MediaItem[]> {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.MEDIA);
    if (raw) return JSON.parse(raw);
    return INITIAL_MEDIA_ITEMS;
  } catch {
    return INITIAL_MEDIA_ITEMS;
  }
}

export async function saveMediaItem(item: MediaItem): Promise<void> {
  const media = await getMediaItems();
  const updated = [item, ...media.filter((m) => m.id !== item.id)];
  localStorage.setItem(STORAGE_KEYS.MEDIA, JSON.stringify(updated));
}

export async function deleteMediaItem(id: string): Promise<void> {
  const media = await getMediaItems();
  const updated = media.filter((m) => m.id !== id);
  localStorage.setItem(STORAGE_KEYS.MEDIA, JSON.stringify(updated));
}

// ==========================================
// OFFICIAL WOOCOMMERCE PRODUCT CSV EXPORT
// ==========================================
export function exportWooCommerceCsv(products: Product[]): void {
  const headers = [
    'ID',
    'Type',
    'SKU',
    'Name',
    'Published',
    'Is featured?',
    'Visibility in catalog',
    'Short description',
    'Description',
    'Tax status',
    'In stock?',
    'Stock',
    'Regular price',
    'Sale price',
    'Categories',
    'Images',
    'Attribute 1 name',
    'Attribute 1 value(s)',
    'Attribute 1 visible',
    'Attribute 1 global',
    'Attribute 2 name',
    'Attribute 2 value(s)',
    'Attribute 2 visible',
    'Attribute 2 global'
  ];

  const rows = products.map((p, index) => {
    const sku = `RIWAQ-${p.category.toUpperCase().slice(0, 3)}-${String(index + 1).padStart(3, '0')}`;
    const imagesList = p.images.join(', ');
    const colorsList = p.colors.map((c) => c.name).join(', ');
    const sizesList = p.sizes.join(', ');

    return [
      p.id,
      'simple',
      sku,
      `"${p.name.replace(/"/g, '""')}"`,
      1,
      p.isBestseller ? 1 : 0,
      'visible',
      `"${(p.nameAr || '').replace(/"/g, '""')}"`,
      `"${p.description.replace(/"/g, '""')}"`,
      'taxable',
      p.inStock ? 1 : 0,
      p.stockCount,
      p.oldPrice && p.oldPrice > p.price ? p.oldPrice : p.price,
      p.isPromo ? p.price : '',
      `"${p.category}"`,
      `"${imagesList}"`,
      'Couleur',
      `"${colorsList}"`,
      1,
      1,
      'Taille',
      `"${sizesList}"`,
      1,
      1
    ];
  });

  const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement('a');
  link.setAttribute('href', encodedUri);
  link.setAttribute('download', `woocommerce_products_riwaq_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
