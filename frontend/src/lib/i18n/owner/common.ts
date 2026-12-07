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
export const navText = defineStrings({
  en: {
    "/app": { label: "Overview", note: "How your QR code is performing" },
    "/app/feedback": { label: "Feedback", note: "Private messages from customers" },
    "/app/insights": { label: "Insights", note: "Funnel, top compliments and your rating" },
    "/app/qr": { label: "QR & Print", note: "Your QR code and print-ready files" },
    "/app/hub": { label: "Customer page", tab: "Page", note: "Links, menu, rewards and what customers see after scanning" },
    "/app/competitors": { label: "Competitors", note: "Follow nearby businesses and see who is gaining reviews" },
    "/app/grow": { label: "Grow", note: "Website, video, content and automation services" },
    "/app/referrals": { label: "Refer & save", note: "70% off when a referral subscribes" },
    "/app/billing": { label: "Billing", note: "Your plan, payments and invoices" },
    "/app/more": { label: "More", note: "" },
    groups: { Daily: "Daily", Setup: "Setup", Grow: "Grow", Account: "Account" },
    growSection: "Grow your business",
    dashboardTitle: "Dashboard",
    skipToContent: "Skip to content",
    mainNav: "Main",
    homeLink: "Revyu dashboard",
    waiting: (n: number) => `${n} waiting`,
  } as NavText,
  hi: {
    "/app": { label: "सारांश", note: "आपका QR कोड कैसा चल रहा है" },
    "/app/feedback": { label: "फ़ीडबैक", note: "ग्राहकों के निजी मैसेज" },
    "/app/insights": { label: "इनसाइट्स", note: "फ़नल, सबसे ज़्यादा तारीफ़ें और आपकी रेटिंग" },
    "/app/qr": { label: "QR और प्रिंट", note: "आपका QR कोड और प्रिंट के लिए तैयार फ़ाइलें" },
    "/app/hub": { label: "ग्राहक पेज", tab: "पेज", note: "लिंक, मेन्यू, रिवॉर्ड्स और स्कैन के बाद ग्राहक क्या देखते हैं" },
    "/app/competitors": { label: "प्रतिस्पर्धी", note: "आस-पास की दुकानों पर नज़र रखें, देखें किसे ज़्यादा रिव्यू मिल रहे हैं" },
    "/app/grow": { label: "ग्रोथ", note: "वेबसाइट, वीडियो, कंटेंट और ऑटोमेशन सेवाएँ" },
    "/app/referrals": { label: "रेफ़र करें, बचाएँ", note: "आपके रेफ़रल के सब्सक्राइब करने पर 70% छूट" },
    "/app/billing": { label: "बिलिंग", note: "आपका प्लान, भुगतान और इनवॉइस" },
    "/app/more": { label: "और", note: "" },
    groups: { Daily: "रोज़ाना", Setup: "सेटअप", Grow: "ग्रोथ", Account: "अकाउंट" },
    growSection: "बिज़नेस बढ़ाएँ",
    dashboardTitle: "डैशबोर्ड",
    skipToContent: "सीधे कंटेंट पर जाएँ",
    mainNav: "मुख्य मेन्यू",
    homeLink: "Revyu डैशबोर्ड",
    waiting: (n) => `${n} बाकी`,
  },
});

type NavEntry = { label: string; note: string; tab?: string };
type NavText = Record<"/app" | "/app/feedback" | "/app/insights" | "/app/qr" | "/app/hub" | "/app/competitors" | "/app/grow" | "/app/referrals" | "/app/billing" | "/app/more", NavEntry> & {
  groups: Record<"Daily" | "Setup" | "Grow" | "Account", string>;
  growSection: string;
  dashboardTitle: string;
  skipToContent: string;
  mainNav: string;
  homeLink: string;
  waiting: (n: number) => string;
};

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
