/**
 * Google Places integration - business search and review URL construction.
 * Port of backend/app/services/places.py. See documents/04-ARCHITECTURE.md
 * section 9.3. Used at signup (SRS-18.3) and at admin activation (FR-34/35).
 * Never used for trial metering (C-2).
 */
import { getEnv } from "@/server/env";
import { callGoogle, GoogleLimitError } from "./googleUsage";

const PLACES_SEARCH_URL = "https://places.googleapis.com/v1/places:searchText";
const PLACES_AUTOCOMPLETE_URL = "https://places.googleapis.com/v1/places:autocomplete";
const PLACES_DETAILS_URL = "https://places.googleapis.com/v1/places/";

export interface PlaceResult {
  place_id: string;
  name: string;
  address: string;
  rating: number | null;
  review_count: number | null;
  /** Metres from the searcher; only when their exact position is known. */
  distance_m?: number;
  /** True when only the name and address are known (rating not looked up), so null isn't "no rating". */
  partial?: boolean;
}

interface LatLng {
  latitude: number;
  longitude: number;
}

/**
 * Where the search is made from. Without it Google assumes the caller's own IP, which is our
 * server in Singapore: "sharma sweets" then finds a shop in Canada and "momos" finds nothing.
 */
export interface SearchFrom {
  /** ISO country, uppercase. */
  country: string;
  at?: LatLng;
  /** True for the device's own position, false for a rough one read from the IP address. */
  exact?: boolean;
}

const INDIA = { low: { latitude: 6.5, longitude: 68.1 }, high: { latitude: 35.7, longitude: 97.4 } };
const EXACT_RADIUS_M = 3_000;
const ROUGH_RADIUS_M = 50_000; // the largest circle Google accepts

/** A preference, not a limit: an area typed in the query still wins. */
function locationBias(from: SearchFrom): Record<string, unknown> {
  if (from.at) {
    return { locationBias: { circle: { center: from.at, radius: from.exact ? EXACT_RADIUS_M : ROUGH_RADIUS_M } } };
  }
  return from.country === "IN" ? { locationBias: { rectangle: INDIA } } : {};
}

export function metresBetween(a: LatLng, b: LatLng): number {
  const rad = Math.PI / 180;
  const x = (b.longitude - a.longitude) * rad * Math.cos(((a.latitude + b.latitude) / 2) * rad);
  const y = (b.latitude - a.latitude) * rad;
  return Math.round(6_371_000 * Math.hypot(x, y));
}

function latLng(lat: string | null, lng: string | null): LatLng | null {
  if (!lat || !lng) return null;
  const at = { latitude: Number(lat), longitude: Number(lng) };
  return Math.abs(at.latitude) <= 90 && Math.abs(at.longitude) <= 180 ? at : null;
}

/** The device's position when the page sent one (?lat=&lng=), else the rough one Vercel reads from the IP. */
export function searchFrom(request: Request): SearchFrom {
  const params = new URL(request.url).searchParams;
  const header = request.headers.get("x-vercel-ip-country")?.toUpperCase() ?? "";
  const country = /^[A-Z]{2}$/.test(header) ? header : "IN"; // launch market
  const device = latLng(params.get("lat"), params.get("lng"));
  if (device) return { country, at: device, exact: true };
  const rough = latLng(request.headers.get("x-vercel-ip-latitude"), request.headers.get("x-vercel-ip-longitude"));
  return rough ? { country, at: rough } : { country };
}

/** Raised when the Places API key is not configured or the call fails. */
export class PlacesUnavailableError extends Error {
  /** A limit is used up: Google's (429), or our own monthly stop. */
  quota = false;

  static from(what: string, err: unknown): PlacesUnavailableError {
    const reason = err instanceof Error ? err.message : String(err);
    const out = new PlacesUnavailableError(`${what} failed: ${reason}`);
    out.quota = err instanceof GoogleLimitError || reason === "HTTP 429";
    return out;
  }
}

/**
 * SRS-11.12: ambiguous matches are queued for manual resolution, never
 * guessed - attaching the wrong Place ID sends every review to a stranger's
 * business (R-20).
 */
