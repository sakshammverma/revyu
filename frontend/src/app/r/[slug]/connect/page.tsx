import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ConnectView } from "@/components/connect/ConnectView";
import { FlowFrame } from "@/components/flow/Frame";
import { ModuleShell, NeutralNotice } from "@/components/hub/ModuleShell";
import { hubStrings } from "@/lib/flow/hubStrings";
import { requestFlowLanguage } from "@/lib/flow/requestLang";
import { loadConnect } from "@/server/pageData";

export const metadata: Metadata = { title: "Contact & links" };

export default async function ConnectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await loadConnect(slug);
  if (data === null) notFound();
  const { lang } = await requestFlowLanguage(data.outlet.locale);
  return (
    <FlowFrame>
      {data.collecting ? (
        <ModuleShell slug={slug} outlet={data.outlet} title={hubStrings(lang).connectTitle} lang={lang}>
          <ConnectView data={data} lang={lang} />
        </ModuleShell>
      ) : (
        <NeutralNotice name={data.outlet.name} lang={lang} />
      )}
    </FlowFrame>
  );
}
