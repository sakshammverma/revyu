import type { MetadataRoute } from "next";

import { getDb } from "@/server/db";
import { publishedShops } from "@/server/services/shopPage";

// Owners publish shop pages at any time, so this is read per request, not at build.
export const dynamic = "force-dynamic";

const siteUrl =
  process.env.FRONTEND_BASE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

const PAGES = ["", "/how-it-works", "/pricing", "/get-on-google", "/compliance", "/demo", "/gap-report", "/signup", "/contact", "/privacy", "/terms", "/refund-policy", "/shipping-policy", "/credits"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages: MetadataRoute.Sitemap = PAGES.map((path) => ({
    url: `${siteUrl}${path}`,
    changeFrequency: "monthly",
    priority: path === "" ? 1 : 0.6,
  }));
  // A database blip must not take the marketing pages out of the sitemap.
  const shops = await publishedShops(getDb()).catch(() => []);
  return [...pages, ...shops.map((s) => ({ url: `${siteUrl}/s/${s.slug}`, lastModified: s.updatedAt, changeFrequency: "weekly" as const, priority: 0.5 }))];
}
