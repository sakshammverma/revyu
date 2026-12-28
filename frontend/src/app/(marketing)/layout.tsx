import { PricingProvider, type PublicPricing } from "@/lib/pricing";
import { getDb } from "@/server/db";
import { publicPricing } from "@/server/services/pricing";

// The public pages stay static. The launch market's price is built into them so it is there at first
// paint, and refreshed hourly; the browser then loads the visitor's own market (lib/pricing.tsx).
export const revalidate = 3600;

async function launchPricing(): Promise<PublicPricing | null> {
  try {
    return await publicPricing(getDb(), "IN");
  } catch {
    return null; // no database at build time: the price loads in the browser, as before
  }
}

export default async function MarketingLayout({ children }: { children: React.ReactNode }) {
  return <PricingProvider initial={await launchPricing()}>{children}</PricingProvider>;
}
