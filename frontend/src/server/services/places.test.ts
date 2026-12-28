import { afterEach, describe, expect, it, vi } from "vitest";

const envOverride = vi.hoisted(() => ({ googlePlacesApiKey: "" }));
vi.mock("@/server/env", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/server/env")>();
  return { ...actual, getEnv: () => ({ ...actual.getEnv(), ...envOverride }) };
});

// These tests fake Google, so they must not add to the real count.
vi.mock("./googleUsage", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./googleUsage")>()),
  callGoogle: (_kind: string, url: string, init: RequestInit) => fetch(url, init),
}));

import { makeRequest } from "@/server/testing/helpers";
import {
  AmbiguousPlaceError,
  buildReviewUrl,
  extractNameFromUrl,
  extractPlaceIdFromUrl,
  findShops,
  getPlaceSnapshot,
  isAllowedMapsUrl,
  mapsLinkIn,
  readMapsLink,
  resolvePlaceId,
  searchFrom,
  searchPlaces,
} from "./places";

afterEach(() => {
  vi.unstubAllGlobals();
  envOverride.googlePlacesApiKey = "";
});

describe("local fake data (no API key, ENVIRONMENT=local)", () => {
  it("returns two stable fake places", async () => {
    const a = await searchPlaces("  Smile Dental ");
    const b = await searchPlaces("Smile Dental");
    expect(a).toHaveLength(2);
    expect(a[0].name).toBe("Smile Dental");
    expect(a[1].name).toBe("Smile Dental (Main Branch)");
    expect(a).toEqual(b);
    expect(a[0].place_id).toMatch(/^ChIJ_local_\d+$/);
  });

  it("defaults the query and snapshot", async () => {
    expect((await searchPlaces("  "))[0].name).toBe("Sample Business");
    expect(await getPlaceSnapshot("anything")).toEqual([4.9, 142]);
  });
});

describe("url helpers", () => {
  it("builds the public write-review link", () => {
    expect(buildReviewUrl("ChIJabc")).toBe("https://search.google.com/local/writereview?placeid=ChIJabc");
  });

  it("only allows https Google hosts (SSRF guard)", () => {
    expect(isAllowedMapsUrl("https://maps.app.goo.gl/abc")).toBe(true);
    expect(isAllowedMapsUrl("https://www.google.com/maps/place/x")).toBe(true);
    expect(isAllowedMapsUrl("https://evil.google.com.attacker.io/x")).toBe(false);
    expect(isAllowedMapsUrl("http://maps.app.goo.gl/abc")).toBe(false);
    expect(isAllowedMapsUrl("https://169.254.169.254/latest")).toBe(false);
    expect(isAllowedMapsUrl("not a url")).toBe(false);
  });

  it("extracts ids and names from canonical urls", () => {
    expect(extractPlaceIdFromUrl("https://www.google.com/maps?q=x&place_id=ChIJxyz&z=1")).toBe("ChIJxyz");
    expect(extractPlaceIdFromUrl("https://x/data=!1s0x3bae:0x1f2e!2")).toBe("0x3bae:0x1f2e");
    expect(extractPlaceIdFromUrl("https://x/nothing")).toBeNull();
    expect(extractNameFromUrl("https://www.google.com/maps/place/Smile+Dental+Care/@12.9,77.6")).toBe(
      "Smile Dental Care",
    );
  });
});

describe("resolvePlaceId", () => {
  it("passes raw ids through without any network call", async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    expect(await resolvePlaceId("ChIJabc123")).toBe("ChIJabc123");
    expect(await resolvePlaceId("someRawId")).toBe("someRawId");
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("refuses to guess between several matches (SRS-11.12)", async () => {
    await expect(resolvePlaceId("Smile Dental Bengaluru")).rejects.toBeInstanceOf(AmbiguousPlaceError);
  });

  it("never fetches an off-Google host", async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    await resolvePlaceId("https://internal.example/place/Foo+Bar").catch(() => {});
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("follows a short link and reads the place_id", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValueOnce(
        new Response(null, { status: 302, headers: { location: "https://www.google.com/maps?place_id=ChIJredirected" } }),
      ).mockResolvedValue(new Response("ok", { status: 200 })),
    );
    expect(await resolvePlaceId("https://maps.app.goo.gl/abc")).toBe("ChIJredirected");
  });
});

describe("searchFrom", () => {
  it("prefers the device's position, then the IP's, then the country, then India", () => {
    const ip = { "x-vercel-ip-country": "ca", "x-vercel-ip-latitude": "51.05", "x-vercel-ip-longitude": "-114.07" };
    expect(searchFrom(makeRequest("/x?lat=28.65&lng=77.19", { headers: ip }))).toEqual({
      country: "CA", at: { latitude: 28.65, longitude: 77.19 }, exact: true,
    });
    expect(searchFrom(makeRequest("/x", { headers: ip }))).toEqual({ country: "CA", at: { latitude: 51.05, longitude: -114.07 } });
    expect(searchFrom(makeRequest("/x?lat=999&lng=abc"))).toEqual({ country: "IN" });
  });
});

