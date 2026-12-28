/**
 * What a shop sells, and which nearby shops really compete with it.
 *
 * Google's own category is not enough in India: a momos stall is usually just
 * "restaurant", a repair shop is "service", and many stalls have no category at
 * all. So the shop's name is read first (it nearly always says "momos", "chai",
 * "mobile repair"), then a specific Google category, and when neither says
 * anything the answer is null: no comparison is better than a wrong one.
 *
 * Pure functions, no Google calls; gapReport.ts does the searching.
 */

type Family =
  | "food" | "grocery" | "health" | "beauty" | "fitness" | "education" | "electronics"
  | "fashion" | "home" | "vehicle" | "services" | "stay";

export interface Niche {
  /** What Google is asked for, and what the report says it compared: "momos". */
  query: string;
  family: Family | null;
  /** Matches a normalised shop name (see `clean`). */
  re: RegExp | null;
  /** Google primary types that mean exactly this kind of shop. */
  types: string[];
  /** A broad word ("cafe", "fast food"): used only when the name holds nothing more exact. */
  weak?: boolean;
  /** Typed by the presenter and not in the table: trust what Google returns for it. */
  open?: boolean;
}

const n = (family: Family, query: string, re: RegExp, types: string[] = [], weak = false): Niche => ({ family, query, re, types, weak });

