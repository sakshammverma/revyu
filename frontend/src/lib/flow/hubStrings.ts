/**
 * Every word the customer reads on the public hub and its modules (Connect,
 * Menu, Rewards), plus the /r/ error and not-found screens, per language. Same
 * languages and the same saved choice as the review flow (lib/flow/strings.ts),
 * so a customer who switched to Hindi there sees Hindi here too.
 *
 * Owner-entered text (business name, tagline, menu items, badge and reward
 * names, link labels) is shown as written. The CR-3 Google / private labels
 * are not here: they live only in strings.ts and stay English by policy.
 */
import { FLOW_LANGS, LANG_COOKIE, resolveFlowLanguage, type FlowLang } from "@/lib/flow/strings";

type ModuleKey = "review" | "connect" | "menu" | "rewards";

export interface HubStrings {
  welcome: string;
  openNow: string;
  openUntil: (time: string) => string;
  closedNow: string;
  poweredBy: string;
  unavailable: string;
  /** Tile label and blurb per module key; the menu label comes from the vertical (see menuLabels). */
  modules: Record<ModuleKey, { label?: string; blurb: string }>;
  /** The vertical's English menu label (verticals/*.json menu_label) to this language. */
  menuLabels: Record<string, string>;

  connectTitle: string;
  getDirections: string;
  openInMaps: string;
  callUs: string;
  linkKinds: Record<string, string>;
  saveContact: string;

  priceOnRequest: string;
  searchIn: (label: string) => string;
  search: string;
  nothingListed: string;
  minutes: (n: number) => string;
  itemUnavailable: string;
  noMatches: string;
  close: string;
  diet: Record<string, string>;

  rewardsTitle: string;
  percentOff: (n: number) => string;
  amountOff: (amount: string) => string;
  freeService: string;
  freebie: string;
  showToStaff: string;
  visitCode: string;
  qrOfCode: string;
  codeRefreshes: string;
  codeFailed: string;
  tryAgain: string;
  done: string;
  rewardsOff: string;
  visits: (n: number) => string;
  rewardsIntro: (business: string) => string;
  startWallet: string;
  yourName: string;
  mobile: string;
  consent: (business: string) => string;
  sharedWith: (business: string) => string;
  creating: string;
  createWallet: string;
  joinFailed: string;
  moveTitle: string;
  moveHint: string;
  transferCode: string;
  sixDigit: string;
  moving: string;
  moveWallet: string;
  moveFailed: string;
  back: string;
  haveWallet: string;
  hello: (name: string) => string;
  toNextBadge: (n: number, badge: string) => string;
  allBadges: string;
  memberId: (id: string) => string;
  showAtCounter: string;
  yourRewards: string;
  useCode: string;
  validUntil: (date: string) => string;
  badges: string;
  usedAndExpired: string;
  grantStatus: Record<string, string>;
  deleteConfirm: string;
  keepIt: string;
  deleteWallet: string;
  deleting: string;
  deleteFailed: string;
  deleteMine: string;
  walletLoadFailed: string;

  errorTitle: string;
  errorBody: string;
  notFoundTitle: string;
  notFoundBody: string;
  visitRevyu: string;
}

