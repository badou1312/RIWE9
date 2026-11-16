export type Language = 'fr' | 'ar';

export interface ProductVariantColor {
  name: string;
  nameAr?: string;
  hex: string;
}

export interface ProductDetails {
  composition: string;
  dimensions?: string;
  care: string;
  features?: string[];
}

export interface Product {
  id: string;
  name: string;
  nameAr: string;
  slug: string;
  description: string;
  descriptionAr?: string;
  category: string; // e.g. 'linge-de-lit'
  price: number; // in TND (DT)
  oldPrice?: number; // original price if promo
  isPromo?: boolean;
  promoPercent?: number;
  isNew?: boolean;
  isBestseller?: boolean;
  images: string[];
  colors: ProductVariantColor[];
  sizes: string[]; // e.g. '1 Place (160x200)', '2 Places (220x240)', 'King Size (240x260)' or '37', '38'
  inStock: boolean;
  stockCount: number;
  tags?: string[];
  details?: ProductDetails;
  rating?: number;
  reviewCount?: number;
  createdAt: string;
  updatedAt?: string;
}

export interface Category {
  id: string;
  name: string;
  nameAr: string;
  slug: string;
  image: string;
  description: string;
  descriptionAr?: string;
  productCount?: number;
}

export interface CartItem {
  id: string; // generated unique cart row ID
  product: Product;
  quantity: number;
  selectedColor: ProductVariantColor;
  selectedSize: string;
}

export type OrderStatus =
  | 'pending'     // En attente
  | 'confirmed'   // Confirmée
  | 'processing'  // En préparation
  | 'shipped'     // Expédiée
  | 'delivered'   // Livrée
  | 'cancelled';  // Annulée

export interface OrderItem {
  productId: string;
  productName: string;
  productImage: string;
  price: number;
  quantity: number;
  colorName: string;
  colorHex: string;
  size: string;
}

export interface Order {
  id: string;
  orderNumber: string; // e.g. 'DAR-2026-789'
  clientName: string;
  phone: string;
  phone2?: string;
  governorate: string; // 24 Governorates of Tunisia
  delegation: string;  // Tunisian delegation
  address: string;
  notes?: string;
  items: OrderItem[];
  subtotal: number;
  shippingFee: number;
  discountAmount: number;
  promoCode?: string;
  total: number;
  paymentMethod: 'cod'; // Cash on Delivery
  status: OrderStatus;
  userId?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  governorate?: string;
  delegation?: string;
  address?: string;
  totalOrders: number;
  totalSpent: number;
  lastOrderDate?: string;
}

export interface Promotion {
  id: string;
  code: string;
  type: 'percent' | 'fixed' | 'free_shipping';
  value: number; // e.g. 10 for 10% or 15 for 15 DT
  minAmount?: number; // min order amount in DT
  startDate: string;
  endDate: string;
  isActive: boolean;
  usageCount?: number;
}

export interface StoreThemeConfig {
  presetId: string;
  bgPrimary: string;
  bgSecondary: string;
  cardBg: string;
  borderColor: string;
  textPrimary: string;
  textMuted: string;
  accentColor: string;
  accentSoft: string;
  ctaBg: string;
  ctaText: string;
  footerBg: string;
  footerText: string;
  headingFont: 'serif' | 'sans';
  radiusStyle: 'rounded' | 'soft' | 'sharp';
  heroImageFit: 'contain' | 'cover';
  heroFrameBg: string;
}

export interface StoreSettings {
  storeName: string;
  storeTagline: string;
  storeNameAr?: string;
  storeTaglineAr?: string;
  logoUrl: string;
  bannerTitle: string;
  bannerSubtitle: string;
  bannerCta: string;
  bannerTitleAr?: string;
  bannerSubtitleAr?: string;
  bannerCtaAr?: string;
  bannerImage: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  facebookUrl: string;
  instagramUrl: string;
  tiktokUrl?: string;
  standardShippingFee: number;
  freeShippingThreshold: number;
  termsText?: string;
  returnPolicyText?: string;
  firebaseConfigured?: boolean;
  siteSections?: SiteSectionsConfig;
  theme?: StoreThemeConfig;
}

export interface TestimonialItem {
  id: string;
  author: string;
  location: string;
  rating: number;
  comment: string;
  commentAr?: string;
  visible: boolean;
}

export interface ReassuranceItem {
  id: string;
  icon: 'truck' | 'banknote' | 'sparkles' | 'headset';
  title: string;
  titleAr?: string;
  description: string;
  descriptionAr?: string;
  visible: boolean;
}

