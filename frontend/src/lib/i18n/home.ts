/**
 * Every word on the home page, in English and Hindi (/ and /hi).
 *
 * The message, in this order: grow your business; get more customers, increase your sales, keep customers coming back.
 * Say the benefit directly, in words owners use themselves (the owner asked for this, 2026-12-28). Rivals sell "5 stars on autopilot"; we do not.
 *
 * Rules (03-COMPLIANCE.md): say what Revyu is for, never promise a number of reviews, a rating or a
 * position on Google. Rewards are for visits and are never mentioned as a reason to review.
 * Quotes are word for word from the page they link to.
 */
export type HomeLang = "en" | "hi";

const en = {
  metaTitle: "Revyu: grow your business and get more customers",
  metaDescription:
    "For local shops in India. Get more customers, increase your sales and keep customers coming back, starting with one QR on your counter. Free check of your Google listing. 15 days free.",
  hero: {
    title: ["Grow your\nbusiness.", "Get more\ncustomers."],
    sub: "Increase your sales and keep customers coming back. It starts with one QR on your counter.",
    cta: "Start free for 15 days",
    second: "Check my Google listing",
    after: "Then",
    perMonth: " a month. Cancel anytime.",
    alt: "A smiling sweet shop owner holding up his Revyu sign, a large QR code under the name Sharma Sweets.",
    scan: "His QR works. Point your phone at it.",
    /** What people say at the counter. In Hindi written the way it is said. */
    say: ["Bhaiya, laddoo ek number!", "Kal phir aaunga!", "Mast hai!"],
  },
  ways: {
    title: "Three ways to grow your business",
    sub: "Revyu helps you with all three.",
    items: [
      { word: "Get more customers", body: "People nearby search on Google for what you sell. See what to fix, so that they can find your shop.", more: "How people find you" },
      { word: "Increase your sales", body: "Your customers scan the QR and share their experience on Google. New people read it, trust you, and buy with confidence.", more: "How your customers help" },
      { word: "Keep your customers", body: "Reward people for visiting again. See who has stopped coming, and call them back on WhatsApp.", more: "How you bring them back" },
    ],
  },
  heard: {
    label: "Things customers say at the counter",
    panels: [
      { trade: "Saree shop", quote: "Didi, colour ekdum sahi diya!", google: "Last review: 8 months ago" },
      { trade: "Mobile repair", quote: "Arre, phone toh naya ho gaya!", google: "3 reviews. No photos." },
      { trade: "Salon", quote: "Bhai, cutting mast hai!", google: "Timings not added" },
    ],
    meanwhile: "Meanwhile, on Google",
    title: ["They said it.", "Nobody wrote it down."],
    body: "Words like these can bring your next customer, if people can read them. One QR on your counter gives every customer the chance to share, every day.",
  },
  pick: {
    title: "You need a sweet shop. Which one do you walk into?",
    open: "Open now",
    unknown: "Timings not added",
    reviews: (n: number) => `${n} reviews`,
    photos: "Photos",
    noPhotos: "No photos",
    away: "400 m away",
    choose: "I’d go here",
    resultB: "You chose in seconds. New customers choose the same way, and your shop can be the one they pick.",
    resultA: "You are kind. Most strangers only have the listing to go by.",
    fact: "85% of people say good reviews make them more likely to choose a business.",
    factSource: "BrightLocal survey, 2026",
    factNote: "1,002 adults in the US",
    own: "Now see your own shop the way they do",
    placeholder: "Your shop’s name and area",
    check: "Check free",
    ownNote: "Free, no login. In a few seconds you see what is good and what you can fix today.",
  },
  found: {
    title: "Get more customers from Google.",
    sub: "Someone nearby needs what you sell. Help them find you. Revyu tells you in simple words what to fix on Google, and gives your shop a page of its own.",
    points: ["Know what to fix first on Google", "Your own shop page, no website needed", "Customers can mention what you are known for"],
    quotesTitle: "Google says it plainly",
    quotes: [
      "Businesses with complete and accurate info are more likely to show up in local search results.",
      "More reviews and positive ratings can help your business’s local ranking.",
    ],
    /** A plain translation under each quote, on the Hindi page only. */
    glosses: [] as string[],
    source: "Google Business Profile Help",
    noListing: "Not on Google yet? Here is how to get listed, free.",
    alt: "A grocery shop owner hugging a giant yellow map pin.",
  },
  flow: {
    title: "Increase your sales.\nLet your customers help.",
    sub: "What they say on Google helps the next person choose you. It takes them a minute. Try it: this is the real screen.",
    tap: "Tap a star or a tag on the phone",
    step: (n: number, all: number) => `Step ${n} of ${all}`,
    back: "Back",
    next: "Next",
    again: "Start again",
    steps: [
      { title: "They scan the QR", body: "With the phone camera, while they pay or wait.", chips: ["No app", "No login"] },
      { title: "They tap a star", body: "Any star. Google and a private message to you stay open at every rating.", chips: ["Try it: tap a star"] },
      { title: "They tap what they liked", body: "You list what you are known for. They choose, or skip.", chips: ["Try it: tap the tags"] },
      { title: "Their review is ready to edit", body: "It is made only from their own taps. They can change every word.", chips: ["In their words"] },
      { title: "They post it on Google", body: "From their own Google account, in two taps. Nobody posts for them.", chips: ["Real people, real accounts"] },
      { title: "You see it all on your phone", body: "How many scanned, what they praised, and any private message.", chips: ["In English and हिन्दी"] },
    ],
  },
  back: {
    title: "Keep customers coming back.",
    sub: "Fifth visit? A box of laddoos. A small reward gives them one more reason to return. You choose the treat and the number of visits, and the same QR keeps count.",
    points: [
      { title: "No paper cards", body: "Visits are counted on the customer’s phone and confirmed with your staff PIN." },
      { title: "See who stopped coming", body: "Regulars you have not seen for 30 days are on one list." },
      { title: "Send a hello on WhatsApp", body: "One tap, ready to send, in Hindi or English." },
    ],
    rule: "Treats are for visits, never for reviews. Google does not allow that, and neither do we.",
    alt: "Two hands offering an open green box of twelve laddoos.",
  },
  daily: {
    title: "Five minutes a day. From your phone.",
    points: [
      { title: "Three small jobs a day", body: "Reply to a review, add a photo, message a regular. Small steps, every day, and your shop looks better on Google." },
      { title: "Hear about a problem quickly", body: "Anyone can write to you privately. Call them back in one tap." },
      { title: "Replies already written", body: "For happy, mixed and unhappy reviews, in Hindi and English." },
    ],
    alt: "The Revyu app on a phone: the shop’s Google rating and a short list of jobs for today.",
    person: "A medical store owner sitting with a glass of chai, looking at her phone.",
    sample: "Sample shop",
  },
  shops: {
    title: "Big shops have marketing teams. Now you have Revyu.",
    sub: "No computer. No website. If you can use WhatsApp, you can use Revyu.",
    list: ["Kirana", "Sarees and cloth", "Sweets and chai", "Medical", "Salon", "Mobile repair"],
    alts: ["A saree shop owner hugging a stack of folded sarees", "A mobile repair shop owner holding up a phone and a small screwdriver", "A barber with his arms crossed, holding scissors and a comb"],
    note: "The shopkeepers on this page are AI pictures, and the shops are examples. They are not our customers.",
  },
  price: {
    title: "One price. Everything in it.",
    perMonth: "a month",
    /** The launch offer (LAUNCH_OFFER in server/services/pricing.ts). */
    regular: "Regular price",
    off: "{n}% off",
    offerNote: (p: string) => `Launch offer. The regular price is ${p} a month.`,
    perDay: (p: string) => `Less than ${p} a day`,
    yearly: (p: string, s: string) => `Or ${p} a year, and save ${s}`,
    list: [
      "Your own QR, ready to print for the counter, bills and parcels",
      "What to fix on Google, and your own shop page",
      "Rewards that give regulars a reason to return",
      "Private messages from customers, straight to you",
      "A link to send on WhatsApp after home delivery",
      "See how shops near you are doing on Google",
    ],
    cta: "Start free for 15 days",
    note: "UPI AutoPay is set up today. The first payment is after 15 days. Cancel before that and you pay nothing.",
    calcLabel: "One customer usually spends",
    calc: (n: number) => (n === 1 ? "One bill like that pays for the whole year." : `${n} bills like that pay for the whole year.`),
    calcNote: "Simple arithmetic: the yearly price divided by your bill. It is not a promise of new customers.",
  },
  faq: {
    title: "What shop owners ask us",
    items: [
      { q: "Will I get more customers and sales?", a: "Revyu is built to help with that, but nobody can honestly promise you a number, and we will not. A shop grows when more people find it, trust it and come back. Revyu works on all three, and shows you every week what changed. Try it free for 15 days and judge for yourself." },
      { q: "Google gives a QR for free. Why pay for Revyu?", a: "Google’s QR opens an empty box, and the customer has to think of what to write. Revyu helps them start from a few taps. It also counts regulars’ visits, brings private messages to you, and tells you what to do next." },
      { q: "My shop is not on Google. Can I still start?", a: "Yes. Listing a shop on Google is free and we show you how, step by step. You need the listing before customers can review you there.", link: { href: "/get-on-google", label: "How to get on Google" } },
      { q: "What if someone writes a bad review?", a: "They can, with or without Revyu. Every customer gets the same choices, and everyone can write to you privately too. A calm reply helps, and we have one ready for you." },
      { q: "Can Google punish me for this?", a: "Asking customers with a QR is allowed by Google. Buying reviews, giving gifts for them, or asking only happy people is not. Revyu has no button for any of those.", link: { href: "/compliance", label: "Read our rules" } },
      { q: "My staff are busy. Who will do all this?", a: "The QR does the asking. Your staff only confirm a regular’s visit with a PIN, which takes a few seconds." },
      { q: "How do I stop?", a: "Cancel from the Billing page. No call, no form. You keep access until the end of the period you paid for." },
    ],
    more: "Ask us anything",
  },
  close: {
    title: "Grow your business. Start today.",
    sub: "Pay nothing for 15 days. Cancel anytime.",
    cta: "Start free for 15 days",
    try: "See it as a customer first",
  },
};

