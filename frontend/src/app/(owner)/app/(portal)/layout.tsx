"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { AppShell } from "@/components/portal/AppShell";
import { DemoReadOnlyNotice } from "@/components/portal/DemoReadOnlyNotice";
import { OwnerProvider } from "@/components/portal/OwnerContext";
import { PreLiveCard } from "@/components/portal/PreLiveCard";
import { Button, Skeleton, ToastProvider } from "@/components/ui";
import { Logo } from "@/components/ui/Logo";
import { logout } from "@/lib/dashboard/api";
import { common } from "@/lib/i18n/owner/common";
import { useStrings } from "@/lib/i18n/owner/core";
import { shellText } from "@/lib/i18n/owner/shell";

async function logOut() {
  await logout().catch(() => {});
  // A full load on purpose: it drops every piece of stale owner state.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.assign("/app/login");
}

function LogOutButton() {
  const t = useStrings(common);
  return (
    <button onClick={logOut} className="text-sm font-semibold text-text-2 underline underline-offset-2 min-h-[44px] cursor-pointer">
      {t.logOut}
    </button>
  );
}

export default function PortalLayout({ children }: { children: ReactNode }) {
  const t = useStrings(common);
  const st = useStrings(shellText);
  return (
    <ToastProvider>
      <DemoReadOnlyNotice />
      <OwnerProvider
        loading={
          <div className="min-h-screen bg-bg p-6 flex flex-col gap-4 max-w-5xl mx-auto" aria-busy="true" aria-label={st.loadingDashboard}>
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        }
        failed={(retry) => (
          <main className="min-h-screen bg-bg flex items-center justify-center p-4">
            <div role="alert" className="v2-sheet border border-line p-8 text-center max-w-md w-full">
              <p className="font-display text-xl text-ink">{st.loadFailedTitle}</p>
              <p className="text-sm text-text-2 mt-1">{st.loadFailedBody}</p>
              <Button onClick={retry} className="mt-4">
                {t.tryAgain}
              </Button>
              <div className="mt-2">
                <LogOutButton />
              </div>
            </div>
          </main>
        )}
        preLive={(outlet) => (
          <main className="min-h-screen bg-bg p-4 sm:p-6 flex flex-col items-center justify-center gap-6">
            <Link href="/" aria-label="Revyu home" className="text-ink">
              <Logo className="text-xl" markClassName="w-6 h-6" />
            </Link>
            <div className="w-full">
              <PreLiveCard outletId={outlet.outlet_id} initialState={outlet.state} />
            </div>
            <LogOutButton />
          </main>
        )}
      >
        <AppShell>{children}</AppShell>
      </OwnerProvider>
    </ToastProvider>
  );
}
