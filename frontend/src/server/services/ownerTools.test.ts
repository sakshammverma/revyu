/** What the owner's Google page can change: the chips customers see, and the shop's own web page. */
import { eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";

import { schema } from "@/server/db";
import { inRolledBackTx, makeAccount, makeOutlet } from "@/server/testing/helpers";
import { profileChecks } from "./gapReport";
import { getShopPage, publishedShops, setSitePublished, siteState } from "./shopPage";
import { getTopics, isServiceName, phrasesFor, putTopics } from "./topics";

const { outletProfiles, outlets } = schema;

describe("topics", () => {
  it("accepts what a shop sells and refuses praise, prices and contact details (CR-1)", () => {
    for (const ok of ["Bridal makeup", "RO repair", "Kaju katli", "Home delivery", "ब्राइडल मेकअप"]) expect(isServiceName(ok), ok).toBe(true);
    for (const no of ["Best salon", "5 stars", "Amazing food", "No.1 sweets", "₹99 haircut", "Call 9876543210", "www.shop.in", "Great staff", "Highly recommended"]) {
      expect(isServiceName(no), no).toBe(false);
    }
  });

  it("offers only neutral wording, true at any rating", () => {
    const said = phrasesFor("AC Repair");
    expect(said).toContain("came here for AC repair");
    expect(said.join(" ")).not.toMatch(/good|great|best|love|happy|excellent/i);
  });

  it("saves the owner's list in order, drops repeats and rejects praise without changing anything", () =>
    inRolledBackTx(async (tx) => {
      const outlet = await makeOutlet(tx, await makeAccount(tx));
      const saved = await putTopics(tx, outlet.id, { topics: [{ label: "Kaju katli" }, { label: "Gift boxes" }, { label: "kaju katli" }] });
      expect(saved.topics.map((t) => t.label)).toEqual(["Kaju katli", "Gift boxes"]);
      await expect(putTopics(tx, outlet.id, { topics: [{ label: "Best sweets" }] })).rejects.toMatchObject({ status: 422 });
      expect((await getTopics(tx, outlet.id)).topics.map((t) => t.label)).toEqual(["Kaju katli", "Gift boxes"]);
    }));
});

describe("shop page", () => {
  it("stays hidden until it is published, and cannot be published without an area and a way to call", () =>
    inRolledBackTx(async (tx) => {
      const { id } = await makeOutlet(tx, await makeAccount(tx));
      await tx.update(outlets).set({ state: "active", activatedAt: new Date() }).where(eq(outlets.id, id));
      const [outlet] = await tx.select().from(outlets).where(eq(outlets.id, id));
      expect(await siteState(tx, outlet)).toMatchObject({ published: false, missing: ["area", "contact"], path: `/s/${outlet.slug}` });
      expect((await setSitePublished(tx, outlet, true)).published).toBe(false);
      expect(await getShopPage(tx, outlet.slug)).toBeNull();

      await tx.delete(outletProfiles).where(eq(outletProfiles.outletId, id));
      await tx.insert(outletProfiles).values({ outletId: id, locality: "Indiranagar", phone: "+919876543210" } as typeof outletProfiles.$inferInsert);
      expect(await siteState(tx, outlet)).toMatchObject({ published: true, missing: [] });
      const page = await getShopPage(tx, outlet.slug);
      expect(page?.name).toBe(outlet.businessName);
      expect(JSON.stringify(page)).not.toMatch(/review/i);
      expect((await publishedShops(tx)).map((s) => s.slug)).toContain(outlet.slug);

      await setSitePublished(tx, outlet, false);
      expect(await getShopPage(tx, outlet.slug)).toBeNull();
      expect((await publishedShops(tx)).map((s) => s.slug)).not.toContain(outlet.slug);
    }));
});

describe("listing checks", () => {
  it("marks what a bare listing is missing and passes a full one", () => {
    expect(profileChecks({} as never).filter((c) => c.ok)).toEqual([]);
    const full = profileChecks({
      primaryType: "store",
      nationalPhoneNumber: "080 1234",
      regularOpeningHours: { periods: [{}] },
      photos: Array.from({ length: 5 }, () => ({})),
      websiteUri: "https://example.com",
      userRatingCount: 20,
    } as never);
    expect(full.every((c) => c.ok)).toBe(true);
    expect(profileChecks({ photos: [{}], userRatingCount: 19 } as never).filter((c) => c.key === "photos" || c.key === "reviews").every((c) => !c.ok)).toBe(true);
  });
});
