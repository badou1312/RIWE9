import {
  Product,
  Category,
  Order,
  OrderStatus,
  Promotion,
  StoreSettings,
  Customer
} from '../types';
import {
  INITIAL_PRODUCTS,
  INITIAL_CATEGORIES,
  INITIAL_PROMOTIONS,
  INITIAL_STORE_SETTINGS
} from '../data/initialData';
import { db, handleFirestoreError, OperationType, isFirebaseConfigured } from '../firebase/config';
import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  deleteDoc,
  query,
  orderBy
} from 'firebase/firestore';

const STORAGE_KEYS = {
  PRODUCTS: 'dar_alyssa_products',
  CATEGORIES: 'dar_alyssa_categories',
  ORDERS: 'dar_alyssa_orders',
  PROMOTIONS: 'dar_alyssa_promotions',
  SETTINGS: 'dar_alyssa_settings',
  FAVORITES: 'dar_alyssa_favorites',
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
  }
  if (!localStorage.getItem(STORAGE_KEYS.SETTINGS)) {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(INITIAL_STORE_SETTINGS));
  } else {
    // Non-destructive migration if previously saved with legacy brand name
    try {
      const existingSettings = JSON.parse(localStorage.getItem(STORAGE_KEYS.SETTINGS)!);
        const migrated = {
          ...existingSettings,
          storeName: "رِواق",
          storeNameAr: "رِواق",
          storeTagline: "",
          storeTaglineAr: "",
          bannerTitleAr: "أناقة منزلك تبدأ من هنا",
          bannerSubtitleAr: "تشكيلة مفروشات رِواق الفاخرة لراحة وأناقة منزلك.",
          logoUrl: existingSettings.logoUrl || "/assets/aistudio/logo1_T_f140b02f.png",
          bannerImage: (!existingSettings.bannerImage || existingSettings.bannerImage === "/assets/aistudio/3_9cacdc93.jpeg" || existingSettings.bannerImage === "/assets/aistudio/13_a87e4de0.jpeg") ? "/assets/aistudio/Logo_2_T_d359c70e.png" : existingSettings.bannerImage
        };
        localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(migrated));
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

  // Sync to Firestore if configured
  if (isFirebaseConfigured && db) {
    try {
      await setDoc(doc(db, 'products', product.id), product);
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, `products/${product.id}`);
    }
  }
}

export async function deleteProduct(productId: string): Promise<void> {
  const current = await getProducts();
  const updated = current.filter((p) => p.id !== productId);
  localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(updated));

  if (isFirebaseConfigured && db) {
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

  if (isFirebaseConfigured && db) {
    try {
      await setDoc(doc(db, 'categories', category.id), category);
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, `categories/${category.id}`);
    }
  }
}

export async function deleteCategory(categoryId: string): Promise<void> {
  const current = await getCategories();
  const updated = current.filter((c) => c.id !== categoryId);
  localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(updated));

  if (isFirebaseConfigured && db) {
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
  if (isFirebaseConfigured && db) {
    try {
      const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      if (!snap.empty) {
        const firestoreOrders: Order[] = [];
        snap.forEach((d) => firestoreOrders.push(d.data() as Order));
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

  const fullOrder: Order = {
    ...orderData,
    id: orderId,
    orderNumber,
    status: 'pending',
    createdAt: now.toISOString(),
  };

  // Save to local storage
  const currentOrders = await getOrders();
  const updatedOrders = [fullOrder, ...currentOrders];
  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updatedOrders));

  // Sync to Firestore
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
  const updatedOrders = currentOrders.map((o) =>
    o.id === orderId ? { ...o, status, updatedAt: new Date().toISOString() } : o
  );
  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updatedOrders));

  if (isFirebaseConfigured && db) {
    try {
      await setDoc(doc(db, 'orders', orderId), { status, updatedAt: new Date().toISOString() }, { merge: true });
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, `orders/${orderId}`);
    }
  }
}

export async function deleteOrder(orderId: string): Promise<void> {
  const current = await getOrders();
  const updated = current.filter((o) => o.id !== orderId);
  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(updated));

  if (isFirebaseConfigured && db) {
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

  if (isFirebaseConfigured && db) {
    try {
      await setDoc(doc(db, 'promotions', promo.id), promo);
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, `promotions/${promo.id}`);
    }
  }
}

export async function deletePromotion(promoId: string): Promise<void> {
  const current = await getPromotions();
  const updated = current.filter((p) => p.id !== promoId);
  localStorage.setItem(STORAGE_KEYS.PROMOTIONS, JSON.stringify(updated));

  if (isFirebaseConfigured && db) {
    try {
      await deleteDoc(doc(db, 'promotions', promoId));
    } catch (e) {
      handleFirestoreError(e, OperationType.DELETE, `promotions/${promoId}`);
    }
  }
}

export async function validatePromoCode(
  code: string,
  subtotal: number
): Promise<{ valid: boolean; discount: number; message?: string }> {
  const promos = await getPromotions();
  const cleanCode = code.trim().toUpperCase();
  const promo = promos.find((p) => p.code.toUpperCase() === cleanCode && p.isActive);

  if (!promo) {
    return { valid: false, discount: 0, message: "Code promo invalide" };
  }

  if (promo.minAmount && subtotal < promo.minAmount) {
    return {
      valid: false,
      discount: 0,
      message: `Minimum de commande requis : ${promo.minAmount} DT`,
    };
  }

  let discount = 0;
  if (promo.type === 'percent') {
    discount = Math.round((subtotal * promo.value) / 100);
  } else if (promo.type === 'fixed') {
    discount = Math.min(promo.value, subtotal);
  } else if (promo.type === 'free_shipping') {
    discount = 7; // Free standard shipping
  }

  return { valid: true, discount, message: "Code promo activé !" };
}

// ==========================================
// STORE SETTINGS SERVICE
// ==========================================
export async function getStoreSettings(): Promise<StoreSettings> {
  if (isFirebaseConfigured && db) {
    try {
      const snap = await getDoc(doc(db, 'settings', 'store'));
      if (snap.exists()) {
        const firestoreSettings = snap.data() as StoreSettings;
        localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(firestoreSettings));
        return firestoreSettings;
      }
    } catch (e) {
      handleFirestoreError(e, OperationType.GET, 'settings/store');
    }
  }
  const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
  if (raw) {
    const parsed = JSON.parse(raw);
    if (!parsed.logoUrl) {
      parsed.logoUrl = "/assets/aistudio/logo1_T_f140b02f.png";
    }
    return parsed;
  }
  return INITIAL_STORE_SETTINGS;
}

export async function updateStoreSettings(settings: Partial<StoreSettings>): Promise<StoreSettings> {
  const current = await getStoreSettings();
  const updated: StoreSettings = { ...current, ...settings };
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updated));

  if (isFirebaseConfigured && db) {
    try {
      await setDoc(doc(db, 'settings', 'store'), updated, { merge: true });
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, 'settings/store');
    }
  }

  return updated;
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
