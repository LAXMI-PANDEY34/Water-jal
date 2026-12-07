/**
 * Bilingual English / Hindi dictionary and translation helpers for Water-Jal.
 */

export type Locale = "en" | "hi";

export interface TranslationDictionary {
  brandName: string;
  tagline: string;
  navFindWater: string;
  navMyOrders: string;
  navSupplierDashboard: string;
  navSupplierSetup: string;
  navLogin: string;
  navSignup: string;
  navLogout: string;
  langToggleLabel: string;
  skipToContent: string;

  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  ctaCustomer: string;
  ctaSupplier: string;

  howItWorksTitle: string;
  howItWorksSubtitle: string;
  step1Title: string;
  step1Desc: string;
  step2Title: string;
  step2Desc: string;
  step3Title: string;
  step3Desc: string;

  authLoginTitle: string;
  authLoginSubtitle: string;
  authSignupTitle: string;
  authSignupSubtitle: string;
  authFullName: string;
  authEmail: string;
  authPassword: string;
  authRoleLabel: string;
  authRoleCustomer: string;
  authRoleCustomerDesc: string;
  authRoleSupplier: string;
  authRoleSupplierDesc: string;
  authLoginBtn: string;
  authSignupBtn: string;
  authNoAccount: string;
  authHasAccount: string;
  authLoggingIn: string;
  authSigningUp: string;
  authCheckEmail: string;

  findTitle: string;
  findSubtitle: string;
  useMyLocation: string;
  locating: string;
  orChooseCity: string;
  selectCity: string;
  radiusLabel: string;
  searchSuppliers: string;
  searching: string;
  locationDetected: string;
  locationDenied: string;
  noSuppliersTitle: string;
  noSuppliersDesc: string;
  perCan: string;
  deliveryFeeLabel: string;
  freeDelivery: string;
  away: string;
  reviewsCount: string;
  noReviewsYet: string;
  orderNow: string;

  orderPageTitle: string;
  orderPageSubtitle: string;
  quantityLabel: string;
  deliveryAddressLabel: string;
  deliveryAddressPlaceholder: string;
  slotLabel: string;
  slotNow: string;
  slotMorning: string;
  slotEvening: string;
  paymentModeLabel: string;
  paymentCod: string;
  paymentUpi: string;
  priceBreakdown: string;
  cansSubtotal: string;
  totalEstimate: string;
  serverPriceNote: string;
  placeOrderBtn: string;
  placingOrder: string;
  backToFind: string;

  ordersTitle: string;
  ordersSubtitle: string;
  liveUpdatesBadge: string;
  noOrdersTitle: string;
  noOrdersDesc: string;
  cancelOrder: string;
  cancelling: string;
  leaveReview: string;
  ratingLabel: string;
  commentLabel: string;
  commentPlaceholder: string;
  submitReview: string;
  submittingReview: string;
  reviewSubmitted: string;
  reviewedLabel: string;
  qtyCans: string;

  statusPlaced: string;
  statusAccepted: string;
  statusOutForDelivery: string;
  statusDelivered: string;
  statusCancelled: string;

  supplierSetupTitle: string;
  supplierSetupSubtitle: string;
  plantName: string;
  plantAddress: string;
  latitude: string;
  longitude: string;
  detectPlantLocation: string;
  serviceRadiusKm: string;
  canPriceInr: string;
  deliveryFeeInr: string;
  availableNow: string;
  savePlantProfile: string;
  savingPlant: string;
  plantSaved: string;

  supplierDashTitle: string;
  supplierDashSubtitle: string;
  availabilityLabel: string;
  availabilityOpen: string;
  availabilityClosed: string;
  totalOrdersLabel: string;
  deliveredOrdersLabel: string;
  totalEarningsLabel: string;
  pendingOrdersLabel: string;
  acceptOrder: string;
  markOutForDelivery: string;
  markDelivered: string;
  noIncomingOrdersTitle: string;
  noIncomingOrdersDesc: string;
  editPlantLink: string;
  setupRequiredTitle: string;
  setupRequiredDesc: string;
  goToSetup: string;

  errorGeneric: string;
  loadingLabel: string;
}

