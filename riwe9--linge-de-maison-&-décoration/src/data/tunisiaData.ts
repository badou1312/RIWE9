export interface Governorate {
  name: string;
  nameAr: string;
  delegations: { name: string; nameAr: string }[];
}

export const TUNISIAN_GOVERNORATES: Governorate[] = [
  {
    name: "Tunis",
    nameAr: "تونس",
    delegations: [
      { name: "Tunis Médina", nameAr: "تونس المدينة" },
      { name: "La Marsa", nameAr: "المرسى" },
      { name: "Carthage", nameAr: "قرطاج" },
      { name: "Sidi Bou Saïd", nameAr: "سيدي بوسعيد" },
      { name: "Le Kram", nameAr: "الكرم" },
      { name: "La Goulette", nameAr: "حلق الوادي" },
      { name: "Bab El Bhar", nameAr: "باب البحر" },
      { name: "Bab Souika", nameAr: "باب سويقة" },
      { name: "Le Bardo", nameAr: "باردو" },
      { name: "El Menzah", nameAr: "المنزه" },
      { name: "El Omrane", nameAr: "العمران" },
      { name: "El Omrane Supérieur", nameAr: "العمران الأعلى" },
      { name: "El Ouardia", nameAr: "الوردية" },
      { name: "Ettahrir", nameAr: "التحرير" },
      { name: "Ezzouhour", nameAr: "الزهور" },
      { name: "Hraïria", nameAr: "الحرايرية" },
      { name: "Jbel Jelloud", nameAr: "جبل جلود" },
      { name: "Kabaria", nameAr: "الكبارية" },
      { name: "Séjoumi", nameAr: "سجومي" },
      { name: "Sidi Hassine", nameAr: "سيدي حسين" }
    ]
  },
  {
    name: "Ariana",
    nameAr: "أريانة",
    delegations: [
      { name: "Ariana Ville", nameAr: "أريانة المدينة" },
      { name: "La Soukra", nameAr: "سكرى" },
      { name: "Raoued / Ennasr", nameAr: "رواد / النصر" },
      { name: "Mnihla", nameAr: "المنيهلة" },
      { name: "Ettadhamen", nameAr: "التضامن" },
      { name: "Kalâat el-Andalous", nameAr: "قلعة الأندلس" },
      { name: "Sidi Thabet", nameAr: "سيدي ثابت" }
    ]
  },
  {
    name: "Ben Arous",
    nameAr: "بن عروس",
    delegations: [
      { name: "Ben Arous", nameAr: "بن عروس" },
      { name: "Radès", nameAr: "رادس" },
      { name: "Mégrine", nameAr: "مقرين" },
      { name: "Ezzahra", nameAr: "الزهراء" },
      { name: "Hammam Lif", nameAr: "حمام الأنف" },
      { name: "Hammam Chatt", nameAr: "حمام الشط" },
      { name: "Bou Mhel el-Bassatine", nameAr: "بومهل البساتين" },
      { name: "El Mourouj", nameAr: "المروج" },
      { name: "Mornag", nameAr: "مرناق" },
      { name: "Fouchana", nameAr: "فوشانة" },
      { name: "Mohamedia", nameAr: "المحمدية" }
    ]
  },
  {
    name: "Manouba",
    nameAr: "منوبة",
    delegations: [
      { name: "Manouba", nameAr: "منوبة" },
      { name: "Denden", nameAr: "الدندان" },
      { name: "Douar Hicher", nameAr: "دوار هيشر" },
      { name: "Oued Ellil", nameAr: "وادي الليل" },
      { name: "Tebourba", nameAr: "طبربة" },
      { name: "Djedeida", nameAr: "الجديدة" },
      { name: "Mornaguia", nameAr: "المرناقية" },
      { name: "Borj El Amri", nameAr: "برج العامري" },
      { name: "El Batan", nameAr: "البطان" }
    ]
  },
  {
    name: "Nabeul",
    nameAr: "نابل",
    delegations: [
      { name: "Nabeul", nameAr: "نابل" },
      { name: "Hammamet", nameAr: "الحمامات" },
      { name: "Dar Chaâbane El Fehri", nameAr: "دار شعبان الفهري" },
      { name: "Béni Khiar", nameAr: "بني خيار" },
      { name: "Korba", nameAr: "قربة" },
      { name: "Menzel Temime", nameAr: "منزل تميم" },
      { name: "Kélibia", nameAr: "قليبية" },
      { name: "El Haouaria", nameAr: "الهوارية" },
      { name: "Grombalia", nameAr: "قرمبالية" },
      { name: "Soliman", nameAr: "سليمان" },
      { name: "Takelsa", nameAr: "تاكلسة" },
      { name: "Menzel Bouzelfa", nameAr: "منزل بوزلفة" },
      { name: "Béni Khalled", nameAr: "بني خلاد" }
    ]
  },
  {
    name: "Sousse",
    nameAr: "سوسة",
    delegations: [
      { name: "Sousse Ville", nameAr: "سوسة المدينة" },
      { name: "Sousse Jawhara", nameAr: "سوسة جوهرة" },
      { name: "Sousse Riadh", nameAr: "سوسة الرياض" },
      { name: "Sousse Sidi Abdelhamid", nameAr: "سيدي عبد الحميد" },
      { name: "Hammam Sousse", nameAr: "حمام سوسة" },
      { name: "Akouda", nameAr: "أكودة" },
      { name: "Kalâa Kebira", nameAr: "القلعة الكبرى" },
      { name: "Kalâa Seghira", nameAr: "القلعة الصغرى" },
      { name: "Kantaoui", nameAr: "القنطاوي" },
      { name: "Msaken", nameAr: "مساكن" },
      { name: "Enfidha", nameAr: "النفيضة" },
      { name: "Bouficha", nameAr: "بوفيشة" },
      { name: "Kondar", nameAr: "قندار" },
      { name: "Sidi Bou Ali", nameAr: "سيدي بوعلي" }
    ]
  },
  {
    name: "Monastir",
    nameAr: "المنستير",
    delegations: [
      { name: "Monastir", nameAr: "المنستير" },
      { name: "Sahline", nameAr: "الساحلين" },
      { name: "Ksibet el-Médiouni", nameAr: "قصيبة المديوني" },
      { name: "Sayada-Lamta-Bou Hjar", nameAr: "صيادة لمطة بوحجر" },
      { name: "Ksar Hellal", nameAr: "قصر هلال" },
      { name: "Moknine", nameAr: "مكنين" },
      { name: "Téboulba", nameAr: "طبلبة" },
      { name: "Bekalta", nameAr: "البقالطة" },
      { name: "Jemmal", nameAr: "جمال" },
      { name: "Ouerdanine", nameAr: "الوردانين" }
    ]
  },
  {
    name: "Mahdia",
    nameAr: "المهدية",
    delegations: [
      { name: "Mahdia", nameAr: "المهدية" },
      { name: "Rejiche", nameAr: "رجيش" },
      { name: "Ksour Essef", nameAr: "قصور الساف" },
      { name: "Chebba", nameAr: "الشابة" },
      { name: "Melloulèche", nameAr: "ملولش" },
      { name: "Sidi Alouane", nameAr: "سيدي علوان" },
      { name: "El Jem", nameAr: "الجم" },
      { name: "Souassi", nameAr: "السواسي" }
    ]
  },
  {
    name: "Sfax",
    nameAr: "صفاقس",
    delegations: [
      { name: "Sfax Ville", nameAr: "صفاقس المدينة" },
      { name: "Sfax Ouest", nameAr: "صفاقس الغربية" },
      { name: "Sfax Sud", nameAr: "صفاقس الجنوبية" },
      { name: "Sakiet Ezzit", nameAr: "ساقية الزيت" },
      { name: "Sakiet Eddaïer", nameAr: "ساقية الدائر" },
      { name: "Thyna", nameAr: "طينة" },
      { name: "Agareb", nameAr: "عقارب" },
      { name: "Jebiniana", nameAr: "جبنيانة" },
      { name: "El Hencha", nameAr: "الحنشة" },
      { name: "Menzel Chaker", nameAr: "منزل شاكر" },
      { name: "Mahres", nameAr: "المحرس" },
      { name: "Kerkennah", nameAr: "قرقنة" }
    ]
  },
  {
    name: "Bizerte",
    nameAr: "بنزرت",
    delegations: [
      { name: "Bizerte Nord", nameAr: "بنزرت الشمالية" },
      { name: "Bizerte Sud", nameAr: "بنزرت الجنوبية" },
      { name: "Zarzouna", nameAr: "جرونة" },
      { name: "Menzel Bourguiba", nameAr: "منزل بورقيبة" },
      { name: "Menzel Jemil", nameAr: "منزل جميل" },
      { name: "Mateur", nameAr: "ماطر" },
      { name: "Ras Jebel", nameAr: "رأس الجبل" },
      { name: "Ghar El Melh", nameAr: "غار الملح" },
      { name: "Tinja", nameAr: "تينجة" },
      { name: "Sejnane", nameAr: "سجنان" },
      { name: "Joumine", nameAr: "جومين" }
    ]
  },
  {
    name: "Béja",
    nameAr: "باجة",
    delegations: [
      { name: "Béja Nord", nameAr: "باجة الشمالية" },
      { name: "Béja Sud", nameAr: "باجة الجنوبية" },
      { name: "Medjez el-Bab", nameAr: "مجاز الباب" },
      { name: "Testour", nameAr: "تستور" },
      { name: "Nefza", nameAr: "نفزة" },
      { name: "Téboursouk", nameAr: "تبرسق" }
    ]
  },
  {
    name: "Jendouba",
    nameAr: "جندوبة",
    delegations: [
      { name: "Jendouba", nameAr: "جندوبة" },
      { name: "Tabarka", nameAr: "طبرقة" },
      { name: "Aïn Draham", nameAr: "عين دراهم" },
      { name: "Bou Salem", nameAr: "بوسالم" },
      { name: "Fernana", nameAr: "فرنانة" },
      { name: "Ghardimaou", nameAr: "غار الدماء" }
    ]
  },
  {
    name: "Le Kef",
    nameAr: "الكاف",
    delegations: [
      { name: "Le Kef Ouest", nameAr: "الكاف الغربية" },
      { name: "Le Kef Est", nameAr: "الكاف الشرقية" },
      { name: "Dahmani", nameAr: "الدهماني" },
      { name: "Tajerouine", nameAr: "تاجروين" },
      { name: "Sakiet Sidi Youssef", nameAr: "ساقية سيدي يوسف" },
      { name: "Kalaat Senan", nameAr: "قلعة سنان" }
    ]
  },
  {
    name: "Siliana",
    nameAr: "سليانة",
    delegations: [
      { name: "Siliana Ville", nameAr: "سليانة المدينة" },
      { name: "Bou Arada", nameAr: "بوعرادة" },
      { name: "Makthar", nameAr: "مكثر" },
      { name: "Gaâfour", nameAr: "قعفور" },
      { name: "Kesra", nameAr: "كسرى" },
      { name: "Rouhia", nameAr: "الروحية" }
    ]
  },
  {
    name: "Zaghouan",
    nameAr: "زغوان",
    delegations: [
      { name: "Zaghouan", nameAr: "زغوان" },
      { name: "El Fahs", nameAr: "الفحص" },
      { name: "Nadhour", nameAr: "الناظور" },
      { name: "Bir Mcherga", nameAr: "بئر مشارقة" },
      { name: "Zriba", nameAr: "الزريبة" }
    ]
  },
  {
    name: "Kairouan",
    nameAr: "القيروان",
    delegations: [
      { name: "Kairouan Nord", nameAr: "القيروان الشمالية" },
      { name: "Kairouan Sud", nameAr: "القيروان الجنوبية" },
      { name: "Chebika", nameAr: "الشبيكة" },
      { name: "Oueslatia", nameAr: "الوسلاتية" },
      { name: "Haffouz", nameAr: "حفوز" },
      { name: "Sbikha", nameAr: "السبيخة" },
      { name: "Bou Hajla", nameAr: "بوحجلة" },
      { name: "Nasrallah", nameAr: "نصرالله" }
    ]
  },
  {
    name: "Kasserine",
    nameAr: "القصرين",
    delegations: [
      { name: "Kasserine Nord", nameAr: "القصرين الشمالية" },
      { name: "Kasserine Sud", nameAr: "القصرين الجنوبية" },
      { name: "Sbeïtla", nameAr: "سبيطلة" },
      { name: "Thala", nameAr: "تالة" },
      { name: "Fériana", nameAr: "فريانة" },
      { name: "Hassi El Ferid", nameAr: "حاسي الفريد" }
    ]
  },
  {
    name: "Sidi Bouzid",
    nameAr: "سيدي بوزيد",
    delegations: [
      { name: "Sidi Bouzid Ouest", nameAr: "سيدي بوزيد الغربية" },
      { name: "Sidi Bouzid Est", nameAr: "سيدي بوزيد الشرقية" },
      { name: "Regueb", nameAr: "الرقاب" },
      { name: "Meknassy", nameAr: "المكناسي" },
      { name: "Jilma", nameAr: "جلمة" },
      { name: "Bir El Hafey", nameAr: "بئر الحفي" }
    ]
  },
  {
    name: "Gabès",
    nameAr: "قابس",
    delegations: [
      { name: "Gabès Ville", nameAr: "قابس المدينة" },
      { name: "Gabès Ouest", nameAr: "قابس الغربية" },
      { name: "Gabès Sud", nameAr: "قابس الجنوبية" },
      { name: "Ghannouch", nameAr: "غنوش" },
      { name: "El Hamma", nameAr: "الحامة" },
      { name: "Mareth", nameAr: "مارث" },
      { name: "Matmata", nameAr: "مطماطة" }
    ]
  },
  {
    name: "Médenine",
    nameAr: "مدنين",
    delegations: [
      { name: "Médenine Nord", nameAr: "مدنين الشمالية" },
      { name: "Médenine Sud", nameAr: "مدنين الجنوبية" },
      { name: "Djerba Houmt Souk", nameAr: "جربة حومة السوق" },
      { name: "Djerba Midoun", nameAr: "جربة ميدون" },
      { name: "Djerba Ajim", nameAr: "جربة أجيم" },
      { name: "Zarzis", nameAr: "جرجيس" },
      { name: "Ben Gardane", nameAr: "بنقردان" },
      { name: "Beni Khedache", nameAr: "بني خداش" }
    ]
  },
  {
    name: "Tataouine",
    nameAr: "تطاوين",
    delegations: [
      { name: "Tataouine Nord", nameAr: "تطاوين الشمالية" },
      { name: "Tataouine Sud", nameAr: "تطاوين الجنوبية" },
      { name: "Ghomrassen", nameAr: "غمراسن" },
      { name: "Remada", nameAr: "رمادة" },
      { name: "Dehiba", nameAr: "الذهيبة" }
    ]
  },
  {
    name: "Gafsa",
    nameAr: "قفصة",
    delegations: [
      { name: "Gafsa Ville", nameAr: "قفصة المدينة" },
      { name: "Gafsa Sud", nameAr: "قفصة الجنوبية" },
      { name: "El Ksar", nameAr: "القصر" },
      { name: "Métlaoui", nameAr: "المتلوي" },
      { name: "Redeyef", nameAr: "الرديف" },
      { name: "Moularès", nameAr: "أم العرائس" },
      { name: "Sened", nameAr: "السند" }
    ]
  },
  {
    name: "Tozeur",
    nameAr: "توزر",
    delegations: [
      { name: "Tozeur", nameAr: "توزر" },
      { name: "Degache", nameAr: "دقالشة" },
      { name: "Nefta", nameAr: "نفطة" },
      { name: "Tameghza", nameAr: "تمغزة" },
      { name: "Hazoua", nameAr: "حزوة" }
    ]
  },
  {
    name: "Kébili",
    nameAr: "قبلي",
    delegations: [
      { name: "Kébili Sud", nameAr: "قبلي الجنوبية" },
      { name: "Kébili Nord", nameAr: "قبلي الشمالية" },
      { name: "Douz Nord", nameAr: "دوز الشمالية" },
      { name: "Douz Sud", nameAr: "دوز الجنوبية" },
      { name: "Souk Lahad", nameAr: "سوق الأحد" },
      { name: "Faouar", nameAr: "الفوار" }
    ]
  }
];
