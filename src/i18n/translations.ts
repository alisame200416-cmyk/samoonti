import type { SupportedLang } from '../utils/bakeryLogic';

export interface TranslationDict {
  brandName: string;
  tagline: string;
  subTagline: string;
  demoNotice: string;
  nav: {
    discover: string;
    map: string;
    orders: string;
    owner: string;
    ownerShort: string;
    admin: string;
    cart: string;
    signIn: string;
    account: string;
    signOut: string;
    navAriaPrimary: string;
    navAriaMobile: string;
    langSelectLabel: string;
  };
  hero: {
    eyebrow: string;
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    allGovernorates: string;
    exploreBtn: string;
    mapBtn: string;
    metricBakeries: string;
    metricGovernorates: string;
    metricPrep: string;
    metricMode: string;
    langMetric: string;
    sortLabel: string;
    activeOrdersCta: string;
  };
  sections: {
    categories: string;
    allCategories: string;
    recommendedTitle: string;
    recommendedSubtitle: string;
    popularProducts: string;
    featuredBakeries: string;
    storyTitle: string;
    storyBody: string;
    activeOrders: string;
    recentlyViewed: string;
    noBakeriesFound: string;
    resetFilters: string;
    loading: string;
    errorTitle: string;
    retry: string;
    refresh: string;
  };
  filters: {
    openOnly: string;
    deliveryOnly: string;
    pickupOnly: string;
    sortSmart: string;
    sortRating: string;
    sortPrep: string;
    sortDistance: string;
  };
  bakery: {
    open: string;
    closed: string;
    paused: string;
    verified: string;
    demoLabel: string;
    prepTime: string;
    minutes: string;
    kmAway: string;
    deliveryFee: string;
    freePickup: string;
    minOrder: string;
    openingHours: string;
    pickupAvailable: string;
    deliveryAvailable: string;
    productsTab: string;
    infoTab: string;
    reviewsTab: string;
    addToCart: string;
    outOfStock: string;
    availableQty: string;
    writeReview: string;
    submitReview: string;
    reviewPlaceholder: string;
    backToBakeries: string;
    reasonClosest: string;
    reasonTopRated: string;
    reasonFastPrep: string;
    reasonGoodValue: string;
    reasonHighStock: string;
    reasonDelivers: string;
    decreaseQty: string;
    increaseQty: string;
    rateStars: string;
    holidays: string;
    deliveryZones: string;
    noReviewsYet: string;
  };
  cart: {
    title: string;
    emptyTitle: string;
    emptySubtitle: string;
    browseBakeries: string;
    singleBakeryNotice: string;
    clearAndAdd: string;
    orderMode: string;
    immediate: string;
    immediateDesc: string;
    scheduled: string;
    scheduledDesc: string;
    fulfillment: string;
    pickup: string;
    delivery: string;
    selectDate: string;
    selectSlot: string;
    slotOptimal: string;
    slotBusy: string;
    slotFull: string;
    slotClosed: string;
    slotRecommended: string;
    customerName: string;
    customerPhone: string;
    phoneHint: string;
    invalidPhone: string;
    deliveryAddress: string;
    notes: string;
    paymentMethod: string;
    cashMethod: string;
    electronicMethod: string;
    electronicDemoWarning: string;
    subtotal: string;
    total: string;
    minOrderWarning: string;
    placeOrder: string;
    placing: string;
    remove: string;
  };
  orders: {
    title: string;
    empty: string;
    orderNum: string;
    trackTitle: string;
    simulatedNotice: string;
    etaLabel: string;
    courierLabel: string;
    paymentPaidDemo: string;
    paymentPending: string;
    status: Record<string, string>;
    reportIssue: string;
    issueSubmitted: string;
    filterAll: string;
    filterActive: string;
    filterCompleted: string;
    filterRejected: string;
    noMatchingOrders: string;
    reorder: string;
    reorderAdded: string;
    reorderUnavailable: string;
    statusUpdatedToast: string;
    rejectionReasonLabel: string;
    notesLabel: string;
  };
  map: {
    title: string;
    subtitle: string;
    legendBakery: string;
    legendCustomer: string;
    legendCourier: string;
    viewBakery: string;
    simulatedRouteNote: string;
    governorateFocus: string;
    zoomIn: string;
    zoomOut: string;
    tileSourceEn: string;
    tileSourceAr: string;
    tileSourceKu: string;
  };
  auth: {
    title: string;
    subtitle: string;
    googleSignIn: string;
    orDivider: string;
    loginTab: string;
    registerTab: string;
    email: string;
    password: string;
    fullName: string;
    phone: string;
    submitLogin: string;
    submitRegister: string;
    demoHeading: string;
    demoSub: string;
    demoCustomer: string;
    demoOwner: string;
    demoAdmin: string;
    demoRoleTag: string;
    close: string;
    prefsTitle: string;
    prefsGovernorate: string;
    prefsNeighborhood: string;
    prefsSave: string;
    prefsSaved: string;
    signedInAs: string;
  };
  owner: {
    title: string;
    restricted: string;
    switchToOwnerDemo: string;
    overviewTab: string;
    ordersTab: string;
    productsTab: string;
    settingsTab: string;
    aiTab: string;
    todayOrders: string;
    pendingOrders: string;
    preparingOrders: string;
    readyOrders: string;
    completedOrders: string;
    dailyRevenue: string;
    acceptOrder: string;
    rejectOrder: string;
    advanceStatus: string;
    rejectReasonPrompt: string;
    addProduct: string;
    addCategory: string;
    editProduct: string;
    saveChanges: string;
    deleteProduct: string;
    productNameAr: string;
    productNameEn: string;
    priceIqd: string;
    stockQty: string;
    available: string;
    unavailable: string;
    category: string;
    unitLabel: string;
    prepMinutes: string;
    openingHours: string;
    deliveryFee: string;
    minOrder: string;
    pickupToggle: string;
    deliveryToggle: string;
    bakeryStatus: string;
    aiHeading: string;
    aiDemoBanner: string;
    aiPeakHours: string;
    aiStockoutRisk: string;
    aiSurplusRisk: string;
    aiBalanced: string;
    aiPredicted: string;
    aiRecommendedBake: string;
    aiRunGemini: string;
    aiGenerating: string;
    savedNotice: string;
    productCol: string;
    productNameKu: string;
    registerBakeryTab: string;
    registerBakeryTitle: string;
    registerBakeryNotice: string;
    bakeryNameAr: string;
    bakeryNameEn: string;
    bakeryNameKu: string;
    cityLabel: string;
    neighborhoodLabel: string;
    governorateLabel: string;
    registerBakeryBtn: string;
    registerBakerySuccess: string;
    assignCourierPlaceholder: string;
    prepEstimateLabel: string;
    rejectReasonPlaceholder: string;
    cancel: string;
    confirmReject: string;
    editTitle: string;
    emptyOrders: string;
  };
  admin: {
    title: string;
    restricted: string;
    switchToAdminDemo: string;
    overviewTab: string;
    bakeriesTab: string;
    governoratesTab: string;
    complaintsTab: string;
    auditTab: string;
    totalUsers: string;
    totalBakeries: string;
    pendingApprovals: string;
    totalOrders: string;
    grossVolume: string;
    approve: string;
    reject: string;
    verify: string;
    unverify: string;
    verified: string;
    pending: string;
    approved: string;
    rejected: string;
    active: string;
    inactive: string;
    baseDeliveryFee: string;
    resolveComplaint: string;
    inReview: string;
    open: string;
    resolved: string;
    addPlatformCategory: string;
    searchPlaceholder: string;
    usersTab: string;
    ordersTab: string;
    categoriesTab: string;
    catNameAr: string;
    catNameEn: string;
    catNameKu: string;
    catAdded: string;
    saveFee: string;
    feeSaved: string;
    auditAction: string;
    auditActor: string;
    auditTarget: string;
    auditDetails: string;
    colEmail: string;
    colRole: string;
    colGovernorate: string;
    colOrder: string;
    colBakery: string;
    colStatus: string;
    colAmount: string;
    allBakeriesHeading: string;
    noComplaints: string;
  };
  pageTitle: string;
  footer: {
    copyright: string;
    mission: string;
    demoDisclaimer: string;
    privacy: string;
    terms: string;
  };
}

