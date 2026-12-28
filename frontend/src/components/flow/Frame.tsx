// The customer pages: one white card on the marigold of the site and the owner app. No images and no script, so it is on
// screen with the first paint, and every action stays above the fold at 360×640.
export function FlowFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-[100dvh] flex-col sun-surface overflow-x-clip">
      <div className="flex flex-1 flex-col items-center px-3 pb-8 pt-4 sm:justify-center sm:px-6 sm:py-10">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}

// A page that is a list or a form: a head that stays in view while the page scrolls, then the content.
export function ShopBoard({ bar, title, lang, children }: { bar: React.ReactNode; title: string; lang?: string; children: React.ReactNode }) {
  return (
    <div lang={lang} className="flex flex-col gap-4">
      <div className="sticky top-0 z-20 -mx-3 -mt-4 flex min-h-[56px] items-center justify-between gap-3 bg-night px-4 text-white sm:mx-0 sm:mt-0 sm:rounded-[var(--r-card)]">{bar}</div>
      <h1 className="font-display text-[1.75rem] leading-tight text-ink">{title}</h1>
      {children}
    </div>
  );
}
