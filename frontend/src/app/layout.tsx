import type { Metadata, Viewport } from "next";
import { anek, mukta, muktaDeva } from "@/fonts";
import "./globals.css";

const siteUrl =
  process.env.FRONTEND_BASE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
const description =
  "For local shops in India. Help people nearby find you on Google, trust you and come back again, with one QR on your counter. One flat price, 15 days free.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  // Pages set full titles ("Pricing — Revyu"), so there is no template.
  title: "Revyu: help more customers find your shop and come back",
  description,
  applicationName: "Revyu",
  openGraph: {
    type: "website",
    siteName: "Revyu",
    locale: "en_IN",
    title: "Revyu: help more customers find your shop and come back",
    description,
  },
  twitter: { card: "summary_large_image", title: "Revyu", description },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: "#0f3d2c",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${anek.variable} ${mukta.variable} ${muktaDeva.variable} h-full scroll-smooth`}
    >
      <body className="min-h-full flex flex-col bg-bg text-ink font-sans antialiased selection:bg-mint-deep selection:text-ink">
        {children}
      </body>
    </html>
  );
}