/** Earliest match in the name wins ("Momos & Rolls" is momos); on a tie, the first row. */
const NICHES: Niche[] = [
  n("food", "momos", /\bmomo|मोमो/),
  n("food", "chaat", /\bcha+t\b|\bgol ?gapp?[ae]|\bpaa?ni ?puri|\bbhel ?puri|\bpuchka|\btikki\b|चाट|गोलगप्पे/),
  n("food", "samosa kachori", /\bsamos[ae]|\bkachori|\bpako[dr][aei]|\bbhajiya|समोसा|कचौड़ी/),
  n("food", "vada pav", /\b[vw]ada ?pa[vo]|\bpa[vo] ?bhaji|\bmisal\b|\bdabeli/),
  n("food", "chole bhature", /\bchh?ole|\bbhatur|\bkulch[ae]|छोले/),
  n("food", "paratha", /\bparath|\bparanth|पराठ/),
  n("food", "kathi rolls", /\bkat?h?i roll|\brolls?\b|\bfrankie/),
  n("food", "soya chaap", /\bchaap\b/),
  n("food", "shawarma kebab", /\bshawarma|\bkebab|\bkabab|\btikka\b/),
  n("food", "biryani", /\bbir[iy]+ani|बिरयानी/),
  n("food", "south indian dosa", /\bdosa|\bidli|\budupi|\bsouth indian|\btiffin|डोसा/, ["south_indian_restaurant"]),
  n("food", "chinese food", /\bchinese\b|\bchow ?mein|\bnoodle/, ["chinese_restaurant", "noodle_shop", "chinese_noodle_restaurant"]),
  n("food", "pizza", /\bpizz/, ["pizza_restaurant", "pizza_delivery"]),
  n("food", "burger", /\bburger/, ["hamburger_restaurant"]),
  n("food", "sandwich", /\bsandwich/, ["sandwich_shop"]),
  n("food", "chicken corner", /\bchicken (corner|point|centre|center|inn|house)|\btandoori chicken|\bnon ?veg\b/, ["chicken_restaurant"]),
  n("food", "egg omelette", /\beggs?\b|\bomelet/),
  n("food", "juice", /\bjuice|\bshakes?\b|\bsmoothie|\blassi\b|जूस/, ["juice_shop"]),
  n("food", "ice cream", /\bice ?cream|\bkulfi|\bgelato|\bfalooda|कुल्फी/, ["ice_cream_shop"]),
  n("food", "chai tea stall", /\bcha(i|y)(\b|wal|yo)|\btea\b|चाय/, ["tea_house"]),
  n("food", "paan shop", /\bpaa?n\b(?! (asian|india|card))|\bpaa?n ?wal|\bbetel\b|पान/),
  n("food", "bakery", /\bbaker|\bbake|\bcakes?\b|\bpastr/, ["bakery", "cake_shop", "pastry_shop"]),
  n("food", "sweet shop", /\bsweets?\b|\bmithai|\bmistha|\bhalwai|मिठाई|स्वीट्स/, ["candy_store", "confectionery", "dessert_shop", "indian_sweets_shop"]),
  n("food", "cafe", /\bcafe\b|\bcoffee/, ["cafe", "coffee_shop", "coffee_roastery"], true),
  n("food", "fast food stall", /\bfast ?food|\bstreet ?food|\b(food|eating) (stall|corner|point|junction|cart|van|truck|hub)|\bsnacks?\b|\bstall\b|\bthela|\brehri/, ["fast_food_restaurant", "snack_bar", "food_court", "meal_takeaway"], true),
  n("food", "indian restaurant", /\brestaurant|\brestro|\bdhaba|\bbhojnalaya|\bthali\b|ढाबा/, ["restaurant", "indian_restaurant", "north_indian_restaurant", "family_restaurant", "vegetarian_restaurant", "diner"], true),

  n("grocery", "meat shop", /\bmeat|\bmutton|\bfish (shop|market|point)|\bchicken (shop|mart)/, ["butcher_shop"]),
  n("grocery", "fruit and vegetable shop", /\bvegetable|\bsabzi|\bfruits?\b/, ["produce_market", "farmers_market"], true),
  n("grocery", "dairy shop", /\bdairy\b|\bmilk\b/, [], true),
  n("grocery", "kirana grocery store", /\bkirana|\bgrocer|\bprovision|\bgeneral stores?\b|\bsuper ?(market|mart)|\bdepartmental|किराना/, ["grocery_store", "supermarket", "convenience_store", "hypermarket", "asian_grocery_store"]),

  n("health", "medical store", /\bpharmac|\bchemist|\bmedicos?\b|\bmedical (store|hall|agenc)|\bmedicine/, ["pharmacy", "drugstore"]),
  n("health", "dentist", /\bdent(al|ist)|\bteeth\b/, ["dentist", "dental_clinic"]),
  n("health", "physiotherapy clinic", /\bphysio/, ["physiotherapist", "chiropractor"]),
  n("health", "optical shop", /\boptic|\beye ?wear|\bspectacle|\bchashma/, ["optician"]),
  n("health", "veterinary clinic", /\bveterinar|\bpet clinic/, ["veterinary_care"]),
  n("health", "diagnostic lab", /\bpatholog|\bdiagnostic/, ["medical_lab"]),
  n("health", "doctor clinic", /\bclinic\b|\bdr\b/, ["doctor", "medical_clinic", "medical_center", "skin_care_clinic"], true),

  n("beauty", "spa", /\bspa\b|\bmassage/, ["spa", "massage", "massage_spa", "wellness_center"]),
  n("beauty", "hair salon", /\bsaloo?n|\bhair|\bbarber|\bunisex|\bbeauty|\bbeautician|\bmake ?up|\bmakeover|\bnails?\b|सैलून/, ["hair_salon", "beauty_salon", "barber_shop", "hair_care", "beautician", "makeup_artist", "nail_salon"]),
  n("beauty", "tattoo studio", /\btattoo/, ["tattoo_studio"]),
  n("fitness", "yoga class", /\byoga/, ["yoga_studio"]),
  n("fitness", "gym", /\bgym\b|\bfitness|\bcrossfit/, ["gym", "fitness_center"]),
  n("education", "dance class", /\bdance/, ["dance_school"]),
  n("education", "coaching centre", /\bcoaching|\bclasses\b|\btuition|\btutorial|\binstitute|\bacademy/, ["educational_institution"], true),
  n("education", "play school", /\bplay ?school|\bpre ?school|\bkids school/, ["preschool", "child_care_agency"]),
  n("education", "school", /\bschool\b/, ["school", "primary_school", "secondary_school"], true),

  n("electronics", "mobile repair shop", /\b(mobiles?|phone|iphone|cell|laptop|computer)\b.*\brepair|\brepair\w*\b.*\b(mobile|phone|laptop|computer)/),
  n("electronics", "mobile shop", /\bmobiles?\b|\btelecom|\bcell ?phone|\biphone|\bcommunications?\b|मोबाइल/, ["cell_phone_store", "telecommunications_service_provider"]),
  n("electronics", "electronics shop", /\belectronic|\bcomputer|\blaptop/, ["electronics_store"]),
  n("home", "electrical shop", /\belectrical|\belectric (store|shop|works)|\blights?\b|\blighting/),

  n("fashion", "tailor", /\btailor|\bdarzi|\bstitching/, ["tailor"]),
  n("fashion", "shoe shop", /\bshoes?\b|\bfoot ?wear|\bchappal|\bsandals?\b|\bjutti/, ["shoe_store"]),
  n("fashion", "jewellery shop", /\bjewel/, ["jewelry_store"]),
  n("fashion", "cosmetics shop", /\bcosmetic/, ["cosmetics_store"]),
  n("fashion", "clothing shop", /\bgarment|\bboutique|\bcloth|\bfashion|\bsar(ee|i)s?\b|\breadymade|\bkurt[ai]|\blehenga|\btextile|\bmens ?wear|\bemporium/, ["clothing_store", "womens_clothing_store"]),

  n("home", "furniture shop", /\bfurniture|\bmattress/, ["furniture_store"]),
  n("home", "hardware shop", /\bhardware|\bsanitary|\bpaints?\b|\bplywood/, ["hardware_store", "home_improvement_store", "building_materials_store"]),
  n("home", "florist", /\bflorist|\bflowers?\b/, ["florist"]),
  n("home", "stationery and book shop", /\bstationer|\bbook ?(s|store|shop|depot)\b/, ["book_store"]),
  n("home", "gift shop", /\bgifts?\b/, ["gift_shop"]),
  n("home", "toy shop", /\btoys?\b/, ["toy_store"]),
  n("home", "pet shop", /\bpets?\b/, ["pet_store"]),

  n("vehicle", "tyre puncture shop", /\bt[yi]res?\b|\bpuncture/, ["tire_shop"]),
  n("vehicle", "car wash", /\bcar ?(wash|spa|detailing)/, ["car_wash"]),
  n("vehicle", "bike repair", /\bbikes?\b|\bscoot|\bmotor ?cycle|\btwo ?wheeler/),
  n("vehicle", "car repair garage", /\bcars?\b|\bgarage|\bauto (repair|works|care|service|centre|center)|\bmotor (works|garage)/, ["car_repair"]),
  n("vehicle", "auto parts shop", /\bauto ?(part|spare)|\bspare parts/, ["auto_parts_store"]),

  n("services", "laundry dry cleaner", /\blaundry|\bdry ?clean/, ["laundry", "dry_cleaner"]),
  n("services", "photo studio", /\bphoto/, ["photographer"]),
  n("services", "travel agency", /\btravels?\b|\btours?\b/, ["travel_agency", "tour_agency"]),
  n("services", "property dealer", /\bpropert(y|ies)\b|\breal ?estate|\brealt/, ["real_estate_agency"]),
  n("services", "printing shop", /\bprint(ing|ers)\b|\bxerox|\bphotocopy/, ["print_shop"]),
  n("stay", "hotel", /\bhotels?\b|\bguest ?house|\bresort|\blodge/, ["hotel", "lodging", "guest_house", "resort_hotel", "inn", "budget_japanese_inn"], true),
];