const en: HubStrings = {
  welcome: "Welcome!",
  openNow: "Open now",
  openUntil: (time) => `Open now · until ${time}`,
  closedNow: "Closed right now",
  poweredBy: "Powered by Revyu",
  unavailable: "This page isn’t available right now. Thank you for stopping by!",
  modules: {
    review: { label: "Share your experience", blurb: "Tell us how it went" },
    connect: { label: "Connect with us", blurb: "Directions, social and contact" },
    menu: { blurb: "What we offer" },
    rewards: { label: "Rewards", blurb: "Badges and offers for regulars" },
  },
  menuLabels: {},

  connectTitle: "Connect with us",
  getDirections: "Get directions",
  openInMaps: "Open in Google Maps",
  callUs: "Call us",
  linkKinds: {
    google_maps: "Google Maps",
    instagram: "Instagram",
    facebook: "Facebook",
    youtube: "YouTube",
    whatsapp: "WhatsApp",
    website: "Website",
    phone: "Call us",
    email: "Email",
    custom: "Link",
  },
  saveContact: "Save contact",

  priceOnRequest: "Price on request",
  searchIn: (label) => `Search ${label.toLowerCase()}`,
  search: "Search",
  nothingListed: "Nothing listed yet.",
  minutes: (n) => `${n} min`,
  itemUnavailable: "Unavailable",
  noMatches: "No matches.",
  close: "Close",
  diet: { veg: "Veg", non_veg: "Non-veg", vegan: "Vegan", egg: "Egg" },

  rewardsTitle: "Rewards",
  percentOff: (n) => `${n}% off`,
  amountOff: (amount) => `${amount} off`,
  freeService: "Free service",
  freebie: "Freebie",
  showToStaff: "Show this to the staff",
  visitCode: "Your visit code",
  qrOfCode: "QR version of your code",
  codeRefreshes: "Refreshes automatically · turn your screen brightness up",
  codeFailed: "Couldn’t load your code.",
  tryAgain: "Try again",
  done: "Done",
  rewardsOff: "Rewards aren’t available here right now.",
  visits: (n) => `${n} visits`,
  rewardsIntro: (business) => `Visit often, collect badges and unlock rewards from ${business}.`,
  startWallet: "Start your wallet",
  yourName: "Your name",
  mobile: "Mobile number",
  consent: (business) => `${business} may contact me about my rewards.`,
  sharedWith: (business) =>
    `Your name and number are shared with ${business} so they can recognise you and record your visits. You can delete your wallet any time.`,
  creating: "Creating…",
  createWallet: "Create my wallet",
  joinFailed: "Couldn’t create your wallet. Try again.",
  moveTitle: "Move your wallet to this phone",
  moveHint: "Ask the staff for a transfer code, then enter it with your mobile number.",
  transferCode: "Transfer code",
  sixDigit: "6-digit code",
  moving: "Moving…",
  moveWallet: "Move my wallet",
  moveFailed: "Couldn’t move your wallet. Try again.",
  back: "Back",
  haveWallet: "Already have a wallet on another phone?",
  hello: (name) => `Hi, ${name}`,
  toNextBadge: (n, badge) => `${n} more ${n === 1 ? "visit" : "visits"} to ${badge}`,
  allBadges: "You’ve earned every badge",
  memberId: (id) => `Member ID ${id}`,
  showAtCounter: "Show at counter",
  yourRewards: "Your rewards",
  useCode: "Show this code to the staff to use it",
  validUntil: (date) => ` · valid until ${date}`,
  badges: "Badges",
  usedAndExpired: "Used and expired",
  grantStatus: { available: "Available", used: "Used", expired: "Expired" },
  deleteConfirm: "Delete your wallet, badges and rewards from this business?",
  keepIt: "Keep it",
  deleteWallet: "Delete",
  deleting: "Deleting…",
  deleteFailed: "Couldn’t delete your wallet. Check your connection and try again.",
  deleteMine: "Delete my wallet",
  walletLoadFailed: "We couldn’t load your wallet. Check your connection and try again.",

  errorTitle: "Just a moment",
  errorBody: "We couldn’t load this page right now. Please try again in a moment.",
  notFoundTitle: "We couldn’t find that page",
  notFoundBody: "This QR code may have been mistyped or is no longer in use. Please ask the business for their current code.",
  visitRevyu: "Visit Revyu",
};

