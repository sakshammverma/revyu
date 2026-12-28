/**
 * Words used on many owner screens, plus the glossary every dictionary follows.
 *
 * GLOSSARY (write the Hindi a shop owner actually speaks: everyday Hindi with the common
 * English loanwords in Devanagari, not formal/Sanskritised Hindi; use आप; keep sentences short):
 *   review रिव्यू · Google review Google रिव्यू · rating रेटिंग · star स्टार
 *   feedback फ़ीडबैक · private message निजी मैसेज · customer ग्राहक · shop / business दुकान / बिज़नेस
 *   scan स्कैन · QR code QR कोड · draft ड्राफ़्ट · tag टैग · compliment तारीफ़
 *   dashboard डैशबोर्ड · overview सारांश · insights इनसाइट्स · customer page ग्राहक पेज
 *   free trial फ़्री ट्रायल · plan प्लान · billing बिलिंग · payment भुगतान · invoice इनवॉइस
 *   locked लॉक · unlock अनलॉक · subscribe सब्सक्राइब · credits क्रेडिट
 *   competitors प्रतिस्पर्धी (nearby shops आस-पास की दुकानें) · referral रेफ़रल
 *   menu मेन्यू · rewards रिवॉर्ड्स · connect कनेक्ट · module मॉड्यूल · link लिंक
 *   print प्रिंट · download डाउनलोड · share शेयर · preview प्रीव्यू · upload अपलोड
 *   save सेव करें · cancel रद्द करें · delete हटाएँ · edit बदलें · add जोड़ें · close बंद करें
 *   resolved हल हो गया · reopen फिर खोलें · conversion कन्वर्ज़न · funnel फ़नल
 * Never translate: Google, Revyu, WhatsApp, UPI, UPI AutoPay, Razorpay, QR, PDF, PNG, SVG, ₹ amounts.
 * Keep numbers in Latin digits (612, not ६१२). Keep the compliance meaning exact: no incentive
 * for reviews, Google option at every rating.
 */
import { defineStrings } from "./core";

export const common = defineStrings({
  en: {
    tryAgain: "Try again",
    save: "Save",
    saving: "Saving…",
    cancel: "Cancel",
    close: "Close",
    delete: "Delete",
    edit: "Edit",
    add: "Add",
    back: "Back",
    loading: "Loading…",
    download: "Download",
    share: "Share",
    preview: "Preview",
    help: "Help",
    helpEmail: "Email support",
    helpWhatsApp: "WhatsApp support",
    whatsAppHello: "Hi Revyu, I need help with my account.",
    logOut: "Log out",
    confirmLogOut: "Log out of Revyu?",
    somethingWrong: "Something went wrong.",
    couldntSave: "Couldn’t save that change. Please try again.",
    undo: "Undo",
    discardChanges: "Discard your changes?",
    language: "Language",
    switchLanguage: "हिन्दी में देखें",
    daysAgo: (d: number) => `${d}d ago`,
    hoursAgo: (h: number) => `${h}h ago`,
    justNow: "Just now",
  },
  hi: {
    tryAgain: "फिर कोशिश करें",
    save: "सेव करें",
    saving: "सेव हो रहा है…",
    cancel: "रद्द करें",
    close: "बंद करें",
    delete: "हटाएँ",
    edit: "बदलें",
    add: "जोड़ें",
    back: "वापस",
    loading: "लोड हो रहा है…",
    download: "डाउनलोड",
    share: "शेयर करें",
    preview: "प्रीव्यू",
    help: "मदद",
    helpEmail: "ईमेल से मदद",
    helpWhatsApp: "WhatsApp पर मदद",
    whatsAppHello: "नमस्ते Revyu, मुझे अपने अकाउंट में मदद चाहिए।",
    logOut: "लॉग आउट",
    confirmLogOut: "Revyu से लॉग आउट करें?",
    somethingWrong: "कुछ गड़बड़ हो गई।",
    couldntSave: "यह बदलाव सेव नहीं हुआ। कृपया फिर कोशिश करें।",
    undo: "वापस लें",
    discardChanges: "आपके बदलाव हट जाएँगे। ठीक है?",
    language: "भाषा",
    switchLanguage: "View in English",
    daysAgo: (d) => `${d} दिन पहले`,
    hoursAgo: (h) => `${h} घंटे पहले`,
    justNow: "अभी-अभी",
  },
});

/** Labels for the sidebar, the phone tab bar and the More page (keyed by route). */
type NavEntry = { label: string; note: string; tab?: string };
type NavHref =
  | "/app" | "/app/google" | "/app/competitors" | "/app/qr" | "/app/feedback" | "/app/insights"
  | "/app/regulars" | "/app/hub" | "/app/billing" | "/app/referrals" | "/app/grow" | "/app/more";
