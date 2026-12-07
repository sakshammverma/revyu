"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";

import {
  DashboardApiError,
  getBillingStatus,
  getMyOutlet,
  getOverview,
  type BillingStatus,
  type MyOutlet,
} from "@/lib/dashboard/api";

type Ctx = {
  outlet: MyOutlet;
  billing: BillingStatus | null;
  /** Re-read outlet state + billing (after paying, etc). Resolves once the new state is in. */
  refresh: () => Promise<void>;
  /** Private messages waiting for a reply (tab-bar badge); null until known. */
  unread: number | null;
  /** Resolving or reopening a message moves the badge at once, without a refetch. */
  adjustUnread: (delta: number) => void;
};

const OwnerCtx = createContext<Ctx | null>(null);

export function useOwner(): Ctx {
  const v = useContext(OwnerCtx);
  if (!v) throw new Error("useOwner must be used inside <OwnerProvider>");
  return v;
}

// Not live yet: no billing, no dashboard data, no print files (see outletState.ts).
const PRE_LIVE = ["draft", "pending_payment", "pending_approval", "rejected"];

// Coming back to a tab that has sat in the background: trial countdown and lock state may be stale.
const STALE_AFTER_MS = 5 * 60 * 1000;

export function OwnerProvider({
  children,
  preLive,
  loading,
  failed,
}: {
  children: ReactNode;
  preLive: (outlet: MyOutlet) => ReactNode;
  loading: ReactNode;
  failed: (retry: () => void) => ReactNode;
}) {
  const [outlet, setOutlet] = useState<MyOutlet | null>(null);
  const [billing, setBilling] = useState<BillingStatus | null>(null);
  const [error, setError] = useState(false);
  const [loadedAt, setLoadedAt] = useState(0);
  const [unread, setUnread] = useState<number | null>(null);
  const adjustUnread = useCallback((delta: number) => setUnread((n) => (n === null ? n : Math.max(0, n + delta))), []);

  const load = useCallback(async () => {
    try {
      // Both at once: billing is only used when the outlet is live, and a failed billing
      // read must not block the dashboard.
      const [mine, bill] = await Promise.all([getMyOutlet(), getBillingStatus().catch(() => null)]);
      setOutlet(mine);
      // A failed billing re-read keeps the last good copy (the unlock card and
      // banners depend on it) instead of blanking them until the next refresh.
      setBilling((prev) => (PRE_LIVE.includes(mine.state) ? null : (bill ?? prev)));
      setError(false);
      setLoadedAt(Date.now());
      // The badge is a nicety: it loads after the dashboard and never blocks or fails it.
      if (!PRE_LIVE.includes(mine.state))
        getOverview(mine.outlet_id)
          .then((o) => setUnread(o.unresolved_count))
          .catch(() => {});
    } catch (e) {
      // A 401 is already on its way to the login page (redirectToOwnerLogin in the API client).
      if (e instanceof DashboardApiError && e.status === 401) return;
      setError(true);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial fetch on mount
    load();
  }, [load]);

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible" && Date.now() - loadedAt > STALE_AFTER_MS) load();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [load, loadedAt]);

  const refresh = load;

  // Only a first load that failed replaces the app. A background refresh (tab
  // revisited, pull-to-refresh, the paid card's polling) that hits a network blip
  // keeps showing the data the owner already has.
  if (error && !outlet) {
    return (
      <>
        {failed(() => {
          setError(false);
          load();
        })}
      </>
    );
  }
  if (!outlet) return <>{loading}</>;
  if (PRE_LIVE.includes(outlet.state)) return <>{preLive(outlet)}</>;

  return <OwnerCtx.Provider value={{ outlet, billing, refresh, unread, adjustUnread }}>{children}</OwnerCtx.Provider>;
}
