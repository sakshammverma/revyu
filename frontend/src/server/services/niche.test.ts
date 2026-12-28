/** What a shop sells and who competes with it, on real listings read from Google in Delhi and Bengaluru. */
import { describe, expect, it } from "vitest";

import { pickRivals } from "./gapReport";
import { fit, nicheFor, nicheFromText } from "./niche";

describe("nicheFor", () => {
  it.each([
    // name, Google's primary type, other types, what it sells
    ["Nirmal Momos Point", "restaurant", [], "momos"],
    ["Dolma Aunty Momo Since 1994", "fast_food_restaurant", [], "momos"],
    ["Aunty Momo", "chinese_restaurant", [], "momos"],
    ["दिल्ली मोमोज", null, [], "momos"],
    ["Gk famous chaat corner", "north_indian_restaurant", [], "chaat"],
    ["Somvir Fruit Chaat Bhandar | Tis Hazari Court", "grocery_store", [], "chaat"],
    ["Lokesh Pav Bhaji & Vada Pav Stall", "fast_food_restaurant", [], "vada pav"],
    ["Chai Tapri", "coffee_shop", [], "chai tea stall"],
    ["Munnu paanwala", "food_store", [], "paan shop"],
    ["Juice guys Saket", "juice_shop", [], "juice"],
    ["Rapid Repair Zone | Mobile & Laptop Repair", "service", [], "mobile repair shop"],
    ["Shine Mobile Centre", null, ["electronics_store", "home_goods_store", "store"], "mobile shop"],
    ["Swastik Salon", "sports_activity_location", [], "hair salon"],
    ["Sharma Sweets", "confectionery", ["gift_shop", "candy_store"], "sweet shop"],
    // Nothing in the name: Google's category decides.
    ["Truffles", "hamburger_restaurant", [], "burger"],
    ["Style", "hair_salon", [], "hair salon"],
    ["Guru Ji Food Corner", "food_court", ["food_court", "food"], "fast food stall"],
    ["Raju Ki Dukaan", null, ["food", "point_of_interest", "establishment"], "fast food stall"],
    ["Kake Di Hatti", "restaurant", ["restaurant", "food"], "indian restaurant"],
    // The category overrules a name that means something else.
    ["Momo's Boutique", "clothing_store", [], "clothing shop"],
    ["New Tera Hotel", "north_indian_restaurant", [], "indian restaurant"],
  ])("%s [%s] -> %s", (name, primaryType, types, query) => {
    expect(nicheFor({ name, primaryType, types: types as string[] })?.query).toBe(query);
  });

  it("uses Google's own words for a category outside the table", () => {
    expect(nicheFor({ name: "Bodhi", primaryType: "thai_restaurant", typeLabel: "Thai restaurant" })?.query).toBe("thai restaurant");
  });

  it("says nothing rather than guess when neither the name nor the category tells", () => {
    expect(nicheFor({ name: "Gupta & Sons", primaryType: null, types: ["point_of_interest", "establishment"] })).toBeNull();
    expect(nicheFor({ name: "Verma Enterprises", primaryType: "service", types: ["service"] })).toBeNull();
  });
});

describe("fit", () => {
  const momos = nicheFor({ name: "Nirmal Momos Point", primaryType: "restaurant" })!;
  const stall = nicheFor({ name: "Guru Ji Food Corner", primaryType: "food_court" })!;
  const repair = nicheFor({ name: "Rapid Repair Zone | Mobile & Laptop Repair", primaryType: "service" })!;

  it("never matches a food stall with a bank, a hospital or a temple", () => {
    for (const niche of [momos, stall, repair]) {
      expect(fit(niche, { name: "HDFC Bank", primaryType: "bank" })).toBeNull();
      expect(fit(niche, { name: "Apollo Spectra Hospitals", primaryType: "hospital" })).toBeNull();
      expect(fit(niche, { name: "Kalkaji mandir", primaryType: "hindu_temple" })).toBeNull();
    }
  });

  it("never matches a momos or food stall with Burger King", () => {
    const bk = { name: "Burger King", primaryType: "fast_food_restaurant" };
    expect(fit(momos, bk)).toBeNull();
    expect(fit(stall, bk)).toBeNull();
  });

  it("ranks a brand below a local shop of the same kind, and a different dish not at all", () => {
    const pizza = nicheFor({ name: "Raju Pizza Point" })!;
    expect(fit(pizza, { name: "Laziz Pizza", primaryType: "pizza_restaurant" })).toBe("same");
    expect(fit(pizza, { name: "Domino's Pizza", primaryType: "pizza_restaurant" })).toBe("brand");
    expect(fit(momos, { name: "K.B.Chaat", primaryType: "fast_food_restaurant" })).toBeNull();
    expect(fit(momos, { name: "Topick", primaryType: "food_court" })).toBe("close");
  });
});

