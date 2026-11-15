import { Product, Category, Promotion, StoreSettings } from '../types';

export const INITIAL_CATEGORIES: Category[] = [
  {
    id: "linge-de-lit",
    name: "Linge de Lit",
    nameAr: "مفروشات السرير",
    slug: "linge-de-lit",
    image: "/assets/aistudio/3_9cacdc93.jpeg",
    description: "Parures de lit, draps fins et housses de couette en coton peigné",
    descriptionAr: "أطقم سرير فاخرة وأغطية لحاف من القطن الرفيع",
    productCount: 6
  },
  {
    id: "bain",
    name: "Articles de Bain",
    nameAr: "مستلزمات الحمام",
    slug: "bain",
    image: "/assets/aistudio/11_83318101.jpeg",
    description: "Peignoirs nid d'abeille et serviettes luxueuses ultra-absorbantes",
    descriptionAr: "أرواب حمام منسوجة ومناشف قطنية ناعمة وفاخرة",
    productCount: 1
  },
  {
    id: "coussins-decoration",
    name: "Coussins & Décoration",
    nameAr: "الوسائد والديكور",
    slug: "coussins-decoration",
    image: "/assets/aistudio/2_7d8e15c6.jpeg",
    description: "Taies d'oreillers volantées, coussins décoratifs et textiles d'ambiance",
    descriptionAr: "أغطية وسائد أنيقة وقطع ديكور منسوجة راقية",
    productCount: 2
  },
  {
    id: "sandales",
    name: "Sandales & Accessoires",
    nameAr: "صنادل نسائية",
    slug: "sandales",
    image: "/assets/aistudio/5_75ea3dac.jpeg",
    description: "Sandales plates pour femmes en cuir texturé et finitions soignées",
    descriptionAr: "صنادل نسائية صيفية أنيقة ومريحة من الجلد الطبيعي",
    productCount: 2
  }
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: "parure-amour-delicat",
    name: "Parure de Lit \"Amour Délicat\" en Percale de Coton",
    nameAr: "طقم سرير 'حب رقيق' من قطن البيركال الفاخر",
    slug: "parure-amour-delicat",
    description: "Confectionnée dans une percale de coton 100% peigné d'une douceur exceptionnelle, cette parure sublime votre chambre avec ses micro-motifs cœurs brodés et son drap housse coordonné lié à la main au raphia naturel. Respirant, durable et hypoallergénique, parfait pour le climat tunisien.",
    descriptionAr: "مصنوع من قطن ناعم فاخر 100%، يزين غرفة نومك بتفاصيل راقية وملمس حريري مريح للغاية في جميع الفصول.",
    category: "linge-de-lit",
    price: 165,
    oldPrice: 195,
    isPromo: true,
    promoPercent: 15,
    isNew: true,
    isBestseller: true,
    images: [
      "/assets/aistudio/1_7dbe70fd.jpeg",
      "/assets/aistudio/6_0c6d54aa.jpeg",
      "/assets/aistudio/12_1c0ae0c8.jpeg"
    ],
    colors: [
      { name: "Blanc Crème & Cœurs", nameAr: "أبيض كريمي", hex: "#FAF8F5" },
      { name: "Vert Sauge Doux", nameAr: "أخضر ميرمية", hex: "#8A9A86" },
      { name: "Bleu Ciel Pastel", nameAr: "أزرق فاتح", hex: "#A8B8C0" }
    ],
    sizes: [
      "1 Place (160x200 cm)",
      "2 Places (220x240 cm)",
      "King Size (240x260 cm)"
    ],
    inStock: true,
    stockCount: 18,
    tags: ["Percale de coton", "Cœurs brodés", "Fait main"],
    details: {
      composition: "100% Percale de Coton peigné 80 fils/cm²",
      dimensions: "Drap plat + Housse de couette + 2 Taies d'oreillers 50x70 cm",
      care: "Lavage en machine à 40°C, repassage facile, séchage à l'air libre conseillé.",
      features: ["Toucher soyeux", "Fermeture discrète", "Finitions passepoilées"]
    },
    rating: 4.9,
    reviewCount: 32,
    createdAt: "2026-02-15T10:00:00Z"
  },
  {
    id: "housse-sauge-boutons-bois",
    name: "Parure Housse de Couette \"Sauge Botanique & Boutons Bois\"",
    nameAr: "طقم غطاء لحاف 'ساقية الأعشاب' مع أزرار خشبية أصلية",
    slug: "housse-sauge-boutons-bois",
    description: "Une pièce maîtresse de notre collection signature : association de vert sauge apaisant et d'une toile imprimée d'illustrations botaniques d'inspiration herboriste. Les boutons cousus en bois naturel ajoutent un charme artisanal authentique et intemporel.",
    descriptionAr: "تحفة فنية تجمع بين الأخضر المهدئ ورسومات نباتية ساحرة، مع أزرار خشبية طبيعية تمنح دفئاً وأناقة لا مثيل لها.",
    category: "linge-de-lit",
    price: 210,
    oldPrice: 245,
    isPromo: true,
    promoPercent: 14,
    isNew: false,
    isBestseller: true,
    images: [
      "/assets/aistudio/3_9cacdc93.jpeg",
      "/assets/aistudio/10_d6c4216e.jpeg",
      "/assets/aistudio/12_1c0ae0c8.jpeg"
    ],
    colors: [
      { name: "Vert Sauge & Lin", nameAr: "أخضر وساقية", hex: "#70826E" },
      { name: "Lin Naturel Écru", nameAr: "كتان بيج", hex: "#D8CEBF" }
    ],
    sizes: [
      "2 Places (220x240 cm)",
      "King Size (240x260 cm)"
    ],
    inStock: true,
    stockCount: 12,
    tags: ["Boutons bois", "Botanique", "Luxe naturel"],
    details: {
      composition: "Mélange noble Lin lavé 50% & Coton peigné 50%",
      dimensions: "Housse de couette 220x240 cm ou 240x260 cm + 2 Taies 50x70 cm",
      care: "Lavage à 30-40°C. Ne nécessite aucun repassage pour préserver son aspect froissé chic.",
      features: ["Véritables boutons en bois", "Tissu thermorégulateur", "Très résistant"]
    },
    rating: 5.0,
    reviewCount: 45,
    createdAt: "2026-01-20T11:30:00Z"
  },
  {
    id: "taie-rose-poudre-mauve",
    name: "Taie d'Oreiller Volantée \"Rose Poudré & Flore Romantique\"",
    nameAr: "غطاء وسادة مكشكش 'وردي هادئ ونقوش زهرية'",
    slug: "taie-rose-poudre-mauve",
    description: "Raffinée et féminine, cette taie d'oreiller se distingue par son large volant délicat et ses imprimés fleuris dans les tons de rose poudré et mauve antique. Elle apporte immédiatement une note de boudoir romantique et chic à votre lit ou canapé.",
    descriptionAr: "غطاء وسادة نسائي أنيق بكشكشة ناعمة وزهور كلاسيكية بدرجات الوردي والبنفسجي الهادئ.",
    category: "coussins-decoration",
    price: 48,
    oldPrice: 60,
    isPromo: true,
    promoPercent: 20,
    isNew: true,
    isBestseller: false,
    images: [
      "/assets/aistudio/2_7d8e15c6.jpeg",
      "/assets/aistudio/13_a87e4de0.jpeg"
    ],
    colors: [
      { name: "Rose Poudré Fleuri", nameAr: "وردي مزهر", hex: "#D4A39D" },
      { name: "Mauve Satiné", nameAr: "بنفسجي حريري", hex: "#8E6B78" }
    ],
    sizes: [
      "Format Rectangle (50x70 cm)",
      "Format Carré (65x65 cm)"
    ],
    inStock: true,
    stockCount: 24,
    tags: ["Volants", "Romantique", "Rose poudré"],
    details: {
      composition: "100% Coton d'Égypte satiné",
      dimensions: "50x70 cm ou 65x65 cm avec volant plat de 4 cm",
      care: "Lavage machine 40°C, repassage doux.",
      features: ["Finition volantée haute couture", "Doux au visage et aux cheveux"]
    },
    rating: 4.8,
    reviewCount: 19,
    createdAt: "2026-02-01T14:15:00Z"
  },
  {
    id: "parure-fleurs-sauvages-olive",
    name: "Parure de Lit \"Fleurs Sauvages & Vert Olive\"",
    nameAr: "طقم سرير 'أزهار برية وأخضر زيتي'",
    slug: "parure-fleurs-sauvages-olive",
    description: "Inspirée des jardins méditerranéens et des fleurs sauvages du Nord de la Tunisie, cette parure marie des motifs floraux aquarellés à un drap coordonné vert olive intense. Un contraste chaleureux et ressourçant pour des nuits paisibles.",
    descriptionAr: "مستوحى من أزهار الحقول التونسية مع لون أخضر زيتي جذاب وخامات قطنية مريحة وصحية.",
    category: "linge-de-lit",
    price: 175,
    oldPrice: 205,
    isPromo: false,
    isNew: true,
    isBestseller: true,
    images: [
      "/assets/aistudio/4_48ab6ab1.jpeg",
      "/assets/aistudio/12_1c0ae0c8.jpeg"
    ],
    colors: [
      { name: "Fleurs Sauvages & Blanc", nameAr: "أزهار برية", hex: "#FAF5EE" },
      { name: "Vert Olive Profond", nameAr: "أخضر زيتي", hex: "#556B2F" }
    ],
    sizes: [
      "1 Place (160x200 cm)",
      "2 Places (220x240 cm)",
      "King Size (240x260 cm)"
    ],
    inStock: true,
    stockCount: 15,
    tags: ["Aquarelle florale", "Coton pur", "Vert olive"],
    details: {
      composition: "100% Coton peigné 68 fils/cm²",
      dimensions: "Drap plat + Drap housse bonnet 30 cm + 2 Taies 50x70 cm",
      care: "Lavage en machine à 40°C, séchage modéré.",
      features: ["Teintures certifiées Oeko-Tex", "Couleurs stables au lavage"]
    },
    rating: 4.9,
    reviewCount: 28,
    createdAt: "2026-02-10T09:00:00Z"
  },
  {
    id: "peignoir-nid-abeille-sauge",
    name: "Peignoir de Bain Luxe Nid d'Abeille & Serviette Assortie",
    nameAr: "برنوس حمام فاخر بنسيج خلية النحل مع منشفة متناسقة",
    slug: "peignoir-nid-abeille-sauge",
    description: "Offrez-vous une expérience digne des plus beaux spas de luxe. Confectionné en pur coton tissé en nid d'abeille gaufre haut de gamme, ce peignoir vert sauge sèche rapidement, absorbe l'eau sans alourdir et procure une sensation de fraîcheur inégalée.",
    descriptionAr: "تجربة استحمام راقية ومترفة بفضل نسيج خلية النحل فائق الامتصاص وخفيف الوزن باللون الأخضر المهدئ.",
    category: "bain",
    price: 135,
    oldPrice: 160,
    isPromo: true,
    promoPercent: 16,
    isNew: true,
    isBestseller: true,
    images: [
      "/assets/aistudio/11_83318101.jpeg",
      "/assets/aistudio/12_1c0ae0c8.jpeg"
    ],
    colors: [
      { name: "Vert Sauge Pur", nameAr: "أخضر ميرمية نقي", hex: "#8A9A86" },
      { name: "Blanc Crème Spa", nameAr: "أبيض ناصع", hex: "#FAF9F6" }
    ],
    sizes: [
      "Taille S/M (Femme / Homme)",
      "Taille L/XL (Ample & Confort)"
    ],
    inStock: true,
    stockCount: 20,
    tags: ["Nid d'abeille", "Bain", "Séchage rapide"],
    details: {
      composition: "100% Coton gaufré 420 g/m² de qualité hôtelière supérieure",
      dimensions: "Peignoir avec ceinture sous passants + Serviette visage 50x90 cm",
      care: "Lavage à 40°C, pas d'adoucissant excessif pour conserver un pouvoir absorbant optimal.",
      features: ["Poches plaquées", "Col châle enveloppant", "Ultra respirant"]
    },
    rating: 5.0,
    reviewCount: 52,
    createdAt: "2026-01-25T16:00:00Z"
  },
  {
    id: "sandales-plates-cuir-blanc",
    name: "Sandales Plates Cuir Tressé \"Élégance Blanche & Camel\"",
    nameAr: "صندل نسائي صيفي مسطح بالجلد الأبيض والكمل",
    slug: "sandales-plates-cuir-blanc",
    description: "Indispensables pour vos journées ensoleillées et vos tenues d'été décontractées ou habillées. Bride géométrique en similicuir texturé blanc cassé reposant sur une semelle intérieure matelassée couleur cuir naturel camel ultra-confortable.",
    descriptionAr: "صندل أنيق وعصري يتميز بخفة وزنه ونعومة وسادة القدم لتوفير راحة تامة أثناء المشي اليومي.",
    category: "sandales",
    price: 79,
    oldPrice: 95,
    isPromo: true,
    promoPercent: 17,
    isNew: true,
    isBestseller: true,
    images: [
      "/assets/aistudio/5_75ea3dac.jpeg",
      "/assets/aistudio/12_1c0ae0c8.jpeg"
    ],
    colors: [
      { name: "Blanc Craie & Camel", nameAr: "أبيض وكمل", hex: "#F8F7F4" }
    ],
    sizes: ["36", "37", "38", "39", "40", "41"],
    inStock: true,
    stockCount: 25,
    tags: ["Cuir camel", "Sandales d'été", "Confort"],
    details: {
      composition: "Tige en cuir synthétique grainé haut de gamme, semelle intérieure amortissante, semelle extérieure antidérapante.",
      dimensions: "Talon plat ergonomique 1.5 cm",
      care: "Nettoyage avec un chiffon doux légèrement humide.",
      features: ["Semelle intérieure rembourrée", "Découpe H iconique", "Ultra légère"]
    },
    rating: 4.9,
    reviewCount: 38,
    createdAt: "2026-02-12T13:00:00Z"
  },
  {
    id: "parure-terracotta-automne",
    name: "Parure Lin & Coton \"Terracotta & Végétal d'Automne\"",
    nameAr: "طقم سرير 'تيراكوتا دافئ ونقوش خريفية'",
    slug: "parure-terracotta-automne",
    description: "Une palette enchanteresse aux nuances chaudes de terre cuite terracotta et de feuillages dorés. Confectionné avec amour pour réchauffer l'ambiance de votre chambre à coucher et apporter une élégance méditerranéenne affirmée.",
    descriptionAr: "ألوان خريفية دافئة وتطريزات نباتية أنيقة تمنح غرفتك لمسة فخامة وترحاب استثنائية.",
    category: "linge-de-lit",
    price: 195,
    oldPrice: 225,
    isPromo: false,
    isNew: false,
    isBestseller: true,
    images: [
      "/assets/aistudio/7_dc2f5015.jpeg",
      "/assets/aistudio/13_a87e4de0.jpeg"
    ],
    colors: [
      { name: "Terracotta Chaud", nameAr: "تيراكوتا خريفي", hex: "#C06C54" },
      { name: "Lin Sable", nameAr: "رملي طبيعي", hex: "#E8DED1" }
    ],
    sizes: [
      "1 Place (160x200 cm)",
      "2 Places (220x240 cm)",
      "King Size (240x260 cm)"
    ],
    inStock: true,
    stockCount: 8,
    tags: ["Terracotta", "Chaleur", "Automne"],
    details: {
      composition: "100% Coton peigné fin tissage serré",
      dimensions: "Drap housse + Drap de dessus + 2 Taies d'oreiller",
      care: "Lavage machine à 40°C.",
      features: ["Couleurs résistantes", "Agréable en toute saison"]
    },
    rating: 4.9,
    reviewCount: 41,
    createdAt: "2026-01-15T08:00:00Z"
  },
  {
    id: "parure-ocre-abstrait-noir",
    name: "Housse de Couette Artistique \"Ocre Graphique & Noir\"",
    nameAr: "غطاء لحاف عصري 'أصفر خردلي ونقوش فنية سوداء'",
    slug: "parure-ocre-abstrait-noir",
    description: "Pour les amateurs de design d'intérieur moderne : coups de pinceaux artistiques noirs et ocres éclatants sur fond blanc immaculé, accompagnés d'un drap jaune moutarde ensoleillé. Une vraie touche de galerie d'art dans votre intérieur.",
    descriptionAr: "تصميم فني حديث يجمع بين ضربات الفرشاة الفنية واللون الأصفر المشرق لإضفاء لمسة عصرية فريدة.",
    category: "linge-de-lit",
    price: 185,
    oldPrice: 215,
    isPromo: true,
    promoPercent: 14,
    isNew: true,
    isBestseller: false,
    images: [
      "/assets/aistudio/8_42928d79.jpeg",
      "/assets/aistudio/13_a87e4de0.jpeg"
    ],
    colors: [
      { name: "Jaune Ocre Solaire", nameAr: "أصفر شمسي", hex: "#D4A017" },
      { name: "Gris Anthracite & Blanc", nameAr: "رمادي وأبيض", hex: "#3A3A3A" }
    ],
    sizes: [
      "2 Places (220x240 cm)",
      "King Size (240x260 cm)"
    ],
    inStock: true,
    stockCount: 11,
    tags: ["Graphique", "Art moderne", "Ocre"],
    details: {
      composition: "100% Coton satiné 75 fils/cm²",
      dimensions: "Housse de couette 220x240 cm + 2 Taies 50x70 cm + Drap uni",
      care: "Lavage sur l'envers à 40°C.",
      features: ["Finition boutons invisibles", "Grand confort au toucher"]
    },
    rating: 4.7,
    reviewCount: 16,
    createdAt: "2026-02-05T15:20:00Z"
  },
  {
    id: "sandales-jaune-soleil-pastel",
    name: "Sandales Plates Cuir Souple \"Jaune Soleil Pastel\"",
    nameAr: "صندل نسائي صيفي بلون الليمون الفاتح والجلد الطبيعي",
    slug: "sandales-jaune-soleil-pastel",
    description: "La fraîcheur d'un jaune pastel délicat combiné au cuir camel intemporel. Très agréables au pied avec leur semelle souple, ces sandales s'associent aussi bien avec une robe fluide qu'un pantalon en lin.",
    descriptionAr: "لون ليموني فاتح وصيفي يبعث البهجة والانتعاش مع راحة قصوى طوال اليوم.",
    category: "sandales",
    price: 79,
    oldPrice: 95,
    isPromo: false,
    isNew: true,
    isBestseller: false,
    images: [
      "/assets/aistudio/9_88a0a565.jpeg",
      "/assets/aistudio/12_1c0ae0c8.jpeg"
    ],
    colors: [
      { name: "Jaune Pastel & Camel", nameAr: "أصفر باستيل وكمل", hex: "#EAE2A8" }
    ],
    sizes: ["36", "37", "38", "39", "40", "41"],
    inStock: true,
    stockCount: 16,
    tags: ["Pastel", "Sandales", "Été tunisien"],
    details: {
      composition: "Cuir végan texturé haute longévité, semelle anatomique.",
      dimensions: "Semelle plate 1.5 cm",
      care: "Nettoyer délicatement à sec ou à l'éponge humide.",
      features: ["Design moderne", "Non glissant", "Maintien du pied parfait"]
    },
    rating: 4.8,
    reviewCount: 22,
    createdAt: "2026-02-14T11:00:00Z"
  },
  {
    id: "coussin-sauge-vegetal-bouton",
    name: "Coussin Décoratif Bouton Bois \"Végétal & Lin Sauge\"",
    nameAr: "وسادة زينة راقية بأزرار خشبية وقماش كتان ميرمية",
    slug: "coussin-sauge-vegetal-bouton",
    description: "Détail coup de cœur : coussin rectangulaire habillé d'un tissu texture lin sauge doux, orné de deux boutons en bois naturel cousus au centre et de motifs feuillages poétiques. Parfait pour sublimer tête de lit et fauteuils.",
    descriptionAr: "وسادة زينة أنيقة بأزرار خشبية فريدة تمنح صالونك أو سريرك طابعاً ريفياً عصرياً غاية في الجمال.",
    category: "coussins-decoration",
    price: 55,
    oldPrice: 68,
    isPromo: true,
    promoPercent: 19,
    isNew: false,
    isBestseller: true,
    images: [
      "/assets/aistudio/10_d6c4216e.jpeg",
      "/assets/aistudio/3_9cacdc93.jpeg"
    ],
    colors: [
      { name: "Vert Sauge & Lin", nameAr: "أخضر ميرمية", hex: "#8A9A86" },
      { name: "Lin Grège", nameAr: "كتان طبيعي", hex: "#C7BEB3" }
    ],
    sizes: [
      "Format Coussin (40x60 cm)",
      "Format Carré (50x50 cm)"
    ],
    inStock: true,
    stockCount: 14,
    tags: ["Décoration", "Boutons bois", "Lin"],
    details: {
      composition: "Lin mélangé & Coton, rembourrage inclus en fibres creuses siliconées",
      dimensions: "40x60 cm ou 50x50 cm",
      care: "Housse amovible lavable en machine à 30°C.",
      features: ["Déhoussable avec zip invisible", "Fermeture décorative boutons bois"]
    },
    rating: 4.9,
    reviewCount: 27,
    createdAt: "2026-01-30T17:00:00Z"
  }
];

