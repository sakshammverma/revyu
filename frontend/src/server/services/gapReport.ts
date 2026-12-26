/**
 * Review Gap Report - a public, no-login comparison of a business's Google
 * presence against the strongest nearby competitors in its category. Port of
 * backend/app/services/gap_report.py + backend/app/api/gap_report.py.
 *
 * Uses only public Places data and makes no outcome promise (compliance: no
 * guaranteed-result claims). Both a self-serve sales tool and the source for
 * walk-in leave-behinds.
 */
import { schema, type DbLike } from "@/server/db";
import { getEnv } from "@/server/env";
import { sendEmail } from "@/server/notifications";
import { PlacesUnavailableError } from "./places";

const NEARBY_URL = "https://places.googleapis.com/v1/places:searchNearby";
const DETAILS_URL = "https://places.googleapis.com/v1/places/";
const SEARCH_RADIUS_M = 3000;

export interface Business {
  place_id: string;
  name: string;
  rating: number | null;
  review_count: number | null;
}

/** One thing a customer looks for on a Google listing, read from the public listing itself. */
export interface ProfileCheck {
  key: "category" | "phone" | "hours" | "website" | "photos" | "reviews";
  ok: boolean;
  /** How many there are, for photos (Google returns at most 10) and reviews. */
  count?: number;
}

/** Below this many photos or reviews a listing looks unattended. Our guidance, not a Google rule. */
const ENOUGH_PHOTOS = 5;
const ENOUGH_REVIEWS = 20;

export interface GapReport {
  business: Business;
  competitors: Business[];
  review_gap: number; // top competitor's count minus ours (>= 0)
  rank_by_reviews: number; // 1 = most reviews among the group
  group_size: number;
  headline: string;
  /** What is filled in on the listing and what is missing. */
  checks: ProfileCheck[];
}

function headline(me: Business, top: Business | null, gap: number, rank: number, n: number): string {
  if (top === null || me.review_count === null) {
    return "We could not find enough nearby businesses to compare yet.";
  }
  if (gap === 0) return `You lead your area with ${me.review_count} reviews. Keep the gap wide.`;
  return (
    `${top.name} has ${top.review_count} reviews; you have ${me.review_count}. ` +
    `You rank ${rank} of ${n} nearby by review count.`
  );
}

/** Listing details read in the same Details call as the report (no extra Google cost). */
export interface ShopDetails {
  /** Google's primary place type, e.g. "clothing_store". */
  primary_type: string | null;
  types: string[];
  /** Google's own label for the primary type, e.g. "Clothing store". */
  type_label: string | null;
  /** Short address, e.g. "Indiranagar, Bengaluru". */
  address: string | null;
  /** ISO 3166-1 alpha-2, uppercase; null when Google gave none. */
  country_code: string | null;
}

export async function buildReport(placeId: string): Promise<GapReport> {
  return (await buildReportDetailed(placeId)).report;
}

/** The report plus the listing's own details (the sales demo's header and category). */
export async function buildReportDetailed(placeId: string): Promise<{ report: GapReport; shop: ShopDetails }> {
  const [me, competitors, shop, checks] = await fetchBusinesses(placeId);
  return { report: { ...gapReportFrom(me, competitors), checks }, shop };
}

function gapReportFrom(me: Business, competitors: Business[]): Omit<GapReport, "checks"> {
  // Stable sort by count, descending (ties keep Places' order, like Python's sort).
  const withCounts = competitors
    .filter((c) => c.review_count !== null)
    .sort((a, b) => (b.review_count ?? 0) - (a.review_count ?? 0));
  const top3 = withCounts.slice(0, 3);
  const top = top3[0] ?? null;

  const mine = me.review_count ?? 0;
  const gap = top ? Math.max(0, (top.review_count ?? 0) - mine) : 0;
  const group = [mine, ...withCounts.map((c) => c.review_count ?? 0)];
  const rank = [...group].sort((a, b) => b - a).indexOf(mine) + 1;
  return {
    business: me,
    competitors: top3,
    review_gap: gap,
    rank_by_reviews: rank,
    group_size: group.length,
    headline: headline(me, top, gap, rank, group.length),
  };
}

interface PlaceJson {
  id?: string;
  displayName?: { text?: string };
  rating?: number;
  userRatingCount?: number;
  location?: { latitude: number; longitude: number };
  primaryType?: string;
  types?: string[];
  primaryTypeDisplayName?: { text?: string };
  shortFormattedAddress?: string;
  addressComponents?: { shortText?: string; types?: string[] }[];
  nationalPhoneNumber?: string;
  websiteUri?: string;
  regularOpeningHours?: { periods?: unknown[] };
  photos?: { name?: string }[];
}

export function profileChecks(p: PlaceJson): ProfileCheck[] {
  const photos = p.photos?.length ?? 0;
  const reviews = p.userRatingCount ?? 0;
  return [
    { key: "category", ok: Boolean(p.primaryType) },
    { key: "phone", ok: Boolean(p.nationalPhoneNumber) },
    { key: "hours", ok: Boolean(p.regularOpeningHours?.periods?.length) },
    { key: "photos", ok: photos >= ENOUGH_PHOTOS, count: photos },
    { key: "website", ok: Boolean(p.websiteUri) },
    { key: "reviews", ok: reviews >= ENOUGH_REVIEWS, count: reviews },
  ];
}

