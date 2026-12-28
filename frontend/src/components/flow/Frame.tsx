import Link from "next/link";

import { Icon } from "@/components/hub/Icons";

/**
 * The customer pages: the shop itself, drawn flat. Its name on a green board, an awning, and the marigold of the
 * site below. No images and no script, so it is on screen with the first paint, and every action stays above the
 * fold at 360×640. Pages without a ShopFront (a short notice) pass `centered`.
 */
export function FlowFrame({ children, centered = false }: { children: React.ReactNode; centered?: boolean }) {
  return (
    <div className="flex min-h-[100dvh] flex-col sun-surface overflow-x-clip">
      <div className={`mx-auto flex w-full max-w-lg flex-1 flex-col px-4 pb-8 sm:px-6 ${centered ? "justify-center pt-8" : ""}`}>{children}</div>
    </div>
  );
}

/** Scalloped edge of a shop awning, repeated across whatever width it gets. */
export function Awning() {
  return (
    <svg aria-hidden width="100%" height="22" className="block">
      <defs>
        <pattern id="awning" width="56" height="22" patternUnits="userSpaceOnUse">
          <path d="M0 0h28v8a14 14 0 0 1-28 0z" fill="var(--rani)" />
          <path d="M28 0h28v8a14 14 0 0 1-28 0z" fill="#fff" />
        </pattern>
      </defs>
      <rect width="100%" height="22" fill="url(#awning)" />
    </svg>
  );
}

/** The shop's name on green, as on the printed sign they just scanned: they are in the right place. */
export function ShopFront({
  name,
  logo,
  href,
  right,
  sticky = false,
}: {
  name: string;
  logo?: string | null;
  /** The way back to the shop's own page, when there is one (FR-84). */
  href?: string;
  right?: React.ReactNode;
  sticky?: boolean;
}) {
  const board = (
    <>
      {href && <Icon name="back" className="h-6 w-6 shrink-0" />}
      {logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logo} alt="" width={40} height={40} decoding="async" className="h-10 w-10 shrink-0 rounded-lg bg-white object-contain" />
      ) : null}
      <span className="font-display text-[1.6rem] font-extrabold! leading-[1.02] tracking-[-0.02em] line-clamp-2 sm:text-3xl">{name}</span>
    </>
  );
  return (
    // Edge to edge whatever column it sits in.
    <header className={`mx-[calc(50%-50vw)] ${sticky ? "sticky top-0 z-20" : ""}`}>
      <div className="bg-night text-white">
        <div className="mx-auto flex min-h-[70px] max-w-lg items-center justify-between gap-3 px-4 py-2.5 sm:min-h-[84px] sm:px-6">
          {href ? (
            <Link href={href} className="flex min-h-[44px] min-w-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold">{board}</Link>
          ) : (
            <div className="flex min-w-0 items-center gap-2.5">{board}</div>
          )}
          {right && <div className="flex shrink-0 items-center gap-1">{right}</div>}
        </div>
      </div>
      <Awning />
    </header>
  );
}

/** The language switch, the same on every customer page. */
export function LangSwitch({ code, name, label, onPick }: { code: string; name: string; label: string; onPick: () => void }) {
  return (
    <button
      type="button"
      lang={code}
      onClick={onPick}
      aria-label={label}
      className="group -my-2 flex min-h-[44px] cursor-pointer items-center [-webkit-tap-highlight-color:transparent] focus-visible:outline-none"
    >
      <span className="rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold text-ink group-active:bg-mint group-focus-visible:ring-2 group-focus-visible:ring-gold">{name}</span>
    </button>
  );
}

// A page that is a list or a form: a head that stays in view while the page scrolls, then the content.
export function ShopBoard({ front, title, lang, children }: { front: React.ReactNode; title: string; lang?: string; children: React.ReactNode }) {
  return (
    <div lang={lang} className="flex flex-1 flex-col">
      {front}
      <h1 className="poster mt-4 text-[2.6rem]! sm:mt-8 sm:text-6xl!">{title}</h1>
      <div className="mt-5 flex flex-col gap-4">{children}</div>
    </div>
  );
}