/** Google categories that say nothing about what is sold. */
const GENERIC = new Set([
  "service", "services", "store", "food", "food_store", "market", "general_store", "point_of_interest", "establishment", "shopping_mall",
  "health", "business_center", "wholesaler", "department_store", "home_goods_store", "corporate_office", "manufacturer", "supplier",
]);

/**
 * Big brands. A stall is not competing with Burger King, so a brand is only used
 * when there are too few local shops of exactly the same kind.
 */
const CHAIN =
  /\b(burger king|mc ?donald|kfc|domino|pizza hut|subway|starbucks|haldiram|bikanervala|bikaner ?wala|barbeque nation|cafe coffee day|tim hortons|costa coffee|third wave coffee|blue tokai|chaayos|chai point|wow momo|faasos|behrouz|biryani blues|baskin robbins|naturals ice cream|jumboking|la pinoz|taco bell|krispy kreme|dunkin|theobroma|reliance (digital|smart|fresh|trends)|jio ?mart|croma|vijay sales|d ?mart|big bazaar|spencers|lenskart|titan eye|tanishq|bata|zudio|pantaloons|westside|max fashion|lakme salon|jawed habib|apollo pharmacy|medplus|cult ?fit|golds gym|anytime fitness|samsung|vivo|oppo|xiaomi)/;

