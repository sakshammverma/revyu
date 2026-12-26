/**
 * The shop's own public web page at /s/{slug}: address, hours, phone, WhatsApp and price list,
 * built from what the owner already filled in for the customer page. It is meant to be found
 * (indexed, in the sitemap, usable as the "Website" on a Google listing), unlike /r/{slug}.
 *
 * Off until the owner publishes it. The switch is an outlet_modules row, so no schema change.
 * It says nothing about reviews: this page is the shop's, not a review prompt.
 */
import { and, desc, eq, inArray } from "drizzle-orm";

import { schema, type DbLike } from "@/server/db";
import { activeLinks, isLive, loadProfile, menuTree, openNow, profileDict } from "./hub";
import { findOutletBySlug, type Outlet } from "./flow";

const { outletModules, outlets } = schema;
const KEY = "site";

export interface SiteState {
  published: boolean;
  /** What is still needed before it can be published. */
  missing: ("area" | "contact")[];
  path: string;
}

async function switchedOn(db: DbLike, outletId: string): Promise<boolean> {
  const [row] = await db
    .select({ enabled: outletModules.enabled })
    .from(outletModules)
    .where(and(eq(outletModules.outletId, outletId), eq(outletModules.module, KEY)))
    .limit(1);
  return row?.enabled ?? false;
}

export async function siteState(db: DbLike, outlet: Outlet): Promise<SiteState> {
  const [profile, on, links] = await Promise.all([loadProfile(db, outlet.id), switchedOn(db, outlet.id), activeLinks(db, outlet)]);
  const missing: SiteState["missing"] = [];
  if (!profile?.locality && !profile?.addressLine) missing.push("area");
  if (!profile?.phone && !links.some((l) => l.kind === "whatsapp" || l.kind === "phone")) missing.push("contact");
  return { published: on && missing.length === 0, missing, path: `/s/${outlet.slug}` };
}

export async function setSitePublished(db: DbLike, outlet: Outlet, published: boolean): Promise<SiteState> {
  await db
    .insert(outletModules)
    .values({ id: crypto.randomUUID(), outletId: outlet.id, module: KEY, enabled: published, sortOrder: 99, available: true })
    .onConflictDoUpdate({ target: [outletModules.outletId, outletModules.module], set: { enabled: published } });
  return siteState(db, outlet);
}

export async function getShopPage(db: DbLike, slug: string) {
  const outlet = await findOutletBySlug(db, slug);
  if (!outlet || !isLive(outlet)) return null;
  if (!(await siteState(db, outlet)).published) return null;
  const [profile, links, menu] = await Promise.all([
    loadProfile(db, outlet.id),
    activeLinks(db, outlet),
    menuTree(db, outlet, { onlyAvailable: true }),
  ]);
  return {
    name: outlet.businessName,
    slug: outlet.slug,
    vertical: outlet.vertical,
    country: outlet.countryCode,
    logo_url: outlet.logoUrl,
    profile: profileDict(profile),
    open_now: openNow(profile, outlet.timezone),
    links,
    menu,
  };
}
export type ShopPage = NonNullable<Awaited<ReturnType<typeof getShopPage>>>;

/** For the sitemap. Newest first; a sitemap file holds at most 50,000 addresses. */
export async function publishedShops(db: DbLike, limit = 20_000) {
  return db
    .select({ slug: outlets.slug, updatedAt: outlets.updatedAt })
    .from(outlets)
    .innerJoin(outletModules, and(eq(outletModules.outletId, outlets.id), eq(outletModules.module, KEY), eq(outletModules.enabled, true)))
    .where(inArray(outlets.state, ["trial", "active", "past_due", "locked"]))
    .orderBy(desc(outlets.updatedAt))
    .limit(limit);
}