type NavText = Record<NavHref, NavEntry> & {
  groups: Record<"Home" | "Found" | "Trusted" | "Back" | "Account", string>;
  dashboardTitle: string;
  skipToContent: string;
  mainNav: string;
  homeLink: string;
  waiting: (n: number) => string;
};

export const navText = defineStrings({
  en: {
    "/app": { label: "Overview", tab: "Home", note: "Your rating, your scans and today’s small jobs" },
    "/app/google": { label: "Google listing", tab: "Google", note: "Complete your listing, your shop page and replies" },
    "/app/competitors": { label: "Nearby shops", note: "See who near you is gaining reviews" },
    "/app/qr": { label: "QR & ask", tab: "QR", note: "Your QR code, print files and WhatsApp link" },
    "/app/feedback": { label: "Private messages", note: "What customers told only you" },
    "/app/insights": { label: "Insights", note: "What customers praise and where they stop" },
    "/app/regulars": { label: "Regulars", note: "Who comes often and who stopped coming" },
    "/app/hub": { label: "Rewards & page", note: "Rewards, menu, links and what customers see" },
    "/app/billing": { label: "Billing", note: "Your plan, payments and invoices" },
    "/app/referrals": { label: "Refer & save", note: "70% off when a referral subscribes" },
    "/app/grow": { label: "Services", note: "Website, video and content, done for you" },
    "/app/more": { label: "More", note: "" },
    groups: { Home: "", Found: "Get more customers", Trusted: "Increase your sales", Back: "Keep your customers", Account: "Account" },
    dashboardTitle: "Dashboard",
    skipToContent: "Skip to content",
    mainNav: "Main",
    homeLink: "Revyu dashboard",
    waiting: (n: number) => `${n} waiting`,
  } as NavText,
  hi: {
    "/app": { label: "सारांश", tab: "होम", note: "आपकी रेटिंग, स्कैन और आज के छोटे काम" },
    "/app/google": { label: "Google लिस्टिंग", tab: "Google", note: "लिस्टिंग, दुकान पेज और रिव्यू के जवाब" },
    "/app/competitors": { label: "आस-पास की दुकानें", note: "देखें पास में किसे ज़्यादा रिव्यू मिल रहे हैं" },
    "/app/qr": { label: "QR और लिंक", tab: "QR", note: "QR कोड, प्रिंट फ़ाइलें और WhatsApp लिंक" },
    "/app/feedback": { label: "निजी मैसेज", note: "जो ग्राहकों ने सिर्फ़ आपको बताया" },
    "/app/insights": { label: "इनसाइट्स", note: "ग्राहक क्या पसंद करते हैं और कहाँ रुकते हैं" },
    "/app/regulars": { label: "पक्के ग्राहक", tab: "ग्राहक", note: "कौन बार-बार आता है, किसने आना छोड़ दिया" },
    "/app/hub": { label: "रिवॉर्ड्स और पेज", note: "रिवॉर्ड्स, मेन्यू, लिंक और ग्राहक को क्या दिखता है" },
    "/app/billing": { label: "बिलिंग", note: "आपका प्लान, भुगतान और इनवॉइस" },
    "/app/referrals": { label: "रेफ़र करें, बचाएँ", note: "आपके रेफ़रल के सब्सक्राइब करने पर 70% छूट" },
    "/app/grow": { label: "सेवाएँ", note: "वेबसाइट, वीडियो और कंटेंट, हम बनाकर देते हैं" },
    "/app/more": { label: "और", note: "" },
    groups: { Home: "", Found: "ज़्यादा ग्राहक पाएँ", Trusted: "बिक्री बढ़ाएँ", Back: "ग्राहक बनाए रखें", Account: "अकाउंट" },
    dashboardTitle: "डैशबोर्ड",
    skipToContent: "सीधे कंटेंट पर जाएँ",
    mainNav: "मुख्य मेन्यू",
    homeLink: "Revyu डैशबोर्ड",
    waiting: (n) => `${n} बाकी`,
  },
});

type OutletStateKey = "trial" | "active" | "locked" | "past_due" | "suspended" | "deactivated" | "pending_payment" | "pending_approval" | "rejected";

/** One label per outlet state (the header pill and the More page). */
export const stateText = defineStrings({
  en: {
    trial: "Free trial",
    active: "Live",
    locked: "Dashboard locked",
    past_due: "Payment failed",
    suspended: "Collection paused",
    deactivated: "Deactivated",
    pending_payment: "Awaiting payment",
    pending_approval: "Being verified",
    rejected: "Not approved",
  } as Record<OutletStateKey, string>,
  hi: {
    trial: "फ़्री ट्रायल",
    active: "लाइव",
    locked: "डैशबोर्ड लॉक",
    past_due: "भुगतान नहीं हुआ",
    suspended: "कलेक्शन रुका है",
    deactivated: "बंद किया गया",
    pending_payment: "भुगतान बाकी",
    pending_approval: "जाँच हो रही है",
    rejected: "मंज़ूरी नहीं मिली",
  },
});
