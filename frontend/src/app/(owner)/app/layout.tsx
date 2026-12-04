import type { Metadata, Viewport } from "next";
import { Noto_Sans_Devanagari } from "next/font/google";

import { OwnerLangRoot } from "@/lib/i18n/owner/core";

// Hindi glyphs for the owner app. Not preloaded: the font's unicode-range means a phone
// downloads it only when Devanagari text is actually on screen, so English costs nothing.
const devanagari = Noto_Sans_Devanagari({
  variable: "--font-deva",
  subsets: ["devanagari"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  preload: false,
});

// Owner pages are client components, so the title and noindex live here.
// The manifest is linked only under /app, so customers scanning a QR are never offered an install.
export const metadata: Metadata = {
  title: "Dashboard — Revyu",
  robots: { index: false, follow: false },
  manifest: "/app.webmanifest",
  appleWebApp: { capable: true, title: "Revyu", statusBarStyle: "default" },
};

// White matches the app header, so the phone's status bar blends into it when installed.
export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function OwnerAppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${devanagari.variable} owner-root`}>
      <OwnerLangRoot>{children}</OwnerLangRoot>
    </div>
  );
}