export type HomeText = typeof en;

const hi: HomeText = {
  metaTitle: "Revyu: अपना बिज़नेस बढ़ाएँ, ज़्यादा ग्राहक पाएँ",
  metaDescription:
    "भारत की दुकानों के लिए। ज़्यादा ग्राहक पाएँ, बिक्री बढ़ाएँ और ग्राहकों को बार-बार बुलाएँ। शुरुआत काउंटर पर रखे एक QR से। Google लिस्टिंग की फ़्री जाँच। 15 दिन फ़्री।",
  hero: {
    title: ["अपना बिज़नेस\nबढ़ाएँ।", "ज़्यादा ग्राहक\nपाएँ।"],
    sub: "बिक्री बढ़ाएँ और ग्राहकों को बार-बार बुलाएँ। शुरुआत काउंटर पर रखे एक QR से।",
    cta: "15 दिन फ़्री शुरू करें",
    second: "मेरी Google लिस्टिंग जाँचें",
    after: "उसके बाद",
    perMonth: " महीना। जब चाहें बंद करें।",
    alt: "मुस्कुराते हुए मिठाई दुकानदार, हाथ में शर्मा स्वीट्स के नाम वाला Revyu का बड़ा QR बोर्ड।",
    scan: "यह QR सच में चलता है। फ़ोन से स्कैन करके देखें।",
    say: ["भैया, लड्डू एक नंबर!", "कल फिर आऊँगा!", "मस्त है!"],
  },
  ways: {
    title: "बिज़नेस बढ़ाने के तीन रास्ते",
    sub: "Revyu तीनों में आपकी मदद करता है।",
    items: [
      { word: "ज़्यादा ग्राहक पाएँ", body: "पास के लोग Google पर वही ढूँढते हैं जो आप बेचते हैं। जानें क्या ठीक करना है, ताकि वे आप तक पहुँचें।", more: "लोग आपको कैसे ढूँढते हैं" },
      { word: "बिक्री बढ़ाएँ", body: "आपके ग्राहक QR स्कैन करके Google पर अपना अनुभव लिखते हैं। नए लोग पढ़ते हैं, भरोसा करते हैं और बेफ़िक्र होकर ख़रीदते हैं।", more: "ग्राहक कैसे मदद करते हैं" },
      { word: "ग्राहक बनाए रखें", body: "दोबारा आने पर तोहफ़ा दें। देखें किसने आना छोड़ दिया, और WhatsApp पर उन्हें फिर बुलाएँ।", more: "ग्राहक कैसे लौटते हैं" },
    ],
  },
  heard: {
    label: "काउंटर पर ग्राहक क्या कहते हैं",
    panels: [
      { trade: "साड़ी की दुकान", quote: "दीदी, कलर एकदम सही दिया!", google: "आख़िरी रिव्यू: 8 महीने पहले" },
      { trade: "मोबाइल रिपेयर", quote: "अरे, फ़ोन तो नया हो गया!", google: "3 रिव्यू। कोई फ़ोटो नहीं।" },
      { trade: "सैलून", quote: "भाई, कटिंग मस्त है!", google: "समय नहीं लिखा" },
    ],
    meanwhile: "और उधर Google पर",
    title: ["उन्होंने कह दिया।", "किसी ने लिखा नहीं।"],
    body: "ऐसी बातें आपका अगला ग्राहक ला सकती हैं, अगर लोग उन्हें पढ़ पाएँ। काउंटर पर एक QR हर ग्राहक को अपनी बात लिखने का मौक़ा देता है, हर दिन।",
  },
  pick: {
    title: "आपको मिठाई की दुकान चाहिए। आप किसमें जाएँगे?",
    open: "अभी खुला है",
    unknown: "समय नहीं लिखा",
    reviews: (n) => `${n} रिव्यू`,
    photos: "फ़ोटो",
    noPhotos: "कोई फ़ोटो नहीं",
    away: "400 मीटर दूर",
    choose: "मैं यहाँ जाऊँगा",
    resultB: "आपने कुछ सेकंड में चुन लिया। नए ग्राहक भी ऐसे ही चुनते हैं, और वे आपकी दुकान भी चुन सकते हैं।",
    resultA: "आप दिल के अच्छे हैं। पर अनजान ग्राहक के पास सिर्फ़ लिस्टिंग होती है।",
    fact: "85% लोग कहते हैं कि अच्छे रिव्यू पढ़कर उस दुकान को चुनने का मन ज़्यादा बनता है।",
    factSource: "BrightLocal सर्वे, 2026",
    factNote: "अमेरिका के 1,002 लोग",
    own: "अब अपनी दुकान को ग्राहक की नज़र से देखें",
    placeholder: "दुकान का नाम और इलाका",
    check: "फ़्री जाँचें",
    ownNote: "फ़्री, बिना लॉगिन। कुछ सेकंड में दिखेगा कि क्या अच्छा है और आज क्या ठीक कर सकते हैं।",
  },
  found: {
    title: "Google से ज़्यादा ग्राहक पाएँ।",
    sub: "जो आप बेचते हैं, वह पास में किसी को चाहिए। उन्हें आप तक पहुँचने में मदद करें। Revyu आसान शब्दों में बताता है कि Google पर क्या ठीक करना है, और आपकी दुकान को अपना पेज देता है।",
    points: ["Google पर सबसे पहले क्या ठीक करें", "आपका अपना दुकान पेज, वेबसाइट की ज़रूरत नहीं", "ग्राहक लिख सकते हैं कि आप किसलिए जाने जाते हैं"],
    quotesTitle: "Google ख़ुद कहता है",
    quotes: en.found.quotes,
    glosses: ["यानी: जिनकी जानकारी पूरी और सही है, वे आस-पास की सर्च में ज़्यादा दिखते हैं।", "यानी: ज़्यादा रिव्यू और अच्छी रेटिंग आस-पास की रैंकिंग में मदद कर सकते हैं।"],
    source: "Google Business Profile Help",
    noListing: "अभी Google पर नहीं हैं? फ़्री में लिस्टिंग बनाना यहाँ सीखें।",
    alt: "एक बड़े पीले मैप पिन को गले लगाए किराना दुकानदार।",
  },
  flow: {
    title: "बिक्री बढ़ाएँ।\nअपने ग्राहकों की मदद से।",
    sub: "Google पर उनकी बात पढ़कर अगले ग्राहक को चुनने में मदद मिलती है। बस एक मिनट लगता है। ख़ुद चलाकर देखें: असली स्क्रीन यही है।",
    tap: "फ़ोन पर स्टार या टैग दबाएँ",
    step: (n, all) => `${all} में से कदम ${n}`,
    back: "पीछे",
    next: "आगे",
    again: "फिर से देखें",
    steps: [
      { title: "वे QR स्कैन करते हैं", body: "फ़ोन के कैमरे से, पैसे देते या इंतज़ार करते समय।", chips: ["कोई ऐप नहीं", "कोई लॉगिन नहीं"] },
      { title: "वे स्टार दबाते हैं", body: "कोई भी स्टार। हर रेटिंग पर Google और आपको निजी मैसेज, दोनों रास्ते खुले रहते हैं।", chips: ["करके देखें: स्टार दबाएँ"] },
      { title: "जो पसंद आया, उस पर टैप करते हैं", body: "आप लिखते हैं कि आपकी दुकान किसलिए जानी जाती है। वे चुनते हैं, या छोड़ देते हैं।", chips: ["करके देखें: टैग दबाएँ"] },
      { title: "रिव्यू तैयार, बदलने के लिए खुला", body: "यह सिर्फ़ उनके टैप से बनता है। वे हर शब्द बदल सकते हैं।", chips: ["उनके अपने शब्द"] },
      { title: "वे Google पर पोस्ट करते हैं", body: "अपने Google अकाउंट से, दो टैप में। उनकी जगह कोई और पोस्ट नहीं करता।", chips: ["असली लोग, असली अकाउंट"] },
      { title: "आपको सब फ़ोन पर दिखता है", body: "कितनों ने स्कैन किया, क्या पसंद आया, और कोई निजी मैसेज।", chips: ["हिन्दी और English में"] },
    ],
  },
  back: {
    title: "ग्राहक बार-बार आएँ।",
    sub: "पाँचवीं विज़िट? लड्डू का डिब्बा। छोटा सा तोहफ़ा उन्हें लौटने की एक और वजह देता है। तोहफ़ा और विज़िट की गिनती आप तय करें। गिनता वही QR है।",
    points: [
      { title: "काग़ज़ के कार्ड नहीं", body: "विज़िट ग्राहक के फ़ोन पर गिनी जाती है और आपके स्टाफ़ PIN से पक्की होती है।" },
      { title: "देखें किसने आना छोड़ दिया", body: "जो पक्के ग्राहक 30 दिन से नहीं आए, वे एक सूची में दिखते हैं।" },
      { title: "WhatsApp पर नमस्ते भेजें", body: "एक टैप, मैसेज तैयार, हिंदी या अंग्रेज़ी में।" },
    ],
    rule: "तोहफ़ा विज़िट के लिए है, रिव्यू के लिए कभी नहीं। Google इसकी इजाज़त नहीं देता, और हम भी नहीं।",
    alt: "दो हाथ, बारह लड्डुओं का खुला हरा डिब्बा देते हुए।",
  },
  daily: {
    title: "दिन के पाँच मिनट। आपके फ़ोन से।",
    points: [
      { title: "दिन के तीन छोटे काम", body: "एक रिव्यू का जवाब, एक फ़ोटो, एक पक्के ग्राहक को मैसेज। रोज़ छोटे कदम, और Google पर दुकान बेहतर दिखती है।" },
      { title: "परेशानी का जल्दी पता चले", body: "कोई भी आपको निजी मैसेज लिख सकता है। एक टैप में उन्हें फ़ोन करें।" },
      { title: "जवाब पहले से लिखे हुए", body: "खुश, मिले-जुले और नाराज़ रिव्यू के लिए, हिंदी और अंग्रेज़ी में।" },
    ],
    alt: "फ़ोन पर Revyu ऐप: दुकान की Google रेटिंग और आज के कामों की छोटी सूची।",
    person: "चाय का गिलास लिए, अपना फ़ोन देखती मेडिकल स्टोर की मालकिन।",
    sample: "नमूना दुकान",
  },
  shops: {
    title: "बड़ी दुकानों के पास मार्केटिंग टीम है। आपके पास Revyu है।",
    sub: "न कंप्यूटर चाहिए, न वेबसाइट। WhatsApp चलाना आता है तो Revyu भी चला लेंगे।",
    list: ["किराना", "साड़ी और कपड़ा", "मिठाई और चाय", "मेडिकल", "सैलून", "मोबाइल रिपेयर"],
    alts: ["तह की हुई साड़ियों का ढेर थामे साड़ी दुकान की मालकिन", "फ़ोन और छोटा पेचकस दिखाती मोबाइल रिपेयर दुकान की मालकिन", "हाथ बाँधे खड़ा नाई, हाथों में कैंची और कंघी"],
    note: "इस पेज के दुकानदार AI से बनी तस्वीरें हैं और दुकानें उदाहरण हैं। ये हमारे ग्राहक नहीं हैं।",
  },
  price: {
    title: "एक ही दाम। सब कुछ शामिल।",
    perMonth: "महीना",
    regular: "असली दाम",
    off: "{n}% छूट",
    offerNote: (p) => `लॉन्च ऑफ़र। असली दाम ${p} महीना है।`,
    perDay: (p) => `दिन के ${p} से भी कम`,
    yearly: (p, s) => `या ${p} साल का, ${s} की बचत`,
    list: [
      "आपका अपना QR, काउंटर, बिल और पार्सल पर लगाने के लिए तैयार",
      "Google पर क्या ठीक करें, और आपका दुकान पेज",
      "रिवॉर्ड्स, ताकि पक्के ग्राहकों को लौटने की वजह मिले",
      "ग्राहकों के निजी मैसेज, सीधे आप तक",
      "होम डिलीवरी के बाद WhatsApp पर भेजने का लिंक",
      "देखें कि आस-पास की दुकानें Google पर कैसी चल रही हैं",
    ],
    cta: "15 दिन फ़्री शुरू करें",
    note: "UPI AutoPay आज सेट होता है। पहला भुगतान 15 दिन बाद। उससे पहले बंद करें तो कुछ नहीं देना।",
    calcLabel: "एक ग्राहक आम तौर पर ख़र्च करता है",
    calc: (n) => (n === 1 ? "ऐसा एक बिल पूरे साल का दाम चुका देता है।" : `ऐसे ${n} बिल पूरे साल का दाम चुका देते हैं।`),
    calcNote: "सीधा हिसाब: साल का दाम, आपके बिल से भाग देकर। यह नए ग्राहकों का वादा नहीं है।",
  },
  faq: {
    title: "दुकान मालिक हमसे क्या पूछते हैं",
    items: [
      { q: "क्या मेरे ग्राहक और बिक्री बढ़ेंगे?", a: "Revyu इसी में मदद के लिए बना है, पर ईमानदारी से कोई गिनती का वादा नहीं कर सकता, और हम भी नहीं करेंगे। दुकान तब बढ़ती है जब ज़्यादा लोग उसे ढूँढें, भरोसा करें और लौटें। Revyu तीनों पर काम करता है और हर हफ़्ते दिखाता है कि क्या बदला। 15 दिन फ़्री चलाकर ख़ुद देखें।" },
      { q: "Google का QR तो फ़्री है। Revyu के पैसे क्यों दूँ?", a: "Google का QR एक ख़ाली बॉक्स खोलता है, और ग्राहक को सोचना पड़ता है कि क्या लिखे। Revyu में वे कुछ टैप से शुरू कर लेते हैं। साथ में यह पक्के ग्राहकों की विज़िट गिनता है, निजी मैसेज आप तक लाता है और बताता है कि आगे क्या करें।" },
      { q: "मेरी दुकान Google पर नहीं है। क्या मैं शुरू कर सकता हूँ?", a: "हाँ। Google पर दुकान जोड़ना फ़्री है और हम एक-एक कदम बताते हैं। ग्राहक वहाँ रिव्यू तभी लिख पाएँगे जब लिस्टिंग बन जाए।", link: { href: "/get-on-google", label: "Google पर कैसे आएँ" } },
      { q: "किसी ने ख़राब रिव्यू लिख दिया तो?", a: "वे Revyu के बिना भी लिख सकते हैं। हर ग्राहक को एक जैसे विकल्प मिलते हैं, और हर कोई आपको निजी मैसेज भी लिख सकता है। शांति से दिया जवाब काम आता है, और वह हमने तैयार रखा है।" },
      { q: "क्या इसके लिए Google मुझे सज़ा दे सकता है?", a: "QR से ग्राहकों से रिव्यू माँगना Google में मान्य है। रिव्यू ख़रीदना, बदले में तोहफ़ा देना, या सिर्फ़ खुश लोगों से माँगना मना है। Revyu में इनमें से किसी का बटन ही नहीं है।", link: { href: "/compliance", label: "हमारे नियम पढ़ें" } },
      { q: "मेरा स्टाफ़ व्यस्त रहता है। यह सब कौन करेगा?", a: "पूछने का काम QR करता है। स्टाफ़ को बस पक्के ग्राहक की विज़िट PIN से पक्की करनी है, कुछ सेकंड का काम।" },
      { q: "बंद कैसे करूँ?", a: "बिलिंग पेज से रद्द करें। न फ़ोन, न फ़ॉर्म। जितने समय का पैसा दिया है, तब तक सब चलता रहेगा।" },
    ],
    more: "कुछ भी पूछें",
  },
  close: {
    title: "अपना बिज़नेस बढ़ाएँ। आज ही शुरू करें।",
    sub: "15 दिन कुछ नहीं देना। जब चाहें बंद करें।",
    cta: "15 दिन फ़्री शुरू करें",
    try: "पहले ग्राहक बनकर देखें",
  },
};

export const HOME: Record<HomeLang, HomeText> = { en, hi };