describe("findShops (Google faked)", () => {
  type Call = { url: string; body: Record<string, unknown> };
  const textPlace = (id: string, name: string, address: string) => ({
    id, displayName: { text: name }, formattedAddress: address, rating: 4, userRatingCount: 9, location: { latitude: 28.65, longitude: 77.19 },
  });
  const typed = (placeId: string, main: string, second: string, types = ["establishment"]) => ({
    placePrediction: { placeId, structuredFormat: { mainText: { text: main }, secondaryText: { text: second } }, types, distanceMeters: 168 },
  });
  function google(answers: { text?: unknown[] | number; typed?: unknown[] | number }): Call[] {
    envOverride.googlePlacesApiKey = "test-key";
    const calls: Call[] = [];
    vi.stubGlobal("fetch", vi.fn(async (url: string, init?: RequestInit) => {
      calls.push({ url, body: init?.body ? JSON.parse(String(init.body)) : {} });
      const auto = url.endsWith(":autocomplete");
      const a = auto ? answers.typed : answers.text;
      if (typeof a === "number") return new Response("{}", { status: a });
      return Response.json(auto ? { suggestions: a ?? [] } : { places: a ?? [] });
    }));
    return calls;
  }
  const here = { country: "IN", at: { latitude: 28.65, longitude: 77.19 }, exact: true };

  it("puts the shop holding every typed word first, even half-typed, and drops streets", async () => {
    const calls = google({
      text: [textPlace("med", "Nirmal Medical Centre", "Sainik Farm, New Delhi")],
      typed: [
        typed("street", "Mominpura Street", "Nirmal, Telangana", ["geocode", "route"]),
        typed("nmp", "Nirmal Momos Point", "Karol Bagh, New Delhi"),
        typed("med", "Nirmal Medical Centre", "New Delhi"),
      ],
    });
    const found = await findShops("nirmal mom", here);
    expect(found.map((r) => r.place_id)).toEqual(["nmp", "med"]);
    expect(found[0]).toMatchObject({ partial: true, distance_m: 168 });
    expect(found[1]).toMatchObject({ review_count: 9, distance_m: 0 }); // the fuller of the two answers
    for (const c of calls) expect(c.body.locationBias).toEqual({ circle: { center: here.at, radius: 3000 } });
  });

  it("searches India, not the server's own city, when nothing is known about the visitor", async () => {
    const calls = google({ text: [] });
    await findShops("sharma sweets", { country: "IN" });
    for (const c of calls) expect(c.body.locationBias).toHaveProperty("rectangle");
    expect(calls.find((c) => c.url.endsWith(":searchText"))?.body.regionCode).toBe("IN");
  });

  it("still answers when one of the two searches is out of quota, and says so when both are", async () => {
    google({ text: 429, typed: [typed("nmp", "Nirmal Momos Point", "Karol Bagh")] });
    expect(await findShops("nirmal momos", here)).toHaveLength(1);
    google({ text: 429, typed: 429 });
    await expect(findShops("nirmal momos", here)).rejects.toMatchObject({ quota: true });
  });

  it("reads a pasted Google Maps link and searches at its pin", async () => {
    const link = "https://www.google.com/maps/place/Nirmal+Momos+Point/@28.65,77.18,17z/data=!3m1!4b1!3d28.6519!4d77.1909";
    expect(mapsLinkIn(`Nirmal Momos ${link}`)).toBe(link);
    expect(mapsLinkIn("https://evil.example/maps")).toBeNull();
    const calls = google({ text: [textPlace("nmp", "Nirmal Momos Point", "Karol Bagh")] });
    expect((await findShops(link, { country: "IN" })).map((r) => r.place_id)).toEqual(["nmp"]);
    expect(calls.at(-1)?.body).toMatchObject({
      textQuery: "Nirmal Momos Point",
      locationBias: { circle: { center: { latitude: 28.6519, longitude: 77.1909 } } },
    });
  });

  it("reads the name from a phone's ?q= link, and nothing from a broken one", async () => {
    google({});
    expect(await readMapsLink("https://maps.google.com/?q=Pookie+momos,+Karol+Bagh&ftid=0x1:0x2")).toEqual({ name: "Pookie momos, Karol Bagh", at: null });
    expect(await readMapsLink("https://www.google.com/maps/place/%E0%A4%A/@1,2")).toBeNull();
  });
});
