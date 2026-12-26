"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import type { TrendDay } from "@/lib/dashboard/api";
import { dateLocale, useOwnerLang, useStrings } from "@/lib/i18n/owner/core";
import { performanceText } from "@/lib/i18n/owner/dashboard";

/**
 * The two series, in a fixed order. A day is one column: its full height is the scans (neutral), and
 * the part of it that became a copied draft is marigold. Drawn for the ink scoreboard card.
 * `labelKey` names the series in `performanceText`.
 */
export const TREND_SERIES = [
  { key: "scans", labelKey: "qrScans", color: "var(--score-rest)" },
  { key: "completed", labelKey: "draftsCopied", color: "var(--gold)" },
] as const;

const PAD = { left: 34, right: 14, top: 22, bottom: 26 };

const utcDay = (date: string) => new Date(`${date}T00:00:00Z`);
const fmt = (locale: string, date: string, opts: Intl.DateTimeFormatOptions) =>
  utcDay(date).toLocaleDateString(locale, { timeZone: "UTC", ...opts });

/** A y-axis that ends on a round number, with at most five whole-number ticks. */
function niceScale(dataMax: number) {
  const target = Math.max(dataMax, 4);
  const raw = target / 4;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map((m) => m * pow).find((s) => s >= raw) ?? 10 * pow;
  const max = Math.ceil(target / step) * step;
  return { max, ticks: Array.from({ length: Math.round(max / step) + 1 }, (_, i) => i * step) };
}

/** A column with rounded top corners, square at the baseline. */
function column(x: number, y: number, w: number, bottom: number): string {
  const h = bottom - y;
  const r = Math.max(0, Math.min(4, w / 2, h));
  return `M${x},${bottom}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${bottom}Z`;
}

/**
 * Daily scans and drafts copied on one shared axis. Pointer, touch and arrow
 * keys all move the same crosshair; every value is also in a table for screen
 * readers, so the tooltip never holds anything the page doesn't.
 */