describe("nicheFromText", () => {
  it("knows common words and trusts Google for the rest", () => {
    const momos = nicheFromText("Steam momos")!;
    expect(momos.query).toBe("steam momos");
    expect(fit(momos, { name: "Pookie momos", primaryType: "food_court" })).toBe("same");
    const cycles = nicheFromText("cycle repair")!;
    expect(fit(cycles, { name: "Gupta Cycle Works", primaryType: "store" })).toBe("close");
    expect(nicheFromText(" ? ")).toBeNull();
  });
});

describe("pickRivals", () => {
  const at = { latitude: 28.6519, longitude: 77.1909 };
  const north = (metres: number) => ({ latitude: at.latitude + metres / 111_195, longitude: at.longitude });
  const place = (name: string, primaryType: string | undefined, userRatingCount: number | undefined, metres: number, more = {}) => ({
    id: `${name}-${metres}`, displayName: { text: name }, primaryType, userRatingCount, location: north(metres), ...more,
  });
  const me = { id: "me", displayName: { text: "Nirmal Momos Point" }, primaryType: "restaurant", userRatingCount: 247, location: at };
  const momos = nicheFor({ name: "Nirmal Momos Point", primaryType: "restaurant" })!;
  const names = (list: { name: string }[]) => list.map((r) => r.name);

  it("keeps only open, rated momos shops within 3 km", () => {
    const got = pickRivals(me, momos, [
      { ...me },
      place("Pookie momos", "food_court", 7, 389),
      place("Bikanervala", "family_restaurant", 12109, 482),
      place("The Punch MOMO", "food_court", 147, 706),
      place("Rahul Momo's Point", "fast_food_restaurant", 614, 827),
      place("Ujala Momos Corner", "restaurant", 10, 1026, { businessStatus: "CLOSED_PERMANENTLY" }),
      place("CRISPYFRY MOMOS", "fast_food_restaurant", undefined, 1962),
      place("NIRMAL MOMO'S POINT", "restaurant", 90, 2000),
      place("Nirmal Momos Point", "restaurant", 90, 2100),
      place("Dolma Aunty Momo's", "restaurant", 271, 3721),
    ]);
    // "NIRMAL MOMO'S POINT" reads the same as this shop's own name: another listing of it.
    expect(names(got)).toEqual(["Pookie momos", "The Punch MOMO", "Rahul Momo's Point"]);
    expect(got[0].distance_m).toBeGreaterThan(380);
    expect(got[0].distance_m).toBeLessThan(400);
  });

  it("fills in with brands, then close matches, only when there are too few", () => {
    const pizza = nicheFor({ name: "Raju Pizza Point" })!;
    const shop = { ...me, displayName: { text: "Raju Pizza Point" } };
    const dominos = place("Domino's Pizza", "pizza_restaurant", 3000, 200);
    const cafe = place("Corner House", "restaurant", 50, 300);
    const local = ["Laziz Pizza", "Pizza Hub", "Pizza Adda"].map((name, i) => place(name, "pizza_restaurant", 20 + i, 500 + i));
    expect(names(pickRivals(shop, pizza, [dominos, cafe, ...local]))).toEqual(["Laziz Pizza", "Pizza Hub", "Pizza Adda"]);
    expect(names(pickRivals(shop, pizza, [cafe, dominos, local[0]]))).toEqual(["Laziz Pizza", "Domino's Pizza", "Corner House"]);
  });
});