export const TRANSLATIONS: Record<SupportedLang, TranslationDict> = {
  ar: {
    brandName: 'صمونتي',
    tagline: 'خبزك ومخبوزاتك، أقرب وأسهل.',
    subTagline: 'مخبزك. وقتك. طريقتك.',
    demoNotice: 'بيئة عرض تجريبية · جميع المخابز والمدفوعات الإلكترونية وتتبع السائقين للتوضيح',
    nav: {
      discover: 'المخابز',
      map: 'الخريطة',
      orders: 'طلباتي',
      owner: 'لوحة المخبز',
      ownerShort: 'المخبز',
      admin: 'الإدارة',
      cart: 'السلة',
      signIn: 'تسجيل الدخول',
      account: 'الحساب',
      signOut: 'خروج',
      navAriaPrimary: 'التنقل الرئيسي',
      navAriaMobile: 'التنقل السفلي',
      langSelectLabel: 'تغيير اللغة',
    },
    hero: {
      eyebrow: 'منصة المخابز الوطنية في العراق',
      title: 'صمونك وخبزك الطازج، جاهز في وقتك دون انتظار.',
      subtitle: 'اكتشف المخابز والأفران القريبة منك في جميع المحافظات العراقية، احجز طلبك مسبقاً أو اطلب التوصيل المباشر من الفرن إلى منزلك.',
      searchPlaceholder: 'ابحث عن مخبز، حي، صمون أو خبز تنور...',
      allGovernorates: 'جميع المحافظات',
      exploreBtn: 'تصفح المخابز',
      mapBtn: 'الخريطة التفاعلية',
      metricBakeries: 'مخابز نموذجية',
      metricGovernorates: 'محافظة عراقية',
      metricPrep: 'دقيقة متوسط التجهيز',
      metricMode: 'استلام وتوصيل',
      langMetric: 'العربية / الإنجليزية / الكردية',
      sortLabel: 'ترتيب المخابز',
      activeOrdersCta: 'متابعة طلباتك النشطة',
    },
    sections: {
      categories: 'أقسام المخبوزات',
      allCategories: 'الكل',
      recommendedTitle: 'موصى بها لك',
      recommendedSubtitle: 'مرتبة ذكياً حسب المسافة والتقييم وسرعة التجهيز وتوفر الأصناف.',
      popularProducts: 'الأكثر طلباً الآن',
      featuredBakeries: 'المخابز المتاحة',
      storyTitle: 'وداعاً لطوابير الانتظار أمام الأفران',
      storyBody: 'صُممت منصة صمونتي لخدمة العائلات وكبار السن والطلبة والموظفين في العراق؛ اختر الوقت المناسب لك وتابع حالة تجهيز طلبك من الفرن وحتى باب المنزل.',
      activeOrders: 'طلباتك النشطة',
      recentlyViewed: 'شاهدتها مؤخراً',
      noBakeriesFound: 'لم نعثر على مخابز مطابقة لخيارات البحث الحالية.',
      resetFilters: 'إعادة ضبط البحث',
      loading: 'جاري التحميل...',
      errorTitle: 'تعذر تحميل البيانات',
      retry: 'إعادة المحاولة',
      refresh: 'تحديث',
    },
    filters: {
      openOnly: 'المفتوحة الآن',
      deliveryOnly: 'توصيل متاح',
      pickupOnly: 'استلام ذاتي',
      sortSmart: 'الترشيح الذكي',
      sortRating: 'الأعلى تقييماً',
      sortPrep: 'الأسرع تجهيزاً',
      sortDistance: 'الأقرب لك',
    },
    bakery: {
      open: 'مفتوح',
      closed: 'مغلق',
      paused: 'متوقف مؤقتاً',
      verified: 'موثق',
      demoLabel: 'تجريبي',
      prepTime: 'التجهيز',
      minutes: 'دقيقة',
      kmAway: 'كم',
      deliveryFee: 'التوصيل',
      freePickup: 'استلام مجاني',
      minOrder: 'الحد الأدنى',
      openingHours: 'ساعات العمل',
      pickupAvailable: 'استلام متاح',
      deliveryAvailable: 'توصيل متاح',
      productsTab: 'المنتجات',
      infoTab: 'معلومات المخبز',
      reviewsTab: 'التقييمات',
      addToCart: 'أضف للسلة',
      outOfStock: 'غير متوفر',
      availableQty: 'المتوفر',
      writeReview: 'أضف تقييمك',
      submitReview: 'نشر التقييم',
      reviewPlaceholder: 'شاركنا رأيك في جودة الخبز وسرعة التجهيز...',
      backToBakeries: 'العودة إلى المخابز',
      reasonClosest: 'الأقرب لموقعك',
      reasonTopRated: 'تقييم ممتاز',
      reasonFastPrep: 'تجهيز سريع',
      reasonGoodValue: 'أسعار مناسبة',
      reasonHighStock: 'توفّر عالٍ',
      reasonDelivers: 'يوفر التوصيل',
      decreaseQty: 'تقليل الكمية',
      increaseQty: 'زيادة الكمية',
      rateStars: 'تقييم من 5 نجوم',
      holidays: 'العطل',
      deliveryZones: 'مناطق التوصيل',
      noReviewsYet: 'لا توجد تقييمات بعد. كن أول من يشارك تجربته.',
    },
    cart: {
      title: 'سلة الطلب',
      emptyTitle: 'سلتك فارغة حالياً',
      emptySubtitle: 'اختر مخبزاً وأضف الصمون أو الخبز أو المعجنات الطازجة للبدء.',
      browseBakeries: 'استكشف المخابز',
      singleBakeryNotice: 'كل طلب يرتبط بمخبز واحد لضمان وصوله طازجاً. هل ترغب بتفريغ السلة الحالية والبدء من هذا المخبز؟',
      clearAndAdd: 'تفريغ وإضافة المنتج',
      orderMode: 'نوع الطلب',
      immediate: 'تجهيز فوري',
      immediateDesc: 'يبدأ التجهيز بأسرع وقت بعد قبول المخبز.',
      scheduled: 'حجز مجدول',
      scheduledDesc: 'اختر التاريخ والفترة الزمنية المناسبة لك.',
      fulfillment: 'طريقة الاستلام',
      pickup: 'استلام من المخبز',
      delivery: 'توصيل للمنزل',
      selectDate: 'التاريخ',
      selectSlot: 'الأوقات المتاحة (جدولة ذكية)',
      slotOptimal: 'هادئ · موصى به',
      slotBusy: 'مزدحم',
      slotFull: 'ممتلئ',
      slotClosed: 'غير متاح',
      slotRecommended: 'وقت مثالي',
      customerName: 'الاسم الكامل',
      customerPhone: 'رقم الهاتف العراقي',
      phoneHint: 'مثال: 07701234567 أو +9647701234567',
      invalidPhone: 'يرجى إدخال رقم هاتف عراقي صحيح.',
      deliveryAddress: 'عنوان التوصيل بالتفصيل',
      notes: 'ملاحظات للمخبز',
      paymentMethod: 'طريقة الدفع',
      cashMethod: 'نقداً عند الاستلام أو التوصيل',
      electronicMethod: 'دفع إلكتروني (وضع تجريبي)',
      electronicDemoWarning: 'لا تُخصم أي مبالغ حقيقية. هذا المسار يوضح تجربة بوابة الدفع القابلة للربط لاحقاً.',
      subtotal: 'المجموع الفرعي',
      total: 'الإجمالي',
      minOrderWarning: 'الحد الأدنى لطلب التوصيل من هذا المخبز هو',
      placeOrder: 'تأكيد وإرسال الطلب',
      placing: 'جاري الإرسال...',
      remove: 'حذف',
    },
    orders: {
      title: 'الطلبات والتتبع',
      empty: 'لا توجد طلبات مسجلة بعد.',
      orderNum: 'طلب رقم',
      trackTitle: 'تتبع الطلب مباشرة',
      simulatedNotice: 'محاكاة تتبع تجريبية على الخريطة · لا تمثل سائقاً حقيقياً',
      etaLabel: 'الوقت المتوقع للوصول',
      courierLabel: 'مندوب التوصيل',
      paymentPaidDemo: 'مدفوع إلكترونياً (تجريبي)',
      paymentPending: 'الدفع عند الاستلام',
      status: {
        pending: 'بانتظار قبول المخبز',
        accepted: 'تم قبول الطلب',
        preparing: 'جاري التجهيز في الفرن',
        ready: 'الطلب جاهز',
        courier_assigned: 'تم تعيين مندوب',
        picked_up: 'استلم المندوب الطلب',
        on_the_way: 'المندوب في الطريق إليك',
        delivered: 'تم التوصيل',
        completed: 'مكتمل',
        rejected: 'مرفوض',
      },
      reportIssue: 'إرسال ملاحظة أو بلاغ',
      issueSubmitted: 'تم تسجيل بلاغك ومراجعته من الإدارة.',
      filterAll: 'الكل',
      filterActive: 'النشطة',
      filterCompleted: 'المكتملة',
      filterRejected: 'المرفوضة',
      noMatchingOrders: 'لا توجد طلبات ضمن هذه الفئة.',
      reorder: 'إعادة الطلب',
      reorderAdded: 'تمت إضافة أصناف الطلب إلى السلة',
      reorderUnavailable: 'بعض أو كل أصناف هذا الطلب غير متوفرة حالياً',
      statusUpdatedToast: 'تحديث حالة الطلب',
      rejectionReasonLabel: 'سبب الرفض',
      notesLabel: 'ملاحظاتك',
    },
    map: {
      title: 'خريطة المخابز العراقية التفاعلية',
      subtitle: 'تصفح مواقع المخابز النموذجية ومناطق التوصيل في جميع المحافظات.',
      legendBakery: 'مخبز',
      legendCustomer: 'موقعك',
      legendCourier: 'مندوب (محاكاة)',
      viewBakery: 'عرض المخبز',
      simulatedRouteNote: 'تعتمد الخريطة على OpenStreetMap؛ جميع مواقع المخابز الحالية هي مواقع نموذجية للتوضيح.',
      governorateFocus: 'تركيز الخريطة على محافظة',
      zoomIn: 'تكبير الخريطة',
      zoomOut: 'تصغير الخريطة',
      tileSourceEn: 'خريطة Esri الإنجليزية · المواقع تجريبية للعرض',
      tileSourceAr: 'خريطة OpenStreetMap العربية · المواقع تجريبية للعرض',
      tileSourceKu: 'خريطة صمونتي بأسماء المحافظات الكردية · المواقع تجريبية للعرض',
    },
    auth: {
      title: 'حسابك في صمونتي',
      subtitle: 'سجل الدخول بحساب Google أو جرّب المنصة فوراً عبر حسابات العرض التجريبية.',
      googleSignIn: 'المتابعة باستخدام Google',
      orDivider: 'أو بالبريد الإلكتروني',
      loginTab: 'دخول',
      registerTab: 'حساب جديد',
      email: 'البريد الإلكتروني',
      password: 'كلمة المرور',
      fullName: 'الاسم الكامل',
      phone: 'رقم الهاتف العراقي',
      submitLogin: 'تسجيل الدخول',
      submitRegister: 'إنشاء الحساب',
      demoHeading: 'الدخول السريع للعرض التجريبي',
      demoSub: 'استكشف جميع الأدوار فوراً دون الحاجة لربط بوابة دفع أو بيانات حقيقية:',
      demoCustomer: 'عميل (زينة الكاظمي)',
      demoOwner: 'صاحب مخبز (فرن الرشيد)',
      demoAdmin: 'مدير المنصة (صلاحية كاملة)',
      demoRoleTag: 'وضع العرض',
      close: 'إغلاق',
      prefsTitle: 'تفضيلات الحساب',
      prefsGovernorate: 'المحافظة الافتراضية',
      prefsNeighborhood: 'الحي أو المنطقة',
      prefsSave: 'حفظ التفضيلات',
      prefsSaved: 'تم تحديث تفضيلات حسابك بنجاح',
      signedInAs: 'مسجل الدخول باسم',
    },
    owner: {
      title: 'لوحة إدارة المخبز',
      restricted: 'هذه اللوحة مخصصة لأصحاب المخابز والإدارة.',
      switchToOwnerDemo: 'الدخول التجريبي كصاحب مخبز',
      overviewTab: 'نظرة عامة',
      ordersTab: 'الطلبات الواردة',
      productsTab: 'المنتجات والأسعار',
      settingsTab: 'إعدادات المخبز',
      aiTab: 'التوقعات الذكية',
      todayOrders: 'طلبات اليوم',
      pendingOrders: 'بانتظار القبول',
      preparingOrders: 'قيد التجهيز',
      readyOrders: 'جاهزة',
      completedOrders: 'مكتملة',
      dailyRevenue: 'المبيعات اليومية',
      acceptOrder: 'قبول الطلب',
      rejectOrder: 'رفض',
      advanceStatus: 'نقل للحالة التالية',
      rejectReasonPrompt: 'سبب رفض الطلب (مثال: نفاد الكمية)',
      addProduct: 'إضافة منتج',
      addCategory: 'قسم جديد',
      editProduct: 'تعديل',
      saveChanges: 'حفظ التغييرات',
      deleteProduct: 'حذف',
      productNameAr: 'الاسم بالعربية',
      productNameEn: 'الاسم بالإنجليزية',
      priceIqd: 'السعر (د.ع)',
      stockQty: 'الكمية المتاحة',
      available: 'متوفر',
      unavailable: 'غير متوفر',
      category: 'القسم',
      unitLabel: 'الوحدة',
      prepMinutes: 'مدة التجهيز (دقيقة)',
      openingHours: 'ساعات العمل (HH:MM-HH:MM)',
      deliveryFee: 'أجور التوصيل (د.ع)',
      minOrder: 'الحد الأدنى للطلب (د.ع)',
      pickupToggle: 'تفعيل الاستلام الذاتي',
      deliveryToggle: 'تفعيل التوصيل المنزلي',
      bakeryStatus: 'حالة المخبز الآن',
      aiHeading: 'التنبؤ بالطلب وتقليل الهدر',
      aiDemoBanner: 'توقعات إرشادية مبنية على بيانات عرض تجريبية ومخزونك الحالي؛ وليست سجلات مبيعات فعلية.',
      aiPeakHours: 'ساعات الذروة المتوقعة',
      aiStockoutRisk: 'احتمال نفاد مبكر',
      aiSurplusRisk: 'فائض محتمل',
      aiBalanced: 'مخزون متوازن',
      aiPredicted: 'الطلب المتوقع',
      aiRecommendedBake: 'الكمية المقترح خبزها',
      aiRunGemini: 'توليد توصيات تشغيلية بالذكاء الاصطناعي',
      aiGenerating: 'جاري التحليل...',
      savedNotice: 'تم الحفظ بنجاح',
      productCol: 'المنتج',
      productNameKu: 'الاسم بالكردية',
      registerBakeryTab: 'تسجيل مخبز جديد',
      registerBakeryTitle: 'إضافة فرع أو مخبز جديد',
      registerBakeryNotice: 'يدخل المخبز الجديد إلى قائمة مراجعة الإدارة قبل ظهوره للعملاء.',
      bakeryNameAr: 'اسم المخبز بالعربية',
      bakeryNameEn: 'اسم المخبز بالإنجليزية',
      bakeryNameKu: 'اسم المخبز بالكردية',
      cityLabel: 'المدينة',
      neighborhoodLabel: 'الحي / المنطقة',
      governorateLabel: 'المحافظة',
      registerBakeryBtn: 'إرسال طلب تسجيل المخبز',
      registerBakerySuccess: 'تم تسجيل المخبز بنجاح وهو الآن قيد مراجعة الإدارة.',
      assignCourierPlaceholder: 'اسم مندوب التوصيل (اختياري)',
      prepEstimateLabel: 'التجهيز (د)',
      rejectReasonPlaceholder: 'اكتب سبب الرفض...',
      cancel: 'إلغاء',
      confirmReject: 'تأكيد الرفض',
      editTitle: 'تعديل المنتج',
      emptyOrders: 'لا توجد طلبات واردة لهذا المخبز حالياً.',
    },
    admin: {
      title: 'لوحة إدارة المنصة',
      restricted: 'الوصول مقتصر على مسؤولي منصة صمونتي فقط.',
      switchToAdminDemo: 'الدخول التجريبي كمدير منصة',
      overviewTab: 'المؤشرات',
      bakeriesTab: 'المخابز والموافقات',
      governoratesTab: 'المحافظات (18)',
      complaintsTab: 'البلاغات والشكاوى',
      auditTab: 'سجل التدقيق',
      totalUsers: 'المستخدمون',
      totalBakeries: 'المخابز المسجلة',
      pendingApprovals: 'بانتظار الموافقة',
      totalOrders: 'إجمالي الطلبات',
      grossVolume: 'حجم المبيعات',
      approve: 'موافقة',
      reject: 'رفض',
      verify: 'توثيق',
      unverify: 'إلغاء التوثيق',
      verified: 'موثق',
      pending: 'قيد المراجعة',
      approved: 'معتمد',
      rejected: 'مرفوض',
      active: 'مفعّلة',
      inactive: 'معطلة',
      baseDeliveryFee: 'أجرة التوصيل الأساسية',
      resolveComplaint: 'إغلاق البلاغ',
      inReview: 'قيد المتابعة',
      open: 'مفتوح',
      resolved: 'تمت المعالجة',
      addPlatformCategory: 'إضافة قسم للمنصة',
      searchPlaceholder: 'بحث في السجلات...',
      usersTab: 'المستخدمون',
      ordersTab: 'الطلبات',
      categoriesTab: 'الأقسام',
      catNameAr: 'الاسم بالعربية',
      catNameEn: 'الاسم بالإنجليزية',
      catNameKu: 'الاسم بالكردية',
      catAdded: 'تمت إضافة القسم الجديد بنجاح',
      saveFee: 'حفظ الأجرة',
      feeSaved: 'تم تحديث أجرة التوصيل للمحافظة',
      auditAction: 'الإجراء',
      auditActor: 'المُنفّذ',
      auditTarget: 'الهدف',
      auditDetails: 'التفاصيل',
      colEmail: 'البريد الإلكتروني',
      colRole: 'الصلاحية',
      colGovernorate: 'المحافظة',
      colOrder: 'الطلب',
      colBakery: 'المخبز',
      colStatus: 'الحالة',
      colAmount: 'المبلغ',
      allBakeriesHeading: 'جميع المخابز المسجلة',
      noComplaints: 'لا توجد بلاغات مسجلة حالياً.',
    },
    pageTitle: 'صمونتي — خبزك ومخبوزاتك، أقرب وأسهل',
    footer: {
      copyright: '© 2026 صمونتي · جميع الحقوق محفوظة.',
      mission: 'منظومة رقمية عراقية تربط العملاء بالمخابز والأفران المحلية بسهولة وموثوقية.',
      demoDisclaimer: 'ملاحظة: المخابز والأسعار وعمليات الدفع الإلكتروني وتتبع المندوبين المعروضة هي بيانات تجريبية للعرض فقط.',
      privacy: 'سياسة الخصوصية',
      terms: 'الشروط والأحكام',
    },
  },
  en: {
    brandName: 'SAMOONTI',
    tagline: 'Your Bakery. Your Time. Your Way.',
    subTagline: 'Fresh Iraqi bread & pastries, closer and simpler.',
    demoNotice: 'Demo Explorer · Sample bakeries, payments & courier tracking are clearly labeled for demonstration',
    nav: {
      discover: 'Bakeries',
      map: 'Map',
      orders: 'Orders',
      owner: 'Bakery Portal',
      ownerShort: 'Bakery',
      admin: 'Admin',
      cart: 'Cart',
      signIn: 'Sign in',
      account: 'Account',
      signOut: 'Sign out',
      navAriaPrimary: 'Primary navigation',
      navAriaMobile: 'Mobile navigation',
      langSelectLabel: 'Change language',
    },
    hero: {
      eyebrow: 'Iraq Nationwide Bakery Marketplace',
      title: 'Fresh samoon and tannour bread, ready when you are.',
      subtitle: 'Discover local bakeries across all 18 Iraqi governorates, reserve ahead for zero queue time, or schedule home delivery straight from the oven.',
      searchPlaceholder: 'Search bakery, neighborhood, samoon, or tannour...',
      allGovernorates: 'All Governorates',
      exploreBtn: 'Explore bakeries',
      mapBtn: 'Interactive map',
      metricBakeries: 'Demo bakeries',
      metricGovernorates: 'Iraqi governorates',
      metricPrep: 'min avg prep',
      metricMode: 'Pickup & delivery',
      langMetric: 'Arabic / English / Kurdish',
      sortLabel: 'Sort bakeries',
      activeOrdersCta: 'View active orders',
    },
    sections: {
      categories: 'Bakery Categories',
      allCategories: 'All',
      recommendedTitle: 'Smart recommendations',
      recommendedSubtitle: 'Ranked by distance, rating, preparation speed, pricing, and stock availability.',
      popularProducts: 'Popular right now',
      featuredBakeries: 'Available bakeries',
      storyTitle: 'Built to end long waits outside the oven',
      storyBody: 'SAMOONTI serves families, seniors, workers, and students across Iraq. Choose immediate baking or reserve an off-peak pickup slot, then track every step.',
      activeOrders: 'Active orders',
      recentlyViewed: 'Recently viewed',
      noBakeriesFound: 'No bakeries match your current filters.',
      resetFilters: 'Reset filters',
      loading: 'Loading...',
      errorTitle: 'Could not load data',
      retry: 'Try again',
      refresh: 'Refresh',
    },
    filters: {
      openOnly: 'Open now',
      deliveryOnly: 'Delivery',
      pickupOnly: 'Pickup',
      sortSmart: 'Smart rank',
      sortRating: 'Top rated',
      sortPrep: 'Fastest prep',
      sortDistance: 'Closest',
    },
    bakery: {
      open: 'Open',
      closed: 'Closed',
      paused: 'Paused',
      verified: 'Verified',
      demoLabel: 'Demo',
      prepTime: 'Prep',
      minutes: 'min',
      kmAway: 'km',
      deliveryFee: 'Delivery',
      freePickup: 'Free pickup',
      minOrder: 'Min order',
      openingHours: 'Hours',
      pickupAvailable: 'Pickup available',
      deliveryAvailable: 'Delivery available',
      productsTab: 'Products',
      infoTab: 'Details',
      reviewsTab: 'Reviews',
      addToCart: 'Add to cart',
      outOfStock: 'Out of stock',
      availableQty: 'In stock',
      writeReview: 'Write a review',
      submitReview: 'Post review',
      reviewPlaceholder: 'Share feedback on bread freshness and prep time...',
      backToBakeries: 'All bakeries',
      reasonClosest: 'Closest to you',
      reasonTopRated: 'Top rated',
      reasonFastPrep: 'Fast prep',
      reasonGoodValue: 'Good value',
      reasonHighStock: 'Well stocked',
      reasonDelivers: 'Delivers to area',
      decreaseQty: 'Decrease quantity',
      increaseQty: 'Increase quantity',
      rateStars: 'Rate out of 5 stars',
      holidays: 'Holidays',
      deliveryZones: 'Delivery zones',
      noReviewsYet: 'No reviews yet. Be the first to share your experience.',
    },
    cart: {
      title: 'Your Order',
      emptyTitle: 'Your cart is empty',
      emptySubtitle: 'Pick a bakery and add fresh Iraqi samoon, bread, or pastries to begin.',
      browseBakeries: 'Browse bakeries',
      singleBakeryNotice: 'Each order belongs to one bakery so items arrive oven-fresh. Clear your cart to switch bakeries?',
      clearAndAdd: 'Clear & add item',
      orderMode: 'Order mode',
      immediate: 'Prepare now',
      immediateDesc: 'Baked as soon as the bakery accepts.',
      scheduled: 'Schedule ahead',
      scheduledDesc: 'Reserve a future date and open time slot.',
      fulfillment: 'Fulfillment',
      pickup: 'Bakery pickup',
      delivery: 'Home delivery',
      selectDate: 'Date',
      selectSlot: 'Available slots (smart scheduling)',
      slotOptimal: 'Quiet · Optimal',
      slotBusy: 'Busy',
      slotFull: 'Full',
      slotClosed: 'Unavailable',
      slotRecommended: 'Best slot',
      customerName: 'Full name',
      customerPhone: 'Iraqi phone number',
      phoneHint: 'Example: 07701234567 or +9647701234567',
      invalidPhone: 'Enter a valid Iraqi mobile number.',
      deliveryAddress: 'Delivery address',
      notes: 'Notes for bakery',
      paymentMethod: 'Payment method',
      cashMethod: 'Cash on pickup or delivery',
      electronicMethod: 'Electronic payment (Demo flow)',
      electronicDemoWarning: 'No real card or money is charged. This demonstrates our extensible gateway architecture.',
      subtotal: 'Subtotal',
      total: 'Total',
      minOrderWarning: 'Minimum delivery order for this bakery is',
      placeOrder: 'Confirm order',
      placing: 'Submitting...',
      remove: 'Remove',
    },
    orders: {
      title: 'Orders & Tracking',
      empty: 'No orders placed yet.',
      orderNum: 'Order',
      trackTitle: 'Live order status',
      simulatedNotice: 'Simulated courier tracking on map · Not a real live GPS vehicle',
      etaLabel: 'Estimated arrival',
      courierLabel: 'Courier',
      paymentPaidDemo: 'Electronic (Demo paid)',
      paymentPending: 'Cash due on handoff',
      status: {
        pending: 'Awaiting bakery acceptance',
        accepted: 'Accepted',
        preparing: 'Baking in oven',
        ready: 'Ready for pickup / dispatch',
        courier_assigned: 'Courier assigned',
        picked_up: 'Courier picked up',
        on_the_way: 'On the way',
        delivered: 'Delivered',
        completed: 'Completed',
        rejected: 'Rejected',
      },
      reportIssue: 'Report an issue',
      issueSubmitted: 'Your report has been recorded for admin review.',
      filterAll: 'All',
      filterActive: 'Active',
      filterCompleted: 'Completed',
      filterRejected: 'Rejected',
      noMatchingOrders: 'No orders match this filter.',
      reorder: 'Reorder',
      reorderAdded: 'Order items added to your cart',
      reorderUnavailable: 'These items are currently unavailable',
      statusUpdatedToast: 'Order status updated',
      rejectionReasonLabel: 'Rejection reason',
      notesLabel: 'Notes',
    },
    map: {
      title: 'Interactive Iraq Bakery Map',
      subtitle: 'Explore demo bakery locations and delivery zones across Iraqi governorates.',
      legendBakery: 'Bakery',
      legendCustomer: 'Your location',
      legendCourier: 'Courier (simulated)',
      viewBakery: 'View bakery',
      simulatedRouteNote: 'Powered by OpenStreetMap tiles. Displayed bakery pins represent demonstration data.',
      governorateFocus: 'Focus governorate',
      zoomIn: 'Zoom in',
      zoomOut: 'Zoom out',
      tileSourceEn: 'Esri English map tiles · Displayed bakery pins are demo data',
      tileSourceAr: 'OpenStreetMap Arabic map tiles · Displayed bakery pins are demo data',
      tileSourceKu: 'SAMOONTI Kurdish governorate labels · Displayed bakery pins are demo data',
    },
    auth: {
      title: 'Sign in to SAMOONTI',
      subtitle: 'Continue with Google or explore every role immediately using demonstration accounts.',
      googleSignIn: 'Continue with Google',
      orDivider: 'or email',
      loginTab: 'Sign in',
      registerTab: 'Create account',
      email: 'Email address',
      password: 'Password',
      fullName: 'Full name',
      phone: 'Iraqi phone number',
      submitLogin: 'Sign in',
      submitRegister: 'Create account',
      demoHeading: 'Quick demo explorer',
      demoSub: 'Test all interconnected roles without external payment credentials:',
      demoCustomer: 'Customer (Zaina Al-Kadhimi)',
      demoOwner: 'Bakery Owner (Al-Rasheed)',
      demoAdmin: 'Platform Admin (Full access)',
      demoRoleTag: 'Demo mode',
      close: 'Close',
      prefsTitle: 'Account preferences',
      prefsGovernorate: 'Default governorate',
      prefsNeighborhood: 'Neighborhood / District',
      prefsSave: 'Save preferences',
      prefsSaved: 'Account preferences updated',
      signedInAs: 'Signed in as',
    },
    owner: {
      title: 'Bakery Owner Dashboard',
      restricted: 'This workspace is reserved for bakery owners and admins.',
      switchToOwnerDemo: 'Enter owner demo mode',
      overviewTab: 'Overview',
      ordersTab: 'Orders',
      productsTab: 'Products & Pricing',
      settingsTab: 'Bakery Settings',
      aiTab: 'AI Forecasts',
      todayOrders: 'Today’s orders',
      pendingOrders: 'Pending',
      preparingOrders: 'Preparing',
      readyOrders: 'Ready',
      completedOrders: 'Completed',
      dailyRevenue: 'Daily revenue',
      acceptOrder: 'Accept',
      rejectOrder: 'Reject',
      advanceStatus: 'Advance status',
      rejectReasonPrompt: 'Rejection reason (e.g. out of dough)',
      addProduct: 'Add product',
      addCategory: 'New category',
      editProduct: 'Edit',
      saveChanges: 'Save changes',
      deleteProduct: 'Delete',
      productNameAr: 'Arabic name',
      productNameEn: 'English name',
      priceIqd: 'Price (IQD)',
      stockQty: 'Stock qty',
      available: 'Available',
      unavailable: 'Unavailable',
      category: 'Category',
      unitLabel: 'Unit',
      prepMinutes: 'Prep time (min)',
      openingHours: 'Opening hours (HH:MM-HH:MM)',
      deliveryFee: 'Delivery fee (IQD)',
      minOrder: 'Min order (IQD)',
      pickupToggle: 'Enable pickup',
      deliveryToggle: 'Enable delivery',
      bakeryStatus: 'Current status',
      aiHeading: 'Demand Forecasting & Waste Reduction',
      aiDemoBanner: 'Directional projections computed from demonstration order datasets and live stock levels.',
      aiPeakHours: 'Predicted peak windows',
      aiStockoutRisk: 'Stockout risk',
      aiSurplusRisk: 'Surplus risk',
      aiBalanced: 'Balanced',
      aiPredicted: 'Forecast demand',
      aiRecommendedBake: 'Recommended bake',
      aiRunGemini: 'Generate AI operations brief',
      aiGenerating: 'Analyzing...',
      savedNotice: 'Saved successfully',
      productCol: 'Product',
      productNameKu: 'Kurdish name',
      registerBakeryTab: 'Register Bakery',
      registerBakeryTitle: 'Register a new bakery branch',
      registerBakeryNotice: 'New bakeries enter the admin review queue before becoming visible to customers.',
      bakeryNameAr: 'Bakery name (Arabic)',
      bakeryNameEn: 'Bakery name (English)',
      bakeryNameKu: 'Bakery name (Kurdish)',
      cityLabel: 'City',
      neighborhoodLabel: 'Neighborhood / District',
      governorateLabel: 'Governorate',
      registerBakeryBtn: 'Submit bakery registration',
      registerBakerySuccess: 'Bakery submitted and is now awaiting admin approval.',
      assignCourierPlaceholder: 'Courier name (optional)',
      prepEstimateLabel: 'Prep (min)',
      rejectReasonPlaceholder: 'Enter rejection reason...',
      cancel: 'Cancel',
      confirmReject: 'Confirm reject',
      editTitle: 'Edit product',
      emptyOrders: 'No incoming orders for this bakery yet.',
    },
    admin: {
      title: 'Platform Administration',
      restricted: 'Restricted to authorized SAMOONTI administrators.',
      switchToAdminDemo: 'Enter admin demo mode',
      overviewTab: 'Overview',
      bakeriesTab: 'Bakeries & Approvals',
      governoratesTab: 'Governorates (18)',
      complaintsTab: 'Complaints',
      auditTab: 'Audit Log',
      totalUsers: 'Users',
      totalBakeries: 'Bakeries',
      pendingApprovals: 'Pending review',
      totalOrders: 'Orders',
      grossVolume: 'Order volume',
      approve: 'Approve',
      reject: 'Reject',
      verify: 'Verify',
      unverify: 'Unverify',
      verified: 'Verified',
      pending: 'Pending',
      approved: 'Approved',
      rejected: 'Rejected',
      active: 'Active',
      inactive: 'Inactive',
      baseDeliveryFee: 'Base delivery fee',
      resolveComplaint: 'Resolve',
      inReview: 'In review',
      open: 'Open',
      resolved: 'Resolved',
      addPlatformCategory: 'Add category',
      searchPlaceholder: 'Search records...',
      usersTab: 'Users',
      ordersTab: 'Orders',
      categoriesTab: 'Categories',
      catNameAr: 'Name (Arabic)',
      catNameEn: 'Name (English)',
      catNameKu: 'Name (Kurdish)',
      catAdded: 'New platform category added',
      saveFee: 'Save fee',
      feeSaved: 'Governorate delivery fee updated',
      auditAction: 'Action',
      auditActor: 'Actor',
      auditTarget: 'Target',
      auditDetails: 'Details',
      colEmail: 'Email',
      colRole: 'Role',
      colGovernorate: 'Governorate',
      colOrder: 'Order',
      colBakery: 'Bakery',
      colStatus: 'Status',
      colAmount: 'Amount',
      allBakeriesHeading: 'All registered bakeries',
      noComplaints: 'No complaints recorded yet.',
    },
    pageTitle: 'SAMOONTI — Your Bakery. Your Time. Your Way.',
    footer: {
      copyright: '© 2026 SAMOONTI · All rights reserved.',
      mission: 'A nationwide Iraqi platform connecting households with trusted local bakeries and stone ovens.',
      demoDisclaimer: 'Disclaimer: Listed bakeries, prices, electronic payment flows, and courier routes represent demonstration data.',
      privacy: 'Privacy Policy',
      terms: 'Terms & Conditions',
    },
  },
  ku: {
    brandName: 'سەموونتی',
    tagline: 'نان و هەویرکاریت، نزیکتر و ئاسانتر.',
    subTagline: 'نانەواخانەکەت. کاتەکەت. شێوازەکەت.',
    demoNotice: 'دۆخی تاقیکردنەوە · هەموو نانەواخانە و پارەدان و شوێنکەوتنەکان نموونەیین',
    nav: {
      discover: 'نانەواخانەکان',
      map: 'نەخشە',
      orders: 'داواکاریەکانم',
      owner: 'داشبۆردی نانەواخانە',
      ownerShort: 'داشبۆرد',
      admin: 'بەڕێوەبردن',
      cart: 'سەبەتە',
      signIn: 'چوونەژوورەوە',
      account: 'هەژمار',
      signOut: 'دەرچوون',
      navAriaPrimary: 'گەڕانی سەرەکی',
      navAriaMobile: 'گەڕانی مۆبایل',
      langSelectLabel: 'گۆڕینی زمان',
    },
    hero: {
      eyebrow: 'سەکۆی نیشتمانیی نانەواخانەکانی عێراق',
      title: 'سەموون و نانی تازەت، لە کاتی خۆتدا بەبێ چاوەڕوانی.',
      subtitle: 'نانەواخانە و فڕنە نزیکەکان بدۆزەرەوە لە هەموو ١٨ پارێزگاکەی عێراق و هەرێمی کوردستان، پێشوەختە حجز بکە یان داوای گەیاندن بکە.',
      searchPlaceholder: 'گەڕان بۆ نانەواخانە، گەڕەک، سەموون یان نانی تەنوور...',
      allGovernorates: 'هەموو پارێزگاکان',
      exploreBtn: 'بینینی نانەواخانەکان',
      mapBtn: 'نەخشەی کارلێککار',
      metricBakeries: 'نانەواخانەی نموونەیی',
      metricGovernorates: 'پارێزگای عێراق',
      metricPrep: 'خولەک ناوەندی ئامادەکردن',
      metricMode: 'وەرگرتن و گەیاندن',
      langMetric: 'کوردی / عەرەبی / ئینگلیزی',
      sortLabel: 'ڕیزکردنی نانەواخانەکان',
      activeOrdersCta: 'بینینی داواکاریە چالاکەکان',
    },
    sections: {
      categories: 'بەشەکانی نانەواخانە',
      allCategories: 'هەمووی',
      recommendedTitle: 'پێشنیارکراو بۆ تۆ',
      recommendedSubtitle: 'ڕیزبەندکراوە بەپێی دووری، هەڵسەنگاندن، خێرایی ئامادەکردن و بەردەستبوون.',
      popularProducts: 'زۆرترین داواکاری ئێستا',
      featuredBakeries: 'نانەواخانە بەردەستەکان',
      storyTitle: 'کۆتایی بە ڕیزە درێژەکانی بەردەم فڕن',
      storyBody: 'سەموونتی بۆ خزمەتکردنی خێزان و بەتەمەنەکان و قوتابیان و کرێکاران دروستکراوە. کاتی گونجاو هەڵبژێرە و هەنگاو بە هەنگاو چاودێری داواکارییەکەت بکە.',
      activeOrders: 'داواکاریە چالاکەکان',
      recentlyViewed: 'دواتر بینراون',
      noBakeriesFound: 'هیچ نانەواخانەیەک نەدۆزرایەوە بەم فلتەرانە.',
      resetFilters: 'سڕینەوەی فلتەرەکان',
      loading: 'چاوەڕوان بە...',
      errorTitle: 'هەڵە لە هێنانی زانیاری',
      retry: 'دووبارە هەوڵدانەوە',
      refresh: 'نوێکردنەوە',
    },
    filters: {
      openOnly: 'ئێستا کراوەیە',
      deliveryOnly: 'گەیاندن هەیە',
      pickupOnly: 'وەرگرتن لە فڕن',
      sortSmart: 'ڕیزبەندیی زیرەک',
      sortRating: 'باشترین هەڵسەنگاندن',
      sortPrep: 'خێراترین ئامادەکردن',
      sortDistance: 'نزیکترین',
    },
    bakery: {
      open: 'کراوەیە',
      closed: 'داخراوە',
      paused: 'وەستێنراوە',
      verified: 'پشتڕاستکراوە',
      demoLabel: 'نموونەیی',
      prepTime: 'ئامادەکردن',
      minutes: 'خولەک',
      kmAway: 'کم',
      deliveryFee: 'گەیاندن',
      freePickup: 'وەرگرتنی خۆڕایی',
      minOrder: 'کەمترین داواکاری',
      openingHours: 'کاتی کارکردن',
      pickupAvailable: 'وەرگرتن بەردەستە',
      deliveryAvailable: 'گەیاندن بەردەستە',
      productsTab: 'بەرهەمەکان',
      infoTab: 'زانیاری',
      reviewsTab: 'هەڵسەنگاندنەکان',
      addToCart: 'زیادکردن بۆ سەبەتە',
      outOfStock: 'نەماوە',
      availableQty: 'بەردەستە',
      writeReview: 'هەڵسەنگاندن بنووسە',
      submitReview: 'ناردنی هەڵسەنگاندن',
      reviewPlaceholder: 'ڕای خۆت لەسەر تازەیی نان و خزمەتگوزاری بنووسە...',
      backToBakeries: 'گەڕانەوە',
      reasonClosest: 'نزیکترینە',
      reasonTopRated: 'هەڵسەنگاندنی بەرز',
      reasonFastPrep: 'ئامادەکردنی خێرا',
      reasonGoodValue: 'نرخی گونجاو',
      reasonHighStock: 'بەردەستبوونی باش',
      reasonDelivers: 'گەیاندنی هەیە',
      decreaseQty: 'کەمکردنەوەی بڕ',
      increaseQty: 'زیادکردنی بڕ',
      rateStars: 'هەڵسەنگاندن لە ٥ ئەستێرە',
      holidays: 'پشووەکان',
      deliveryZones: 'ناوچەکانی گەیاندن',
      noReviewsYet: 'هێشتا هیچ هەڵسەنگاندنێک نییە. ببە بە یەکەم کەس.',
    },
    cart: {
      title: 'سەبەتەی داواکاری',
      emptyTitle: 'سەبەتەکەت بەتاڵە',
      emptySubtitle: 'نانەواخانەیەک هەڵبژێرە و سەموون یان نان زیاد بکە.',
      browseBakeries: 'بینینی نانەواخانەکان',
      singleBakeryNotice: 'هەر داواکارییەک تەنها بۆ یەک نانەواخانەیە. دەتەوێت سەبەتەکە بەتاڵ بکەیتەوە؟',
      clearAndAdd: 'بەتاڵکردن و زیادکردن',
      orderMode: 'جۆری داواکاری',
      immediate: 'ئامادەکردنی دەستبەجێ',
      immediateDesc: 'لە خێراترین کاتدا دەست بە ئامادەکردن دەکرێت.',
      scheduled: 'حجزی کاتی دیاریکراو',
      scheduledDesc: 'ڕۆژ و کاتی گونجاوی خۆت هەڵبژێرە.',
      fulfillment: 'شێوازی وەرگرتن',
      pickup: 'وەرگرتن لە نانەواخانە',
      delivery: 'گەیاندن بۆ ماڵەوە',
      selectDate: 'بەروار',
      selectSlot: 'کاتە بەردەستەکان',
      slotOptimal: 'ئارام · پێشنیارکراو',
      slotBusy: 'قەرەباڵغ',
      slotFull: 'پڕە',
      slotClosed: 'بەردەست نییە',
      slotRecommended: 'باشترین کات',
      customerName: 'ناوی تەواو',
      customerPhone: 'ژمارەی مۆبایلی عێراقی',
      phoneHint: 'نموونە: 07501234567 یان +9647501234567',
      invalidPhone: 'تکایە ژمارەیەکی دروستی عێراقی بنووسە.',
      deliveryAddress: 'ناونیشانی گەیاندن',
      notes: 'تێبینی بۆ نانەواخانە',
      paymentMethod: 'شێوازی پارەدان',
      cashMethod: 'کاش لە کاتی وەرگرتن',
      electronicMethod: 'پارەدانی ئەلیکترۆنی (نموونەیی)',
      electronicDemoWarning: 'هیچ بڕە پارەیەکی ڕاستەقینە وەرناگیرێت، تەنها بۆ تاقیکردنەوەیە.',
      subtotal: 'کۆی بەرهەمەکان',
      total: 'کۆی گشتی',
      minOrderWarning: 'کەمترین بڕی داواکاری بۆ گەیاندن بریتییە لە',
      placeOrder: 'تەواوکردنی داواکاری',
      placing: 'لە ناردندایە...',
      remove: 'لابردن',
    },
    orders: {
      title: 'داواکاری و شوێنکەوتن',
      empty: 'هیچ داواکارییەک تۆمار نەکراوە.',
      orderNum: 'داواکاری',
      trackTitle: 'شوێنکەوتنی داواکاری',
      simulatedNotice: 'شوێنکەوتنی نموونەیی لەسەر نەخشە · ئۆتۆمبێلی ڕاستەقینە نییە',
      etaLabel: 'کاتی گەیشتن',
      courierLabel: 'گەیەنەر',
      paymentPaidDemo: 'پارەدراوە (نموونەیی)',
      paymentPending: 'پارەدان لە کاتی وەرگرتن',
      status: {
        pending: 'چاوەڕێی قبووڵکردن',
        accepted: 'قبووڵکرا',
        preparing: 'لە فڕندایە',
        ready: 'ئامادەیە',
        courier_assigned: 'گەیەنەر دیاریکرا',
        picked_up: 'گەیەنەر وەریگرت',
        on_the_way: 'لە ڕێگادایە',
        delivered: 'گەیەنرا',
        completed: 'تەواوبوو',
        rejected: 'ڕەتکرایەوە',
      },
      reportIssue: 'ناردنی سکاڵا یان تێبینی',
      issueSubmitted: 'سکاڵاکەت تۆمار کرا بۆ بەڕێوەبەر.',
      filterAll: 'هەمووی',
      filterActive: 'چالاک',
      filterCompleted: 'تەواوبوو',
      filterRejected: 'ڕەتکراوە',
      noMatchingOrders: 'هیچ داواکارییەک لەم بەشەدا نییە.',
      reorder: 'دووبارە داواکردنەوە',
      reorderAdded: 'بەرهەمەکانی داواکاری بۆ سەبەتە زیادکران',
      reorderUnavailable: 'ئەم بەرهەمانە ئێستا بەردەست نین',
      statusUpdatedToast: 'نوێکردنەوەی دۆخی داواکاری',
      rejectionReasonLabel: 'هۆکاری ڕەتکردنەوە',
      notesLabel: 'تێبینییەکانت',
    },
    map: {
      title: 'نەخشەی کارلێککاری نانەواخانەکانی عێراق',
      subtitle: 'شوێنی نانەواخانە نموونەییەکان لە پارێزگاکانی عێراق و هەرێمی کوردستان ببینە.',
      legendBakery: 'نانەواخانە',
      legendCustomer: 'شوێنەکەت',
      legendCourier: 'گەیەنەر (نموونەیی)',
      viewBakery: 'بینینی نانەواخانە',
      simulatedRouteNote: 'نەخشەکە بە OpenStreetMap کاردەکات و شوێنەکان نموونەیین.',
      governorateFocus: 'پارێزگا هەڵبژێرە',
      zoomIn: 'گەورەکردنی نەخشە',
      zoomOut: 'بچووککردنەوەی نەخشە',
      tileSourceEn: 'نەخشەی ئینگلیزی Esri · شوێنەکان نموونەیین',
      tileSourceAr: 'نەخشەی عەرەبی OpenStreetMap · شوێنەکان نموونەیین',
      tileSourceKu: 'نەخشەی سەموونتی بە ناوی کوردی پارێزگاکان · شوێنەکان نموونەیین',
    },
    auth: {
      title: 'چوونەژوورەوە بۆ سەموونتی',
      subtitle: 'بە Google بچۆ ژوورەوە یان بە هەژمارە تاقیکارییەکان هەموو بەشەکان ببینە.',
      googleSignIn: 'بەردەوامبوون بە Google',
      orDivider: 'یان بە ئیمەیڵ',
      loginTab: 'چوونەژوورەوە',
      registerTab: 'هەژماری نوێ',
      email: 'ئیمەیڵ',
      password: 'وشەی نهێنی',
      fullName: 'ناوی تەواو',
      phone: 'ژمارەی مۆبایل',
      submitLogin: 'چوونەژوورەوە',
      submitRegister: 'دروستکردنی هەژمار',
      demoHeading: 'تاقیکردنەوەی خێرا',
      demoSub: 'هەموو ڕۆڵەکان تاقی بکەرەوە بەبێ پێویستی بە کارتی بانکی:',
      demoCustomer: 'کڕیار (زەینە)',
      demoOwner: 'خاوەن نانەواخانە (ڕەشید)',
      demoAdmin: 'بەڕێوەبەری سەکۆ',
      demoRoleTag: 'نموونەیی',
      close: 'داخستن',
      prefsTitle: 'ڕێکخستنەکانی هەژمار',
      prefsGovernorate: 'پارێزگای بنەڕەتی',
      prefsNeighborhood: 'گەڕەک / ناوچە',
      prefsSave: 'پاشەکەوتکردن',
      prefsSaved: 'ڕێکخستنەکانی هەژمارەکەت نوێکرایەوە',
      signedInAs: 'چوویتە ژوورەوە وەک',
    },
    owner: {
      title: 'داشبۆردی خاوەن نانەواخانە',
      restricted: 'ئەم بەشە تایبەتە بە خاوەن نانەواخانەکان و بەڕێوەبەران.',
      switchToOwnerDemo: 'چوونەژوورەوەی نموونەیی خاوەن نانەواخانە',
      overviewTab: 'پوختە',
      ordersTab: 'داواکاریەکان',
      productsTab: 'بەرهەم و نرخ',
      settingsTab: 'ڕێکخستنەکان',
      aiTab: 'پێشبینی زیرەک',
      todayOrders: 'داواکاریەکانی ئەمڕۆ',
      pendingOrders: 'چاوەڕێکراو',
      preparingOrders: 'لە ئامادەکردندایە',
      readyOrders: 'ئامادە',
      completedOrders: 'تەواوبوو',
      dailyRevenue: 'داهاتی ڕۆژانە',
      acceptOrder: 'قبووڵکردن',
      rejectOrder: 'ڕەتکردنەوە',
      advanceStatus: 'هەنگاوی دواتر',
      rejectReasonPrompt: 'هۆکاری ڕەتکردنەوە',
      addProduct: 'زیادکردنی بەرهەم',
      addCategory: 'بەشی نوێ',
      editProduct: 'دەستکاری',
      saveChanges: 'پاشەکەوتکردن',
      deleteProduct: 'سڕینەوە',
      productNameAr: 'ناوی عەرەبی',
      productNameEn: 'ناوی ئینگلیزی',
      priceIqd: 'نرخ (د.ع)',
      stockQty: 'بڕی بەردەست',
      available: 'بەردەستە',
      unavailable: 'نەماوە',
      category: 'بەش',
      unitLabel: 'یەکە',
      prepMinutes: 'کاتی ئامادەکردن (خولەک)',
      openingHours: 'کاتی کارکردن',
      deliveryFee: 'کرێی گەیاندن (د.ع)',
      minOrder: 'کەمترین داواکاری (د.ع)',
      pickupToggle: 'چالاککردنی وەرگرتن',
      deliveryToggle: 'چالاککردنی گەیاندن',
      bakeryStatus: 'بارودۆخی نانەواخانە',
      aiHeading: 'پێشبینی خواست و کەمکردنەوەی بەفیڕۆدان',
      aiDemoBanner: 'پێشنیارەکان لەسەر بنەمای داتای نموونەیی و کۆگای ئێستا دروستکراون.',
      aiPeakHours: 'کاتە قەرەباڵغەکان',
      aiStockoutRisk: 'مەترسی نەمان',
      aiSurplusRisk: 'مەترسی زیادە',
      aiBalanced: 'هاوسەنگ',
      aiPredicted: 'خواستی پێشبینیکراو',
      aiRecommendedBake: 'پێشنیاری برژاندن',
      aiRunGemini: 'وەرگرتنی پێشنیاری زیرەک',
      aiGenerating: 'لە شیکردنەوەدایە...',
      savedNotice: 'پاشەکەوت کرا',
      productCol: 'بەرهەم',
      productNameKu: 'ناوی کوردی',
      registerBakeryTab: 'تۆمارکردنی نانەواخانە',
      registerBakeryTitle: 'تۆمارکردنی لق یان نانەواخانەی نوێ',
      registerBakeryNotice: 'نانەواخانە نوێیەکان پێش پیشاندان بۆ کڕیاران دەچنە لیستی پێداچوونەوەی بەڕێوەبەر.',
      bakeryNameAr: 'ناوی نانەواخانە (عەرەبی)',
      bakeryNameEn: 'ناوی نانەواخانە (ئینگلیزی)',
      bakeryNameKu: 'ناوی نانەواخانە (کوردی)',
      cityLabel: 'شار',
      neighborhoodLabel: 'گەڕەک / ناوچە',
      governorateLabel: 'پارێزگا',
      registerBakeryBtn: 'ناردنی داواکاری تۆمارکردن',
      registerBakerySuccess: 'نانەواخانەکە تۆمار کرا و ئێستا چاوەڕێی پەسەندکردنی بەڕێوەبەرە.',
      assignCourierPlaceholder: 'ناوی گەیەنەر (ئارەزوومەندانە)',
      prepEstimateLabel: 'ئامادەکردن (خ)',
      rejectReasonPlaceholder: 'هۆکاری ڕەتکردنەوە بنووسە...',
      cancel: 'هەڵوەشاندنەوە',
      confirmReject: 'دڵنیاکردنەوەی ڕەتکردنەوە',
      editTitle: 'دەستکاری بەرهەم',
      emptyOrders: 'ئێستا هیچ داواکارییەکی هاتوو نییە.',
    },
    admin: {
      title: 'بەڕێوەبردنی سەکۆ',
      restricted: 'تەنها بۆ بەڕێوەبەرانی سەموونتی ڕێگەپێدراوە.',
      switchToAdminDemo: 'چوونەژوورەوەی نموونەیی بەڕێوەبەر',
      overviewTab: 'ئامارەکان',
      bakeriesTab: 'نانەواخانەکان',
      governoratesTab: 'پارێزگاکان (١٨)',
      complaintsTab: 'سکاڵاکان',
      auditTab: 'تۆماری چالاکی',
      totalUsers: 'بەکارهێنەران',
      totalBakeries: 'نانەواخانەکان',
      pendingApprovals: 'چاوەڕێی پەسەندکردن',
      totalOrders: 'کۆی داواکاریەکان',
      grossVolume: 'قەبارەی فرۆشتن',
      approve: 'پەسەندکردن',
      reject: 'ڕەتکردنەوە',
      verify: 'پشتڕاستکردن',
      unverify: 'لابردنی پشتڕاستکردن',
      verified: 'پشتڕاستکراوە',
      pending: 'چاوەڕێ',
      approved: 'پەسەندکراو',
      rejected: 'ڕەتکراوە',
      active: 'چالاک',
      inactive: 'ناچالاک',
      baseDeliveryFee: 'کرێی بنەڕەتی گەیاندن',
      resolveComplaint: 'چارەسەرکرا',
      inReview: 'لە پێداچوونەوەدایە',
      open: 'کراوە',
      resolved: 'چارەسەرکرا',
      addPlatformCategory: 'بەشی نوێ',
      searchPlaceholder: 'گەڕان...',
      usersTab: 'بەکارهێنەران',
      ordersTab: 'داواکاریەکان',
      categoriesTab: 'بەشەکان',
      catNameAr: 'ناو (عەرەبی)',
      catNameEn: 'ناو (ئینگلیزی)',
      catNameKu: 'ناو (کوردی)',
      catAdded: 'بەشە نوێیەکە بە سەرکەوتوویی زیادکرا',
      saveFee: 'پاشەکەوت',
      feeSaved: 'کرێی گەیاندنی پارێزگا نوێکرایەوە',
      auditAction: 'کردار',
      auditActor: 'ئەنجامدەر',
      auditTarget: 'ئامانج',
      auditDetails: 'وردەکاری',
      colEmail: 'ئیمەیڵ',
      colRole: 'ڕۆڵ',
      colGovernorate: 'پارێزگا',
      colOrder: 'داواکاری',
      colBakery: 'نانەواخانە',
      colStatus: 'دۆخ',
      colAmount: 'بڕ',
      allBakeriesHeading: 'هەموو نانەواخانە تۆمارکراوەکان',
      noComplaints: 'ئێستا هیچ سکاڵایەک تۆمار نەکراوە.',
    },
    pageTitle: 'سەموونتی — نان و هەویرکاریت، نزیکتر و ئاسانتر',
    footer: {
      copyright: '© 2026 سەموونتی · هەموو مافەکان پارێزراون.',
      mission: 'سەکۆیەکی دیجیتاڵیی عێراقی بۆ بەستنەوەی کڕیاران بە نانەواخانە ناوخۆییەکان.',
      demoDisclaimer: 'تێبینی: نانەواخانەکان و نرخ و پارەدانی ئەلیکترۆنی و شوێنکەوتن تەنها نموونەی تاقیکردنەوەن.',
      privacy: 'سیاسەتی تایبەتمەندی',
      terms: 'مەرج و ڕێساکان',
    },
  },
};

export function pickLocalized(
  item: { nameAr?: string; nameEn?: string; nameKu?: string },
  lang: SupportedLang,
): string {
  if (lang === 'ar') return item.nameAr || item.nameEn || item.nameKu || '';
  if (lang === 'ku') return item.nameKu || item.nameAr || item.nameEn || '';
  return item.nameEn || item.nameAr || item.nameKu || '';
}

export function pickLocalizedDesc(
  item: { descriptionAr?: string; descriptionEn?: string; descriptionKu?: string },
  lang: SupportedLang,
): string {
  if (lang === 'ar') return item.descriptionAr || item.descriptionEn || item.descriptionKu || '';
  if (lang === 'ku') return item.descriptionKu || item.descriptionAr || item.descriptionEn || '';
  return item.descriptionEn || item.descriptionAr || item.descriptionKu || '';
}

export function pickLocalizedAddress(
  item: { addressAr?: string; addressEn?: string; addressKu?: string },
  lang: SupportedLang,
): string {
  if (lang === 'ar') return item.addressAr || item.addressEn || item.addressKu || '';
  if (lang === 'ku') return item.addressKu || item.addressAr || item.addressEn || '';
  return item.addressEn || item.addressAr || item.addressKu || '';
}
