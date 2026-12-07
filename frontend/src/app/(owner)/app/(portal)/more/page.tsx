"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";

import { Icon } from "@/components/hub/Icons";
import { InstallAppRow } from "@/components/portal/InstallApp";
import { LanguageSegmented } from "@/components/portal/LanguageSwitch";
import { useOwner } from "@/components/portal/OwnerContext";
import { MOBILE_PRIMARY, NAV } from "@/components/portal/nav";
import { OutletStatePill } from "@/components/ui";
import { logout } from "@/lib/dashboard/api";
import { common, navText } from "@/lib/i18n/owner/common";
import { useStrings } from "@/lib/i18n/owner/core";
import { shellText } from "@/lib/i18n/owner/shell";
import { SUPPORT_EMAIL, supportMailto, supportWhatsAppHref } from "@/lib/support";

const SECTIONS = [
  { key: "Daily", groups: ["Daily"] },
  { key: "Grow", groups: ["Setup", "Grow"] },
  { key: "Account", groups: ["Account"] },
] as const;

const ROW =
  "flex items-center gap-3.5 w-full min-h-[64px] px-4 py-2.5 text-left transition-colors hover:bg-paper-subtle active:bg-paper-subtle cursor-pointer";

function Tile({ icon, tone = "accent" }: { icon: string; tone?: "accent" | "alert" | "neutral" }) {
  const cls =
    tone === "alert" ? "bg-alert-50 text-alert" : tone === "neutral" ? "bg-paper-subtle text-text-2" : "bg-accent-50 text-accent-hover";
  return (
    <span aria-hidden className={`w-10 h-10 shrink-0 rounded-xl flex items-center justify-center ${cls}`}>
      <Icon name={icon} className="w-5 h-5" />
    </span>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="px-1 text-xs font-semibold uppercase tracking-wider text-text-muted">{title}</h2>
      <ul className="v2-sheet border border-line overflow-hidden divide-y divide-line">{children}</ul>
    </section>
  );
}

export default function MorePage() {
  const router = useRouter();
  const { outlet } = useOwner();
  const items = NAV.filter((n) => !MOBILE_PRIMARY.includes(n.href));
  const nt = useStrings(navText);
  const t = useStrings(common);
  const st = useStrings(shellText);
  const whatsApp = supportWhatsAppHref(t.whatsAppHello);
  const entry = (href: string) => nt[href as keyof typeof nt] as { label: string; note: string };
  const sectionTitle = (key: (typeof SECTIONS)[number]["key"]) => (key === "Grow" ? nt.growSection : nt.groups[key]);

  return (
    <>
      <h1 className="font-display text-2xl text-ink">{nt["/app/more"].label}</h1>

      {/* Who is signed in, and the one link that matters for their plan. */}
      <Link href="/app/billing" className="v2-sheet border border-line p-4 flex items-center gap-3.5 active:bg-paper-subtle transition-colors">
        <span
          aria-hidden
          className="w-12 h-12 shrink-0 rounded-2xl bg-accent text-white font-display text-xl flex items-center justify-center"
        >
          {outlet.business_name.trim().charAt(0).toUpperCase() || "R"}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold text-ink truncate">{outlet.business_name}</span>
          <span className="mt-1 flex">
            <OutletStatePill state={outlet.state} />
          </span>
        </span>
        <Icon name="chevron" className="w-5 h-5 text-text-muted shrink-0" />
      </Link>

      <section className="flex flex-col gap-2">
        <h2 className="px-1 text-xs font-semibold uppercase tracking-wider text-text-muted">{st.languageHeading}</h2>
        <div className="v2-sheet border border-line p-3">
          <LanguageSegmented />
          <p className="mt-2 px-1 text-xs text-text-2">{st.languageNote}</p>
        </div>
      </section>

      {SECTIONS.map((sec) => {
        const rows = items.filter((i) => (sec.groups as readonly string[]).includes(i.group));
        if (!rows.length && sec.key !== "Account") return null;
        return (
          <Group key={sec.key} title={sectionTitle(sec.key)}>
            {rows.map((i) => (
              <li key={i.href}>
                <Link href={i.href} className={ROW}>
                  <Tile icon={i.icon} />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-ink">{entry(i.href)?.label ?? i.label}</span>
                    <span className="block text-sm text-text-2 leading-snug">{entry(i.href)?.note ?? i.note}</span>
                  </span>
                  <Icon name="chevron" className="w-5 h-5 text-text-muted shrink-0" />
                </Link>
              </li>
            ))}
            {sec.key === "Account" && (
              <>
                <InstallAppRow className={ROW} />
                {whatsApp && (
                  <li>
                    <a href={whatsApp} target="_blank" rel="noreferrer" className={ROW}>
                      <Tile icon="whatsapp" tone="neutral" />
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold text-ink">{t.helpWhatsApp}</span>
                        <span className="block text-sm text-text-2 leading-snug">{st.helpSupport}</span>
                      </span>
                      <Icon name="chevron" className="w-5 h-5 text-text-muted shrink-0" />
                    </a>
                  </li>
                )}
                <li>
                  <a href={supportMailto} className={ROW}>
                    <Tile icon="help" tone="neutral" />
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold text-ink">{whatsApp ? t.helpEmail : st.helpSupport}</span>
                      <span className="block text-sm text-text-2 leading-snug">{SUPPORT_EMAIL}</span>
                    </span>
                    <Icon name="chevron" className="w-5 h-5 text-text-muted shrink-0" />
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!window.confirm(t.confirmLogOut)) return;
                      await logout().catch(() => {});
                      router.replace("/app/login");
                    }}
                    className={ROW}
                  >
                    <Tile icon="logout" tone="alert" />
                    <span className="flex-1 font-semibold text-alert">{t.logOut}</span>
                  </button>
                </li>
              </>
            )}
          </Group>
        );
      })}
    </>
  );
}
