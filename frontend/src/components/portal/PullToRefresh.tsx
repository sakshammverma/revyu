"use client";

import { useEffect, useRef, useState } from "react";

import { useStrings } from "@/lib/i18n/owner/core";
import { shellText } from "@/lib/i18n/owner/shell";

const TRIGGER = 72; // px of (damped) pull that refreshes on release
const MAX = 110;

/**
 * Pull down at the top of the page to reload it, like a native app. Needed once Revyu is
 * installed to the home screen, where the browser's own pull-to-refresh is gone; in a
 * browser tab it replaces that one (overscroll is contained while this is mounted) so the
 * two never fire together. Touch only; ignores drags that start inside a dialog.
 */
export function PullToRefresh({ onRefresh }: { onRefresh: () => unknown }) {
  const [pull, setPull] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const t = useStrings(shellText);
  const start = useRef<number | null>(null);
  const pullRef = useRef(0);
  const onRefreshRef = useRef(onRefresh);
  useEffect(() => {
    onRefreshRef.current = onRefresh;
  });

  useEffect(() => {
    const html = document.documentElement;
    const prev = html.style.overscrollBehaviorY;
    html.style.overscrollBehaviorY = "contain";

    const set = (v: number) => {
      pullRef.current = v;
      setPull(v);
    };
    const onStart = (e: TouchEvent) => {
      const inDialog = (e.target as Element | null)?.closest?.('[role="dialog"]');
      start.current = window.scrollY <= 0 && e.touches.length === 1 && !inDialog ? e.touches[0].clientY : null;
    };
    const onMove = (e: TouchEvent) => {
      if (start.current === null) return;
      const dy = e.touches[0].clientY - start.current;
      if (dy <= 0 || window.scrollY > 0) {
        if (pullRef.current) set(0);
        return;
      }
      // Damped, so it feels like pulling against a spring.
      set(Math.min(MAX, dy * 0.5));
      if (e.cancelable) e.preventDefault();
    };
    const onEnd = async () => {
      if (start.current === null) return;
      start.current = null;
      const reached = pullRef.current >= TRIGGER;
      set(0);
      if (!reached) return;
      setRefreshing(true);
      try {
        await onRefreshRef.current();
      } finally {
        setRefreshing(false);
      }
    };
    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: false });
    window.addEventListener("touchend", onEnd);
    window.addEventListener("touchcancel", onEnd);
    return () => {
      html.style.overscrollBehaviorY = prev;
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onEnd);
      window.removeEventListener("touchcancel", onEnd);
    };
  }, []);

  const visible = pull > 0 || refreshing;
  const progress = Math.min(1, pull / TRIGGER);
  const y = refreshing ? 56 : pull;

  return (
    <>
      <div
        aria-hidden
        className="lg:hidden fixed left-1/2 top-14 z-20 pointer-events-none"
        style={{
          transform: `translate(-50%, ${y - 44}px)`,
          opacity: visible ? 1 : 0,
          transition: pull > 0 ? "none" : "transform 200ms ease-out, opacity 200ms ease-out",
        }}
      >
        <span className="w-10 h-10 rounded-full bg-sheet border border-line shadow-v2-elevated flex items-center justify-center text-accent-hover">
          {refreshing ? (
            <span className="w-5 h-5 rounded-full border-2 border-current border-t-transparent animate-spin" />
          ) : (
            <svg
              viewBox="0 0 24 24"
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ transform: `rotate(${progress * 180}deg)`, opacity: 0.4 + progress * 0.6 }}
            >
              <path d="M12 5v14M6 13l6 6 6-6" />
            </svg>
          )}
        </span>
      </div>
      <p role="status" className="sr-only">
        {refreshing ? t.refreshing : ""}
      </p>
    </>
  );
}