const hi: HubStrings = {
  welcome: "स्वागत है!",
  openNow: "अभी खुला है",
  openUntil: (time) => `अभी खुला है · ${time} तक`,
  closedNow: "अभी बंद है",
  poweredBy: "Revyu द्वारा संचालित",
  unavailable: "यह पेज अभी उपलब्ध नहीं है। आने के लिए धन्यवाद!",
  modules: {
    review: { label: "अपना अनुभव बताएँ", blurb: "बताएँ कैसा रहा" },
    connect: { label: "हमसे जुड़ें", blurb: "रास्ता, सोशल मीडिया और संपर्क" },
    menu: { blurb: "हम क्या-क्या देते हैं" },
    rewards: { label: "रिवॉर्ड्स", blurb: "नियमित ग्राहकों के लिए बैज और ऑफ़र" },
  },
  menuLabels: {
    Menu: "मेन्यू",
    Services: "सेवाएँ",
    Products: "प्रोडक्ट",
    "Products & services": "प्रोडक्ट और सेवाएँ",
  },

  connectTitle: "हमसे जुड़ें",
  getDirections: "रास्ता देखें",
  openInMaps: "Google Maps में खोलें",
  callUs: "कॉल करें",
  linkKinds: {
    google_maps: "Google Maps",
    instagram: "Instagram",
    facebook: "Facebook",
    youtube: "YouTube",
    whatsapp: "WhatsApp",
    website: "वेबसाइट",
    phone: "कॉल करें",
    email: "ईमेल",
    custom: "लिंक",
  },
  saveContact: "संपर्क सेव करें",

  priceOnRequest: "कीमत पूछें",
  searchIn: (label) => `${label} में खोजें`,
  search: "खोजें",
  nothingListed: "अभी कुछ नहीं जोड़ा गया है।",
  minutes: (n) => `${n} मिनट`,
  itemUnavailable: "उपलब्ध नहीं",
  noMatches: "कुछ नहीं मिला।",
  close: "बंद करें",
  diet: { veg: "शाकाहारी", non_veg: "मांसाहारी", vegan: "वीगन", egg: "अंडा" },

  rewardsTitle: "रिवॉर्ड्स",
  percentOff: (n) => `${n}% छूट`,
  amountOff: (amount) => `${amount} की छूट`,
  freeService: "मुफ़्त सेवा",
  freebie: "मुफ़्त उपहार",
  showToStaff: "यह स्टाफ़ को दिखाएँ",
  visitCode: "आपका विज़िट कोड",
  qrOfCode: "आपके कोड का QR",
  codeRefreshes: "अपने-आप बदलता है · स्क्रीन की ब्राइटनेस बढ़ा लें",
  codeFailed: "आपका कोड लोड नहीं हो सका।",
  tryAgain: "फिर कोशिश करें",
  done: "ठीक है",
  rewardsOff: "यहाँ अभी रिवॉर्ड्स उपलब्ध नहीं हैं।",
  visits: (n) => `${n} विज़िट`,
  rewardsIntro: (business) => `बार-बार आएँ, बैज जमा करें और ${business} से रिवॉर्ड पाएँ।`,
  startWallet: "अपना वॉलेट शुरू करें",
  yourName: "आपका नाम",
  mobile: "मोबाइल नंबर",
  consent: (business) => `${business} मेरे रिवॉर्ड्स के बारे में मुझसे संपर्क कर सकते हैं।`,
  sharedWith: (business) =>
    `आपका नाम और नंबर ${business} के साथ शेयर किया जाता है, ताकि वे आपको पहचान सकें और आपकी विज़िट दर्ज कर सकें। आप अपना वॉलेट कभी भी डिलीट कर सकते हैं।`,
  creating: "बनाया जा रहा है…",
  createWallet: "मेरा वॉलेट बनाएँ",
  joinFailed: "वॉलेट नहीं बन सका। फिर कोशिश करें।",
  moveTitle: "अपना वॉलेट इस फ़ोन पर लाएँ",
  moveHint: "स्टाफ़ से ट्रांसफ़र कोड लें, फिर उसे अपने मोबाइल नंबर के साथ डालें।",
  transferCode: "ट्रांसफ़र कोड",
  sixDigit: "6 अंकों का कोड",
  moving: "लाया जा रहा है…",
  moveWallet: "मेरा वॉलेट लाएँ",
  moveFailed: "वॉलेट नहीं लाया जा सका। फिर कोशिश करें।",
  back: "वापस",
  haveWallet: "क्या दूसरे फ़ोन पर पहले से वॉलेट है?",
  hello: (name) => `नमस्ते, ${name}`,
  toNextBadge: (n, badge) => `${badge} तक ${n} और विज़िट`,
  allBadges: "आपने सारे बैज जीत लिए हैं",
  memberId: (id) => `मेंबर ID ${id}`,
  showAtCounter: "काउंटर पर दिखाएँ",
  yourRewards: "आपके रिवॉर्ड्स",
  useCode: "इस्तेमाल करने के लिए यह कोड स्टाफ़ को दिखाएँ",
  validUntil: (date) => ` · ${date} तक मान्य`,
  badges: "बैज",
  usedAndExpired: "इस्तेमाल हो चुके और समाप्त",
  grantStatus: { available: "उपलब्ध", used: "इस्तेमाल हो गया", expired: "समाप्त" },
  deleteConfirm: "इस बिज़नेस से अपना वॉलेट, बैज और रिवॉर्ड्स डिलीट करें?",
  keepIt: "रहने दें",
  deleteWallet: "डिलीट करें",
  deleting: "डिलीट हो रहा है…",
  deleteFailed: "वॉलेट डिलीट नहीं हो सका। इंटरनेट जाँचकर फिर कोशिश करें।",
  deleteMine: "मेरा वॉलेट डिलीट करें",
  walletLoadFailed: "आपका वॉलेट लोड नहीं हो सका। इंटरनेट जाँचकर फिर कोशिश करें।",

  errorTitle: "बस एक पल",
  errorBody: "यह पेज अभी लोड नहीं हो सका। थोड़ी देर में फिर कोशिश करें।",
  notFoundTitle: "यह पेज नहीं मिला",
  notFoundBody: "हो सकता है QR कोड गलत हो या अब इस्तेमाल में न हो। कृपया बिज़नेस से उनका मौजूदा कोड माँगें।",
  visitRevyu: "Revyu पर जाएँ",
};

const STRINGS: Record<FlowLang, HubStrings> = { en, hi };

export function hubStrings(lang: FlowLang): HubStrings {
  return STRINGS[lang] ?? en;
}

/** A module tile's label in this language; owner/vertical labels with no translation stay as served. */
export function moduleLabel(t: HubStrings, key: string, served: string): string {
  if (key === "menu") return t.menuLabels[served] ?? served;
  return t.modules[key as ModuleKey]?.label ?? served;
}

export function moduleBlurb(t: HubStrings, key: string, served: string): string {
  return t.modules[key as ModuleKey]?.blurb ?? served;
}

/** The vertical's menu label (e.g. "Services") in this language. */
export function menuTitle(t: HubStrings, served: string): string {
  return t.menuLabels[served] ?? served;
}

/**
 * The language on the client when the server couldn't decide it (error
 * boundaries): the customer's saved choice, else the phone's languages.
 */
export function clientFlowLanguage(): FlowLang {
  if (typeof document === "undefined") return "en";
  const saved = document.cookie
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${LANG_COOKIE}=`))
    ?.slice(LANG_COOKIE.length + 1);
  const accept = typeof navigator !== "undefined" ? (navigator.languages ?? [navigator.language]).join(",") : "";
  const { lang } = resolveFlowLanguage({ saved, acceptLanguage: accept });
  return (FLOW_LANGS as readonly string[]).includes(lang) ? lang : "en";
}
