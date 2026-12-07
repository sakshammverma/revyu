import { notFound } from "next/navigation";

import { FlowFrame } from "@/components/flow/Frame";
import { ReviewEntry } from "@/components/flow/ReviewEntry";
import { HubViewLazy } from "@/components/hub/HubViewLazy";
import { requestFlowLanguage } from "@/lib/flow/requestLang";
import type { HubPayload } from "@/lib/hub/api";
import { loadHub, recordScan } from "@/server/pageData";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string; from?: string }>;
}

// GET /r/{slug} — resolution decides what to serve, never whether
// (documents/04-ARCHITECTURE.md §4, 22-HUB-AND-MODULES.md SRS-20.1):
// state first, then hub_mode, then enabled-module count.
export default async function FlowPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const query = await searchParams;
  // ?preview=1 is the editor's live preview: records nothing (like SRS-11.17).
  const quiet = query.preview === "1";
  // ?from=hub marks the back link from a module or the review flow: the same
  // visit coming back to the hub, not a new scan.
  const fireScan = !quiet && query.from !== "hub";

  // A hub failure must never take the review flow down with it (C-6).
  let hub: HubPayload | null = null;
  try {
    hub = await loadHub(slug);
  } catch {
    hub = null;
  }
  if (hub === null) {
    // Unknown slug or hub unreachable: the review entry decides (404 vs flow).
    return (
      <FlowFrame>
        <ReviewEntry slug={slug} fireScan={fireScan} backToHub={false} />
      </FlowFrame>
    );
  }

  if (hub.collecting && hub.mode === "hub") {
    // The scan still fires before the hub renders (SRS-20.2).
    if (fireScan) await recordScan(hub.outlet.id);
    const { lang, offered } = await requestFlowLanguage(hub.outlet.locale);
    return (
      <FlowFrame>
        <HubViewLazy slug={slug} hub={hub} quiet={quiet} initialLang={lang} languages={offered} />
      </FlowFrame>
    );
  }

  if (!hub.outlet) notFound();
  return (
    <FlowFrame>
      <ReviewEntry slug={slug} fireScan={fireScan} backToHub={false} />
    </FlowFrame>
  );
}