export function TrendChart({ days, height = 220 }: { days: TrendDay[]; height?: number }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [active, setActive] = useState<number | null>(null);
  const t = useStrings(performanceText);
  const locale = dateLocale(useOwnerLang());
  const shortDate = (date: string) => fmt(locale, date, { day: "numeric", month: "short" });
  const longDate = (date: string) => fmt(locale, date, { weekday: "short", day: "numeric", month: "short" });

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const n = days.length;
  const geo = useMemo(() => {
    const innerW = Math.max(width - PAD.left - PAD.right, 1);
    const innerH = height - PAD.top - PAD.bottom;
    const scale = niceScale(Math.max(0, ...days.map((d) => Math.max(d.scans, d.completed))));
    const slot = innerW / Math.max(n, 1);
    const barW = Math.max(2, Math.min(24, slot - Math.max(2, slot * 0.28)));
    const x = (i: number) => PAD.left + slot * (i + 0.5);
    const y = (v: number) => PAD.top + innerH - (v / scale.max) * innerH;
    return { slot, barW, scale, x, y };
  }, [days, width, height, n]);

  // A label on every day for a week; weekly labels counted back from today for a month.
  const xTicks = useMemo(
    () => days.map((_, i) => i).filter((i) => n <= 8 || (n - 1 - i) % 7 === 0),
    [days, n],
  );
  const empty = days.every((d) => d.scans === 0 && d.completed === 0);
  // The tallest day carries its number, so the peak reads without touching the chart.
  const peak = empty ? -1 : days.reduce((best, d, i) => (d.scans > days[best].scans ? i : best), 0);
  const current = active !== null && active < n ? days[active] : null;

  function pick(clientX: number) {
    const box = wrap.current?.getBoundingClientRect();
    if (!box || n === 0) return;
    setActive(Math.min(n - 1, Math.max(0, Math.floor((clientX - box.left - PAD.left) / geo.slot))));
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const step = e.key === "ArrowRight" ? 1 : -1;
      setActive((i) => Math.min(n - 1, Math.max(0, (i ?? (step > 0 ? -1 : n)) + step)));
    } else if (e.key === "Home") {
      e.preventDefault();
      setActive(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setActive(n - 1);
    } else if (e.key === "Escape") {
      setActive(null);
    }
  }

  const cx = current && active !== null ? geo.x(active) : 0;
  const tipOnLeft = cx > width / 2;

  return (
    <div>
      <div
        ref={wrap}
        role="group"
        tabIndex={0}
        aria-label={t.chartAria}
        onKeyDown={onKeyDown}
        onBlur={() => setActive(null)}
        className="relative select-none rounded-lg touch-pan-y"
        style={{ height }}
      >
        {width > 0 && (
          <svg
            width={width}
            height={height}
            aria-hidden
            className="block"
            onPointerMove={(e) => pick(e.clientX)}
            onPointerDown={(e) => pick(e.clientX)}
            onPointerLeave={() => setActive(null)}
          >
            {geo.scale.ticks.map((tick) => (
              <g key={tick}>
                <line
                  x1={PAD.left}
                  x2={width - PAD.right}
                  y1={geo.y(tick)}
                  y2={geo.y(tick)}
                  stroke={tick === 0 ? "rgba(255,255,255,0.35)" : "rgba(255,255,255,0.1)"}
                  strokeWidth="1"
                  shapeRendering="crispEdges"
                />
                <text x={PAD.left - 8} y={geo.y(tick)} dy="0.32em" textAnchor="end" className="fill-text-on-dark text-[12px] tabular-nums">
                  {tick}
                </text>
              </g>
            ))}

            {xTicks.map((i) => (
              <text
                key={days[i].date}
                x={geo.x(i)}
                y={height - 6}
                textAnchor={i === n - 1 && n > 8 ? "end" : "middle"}
                className="fill-text-on-dark text-[12px]"
              >
                {n <= 8 ? fmt(locale, days[i].date, { weekday: "short" }) : shortDate(days[i].date)}
              </text>
            ))}

            {current && (
              <rect x={cx - geo.slot / 2} y={PAD.top} width={geo.slot} height={geo.y(0) - PAD.top} rx="4" fill="rgba(255,255,255,0.1)" />
            )}

            {days.map((d, i) => {
              const left = geo.x(i) - geo.barW / 2;
              const total = Math.max(d.scans, d.completed);
              return (
                <g key={d.date} className="score-cols" style={{ animationDelay: `${i * 12}ms` }}>
                  {total > 0 && <path d={column(left, geo.y(total), geo.barW, geo.y(0))} fill={i === peak ? "#a89f8c" : "var(--score-rest)"} />}
                  {/* A 2px gap in the surface colour keeps the two parts apart without an outline. */}
                  {d.completed > 0 && total > d.completed && (
                    <rect x={left} y={geo.y(d.completed) - 2} width={geo.barW} height="4" fill="var(--night)" />
                  )}
                  {d.completed > 0 && <path d={column(left, geo.y(d.completed), geo.barW, geo.y(0))} fill="var(--gold)" />}
                </g>
              );
            })}
            {peak >= 0 && !current && (
              <text x={geo.x(peak)} y={geo.y(days[peak].scans) - 7} textAnchor="middle" fontSize="13" fontWeight="700" className="fill-white tabular-nums">
                {days[peak].scans}
              </text>
            )}
          </svg>
        )}

        {empty && width > 0 && (
          <p className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center text-sm text-text-on-dark pointer-events-none">
            {t.chartEmpty}
          </p>
        )}

        {current && (
          <div
            className="absolute top-2 z-10 pointer-events-none rounded-xl bg-sheet text-ink shadow-v2-elevated px-3 py-2 min-w-[150px]"
            style={tipOnLeft ? { right: width - cx + 12 } : { left: cx + 12 }}
          >
            <p className="text-xs text-text-2">{longDate(current.date)}</p>
            {TREND_SERIES.map((s) => (
              <p key={s.key} className="mt-1 flex items-center gap-2 text-sm">
                <span aria-hidden className="w-2.5 h-2.5 rounded-[2px] shrink-0" style={{ background: s.color }} />
                <span className="font-semibold text-ink tabular-nums">{current[s.key]}</span>
                <span className="text-text-2">{t[s.labelKey]}</span>
              </p>
            ))}
          </div>
        )}
      </div>

      <p aria-live="polite" className="sr-only">
        {current && t.chartLive(longDate(current.date), current.scans, current.completed)}
      </p>
      <table className="sr-only">
        <caption>{t.chartCaption}</caption>
        <thead>
          <tr>
            <th scope="col">{t.day}</th>
            <th scope="col">{t.qrScans}</th>
            <th scope="col">{t.draftsCopied}</th>

          </tr>
        </thead>
        <tbody>
          {days.map((d) => (
            <tr key={d.date}>
              <th scope="row">{longDate(d.date)}</th>
              <td>{d.scans}</td>
              <td>{d.completed}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