export const dictionaries: Record<Locale, TranslationDictionary> = {
  en: {
    brandName: "Water-Jal",
    tagline: "Pure 20L Water Cans, Delivered Fast",
    navFindWater: "Find Suppliers",
    navMyOrders: "My Orders",
    navSupplierDashboard: "Dashboard",
    navSupplierSetup: "Plant Setup",
    navLogin: "Log in",
    navSignup: "Sign up",
    navLogout: "Log out",
    langToggleLabel: "हिन्दी",
    skipToContent: "Skip to main content",

    heroBadge: "Trusted across Indian homes, shops & hostels",
    heroTitle: "Clean 20L water cans from verified nearby plants in minutes.",
    heroSubtitle:
      "Compare distance, per-can pricing, and ratings from local RO water suppliers. Order in two taps with Cash on Delivery or UPI.",
    ctaCustomer: "Order 20L Water Can",
    ctaSupplier: "Register Water Plant",

    howItWorksTitle: "How Water-Jal Works",
    howItWorksSubtitle:
      "Simple, transparent, and built for everyday Indian households and businesses.",
    step1Title: "1. Share your location",
    step1Desc:
      "Allow GPS or pick your city (Patna, Lucknow, Delhi, Mumbai, Bengaluru) to find nearby verified plants.",
    step2Title: "2. Choose & place order",
    step2Desc:
      "Compare per-can price, delivery fee, and ratings. Pick Now, Morning, or Evening slot.",
    step3Title: "3. Track live delivery",
    step3Desc:
      "Watch your order move from Placed to Accepted, Out for Delivery, and Delivered in real time.",

    authLoginTitle: "Welcome back to Water-Jal",
    authLoginSubtitle: "Log in to order 20L cans or manage your plant deliveries.",
    authSignupTitle: "Create your Water-Jal account",
    authSignupSubtitle:
      "Join as a customer to order water cans, or as a supplier to receive local orders.",
    authFullName: "Full name",
    authEmail: "Email address",
    authPassword: "Password",
    authRoleLabel: "I am joining as a",
    authRoleCustomer: "Customer",
    authRoleCustomerDesc: "Order 20L cans for home, shop, or office",
    authRoleSupplier: "Supplier",
    authRoleSupplierDesc: "Manage a water plant & fulfill local orders",
    authLoginBtn: "Log in",
    authSignupBtn: "Create account",
    authNoAccount: "New to Water-Jal?",
    authHasAccount: "Already have an account?",
    authLoggingIn: "Logging in…",
    authSigningUp: "Creating account…",
    authCheckEmail:
      "Account created! Please check your email to confirm, or log in if confirmation is disabled.",

    findTitle: "Find Nearby 20L Water Suppliers",
    findSubtitle: "Use GPS location or choose a city preset to discover active RO plants near you.",
    useMyLocation: "Use my current location",
    locating: "Detecting location…",
    orChooseCity: "Or choose a city",
    selectCity: "Select city",
    radiusLabel: "Search radius",
    searchSuppliers: "Find suppliers",
    searching: "Searching…",
    locationDetected: "Location ready",
    locationDenied: "Location permission unavailable. Please choose a city below.",
    noSuppliersTitle: "No suppliers found nearby",
    noSuppliersDesc: "Try increasing the search radius or selecting another city.",
    perCan: "per 20L can",
    deliveryFeeLabel: "Delivery fee",
    freeDelivery: "Free delivery",
    away: "away",
    reviewsCount: "reviews",
    noReviewsYet: "New supplier",
    orderNow: "Order now",

    orderPageTitle: "Place 20L Water Can Order",
    orderPageSubtitle: "Confirm quantity, delivery address, time slot, and payment method.",
    quantityLabel: "Number of 20L cans",
    deliveryAddressLabel: "Delivery address",
    deliveryAddressPlaceholder: "House/Shop no., street, landmark, PIN code",
    slotLabel: "Delivery slot",
    slotNow: "Deliver Now (ASAP)",
    slotMorning: "Morning (7 AM – 11 AM)",
    slotEvening: "Evening (4 PM – 8 PM)",
    paymentModeLabel: "Payment mode",
    paymentCod: "Cash on Delivery (COD)",
    paymentUpi: "UPI on Delivery",
    priceBreakdown: "Price breakdown",
    cansSubtotal: "Cans subtotal",
    totalEstimate: "Estimated total",
    serverPriceNote: "Final payable amount is securely calculated and verified on order placement.",
    placeOrderBtn: "Confirm Order",
    placingOrder: "Placing order…",
    backToFind: "Back to nearby suppliers",

    ordersTitle: "My Water Can Orders",
    ordersSubtitle: "Track order status live without refreshing the page.",
    liveUpdatesBadge: "Live updates active",
    noOrdersTitle: "No orders placed yet",
    noOrdersDesc: "Find a nearby water supplier and place your first 20L can order.",
    cancelOrder: "Cancel order",
    cancelling: "Cancelling…",
    leaveReview: "Rate this delivery",
    ratingLabel: "Rating (1 to 5 stars)",
    commentLabel: "Comment (optional)",
    commentPlaceholder: "Share delivery speed or water quality feedback…",
    submitReview: "Submit review",
    submittingReview: "Submitting…",
    reviewSubmitted: "Thank you! Your review has been saved.",
    reviewedLabel: "Reviewed",
    qtyCans: "cans",

    statusPlaced: "Placed",
    statusAccepted: "Accepted",
    statusOutForDelivery: "Out for Delivery",
    statusDelivered: "Delivered",
    statusCancelled: "Cancelled",

    supplierSetupTitle: "Water Plant Setup",
    supplierSetupSubtitle:
      "Set your plant location, service radius, per-can rate, and delivery charge.",
    plantName: "Plant / Shop name",
    plantAddress: "Plant full address",
    latitude: "Latitude",
    longitude: "Longitude",
    detectPlantLocation: "Use current GPS coordinates",
    serviceRadiusKm: "Service radius (km)",
    canPriceInr: "Price per 20L can (₹)",
    deliveryFeeInr: "Delivery fee (₹)",
    availableNow: "Accepting orders right now",
    savePlantProfile: "Save plant profile",
    savingPlant: "Saving…",
    plantSaved: "Plant profile saved successfully!",

    supplierDashTitle: "Supplier Order Dashboard",
    supplierDashSubtitle: "Manage incoming 20L water can orders and update delivery progress.",
    availabilityLabel: "Plant status",
    availabilityOpen: "Open for orders",
    availabilityClosed: "Paused",
    totalOrdersLabel: "Total orders",
    deliveredOrdersLabel: "Delivered",
    totalEarningsLabel: "Delivered earnings",
    pendingOrdersLabel: "Active queue",
    acceptOrder: "Accept order",
    markOutForDelivery: "Out for delivery",
    markDelivered: "Mark delivered",
    noIncomingOrdersTitle: "No orders yet",
    noIncomingOrdersDesc:
      "New customer orders within your service radius will appear here automatically.",
    editPlantLink: "Edit plant settings",
    setupRequiredTitle: "Complete your plant setup first",
    setupRequiredDesc:
      "Customers can discover your plant once you add your address, coordinates, and pricing.",
    goToSetup: "Set up water plant",

    errorGeneric: "Something went wrong. Please try again.",
    loadingLabel: "Loading…",
  },
  hi: {
    brandName: "Water-Jal (वाटर-जल)",
    tagline: "शुद्ध 20L पानी के कैन, तेज़ डिलीवरी",
    navFindWater: "सप्लायर खोजें",
    navMyOrders: "मेरे ऑर्डर",
    navSupplierDashboard: "डैशबोर्ड",
    navSupplierSetup: "प्लांट सेटअप",
    navLogin: "लॉग इन",
    navSignup: "साइन अप",
    navLogout: "लॉग आउट",
    langToggleLabel: "English",
    skipToContent: "मुख्य सामग्री पर जाएं",

    heroBadge: "भारतीय घरों, दुकानों और हॉस्टल का भरोसा",
    heroTitle: "आस-पास के सत्यापित प्लांट से कुछ ही मिनटों में शुद्ध 20L पानी के कैन।",
    heroSubtitle: "दूरी, प्रति कैन कीमत और रेटिंग की तुलना करें। कैश ऑन डिलीवरी या UPI से तुरंत ऑर्डर करें।",
    ctaCustomer: "20L पानी कैन ऑर्डर करें",
    ctaSupplier: "अपना वॉटर प्लांट जोड़ें",

    howItWorksTitle: "Water-Jal कैसे काम करता है",
    howItWorksSubtitle: "सरल, पारदर्शी और हर भारतीय घर व दुकान के लिए उपयोगी।",
    step1Title: "1. अपनी लोकेशन चुनें",
    step1Desc: "GPS से लोकेशन दें या अपना शहर (पटना, लखनऊ, दिल्ली, मुंबई, बेंगलुरु) चुनें।",
    step2Title: "2. सप्लायर चुनें और ऑर्डर करें",
    step2Desc: "कैन की कीमत, डिलीवरी शुल्क और रेटिंग देखें। अभी, सुबह या शाम का स्लॉट चुनें।",
    step3Title: "3. लाइव डिलीवरी ट्रैक करें",
    step3Desc: "ऑर्डर की स्थिति (प्लेस्ड, स्वीकृत, रास्ते में, डिलीवर) रियल-टाइम में देखें।",

    authLoginTitle: "Water-Jal में वापस स्वागत है",
    authLoginSubtitle: "20L कैन ऑर्डर करने या अपना प्लांट प्रबंधित करने के लिए लॉग इन करें।",
    authSignupTitle: "Water-Jal अकाउंट बनाएं",
    authSignupSubtitle: "पानी ऑर्डर करने के लिए ग्राहक या सप्लायर के रूप में जुड़ें।",
    authFullName: "पूरा नाम",
    authEmail: "ईमेल पता",
    authPassword: "पासवर्ड",
    authRoleLabel: "मैं जुड़ रहा हूँ",
    authRoleCustomer: "ग्राहक (Customer)",
    authRoleCustomerDesc: "घर, दुकान या ऑफिस के लिए 20L कैन मंगाएं",
    authRoleSupplier: "सप्लायर (Supplier)",
    authRoleSupplierDesc: "वॉटर प्लांट चलाएं और ऑर्डर पूरे करें",
    authLoginBtn: "लॉग इन करें",
    authSignupBtn: "अकाउंट बनाएं",
    authNoAccount: "Water-Jal पर नए हैं?",
    authHasAccount: "पहले से अकाउंट है?",
    authLoggingIn: "लॉग इन हो रहा है…",
    authSigningUp: "अकाउंट बन रहा है…",
    authCheckEmail: "अकाउंट बन गया! कृपया ईमेल कन्फर्म करें या सीधे लॉग इन करें।",

    findTitle: "नज़दीकी 20L वॉटर सप्लायर खोजें",
    findSubtitle: "अपने आस-पास सक्रिय RO प्लांट देखने के लिए GPS या शहर चुनें।",
    useMyLocation: "मेरी वर्तमान लोकेशन उपयोग करें",
    locating: "लोकेशन खोजी जा रही है…",
    orChooseCity: "या शहर चुनें",
    selectCity: "शहर चुनें",
    radiusLabel: "खोज दायरा",
    searchSuppliers: "सप्लायर खोजें",
    searching: "खोज जारी है…",
    locationDetected: "लोकेशन तैयार है",
    locationDenied: "लोकेशन अनुमति उपलब्ध नहीं है। कृपया नीचे से शहर चुनें।",
    noSuppliersTitle: "आस-पास कोई सप्लायर नहीं मिला",
    noSuppliersDesc: "खोज का दायरा बढ़ाएं या दूसरा शहर चुनें।",
    perCan: "प्रति 20L कैन",
    deliveryFeeLabel: "डिलीवरी शुल्क",
    freeDelivery: "मुफ्त डिलीवरी",
    away: "दूर",
    reviewsCount: "समीक्षाएं",
    noReviewsYet: "नया सप्लायर",
    orderNow: "अभी ऑर्डर करें",

    orderPageTitle: "20L वॉटर कैन ऑर्डर करें",
    orderPageSubtitle: "मात्रा, डिलीवरी पता, समय स्लॉट और भुगतान का तरीका चुनें।",
    quantityLabel: "20L कैन की संख्या",
    deliveryAddressLabel: "डिलीवरी का पता",
    deliveryAddressPlaceholder: "मकान/दुकान नं., गली, लैंडमार्क, पिन कोड",
    slotLabel: "डिलीवरी समय",
    slotNow: "अभी डिलीवर करें (तुरंत)",
    slotMorning: "सुबह (7 AM – 11 AM)",
    slotEvening: "शाम (4 PM – 8 PM)",
    paymentModeLabel: "भुगतान का तरीका",
    paymentCod: "कैश ऑन डिलीवरी (COD)",
    paymentUpi: "डिलीवरी पर UPI",
    priceBreakdown: "कीमत का विवरण",
    cansSubtotal: "कैन का कुल मूल्य",
    totalEstimate: "अनुमानित कुल राशि",
    serverPriceNote: "अंतिम राशि ऑर्डर दर्ज करते समय सर्वर द्वारा सुरक्षित रूप से तय की जाती है।",
    placeOrderBtn: "ऑर्डर पक्का करें",
    placingOrder: "ऑर्डर भेजा जा रहा है…",
    backToFind: "सप्लायर सूची पर वापस जाएं",

    ordersTitle: "मेरे वॉटर कैन ऑर्डर",
    ordersSubtitle: "पेज रिफ्रेश किए बिना ऑर्डर की स्थिति लाइव देखें।",
    liveUpdatesBadge: "लाइव अपडेट चालू",
    noOrdersTitle: "अभी तक कोई ऑर्डर नहीं",
    noOrdersDesc: "नज़दीकी सप्लायर खोजें और अपना पहला 20L कैन ऑर्डर करें।",
    cancelOrder: "ऑर्डर रद्द करें",
    cancelling: "रद्द हो रहा है…",
    leaveReview: "डिलीवरी को रेटिंग दें",
    ratingLabel: "रेटिंग (1 से 5 स्टार)",
    commentLabel: "टिप्पणी (वैकल्पिक)",
    commentPlaceholder: "डिलीवरी समय या पानी की गुणवत्ता के बारे में लिखें…",
    submitReview: "समीक्षा भेजें",
    submittingReview: "भेजा जा रहा है…",
    reviewSubmitted: "धन्यवाद! आपकी समीक्षा सहेज ली गई है।",
    reviewedLabel: "समीक्षित",
    qtyCans: "कैन",

    statusPlaced: "ऑर्डर हुआ",
    statusAccepted: "स्वीकृत",
    statusOutForDelivery: "डिलीवरी के लिए निकला",
    statusDelivered: "डिलीवर हुआ",
    statusCancelled: "रद्द",

    supplierSetupTitle: "वॉटर प्लांट सेटअप",
    supplierSetupSubtitle: "अपने प्लांट की लोकेशन, सेवा दायरा, कैन की कीमत और डिलीवरी शुल्क सेट करें।",
    plantName: "प्लांट / दुकान का नाम",
    plantAddress: "प्लांट का पूरा पता",
    latitude: "अक्षांश (Latitude)",
    longitude: "देशांतर (Longitude)",
    detectPlantLocation: "वर्तमान GPS लोकेशन भरें",
    serviceRadiusKm: "सेवा दायरा (किमी)",
    canPriceInr: "प्रति 20L कैन कीमत (₹)",
    deliveryFeeInr: "डिलीवरी शुल्क (₹)",
    availableNow: "अभी ऑर्डर स्वीकार कर रहे हैं",
    savePlantProfile: "प्लांट प्रोफ़ाइल सहेजें",
    savingPlant: "सहेजा जा रहा है…",
    plantSaved: "प्लांट प्रोफ़ाइल सफलतापूर्वक सहेजी गई!",

    supplierDashTitle: "सप्लायर ऑर्डर डैशबोर्ड",
    supplierDashSubtitle: "आने वाले 20L पानी कैन ऑर्डर देखें और डिलीवरी स्थिति अपडेट करें।",
    availabilityLabel: "प्लांट स्थिति",
    availabilityOpen: "ऑर्डर चालू",
    availabilityClosed: "बंद",
    totalOrdersLabel: "कुल ऑर्डर",
    deliveredOrdersLabel: "डिलीवर हुए",
    totalEarningsLabel: "कुल कमाई",
    pendingOrdersLabel: "सक्रिय ऑर्डर",
    acceptOrder: "ऑर्डर स्वीकार करें",
    markOutForDelivery: "डिलीवरी के लिए भेजें",
    markDelivered: "डिलीवर चिह्नित करें",
    noIncomingOrdersTitle: "अभी कोई ऑर्डर नहीं",
    noIncomingOrdersDesc: "आपके सेवा क्षेत्र के नए ग्राहक ऑर्डर यहाँ अपने आप दिखाई देंगे।",
    editPlantLink: "प्लांट सेटिंग बदलें",
    setupRequiredTitle: "पहले अपना प्लांट सेटअप पूरा करें",
    setupRequiredDesc: "पता, लोकेशन और कीमत जोड़ने के बाद ग्राहक आपका प्लांट देख पाएंगे।",
    goToSetup: "वॉटर प्लांट सेटअप करें",

    errorGeneric: "कुछ गलत हो गया। कृपया पुनः प्रयास करें।",
    loadingLabel: "लोड हो रहा है…",
  },
};

export type TranslationKey = keyof TranslationDictionary;

/**
 * Looks up a localized string for the requested locale and key.
 * Falls back to English if an unknown locale is provided.
 *
 * @param locale Active locale ("en" | "hi")
 * @param key Dictionary key
 * @returns Localized string
 */
export function t(locale: Locale, key: TranslationKey): string {
  const dict = dictionaries[locale] ?? dictionaries.en;
  return dict[key] ?? dictionaries.en[key];
}