export const INITIAL_PROMOTIONS: Promotion[] = [
  {
    id: "promo-bienvenue",
    code: "BIENVENUE10",
    type: "percent",
    value: 10,
    minAmount: 80,
    startDate: "2026-01-01T00:00:00Z",
    endDate: "2026-12-31T23:59:59Z",
    isActive: true,
    usageCount: 42
  },
  {
    id: "promo-livraison",
    code: "LIVRAISON",
    type: "free_shipping",
    value: 0,
    minAmount: 100,
    startDate: "2026-01-01T00:00:00Z",
    endDate: "2026-12-31T23:59:59Z",
    isActive: true,
    usageCount: 128
  },
  {
    id: "promo-ramadan",
    code: "RAMADAN20",
    type: "fixed",
    value: 20,
    minAmount: 180,
    startDate: "2026-02-01T00:00:00Z",
    endDate: "2026-05-31T23:59:59Z",
    isActive: true,
    usageCount: 65
  }
];

export const INITIAL_STORE_SETTINGS: StoreSettings = {
  storeName: "رِواق",
  storeTagline: "",
  storeNameAr: "رِواق",
  storeTaglineAr: "",
  logoUrl: "/assets/aistudio/logo1_T_f140b02f.png",
  bannerTitle: "Sublimez votre intérieur avec élégance",
  bannerSubtitle: "Découvrez notre sélection de textiles et accessoires soigneusement choisis pour votre confort.",
  bannerCta: "Découvrir la collection",
  bannerTitleAr: "أناقة منزلك تبدأ من هنا",
  bannerSubtitleAr: "لمسة أناقة تجعل منزلك أكثر دفئاً مع تشكيلة مفروشات رِواق الفاخرة.",
  bannerCtaAr: "تسوقوا التشكيلة الآن",
  bannerImage: "/assets/aistudio/Logo_2_T_d359c70e.png",
  phone: "+216 29 450 120",
  whatsapp: "+216 29 450 120",
  email: "contact@riwaq.tn",
  address: "Avenue Habib Bourguiba, La Marsa, Tunis, Tunisie",
  facebookUrl: "https://facebook.com/riwaq.officiel",
  instagramUrl: "https://instagram.com/riwaq.home",
  tiktokUrl: "https://tiktok.com/@riwaq_tn",
  standardShippingFee: 7, // 7 DT
  freeShippingThreshold: 150, // Gratuit à partir de 150 DT
  termsText: "Livraison partout en Tunisie sous 24 à 48 heures ouvrables. Paiement en espèces à la livraison. Vous avez le droit d'ouvrir le colis devant le livreur pour vérifier vos articles avant le paiement.",
  returnPolicyText: "Échange ou retour possible sous 7 jours suivant la réception si le produit n'a pas été lavé ni utilisé, dans son emballage d'origine. Contactez notre service client via WhatsApp au +216 29 450 120 pour programmer un enlèvement à domicile.",
  firebaseConfigured: false
};
