import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { FlowFrame } from "@/components/flow/Frame";
import { ModuleShell, NeutralNotice } from "@/components/hub/ModuleShell";
import { RewardsView } from "@/components/rewards/RewardsView";
import { hubStrings } from "@/lib/flow/hubStrings";
import { requestFlowLanguage } from "@/lib/flow/requestLang";
import { loadRewards } from "@/server/pageData";

export const metadata: Metadata = { title: "Rewards" };

// Nothing on this route mentions anything from the customer-flow side (CR-6.2).
export default async function RewardsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const info = await loadRewards(slug);
  if (info === null) notFound();
  const { lang } = await requestFlowLanguage(info.outlet.locale);
  return (
    <FlowFrame>
      {info.collecting ? (
        <ModuleShell slug={slug} outlet={info.outlet} title={hubStrings(lang).rewardsTitle} lang={lang}>
          <RewardsView slug={slug} info={info} lang={lang} />
        </ModuleShell>
      ) : (
        <NeutralNotice name={info.outlet.name} lang={lang} />
      )}
    </FlowFrame>
  );
}