export interface CustomSection {
  id: string;
  eyebrow?: string;
  eyebrowAr?: string;
  title: string;
  titleAr?: string;
  body: string;
  bodyAr?: string;
  ctaLabel?: string;
  ctaLabelAr?: string;
  ctaCategorySlug?: string;
  backgroundStyle: 'cream' | 'sand' | 'white' | 'dark';
  visible: boolean;
}

export interface CategoryNavBarConfig {
  visible: boolean;
  deleted?: boolean;
  showHomeLink: boolean;
  homeLabel: string;
  homeLabelAr: string;
  showPromosLink: boolean;
  promosLabel: string;
  promosLabelAr: string;
  showBlogLink: boolean;
  blogLabel: string;
  blogLabelAr: string;
  alignment: 'center' | 'start';
  fontSize: 'xs' | 'sm' | 'base';
  itemStyle: 'underline' | 'pills';
  uppercase: boolean;
  useCustomColors: boolean;
  bgColor: string;
  textColor: string;
  activeColor: string;
}

export interface SiteSectionsConfig {
  topBar: {
    visible: boolean;
    deleted?: boolean;
    textFr: string;
    textAr: string;
    mobileTextFr: string;
    mobileTextAr: string;
  };
  categoryNavBar?: CategoryNavBarConfig;
  heroBanner: {
    visible: boolean;
    deleted?: boolean;
    badgeText: string;
    badgeTextAr: string;
    trustText: string;
    trustTextAr: string;
    imageTagLeft: string;
    imageTagLeftAr: string;
    imageTagRight: string;
    imageTagRightAr: string;
    showFloatingCard: boolean;
    floatingCardTitle: string;
    floatingCardTitleAr: string;
    floatingCardSubtitle: string;
    floatingCardSubtitleAr: string;
  };
  reassuranceStrip: {
    visible: boolean;
    deleted?: boolean;
    items: ReassuranceItem[];
  };
  categoriesSection: {
    visible: boolean;
    deleted?: boolean;
    eyebrow: string;
    eyebrowAr: string;
    title: string;
    titleAr: string;
    subtitle: string;
    subtitleAr: string;
  };
  catalogSection: {
    visible: boolean;
    deleted?: boolean;
    eyebrow: string;
    eyebrowAr: string;
    title: string;
    titleAr: string;
  };
  testimonialsSection: {
    visible: boolean;
    deleted?: boolean;
    eyebrow: string;
    eyebrowAr: string;
    title: string;
    titleAr: string;
    subtitle: string;
    subtitleAr: string;
    items: TestimonialItem[];
  };
  footerSection: {
    visible: boolean;
    deleted?: boolean;
    aboutDesc: string;
    aboutDescAr: string;
    newsletterVisible: boolean;
    newsletterTitle: string;
    newsletterTitleAr: string;
    newsletterDesc: string;
    newsletterDescAr: string;
    bottomNote: string;
  };
  customSections: CustomSection[];
}

export interface StoreBackupPayload {
  backupVersion: string;
  appName: string;
  exportedAt: string;
  data: {
    products: Product[];
    categories: Category[];
    orders: Order[];
    promotions: Promotion[];
    storeSettings: StoreSettings;
    blogPosts?: BlogPost[];
    contentPages?: ContentPage[];
    mediaItems?: MediaItem[];
    favorites?: string[];
  };
}

export interface ProductFilterState {
  category: string;
  searchQuery: string;
  minPrice: number;
  maxPrice: number;
  selectedColor?: string;
  selectedSize?: string;
  onlyInStock: boolean;
  onlyPromo: boolean;
  sortBy: 'featured' | 'price-asc' | 'price-desc' | 'newest' | 'bestsellers';
  viewMode: 'grid' | 'list';
}

export interface UserAccount {
  uid: string;
  email: string;
  displayName: string;
  phone?: string;
  governorate?: string;
  address?: string;
  role: 'customer' | 'admin';
}

export interface AdminCredential {
  id: string;
  label: string;
  identifier: string;
  passwordHash?: string;
  allowGoogleAuth: boolean;
  isActive: boolean;
  createdAt: string;
  createdBy?: string;
}

// WordPress CMS & Content Management Types
export interface BlogPost {
  id: string;
  title: string;
  titleAr: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  category: string;
  author: string;
  publishedAt: string;
  isPublished: boolean;
  readTimeMinutes?: number;
}

export interface ContentPage {
  id: string;
  title: string;
  titleAr: string;
  slug: string;
  content: string;
  contentAr?: string;
  isPublished: boolean;
  updatedAt: string;
}

export interface MediaItem {
  id: string;
  name: string;
  url: string;
  type: string;
  category: 'bedding' | 'bath' | 'decor' | 'sandals' | 'brand';
  uploadedAt: string;
}
