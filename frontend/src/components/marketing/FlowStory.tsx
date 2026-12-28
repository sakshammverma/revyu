"use client";

import { useEffect, useRef, useState } from "react";

import { assembleDraft } from "@/lib/flow/draft";
import { HOME, type HomeLang } from "@/lib/i18n/home";
import type { QrShape } from "@/lib/marketing/qr";
import { DEMO, DEMO_TAGS, DraftScreen, GoogleScreen, OwnerScreen, RateScreen, ScanScreen, TagsScreen } from "./FlowScreens";
import { TryHint, usePlayground, usePrefersReducedMotion } from "./interact";
import { PhoneMockup } from "./PhoneMockup";

/** The stage behind the phone changes colour with each step. */
const STAGE = ["bg-sun", "bg-rani", "bg-firozi", "bg-jamun", "bg-sky", "bg-mirch"];

/**
 * How it works, told once. On desktop the phone stays pinned while the steps
 * scroll past it; on phones the same steps are a tap-through. The star and tag
 * screens are the real flow components, so the draft is built from what the
 * visitor actually taps.
 */
export function FlowStory({ qr, lang = "en", heading = "h2" }: { qr: QrShape; lang?: HomeLang; heading?: "h2" | "none" }) {
  const t = HOME[lang].flow;
  const STEPS = t.steps;
  const [active, setActive] = useState(0);
  const [rating, setRating] = useState<number | null>(5);
  const [selected, setSelected] = useState<Set<string>>(new Set(DEMO_TAGS.slice(0, 3).map((t) => t.id)));
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const reduced = usePrefersReducedMotion();
  const { tried, markTried } = usePlayground("rate");

  const draft = assembleDraft(
    DEMO_TAGS.filter((t) => selected.has(t.id)),
    { businessName: DEMO.exampleBusiness, vertical: DEMO.key },
    "flow-story",
  );

  // Desktop: the step crossing the middle of the screen is the one on the phone.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    let io: IntersectionObserver | undefined;
    const wire = () => {
      io?.disconnect();
      if (!mq.matches) return;
      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.step));
          }
        },
        { rootMargin: "-48% 0px -48% 0px" },
      );
      items.current.forEach((el) => el && io!.observe(el));
    };
    wire();
    mq.addEventListener("change", wire);
    return () => {
      mq.removeEventListener("change", wire);
      io?.disconnect();
    };
  }, []);

  function go(i: number) {
    const next = Math.max(0, Math.min(STEPS.length - 1, i));
    if (window.matchMedia("(min-width: 1024px)").matches) {
      items.current[next]?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
    } else {
      setActive(next);
    }
  }

  function rate(v: number) {
    markTried();
    setRating(v);
  }
  function toggle(id: string) {
    markTried();
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const phone = (scale: number) => (
    <PhoneMockup scale={scale} chrome={active >= 1 && active <= 3 ? "browser" : "none"} dark={active === 0}>
      <div key={active} className="flow-step h-full">
        {active === 0 && <ScanScreen qr={qr} />}
        {active === 1 && <RateScreen rating={rating} onRate={rate} />}
        {active === 2 && <TagsScreen selected={selected} onToggle={toggle} onNext={() => go(3)} />}
        {active === 3 && <DraftScreen draft={draft} onCopy={() => go(4)} />}
        {active === 4 && <GoogleScreen draft={draft} rating={rating ?? 5} />}
        {active === 5 && <OwnerScreen />}
      </div>
    </PhoneMockup>
  );

  const step = STEPS[active];

  return (
    <section id="how" aria-labelledby={heading === "h2" ? "how-title" : undefined} className="mx-auto max-w-[1360px] px-5 pb-10 pt-16 sm:px-10 sm:pt-24">
      {heading === "h2" && (
        <div className="max-w-4xl">
          <h2 id="how-title" className="heading-h1 whitespace-pre-line font-extrabold! lg:text-[clamp(3rem,5.4vw,5.2rem)]! leading-[0.98]!">
            {t.title}
          </h2>
          <p className="mt-4 max-w-[620px] text-lg leading-relaxed text-text-2">
            {t.sub}
          </p>
          <div className="mt-4">
            <TryHint label={t.tap} done={tried} />
          </div>
        </div>
      )}

      {/* Desktop: steps scroll, the phone stays on its own stage */}
      <div className="mt-6 hidden gap-12 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] xl:gap-20">
        <ol>
          {STEPS.map((s, i) => {
            const on = i === active;
            return (
              <li
                key={s.title}
                ref={(el) => {
                  items.current[i] = el;
                }}
                data-step={i}
                className="grid min-h-[46vh] grid-cols-[5.5rem_minmax(0,1fr)] content-center items-start xl:grid-cols-[7.5rem_minmax(0,1fr)]"
              >
                <span
                  aria-hidden
                  className={`font-display text-[6rem] font-extrabold! leading-[0.78] transition-colors duration-300 xl:text-[8rem] ${on ? "text-accent" : "text-line-strong"}`}
                >
                  {i + 1}
                </span>
                <div>
                  <h3 className={`font-display text-[1.75rem] leading-[1.08] transition-colors duration-300 xl:text-[2.25rem] ${on ? "text-ink" : "text-text-2"}`}>
                    {s.title}
                  </h3>
                  <p className={`mt-3 max-w-md text-lg leading-relaxed ${on ? "text-ink" : "text-text-2"}`}>{s.body}</p>
                  <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5">
                    {s.chips.map((c) => (
                      <li key={c} className={`flex items-center gap-2 text-[15px] font-semibold ${on ? "text-ink" : "text-text-2"}`}>
                        <span aria-hidden className={`h-2.5 w-2.5 rounded-full ${on ? "bg-accent" : "bg-line-strong"}`} />
                        {c}
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            );
          })}
        </ol>
        <div className={`sticky top-20 my-10 flex h-[calc(100vh-6rem)] max-h-[860px] min-h-[600px] items-center justify-center self-start overflow-hidden rounded-[28px] transition-colors duration-500 ${STAGE[active]}`}>
          <div className="phone-tilt" data-side={active % 2}>{phone(0.78)}</div>
          {/* Progress through the six steps */}
          <div aria-hidden className="absolute bottom-6 left-6 flex flex-col-reverse gap-1.5">
            {STEPS.map((s, i) => (
              <span key={s.title} className={`h-3 w-3 rounded-full transition-colors duration-300 ${i <= active ? "bg-[#07301f]" : "bg-white/50"}`} />
            ))}
          </div>
        </div>
      </div>

      {/* Phones and tablets: the same steps, one tap at a time */}
      <div className="mt-8 flex flex-col items-center lg:hidden">
        <div className={`-mx-5 flex w-screen max-w-[640px] justify-center overflow-hidden py-8 transition-colors duration-500 sm:mx-0 sm:w-full sm:rounded-[28px] ${STAGE[active]}`}>{phone(0.62)}</div>
        <div className="mt-6 w-full max-w-md rounded-[var(--r-card)] bg-mint p-5" aria-live="polite">
          <p className="text-sm font-semibold text-on-mint">
            {t.step(active + 1, STEPS.length)}
          </p>
          <h3 className="mt-1 font-display text-xl leading-snug text-ink">{step.title}</h3>
          <p className="mt-2 text-[15px] leading-relaxed text-ink">{step.body}</p>
        </div>
        <div className="mt-4 flex w-full max-w-md items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => go(active - 1)}
            disabled={active === 0}
            className="min-h-[44px] rounded-lg border border-line bg-white px-4 text-sm font-semibold text-ink disabled:opacity-40"
          >
            ← {t.back}
          </button>
          <div aria-hidden className="flex gap-1.5">
            {STEPS.map((s, i) => (
              <span key={s.title} className={`h-1.5 rounded-full transition-all ${i === active ? "w-5 bg-accent" : "w-1.5 bg-line-strong"}`} />
            ))}
          </div>
          <button
            type="button"
            onClick={() => go(active === STEPS.length - 1 ? 0 : active + 1)}
            className="btn-primary min-h-[44px] px-4"
          >
            {active === STEPS.length - 1 ? t.again : `${t.next} →`}
          </button>
        </div>
      </div>
    </section>
  );
}
