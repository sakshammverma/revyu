"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";

import { Icon } from "@/components/hub/Icons";
import { OutletStatePill } from "@/components/ui";
import { Logo, LogoMark } from "@/components/ui/Logo";
import { logout } from "@/lib/dashboard/api";
import { common, navText } from "@/lib/i18n/owner/common";
import { useStrings } from "@/lib/i18n/owner/core";
import { useCaptureInstallPrompt } from "@/lib/installPrompt";
import { supportMailto, supportWhatsAppHref } from "@/lib/support";
import { LanguageToggle } from "./LanguageSwitch";
import { useOwner } from "./OwnerContext";
import { isActive, MOBILE_PRIMARY, NAV, type NavItem } from "./nav";

const MORE_TAB: NavItem = { href: "/app/more", label: "More", icon: "more", group: "Account", note: "" };

const GROUPS = ["Daily", "Setup", "Grow", "Account"] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { outlet, unread } = useOwner();
  useCaptureInstallPrompt();
  const nt = useStrings(navText);
  const t = useStrings(common);
  const label = (n: NavItem) => nt[n.href as keyof typeof nt] as { label: string; tab?: string } | undefined;
  const current = NAV.find((n) => isActive(pathname, n.href));
  const whatsApp = supportWhatsAppHref(t.whatsAppHello);
  const moreActive = pathname.startsWith("/app/more") || NAV.some((n) => !MOBILE_PRIMARY.includes(n.href) && isActive(pathname, n.href));

  async function handleLogout() {
    await logout().catch(() => {});
    router.replace("/app/login");
  }

  return (
    <div className="min-h-screen bg-bg lg:flex">
      {/* React 19 hoists this into <head>; it also gives the route announcer something useful to read. */}
      <title>{`${current ? (label(current)?.label ?? current.label) : nt.dashboardTitle} — Revyu`}</title>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-sheet focus:text-ink focus:px-4 focus:py-2 focus:rounded-[var(--r-control)] focus:shadow-lg"
      >
        {nt.skipToContent}
      </a>

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-60 shrink-0 flex-col bg-sheet border-r border-line sticky top-0 h-screen">
        <Link href="/app" aria-label={nt.homeLink} className="px-5 h-16 flex items-center text-ink">
          <Logo className="text-xl" markClassName="w-6 h-6" />
        </Link>
        <nav aria-label={nt.mainNav} className="flex-1 px-3 py-2 flex flex-col gap-4 overflow-y-auto">
          {GROUPS.map((group) => (
            <div key={group} className="flex flex-col gap-1">
              <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-text-muted">{nt.groups[group]}</p>
              {NAV.filter((n) => n.group === group).map((n) => {
                const active = isActive(pathname, n.href);
                return (
                  <Link
                    key={n.href}
                    href={n.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-3 px-3 min-h-[44px] rounded-[var(--r-control)] text-sm font-semibold transition-colors ${
                      active ? "bg-accent-50 text-accent-hover" : "text-text-2 hover:bg-paper-subtle hover:text-ink"
                    }`}
                  >
                    <Icon name={n.icon} className="w-5 h-5 shrink-0" />
                    <span className="flex-1">{label(n)?.label ?? n.label}</span>
                    {n.href === "/app/feedback" && unread ? (
                      <span className="min-w-[22px] h-[22px] px-1.5 rounded-full bg-alert text-white text-xs leading-[22px] text-center tabular-nums">
                        {unread}
                        <span className="sr-only"> {nt.waiting(unread)}</span>
                      </span>
                    ) : null}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="p-3 border-t border-line flex flex-col gap-1">
          <a
            href={supportMailto}
            className="px-3 min-h-[40px] flex items-center rounded-[var(--r-control)] text-sm text-text-2 hover:bg-paper-subtle"
          >
            {whatsApp ? t.helpEmail : t.help}
          </a>
          {whatsApp && (
            <a
              href={whatsApp}
              target="_blank"
              rel="noreferrer"
              className="px-3 min-h-[40px] flex items-center rounded-[var(--r-control)] text-sm text-text-2 hover:bg-paper-subtle"
            >
              {t.helpWhatsApp}
            </a>
          )}
          <button
            onClick={handleLogout}
            className="px-3 min-h-[40px] flex items-center rounded-[var(--r-control)] text-sm text-text-2 hover:bg-paper-subtle text-left cursor-pointer"
          >
            {t.logOut}
          </button>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-sheet/90 backdrop-blur-xl border-b border-line">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 lg:h-16 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {/* Just the mark on a phone: the shop's name and the language switch need the room. */}
              <Link href="/app" aria-label={nt.homeLink} className="lg:hidden text-ink shrink-0 w-9 h-9 -ml-1.5 flex items-center justify-center">
                <LogoMark className="w-6 h-6" />
              </Link>
              <span className="text-sm font-semibold text-ink truncate">{outlet.business_name}</span>
            </div>
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              {/* On a phone the plan state is in the Overview banner and on the More page. */}
              <span className="hidden sm:inline-flex">
                <OutletStatePill state={outlet.state} />
              </span>
              <LanguageToggle />
            </div>
          </div>
        </header>

        <main id="main-content" tabIndex={-1} className="flex-1 w-full max-w-6xl mx-auto px-3 sm:px-6 py-4 sm:py-6 pb-28 lg:pb-10 flex flex-col gap-4 sm:gap-5 outline-none">
          {children}
        </main>
      </div>

      {/* Mobile bottom tab bar: frosted, with a pill behind the current tab and an unread badge on Feedback. */}
      <nav
        aria-label={nt.mainNav}
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-sheet/90 backdrop-blur-xl border-t border-line shadow-[0_-8px_24px_-16px_rgba(15,23,42,0.18)] grid grid-cols-5 px-1 pb-[env(safe-area-inset-bottom)]"
      >
        {[...NAV.filter((n) => MOBILE_PRIMARY.includes(n.href)), MORE_TAB].map((n) => {
          const active = n === MORE_TAB ? moreActive : isActive(pathname, n.href);
          const badge = n.href === "/app/feedback" && unread ? unread : 0;
          return (
            <Link
              key={n.href}
              href={n.href}
              aria-current={active ? "page" : undefined}
              className={`group flex flex-col items-center justify-center gap-1 min-h-[60px] text-[11px] font-semibold transition-colors active:scale-95 motion-reduce:active:scale-100 ${
                active ? "text-accent-hover" : "text-text-2"
              }`}
            >
              <span
                className={`relative flex items-center justify-center w-14 h-8 rounded-full transition-colors ${
                  active ? "bg-accent-50" : "group-active:bg-paper-subtle"
                }`}
              >
                <Icon name={n.icon} className="w-[22px] h-[22px]" />
                {badge > 0 && (
                  <span className="absolute top-0 right-2 min-w-[18px] h-[18px] px-1 rounded-full bg-alert text-white text-[10px] leading-[18px] text-center tabular-nums ring-2 ring-sheet">
                    {badge > 9 ? "9+" : badge}
                  </span>
                )}
              </span>
              <span>
                {label(n)?.tab ?? label(n)?.label ?? n.tabLabel ?? n.label}
                {badge > 0 && <span className="sr-only">, {nt.waiting(badge)}</span>}
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
