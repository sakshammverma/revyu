import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { FlowFrame } from "@/components/flow/Frame";
import { ModuleShell, NeutralNotice } from "@/components/hub/ModuleShell";
import { MenuView } from "@/components/menu/MenuView";
import { hubStrings, menuTitle } from "@/lib/flow/hubStrings";
import { requestFlowLanguage } from "@/lib/flow/requestLang";
import { loadMenu } from "@/server/pageData";

export const metadata: Metadata = { title: "Menu & prices" };

export default async function MenuPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await loadMenu(slug);
  if (data === null) notFound();
  const { lang } = await requestFlowLanguage(data.outlet.locale);
  return (
    <FlowFrame>
      {data.collecting ? (
        <ModuleShell slug={slug} outlet={data.outlet} title={menuTitle(hubStrings(lang), data.label ?? "Services")} lang={lang}>
          <MenuView data={data} lang={lang} />
        </ModuleShell>
      ) : (
        <NeutralNotice name={data.outlet.name} lang={lang} />
      )}
    </FlowFrame>
  );
}