/** Lower case, no accents or apostrophes, punctuation to spaces: "Aunty's Café" -> "auntys cafe". Hindi is kept. */
export function clean(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .normalize("NFC")
    .toLowerCase()
    .replace(/['’`]/g, "")
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, " ")
    .trim();
}

export const isChain = (name: string): boolean => CHAIN.test(clean(name));

function matchName(name: string, usable: (niche: Niche) => boolean = () => true): Niche | null {
  const text = clean(name);
  let best: { niche: Niche; at: number } | null = null;
  for (const niche of NICHES) {
    const at = usable(niche) ? (niche.re?.exec(text)?.index ?? -1) : -1;
    if (at < 0) continue;
    if (!best || Number(niche.weak ?? false) < Number(best.niche.weak ?? false) || (niche.weak === best.niche.weak && at < best.at)) {
      best = { niche, at };
    }
  }
  return best?.niche ?? null;
}

const matchType = (type: string): Niche | null => NICHES.find((x) => x.types.includes(type)) ?? null;

/** Broad line of business for a Google type; null when the type doesn't tell. */
function familyOf(type: string | null | undefined): Family | null {
  if (!type || GENERIC.has(type)) return null;
  return matchType(type)?.family ?? (type.endsWith("_restaurant") || type.startsWith("meal_") ? "food" : null);
}

/** Food stalls and kiranas overlap on Google (a chaat stall filed as "grocery_store"), so they never contradict each other. */
function sameLine(a: Family | null, b: Family | null): boolean {
  if (a === null || b === null || a === b) return true;
  const edible = (f: Family) => f === "food" || f === "grocery";
  return edible(a) && edible(b);
}

export interface Listing {
  name: string;
  primaryType?: string | null;
  types?: string[];
  /** Google's label for the primary type, e.g. "Thai restaurant". */
  typeLabel?: string | null;
}

/** What this shop sells, or null when neither its name nor its Google category says. */
export function nicheFor(shop: Listing): Niche | null {
  const primary = shop.primaryType ?? null;
  const family = familyOf(primary);
  // "Momo's Boutique" filed as a clothing store is a boutique: the category overrules the name.
  const named = matchName(shop.name, (x) => sameLine(x.family, family));
  if (named && !named.weak) return named;

  // The primary type first, unless it is only "restaurant" and another type is more exact.
  const specific = (shop.types ?? []).filter((t) => !GENERIC.has(t) && t !== "restaurant");
  const exact = primary && !GENERIC.has(primary) && primary !== "restaurant" ? primary : (specific[0] ?? null);
  if (exact) {
    const typed = matchType(exact);
    if (typed) return typed.weak && named ? named : typed;
    const label = (exact === primary && shop.typeLabel) || exact.replaceAll("_", " ");
    return named ?? { query: label.toLowerCase(), family: familyOf(exact), re: null, types: [exact] };
  }
  if (named) return named;
  if (primary === "restaurant") return matchType("restaurant");
  if (primary === "food" || shop.types?.includes("food")) return matchType("fast_food_restaurant");
  return null;
}

/** The presenter's own words for what the shop sells ("momos", "cycle repair"). */
export function nicheFromText(text: string): Niche | null {
  const words = clean(text);
  if (words.length < 2) return null;
  const known = matchName(words);
  if (known && !known.weak) return { ...known, query: words };
  return { query: words, family: known?.family ?? null, re: known?.re ?? null, types: known?.types ?? [], open: true };
}

export type Fit = "same" | "brand" | "close" | null;

/**
 * How well a shop Google returned for `niche.query` fits it: "same" sells exactly this,
 * "brand" is a big chain selling it, "close" is the same line of business. Null is never shown.
 */
export function fit(niche: Niche, shop: Listing): Fit {
  const type = shop.primaryType ?? null;
  const family = familyOf(type);
  const chain = isChain(shop.name);
  if (!sameLine(niche.family, family)) return null;

  const own = matchName(shop.name);
  const byName = niche.re?.test(clean(shop.name)) ?? false;
  const byType = type !== null && niche.types.includes(type) && (own === null || own.weak === true || own.query === niche.query);
  if (byName || byType) return chain ? (niche.weak ? null : "brand") : "same";
  if (chain) return null;
  if (niche.open) return "close";

  // Not named for it: only when nothing says it sells something else. A bank or a temple has a
  // type of its own that belongs to no line of business here, so it stops at this line.
  const plain = type === null || GENERIC.has(type) || (family !== null && family === niche.family);
  return plain && (own === null || own.weak === true) ? "close" : null;
}
