import { notFound } from "next/navigation";

import { CustomerFlow } from "@/components/flow/CustomerFlow";
import { requestFlowLanguage } from "@/lib/flow/requestLang";
import { loadFlowConfig, recordScan } from "@/server/pageData";

// The review flow itself, byte-for-byte as before (SRS-20.4). The optional
// way back to the hub is only a link on the shop's name, so no hub logic enters the flow.
export async function ReviewEntry({
  slug,
  fireScan,
  backToHub,
}: {
  slug: string;
  fireScan: boolean;
  backToHub: boolean;
}) {
  const config = await loadFlowConfig(slug);
  if (config === null) notFound(); // SRS-1.4: unknown slug, no existence leak.

  // Scan event runs after the response, never blocks render. Previews record nothing.
  if (fireScan && !config.preview) await recordScan(config.outlet.id);

  // Decided here, on the server, so the page never flashes from one language to another.
  const { lang, offered } = await requestFlowLanguage(config.locale);

  return (
    // lang matters for screen-reader pronunciation and for the browser's font fallback (e.g. Devanagari).
    // The flow sets its own lang on what it renders, since the customer can switch.
    <div lang={config.locale || "en"} className="flex flex-1 flex-col">
      {/* ?from=hub: going back to the hub is not a new scan (app/r/[slug]/page.tsx). */}
      <CustomerFlow slug={slug} config={config} initialLang={lang} languages={offered} homeHref={backToHub ? `/r/${slug}?from=hub` : undefined} />
    </div>
  );
}