export class AmbiguousPlaceError extends Error {
  constructor(public candidates: PlaceResult[]) {
    super(`${candidates.length} ambiguous matches`);
  }
}

/** Stable stand-in for Python's per-process string hash, for local fake ids only. */
function fakeHash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619) >>> 0;
  return h % 100000;
}

export function textSearch(body: Record<string, unknown>, fields: string): Promise<Response> {
  return callGoogle("text", PLACES_SEARCH_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Goog-Api-Key": getEnv().googlePlacesApiKey, "X-Goog-FieldMask": fields },
    body: JSON.stringify(body),
  });
}

export async function searchPlaces(
  query: string,
  near?: string | null,
  from: SearchFrom = { country: "IN" },
): Promise<PlaceResult[]> {
  const env = getEnv();
  if (!env.googlePlacesApiKey) {
    if (env.isLocal) {
      const clean = query.trim() || "Sample Business";
      const n = fakeHash(clean);
      return [
        {
          place_id: `ChIJ_local_${n}`,
          name: clean,
          address: "100 Feet Rd, Indiranagar, Bengaluru, Karnataka 560038",
          rating: 4.9,
          review_count: 142,
        },
        {
          place_id: `ChIJ_local_alt_${n}`,
          name: `${clean} (Main Branch)`,
          address: "12th Main Rd, HAL 2nd Stage, Indiranagar, Bengaluru, Karnataka 560008",
          rating: 4.8,
          review_count: 89,
        },
      ];
    }
    throw new PlacesUnavailableError("GOOGLE_PLACES_API_KEY is not configured");
  }

  try {
    const resp = await textSearch(
      {
        textQuery: near ? `${query} near ${near}` : query,
        languageCode: "en",
        regionCode: from.country,
        ...locationBias(from),
      },
      "places.id,places.displayName,places.formattedAddress,places.rating,places.userRatingCount,places.location",
    );
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const data = (await resp.json()) as {
      places?: {
        id?: string;
        displayName?: { text?: string };
        formattedAddress?: string;
        rating?: number;
        userRatingCount?: number;
        location?: LatLng;
      }[];
    };
    return (data.places ?? []).map((p) => ({
      place_id: p.id ?? "",
      name: p.displayName?.text ?? "",
      address: p.formattedAddress ?? "",
      rating: p.rating ?? null,
      review_count: p.userRatingCount ?? null,
      ...(from.exact && from.at && p.location ? { distance_m: metresBetween(from.at, p.location) } : {}),
    }));
  } catch (err) {
    throw PlacesUnavailableError.from("Places search", err);
  }
}

/** Google's type-ahead: finds "Nirmal Momos Point" from "nirmal mom", which the text search can't. */
async function autocompletePlaces(query: string, from: SearchFrom): Promise<PlaceResult[]> {
  const resp = await callGoogle("autocomplete", PLACES_AUTOCOMPLETE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Goog-Api-Key": getEnv().googlePlacesApiKey },
    body: JSON.stringify({
      input: query,
      languageCode: "en",
      includedRegionCodes: [from.country.toLowerCase()],
      ...locationBias(from),
      ...(from.exact && from.at ? { origin: from.at } : {}),
    }),
  });
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  const data = (await resp.json()) as {
    suggestions?: {
      placePrediction?: {
        placeId?: string;
        structuredFormat?: { mainText?: { text?: string }; secondaryText?: { text?: string } };
        types?: string[];
        distanceMeters?: number;
      };
    }[];
  };
  return (data.suggestions ?? []).flatMap(({ placePrediction: p }) =>
    // Streets and localities come back too; only businesses can be picked.
    p?.placeId && p.types?.some((t) => t === "establishment" || t === "point_of_interest")
      ? [
          {
            place_id: p.placeId,
            name: p.structuredFormat?.mainText?.text ?? "",
            address: p.structuredFormat?.secondaryText?.text ?? "",
            rating: null,
            review_count: null,
            partial: true,
            ...(p.distanceMeters !== undefined ? { distance_m: p.distanceMeters } : {}),
          },
        ]
      : [],
  );
}

