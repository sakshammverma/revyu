"use client";

import { useEffect, useRef } from "react";

/**
 * While `dirty`, leaving the page asks first:
 * - closing/reloading the tab or following an external link: the browser's own beforeunload prompt;
 * - an in-app link (the tab bar, the sidebar, any <Link>): a confirm before the client-side
 *   navigation starts. A capture listener on document runs before React's handlers on the root,
 *   so stopping the click there also stops next/link from navigating.
 * The browser Back button is not covered (client history can't be held back reliably).
 */
export function useLeaveGuard(dirty: boolean, message: string) {
  const text = useRef(message);
  useEffect(() => {
    text.current = message;
  });

  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      // Older browsers need returnValue set to show the prompt.
      e.returnValue = "";
    };
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]");
      if (!(a instanceof HTMLAnchorElement) || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      const url = new URL(a.href, window.location.href);
      // Other origins unload the page, so beforeunload asks; mailto:/tel: don't leave at all.
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      if (!window.confirm(text.current)) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      document.removeEventListener("click", onClick, true);
    };
  }, [dirty]);
}