function toShop(p: PlaceJson): ShopDetails {
  const code = p.addressComponents?.find((c) => c.types?.includes("country"))?.shortText;
  return {
    primary_type: p.primaryType ?? null,
    types: Array.isArray(p.types) ? p.types.filter((t) => typeof t === "string") : [],
    type_label: p.primaryTypeDisplayName?.text || null,
    address: p.shortFormattedAddress || null,
    country_code: code && /^[A-Za-z]{2}$/.test(code) ? code.toUpperCase() : null,
  };
}

const toBusiness = (p: PlaceJson, fallbackId: string): Business => ({
  place_id: p.id ?? fallbackId,
  name: p.displayName?.text ?? "",
  rating: p.rating ?? null,
  review_count: p.userRatingCount ?? null,
});

async function fetchBusinesses(placeId: string): Promise<[Business, Business[], ShopDetails, ProfileCheck[]]> {
  const env = getEnv();
  if (!env.googlePlacesApiKey) {
    if (env.isLocal) return fake(placeId);
    throw new PlacesUnavailableError("GOOGLE_PLACES_API_KEY is not configured");
  }
  const key = env.googlePlacesApiKey;
  try {
    const det = await fetch(DETAILS_URL + encodeURIComponent(placeId), {
      headers: {
        "X-Goog-Api-Key": key,
        // rating already makes this an Enterprise call; every other field here is Enterprise
        // or below, so the profile check adds no cost.
        "X-Goog-FieldMask":
          "id,displayName,rating,userRatingCount,location,primaryType,types,primaryTypeDisplayName,shortFormattedAddress,addressComponents,nationalPhoneNumber,websiteUri,regularOpeningHours.periods,photos.name",
      },
      signal: AbortSignal.timeout(10_000),
    });
    if (!det.ok) throw new Error(`HTTP ${det.status}`);
    const d = (await det.json()) as PlaceJson;
    const me = toBusiness(d, placeId);
    const shop = toShop(d);
    const checks = profileChecks(d);
    if (!d.location) return [me, [], shop, checks];

    const body: Record<string, unknown> = {
      maxResultCount: 20,
      locationRestriction: {
        circle: { center: { latitude: d.location.latitude, longitude: d.location.longitude }, radius: SEARCH_RADIUS_M },
      },
    };
    if (d.primaryType) body.includedPrimaryTypes = [d.primaryType];
    const near = await fetch(NEARBY_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": key,
        "X-Goog-FieldMask": "places.id,places.displayName,places.rating,places.userRatingCount",
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
    });
    if (!near.ok) throw new Error(`HTTP ${near.status}`);
    const places = ((await near.json()) as { places?: PlaceJson[] }).places ?? [];
    return [me, places.filter((p) => p.id !== me.place_id).map((p) => toBusiness(p, "")), shop, checks];
  } catch (err) {
    throw new PlacesUnavailableError(`Places lookup failed: ${err instanceof Error ? err.message : err}`);
  }
}

/** Deterministic local/dev data so the UI is buildable without a key. */
function fake(placeId: string): [Business, Business[], ShopDetails, ProfileCheck[]] {
  return [
    { place_id: placeId, name: "Your Business", rating: 4.3, review_count: 47 },
    [
      { place_id: "local-c1", name: "City Mart", rating: 4.6, review_count: 180 },
      { place_id: "local-c2", name: "Sharma Traders", rating: 4.5, review_count: 132 },
      { place_id: "local-c3", name: "Corner Cafe", rating: 4.4, review_count: 96 },
    ],
    {
      primary_type: "store",
      types: ["store", "point_of_interest", "establishment"],
      type_label: "Store",
      address: "Indiranagar, Bengaluru",
      country_code: "IN",
    },
    profileChecks({ primaryType: "store", nationalPhoneNumber: "080 4000 0000", photos: [{}, {}], userRatingCount: 47 }),
  ];
}

/**
 * Records the lead and emails the report. The email is used once, to send
 * this report; it is not added to any marketing list.
 */
export async function emailReport(db: DbLike, placeId: string, email: string): Promise<void> {
  const report = await buildReport(placeId);
  await db.insert(schema.leads).values({
    id: crypto.randomUUID(),
    email: email.toLowerCase(),
    placeId,
    businessName: report.business.name,
    source: "gap_report",
  });

  const lines = report.competitors
    .map((c) => `- ${c.name}: ${c.review_count} reviews, rating ${c.rating}`)
    .join("\n");
  await sendEmail(email, "gap_report", {
    business_name: report.business.name,
    headline: report.headline,
    competitor_lines: lines || "- (none found nearby)",
    signup_url: `${getEnv().frontendBaseUrl.replace(/\/+$/, "")}/signup?place=${encodeURIComponent(placeId)}&name=${encodeURIComponent(report.business.name)}`,
  });
}