const words = (text: string) => text.toLowerCase().replace(/['’]/g, "").split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean);

/** Share of the typed words that start a word of the name or address, 0 to 1. */
function matchShare(query: string[], r: PlaceResult): number {
  const text = words(`${r.name} ${r.address}`);
  return query.length ? query.filter((q) => text.some((t) => t.startsWith(q))).length / query.length : 0;
}

const MAX_RESULTS = 12;

/**
 * Find a shop the way a person types it: a name, half a name, a name with an area, or a pasted
 * Google Maps link. The text search and the type-ahead each miss shops the other finds, so both
 * run and the results holding most of the typed words come first. For lists a person picks from;
 * `resolvePlaceId` keeps the plain search because it must not see more candidates than needed.
 */
export async function findShops(query: string, from: SearchFrom, near?: string | null): Promise<PlaceResult[]> {
  if (!getEnv().googlePlacesApiKey) return searchPlaces(query, near, from); // local fakes, or "unavailable"

  const link = mapsLinkIn(query);
  if (link) {
    const target = await readMapsLink(link);
    if (!target) return [];
    return searchPlaces(target.name, null, target.at ? { country: from.country, at: target.at, exact: true } : from);
  }

  const [text, typed] = await Promise.allSettled([searchPlaces(query, near, from), autocompletePlaces(query, from)]);
  if (text.status === "rejected" && (typed.status === "rejected" || !typed.value.length)) throw text.reason;
  const merged = new Map<string, PlaceResult>();
  for (const result of [text, typed]) {
    if (result.status === "fulfilled") for (const r of result.value) if (!merged.has(r.place_id)) merged.set(r.place_id, r);
  }
  const typedWords = words(query);
  return [...merged.values()]
    .map((r) => ({ r, share: matchShare(typedWords, r) }))
    .sort((a, b) => b.share - a.share)
    .slice(0, MAX_RESULTS)
    .map(({ r }) => r);
}

/**
 * The standard public write-review deep link (FR-35). It still requires the
 * customer to sign in and type/paste manually (C-1); no prefill exists.
 */
export function buildReviewUrl(placeId: string): string {
  return `https://search.google.com/local/writereview?placeid=${encodeURIComponent(placeId)}`;
}

/** Current rating + review count, for baseline capture (FR-39) and the weekly poll (SRS-14.1). */
export async function getPlaceSnapshot(placeId: string): Promise<[rating: number | null, count: number | null]> {
  const env = getEnv();
  if (!env.googlePlacesApiKey) {
    if (env.isLocal) return [4.9, 142];
    throw new PlacesUnavailableError("GOOGLE_PLACES_API_KEY is not configured");
  }
  try {
    const resp = await callGoogle("details", PLACES_DETAILS_URL + encodeURIComponent(placeId), {
      headers: { "X-Goog-Api-Key": env.googlePlacesApiKey, "X-Goog-FieldMask": "rating,userRatingCount" },
    });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const data = (await resp.json()) as { rating?: number; userRatingCount?: number };
    return [data.rating ?? null, data.userRatingCount ?? null];
  } catch (err) {
    throw PlacesUnavailableError.from("Places details", err);
  }
}

/* ------------------------------------------------- Maps link resolution */

// Only Google Maps link hosts may be fetched. The resolver takes an
// admin-typed URL and follows redirects, so without an allowlist it could be
// pointed at internal addresses (SSRF). Each redirect hop is re-checked.
const MAPS_HOSTS = new Set([
  "maps.app.goo.gl",
  "goo.gl",
  "g.co",
  "share.google",
  "maps.google.com",
  "google.com",
  "www.google.com",
]);
const MAX_HOPS = 5;

export function isAllowedMapsUrl(url: string): boolean {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return false;
  }
  const host = parsed.hostname.toLowerCase();
  return parsed.protocol === "https:" && (MAPS_HOSTS.has(host) || host.endsWith(".google.com"));
}

async function expandShortLink(url: string): Promise<string> {
  let current = url;
  try {
    for (let i = 0; i < MAX_HOPS; i++) {
      if (!isAllowedMapsUrl(current)) return current; // never fetch an off-Google host
      const resp = await fetch(current, { redirect: "manual", signal: AbortSignal.timeout(10_000) });
      const location = resp.headers.get("location");
      if (resp.status < 300 || resp.status >= 400 || !location) return current;
      current = new URL(location, current).toString();
    }
  } catch {
    // fall through: parse what we have
  }
  return current;
}

export function extractPlaceIdFromUrl(url: string): string | null {
  const direct = /[?&]place_id=([^&]+)/.exec(url);
  if (direct) return direct[1];
  const cid = /!1s(0x[0-9a-fA-F]+:0x[0-9a-fA-F]+)/.exec(url);
  return cid ? cid[1] : null; // CID-style identifier, not a Place ID proper
}

export function extractNameFromUrl(url: string): string | null {
  const match = /\/place\/([^/@]+)/.exec(url);
  return match ? match[1].replaceAll("+", " ") : null;
}

/** A Google Maps link inside pasted text (the app shares "Shop name https://maps.app.goo.gl/..."). */
export function mapsLinkIn(text: string): string | null {
  const url = /https:\/\/\S+/.exec(text)?.[0] ?? null;
  return url && isAllowedMapsUrl(url) ? url : null;
}

/** The shop's name and position from a Maps link, following short links. Null when it names no shop. */
export async function readMapsLink(link: string): Promise<{ name: string; at: LatLng | null } | null> {
  const url = await expandShortLink(link);
  // Phones share ?q=Name,+Address; computers share /place/Name/@lat,lng with the pin in !3d..!4d..
  let name: string | null;
  try {
    name = extractNameFromUrl(url);
    name = name ? decodeURIComponent(name) : new URL(url).searchParams.get("q");
  } catch {
    return null;
  }
  if (!name?.trim()) return null;
  const pin = /!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/.exec(url) ?? /@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/.exec(url);
  return { name: name.trim().slice(0, 200), at: pin ? latLng(pin[1], pin[2]) : null };
}

/**
 * Resolve a Google Maps share link, full maps.google.com URL, a raw Place ID,
 * or a name+city search string to one Place ID (SRS-11.11).
 */
export async function resolvePlaceId(input: string): Promise<string> {
  let query = input.trim();

  // Anything without a URL scheme and without spaces is a candidate raw ID.
  if (query.startsWith("ChIJ") || (!query.startsWith("http") && !query.includes(" "))) return query;

  if (query.startsWith("http")) {
    const expanded = await expandShortLink(query);
    const placeId = extractPlaceIdFromUrl(expanded);
    if (placeId) return placeId;
    query = extractNameFromUrl(expanded) ?? query;
  }

  const results = await searchPlaces(query);
  if (results.length === 0) throw new PlacesUnavailableError(`No match found for: ${query}`);
  if (results.length > 1) throw new AmbiguousPlaceError(results);
  return results[0].place_id;
}

/**
 * The ISO country of a Google place, from its address components. Decides which
 * market (currency, tier) a business belongs to, so it is read server-side from
 * Google, not taken from the signup form. Null when unknown or Google is
 * unavailable: the caller falls back to the visitor's country.
 */
export async function placeCountry(placeId: string): Promise<string | null> {
  const env = getEnv();
  if (!env.googlePlacesApiKey) return null;
  try {
    const resp = await callGoogle("address", PLACES_DETAILS_URL + encodeURIComponent(placeId), {
      headers: { "X-Goog-Api-Key": env.googlePlacesApiKey, "X-Goog-FieldMask": "addressComponents" },
    });
    if (!resp.ok) return null;
    const data = (await resp.json()) as { addressComponents?: { shortText?: string; types?: string[] }[] };
    const code = data.addressComponents?.find((c) => c.types?.includes("country"))?.shortText;
    return code && /^[A-Za-z]{2}$/.test(code) ? code.toUpperCase() : null;
  } catch {
    return null;
  }
}
