import { ShopBoard, ShopFront } from "@/components/flow/Frame";
import { hubStrings } from "@/lib/flow/hubStrings";
import type { FlowLang } from "@/lib/flow/strings";
import type { OutletHead } from "@/lib/hub/api";

// Every module page has a one-tap route back to the hub (FR-84).
export function ModuleShell({
  slug,
  outlet,
  title,
  lang = "en",
  children,
}: {
  slug: string;
  outlet: OutletHead;
  title: string;
  /** The customer's language (lib/flow/requestLang.ts); set on the page for pronunciation and fonts. */
  lang?: FlowLang;
  children: React.ReactNode;
}) {
  return (
    <ShopBoard
      lang={lang}
      title={title}
      // ?from=hub: going back to the hub is not a new scan (app/r/[slug]/page.tsx).
      front={<ShopFront sticky name={outlet.name} href={`/r/${slug}?from=hub`} />}
    >
      {children}
    </ShopBoard>
  );
}

export function NeutralNotice({ name, lang = "en" }: { name: string; lang?: FlowLang }) {
  return (
    <div lang={lang} className="flex flex-1 flex-col">
      <ShopFront name={name} />
      <h1 className="sr-only">{name}</h1>
      <p className="m-auto max-w-sm py-10 text-center font-display text-3xl leading-tight">{hubStrings(lang).unavailable}</p>
    </div>
  );
}
