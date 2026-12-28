"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";

import { Awning } from "@/components/flow/Frame";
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
import { isActive, MOBILE_PRIMARY, NAV, NAV_GROUPS, type NavItem } from "./nav";

const MORE_TAB: NavItem = { href: "/app/more", label: "More", icon: "more", group: "Account", note: "" };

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
      <aside className="hidden h-screen w-[248px] shrink-0 flex-col bg-night text-white lg:sticky lg:top-0 lg:flex">
        <Link href="/app" aria-label={nt.homeLink} className="px-6 h-[72px] flex items-center text-white">
          <Logo className="font-display text-[1.7rem]" markClassName="w-7 h-7" />
        </Link>
        <nav aria-label={nt.mainNav} className="flex-1 px-3 py-2 flex flex-col gap-4 overflow-y-auto">
          {NAV_GROUPS.map((group) => (
            <div key={group} className="flex flex-col gap-1">
              {nt.groups[group] && <p className="px-3 text-sm font-semibold text-gold">{nt.groups[group]}</p>}
              {NAV.filter((n) => n.group === group).map((n) => {
                const active = isActive(pathname, n.href);
                return (
                  <Link
                    key={n.href}
                    href={n.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-3 px-3 min-h-[44px] rounded-[var(--r-control)] text-base font-semibold transition-colors ${
                      active ? "bg-sun text-ink" : "text-white/90 hover:bg-white/10 hover:text-white"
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
        <div className="p-3 border-t border-white/15 flex flex-col gap-1">
          <a
            href={supportMailto}
            className="px-3 min-h-[40px] flex items-center rounded-[var(--r-control)] text-sm text-white/85 hover:bg-white/10 hover:text-white"
          >
            {whatsApp ? t.helpEmail : t.help}
          </a>
          {whatsApp && (
            <a
              href={whatsApp}
              target="_blank"
              rel="noreferrer"
              className="px-3 min-h-[40px] flex items-center rounded-[var(--r-control)] text-sm text-white/85 hover:bg-white/10 hover:text-white"
            >
              {t.helpWhatsApp}
            </a>
          )}
          <button
            onClick={handleLogout}
            className="px-3 min-h-[40px] flex items-center rounded-[var(--r-control)] text-sm text-white/85 hover:bg-white/10 hover:text-white text-left cursor-pointer"
          >
            {t.logOut}
          </button>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col overflow-x-clip">
        <header className="sticky top-0 z-30 bg-night">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 h-16 lg:h-[72px] flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {/* Just the mark on a phone: the shop's name and the language switch need the room. */}
              <Link href="/app" aria-label={nt.homeLink} className="lg:hidden text-white shrink-0 w-9 h-9 -ml-1.5 flex items-center justify-center">
                <LogoMark className="w-6 h-6" />
              </Link>
              <span className="font-display text-[1.45rem] font-extrabold! tracking-[-0.02em] text-white truncate leading-tight lg:text-3xl">{outlet.business_name}</span>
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
        {pathname === "/app" && <Awning />}

        <main id="main-content" tabIndex={-1} className="flex-1 w-full max-w-[1240px] mx-auto px-3 sm:px-6 pt-5 pb-28 sm:pt-7 lg:pb-12 flex flex-col gap-4 sm:gap-5 outline-none">
          {children}
        </main>
      </div>

      {/* Mobile bottom tab bar. The QR code is the round key in the middle, where shopkeepers know it from UPI apps. */}
      <nav
        aria-label={nt.mainNav}
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-line bg-sheet grid grid-cols-5 px-1 pb-[env(safe-area-inset-bottom)]"
      >
        {[...NAV.filter((n) => MOBILE_PRIMARY.includes(n.href)), MORE_TAB].map((n) => {
          const active = n === MORE_TAB ? moreActive : isActive(pathname, n.href);
          // Waiting messages open on the Overview, so that is the tab that carries the count.
          const badge = n.href === "/app" && unread ? unread : 0;
          const key = n.href === "/app/qr";
          return (
            <Link
              key={n.href}
              href={n.href}
              aria-current={active ? "page" : undefined}
              className={`group relative flex flex-col items-center justify-end gap-1 min-h-[62px] pb-2 text-xs font-semibold transition-colors active:scale-95 motion-reduce:active:scale-100 ${
                active ? "text-accent" : "text-text-2"
              }`}
            >
              {active && !key && <span aria-hidden className="absolute top-0 h-1 w-10 rounded-b-full bg-accent" />}
              <span className={key ? "tab-key" : "relative flex items-center justify-center w-14 h-7 rounded-full group-active:bg-mint"}>
                <Icon name={n.icon} className={key ? "w-7 h-7" : "w-[23px] h-[23px]"} />
                {badge > 0 && (
                  <span className="absolute -top-0.5 right-2 min-w-[18px] h-[18px] px-1 rounded-full bg-alert text-white text-[12px] leading-[18px] text-center tabular-nums ring-2 ring-sheet">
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
