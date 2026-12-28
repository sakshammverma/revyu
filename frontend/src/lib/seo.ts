import type { Metadata } from "next";

/** The public origin: explicit setting, else the Vercel production domain, else local dev. */
export const siteUrl =
  process.env.FRONTEND_BASE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

/**
 * Per-page metadata with the pieces every public page needs: a canonical URL (so
 * ?country=, ?email= and ?ref= variants don't compete with the real page) and its own
 * Open Graph title and description (otherwise every shared link shows the home page's).
 */
export function pageMetadata({ path, title, description }: { path: string; title: string; description: string }): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    // A page's own `openGraph`/`twitter` replaces the root's whole object, which drops the
    // app/opengraph-image.tsx picture, so name it here (else WhatsApp shares show no image).
    openGraph: { type: "website", siteName: "Revyu", locale: "en_IN", title, description, url: path, images: [SHARE_IMAGE] },
    twitter: { card: "summary_large_image", title, description, images: [SHARE_IMAGE.url] },
  };
}

/** app/opengraph-image.tsx, served at /opengraph-image (resolved against metadataBase). */
const SHARE_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "Revyu: a sweet shop owner holding up his QR sign. Grow your business. Get more customers.",
};
