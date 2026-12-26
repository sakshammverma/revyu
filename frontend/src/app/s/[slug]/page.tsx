import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";

import { Icon } from "@/components/hub/Icons";
import { formatMoney } from "@/lib/hub/api";
import { getDb } from "@/server/db";
import { getShopPage, type ShopPage } from "@/server/services/shopPage";
import { menuLabel } from "@/server/verticals";

export const dynamic = "force-dynamic";

const load = cache((slug: string) => getShopPage(getDb(), slug));
type Props = { params: Promise<{ slug: string }> };

const siteUrl = process.env.FRONTEND_BASE_URL || "https://revyu.co.in";
const DAYS = [
  ["mon", "Monday"],
  ["tue", "Tuesday"],
  ["wed", "Wednesday"],
  ["thu", "Thursday"],
  ["fri", "Friday"],
  ["sat", "Saturday"],
  ["sun", "Sunday"],
] as const;

const link = (shop: ShopPage, kind: string) => shop.links.find((l) => l.kind === kind)?.url ?? null;
const place = (shop: ShopPage) => [shop.profile.address_line, shop.profile.locality].filter(Boolean).join(", ");

function clock(t: string) {
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h % 24 < 12 ? "am" : "pm"}`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const shop = await load(slug);
  if (!shop) return { title: "Shop not found", robots: { index: false } };
  const items = shop.menu.flatMap((c) => c.items.map((i) => i.name)).slice(0, 6);
  const title = shop.profile.locality ? `${shop.name}, ${shop.profile.locality}` : shop.name;
  const description = [shop.profile.tagline, items.length ? items.join(", ") : null, `Address, timings, phone${items.length ? " and prices" : ""} for ${shop.name}.`]
    .filter(Boolean)
    .join(". ")
    .slice(0, 300);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/s/${shop.slug}` },
    openGraph: { title, description, url: `/s/${shop.slug}`, ...(shop.profile.cover_image_url ? { images: [shop.profile.cover_image_url] } : {}) },
  };
}

function jsonLd(shop: ShopPage) {
  const hours = shop.profile.hours ?? {};
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: shop.name,
    url: `${siteUrl}/s/${shop.slug}`,
    ...(shop.profile.tagline && { description: shop.profile.tagline }),
    ...(shop.profile.phone && { telephone: shop.profile.phone }),
    address: {
      "@type": "PostalAddress",
      ...(shop.profile.address_line && { streetAddress: shop.profile.address_line }),
      ...(shop.profile.locality && { addressLocality: shop.profile.locality }),
      addressCountry: shop.country,
    },
    openingHoursSpecification: DAYS.flatMap(([key, day]) =>
      (hours[key] ?? []).map(([opens, closes]) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: day, opens, closes })),
    ),
    sameAs: shop.links.filter((l) => ["instagram", "facebook", "youtube", "website", "google_maps"].includes(l.kind)).map((l) => l.url),
  };
}

/** The shop's own page: what someone searching nearby needs before they set out. Nothing about Revyu but the footer. */
export default async function ShopPublicPage({ params }: Props) {
  const { slug } = await params;
  const shop = await load(slug);
  if (!shop) notFound();
  const { profile } = shop;
  const where = place(shop);
  const maps =
    link(shop, "google_maps") ?? (where ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${shop.name}, ${where}`)}` : null);
  const whatsapp = link(shop, "whatsapp");
  const call = profile.phone ? `tel:${profile.phone.replace(/[^\d+]/g, "")}` : link(shop, "phone");
  const hours = profile.hours;
  const social = shop.links.filter((l) => ["instagram", "facebook", "youtube", "website"].includes(l.kind));
  const actions = [
    call && { href: call, icon: "phone", label: "Call", main: true },
    whatsapp && { href: whatsapp, icon: "whatsapp", label: "WhatsApp", main: !call },
    maps && { href: maps, icon: "pin", label: "Directions", main: false },
  ].filter((a) => !!a);

  return (
    <div className="min-h-screen bg-bg">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(shop)).replace(/</g, "\\u003c") }} />
      <header className="bg-night text-white">
        <div className="mx-auto max-w-3xl px-5 pb-24 pt-10 sm:pt-14">
          {shop.logo_url && (
            <Image src={shop.logo_url} alt="" width={72} height={72} unoptimized className="mb-5 h-[72px] w-[72px] rounded-[var(--r-card)] bg-white object-contain" />
          )}
          <h1 className="font-display text-4xl leading-tight sm:text-5xl">{shop.name}</h1>
          {profile.tagline && <p className="mt-2 text-lg text-white/85">{profile.tagline}</p>}
          {shop.open_now && (
            <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/12 px-4 py-1.5 font-semibold">
              <span aria-hidden className={`h-2.5 w-2.5 rounded-full ${shop.open_now.open ? "bg-[#6fe0a3]" : "bg-gold"}`} />
              {shop.open_now.open ? `Open now${shop.open_now.until ? `, till ${clock(shop.open_now.until)}` : ""}` : "Closed now"}
            </p>
          )}
        </div>
      </header>

      <main className="mx-auto -mt-16 flex max-w-3xl flex-col gap-4 px-4 pb-14 sm:gap-5">
        <div className="v2-sheet p-4 sm:p-6">
          <div className="flex gap-2 sm:gap-3">
            {actions.map((a) => (
              <a
                key={a.label}
                href={a.href}
                {...(a.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className={`flex min-h-[64px] flex-1 flex-col items-center justify-center gap-1 rounded-[var(--r-control)] px-2 font-semibold sm:min-h-[56px] sm:flex-row sm:gap-2 ${
                  a.main ? "bg-accent text-white hover:bg-accent-hover" : "border border-line-strong text-ink hover:bg-paper-subtle"
                }`}
              >
                <Icon name={a.icon} className="h-5 w-5" />
                {a.label}
              </a>
            ))}
          </div>
          {where && (
            <p className="mt-4 flex items-start gap-3 text-ink">
              <Icon name="pin" className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
              {where}
            </p>
          )}
          {profile.phone && (
            <p className="mt-2 flex items-start gap-3 text-ink">
              <Icon name="phone" className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
              {profile.phone}
            </p>
          )}
        </div>

        {shop.menu.length > 0 && (
          <section className="v2-sheet p-4 sm:p-6">
            <h2 className="font-display text-2xl text-ink">{menuLabel(shop.vertical)} and prices</h2>
            {shop.menu.map((c) => (
              <div key={c.id} className="mt-5">
                <h3 className="font-semibold text-accent-hover">{c.name}</h3>
                <ul className="mt-1 divide-y divide-line">
                  {c.items.map((i) => (
                    <li key={i.id} className="flex items-baseline justify-between gap-4 py-3">
                      <span className="min-w-0">
                        <span className="block text-ink">{i.name}</span>
                        {i.description && <span className="block text-sm text-text-2">{i.description}</span>}
                      </span>
                      <span className="shrink-0 font-semibold text-ink tabular-nums">
                        {i.amount_minor !== null && !i.price_on_request
                          ? `${i.price_prefix ? `${i.price_prefix} ` : ""}${formatMoney(i.amount_minor, i.currency_code)}`
                          : "Ask for price"}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        )}

        {hours && Object.keys(hours).length > 0 && (
          <section className="v2-sheet p-4 sm:p-6">
            <h2 className="font-display text-2xl text-ink">Timings</h2>
            <dl className="mt-3 divide-y divide-line">
              {DAYS.map(([key, day]) => (
                <div key={key} className="flex justify-between gap-4 py-2.5">
                  <dt className="text-ink">{day}</dt>
                  <dd className="text-text-2 tabular-nums">
                    {hours[key]?.length ? hours[key].map(([a, b]) => `${clock(a)} to ${clock(b)}`).join(", ") : "Closed"}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        {social.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {social.map((l) => (
              <a key={l.id} href={l.url} target="_blank" rel="noopener noreferrer" className="v2-sheet inline-flex min-h-[48px] items-center gap-2 px-4 font-semibold capitalize text-ink">
                <Icon name={l.kind === "website" ? "globe" : l.kind} className="h-5 w-5" />
                {l.label ?? l.kind}
              </a>
            ))}
          </div>
        )}

        <p className="pt-4 text-center text-sm text-text-2">
          Shop page by{" "}
          <Link href="/" className="font-semibold text-accent-hover underline-offset-2 hover:underline">
            Revyu
          </Link>
        </p>
      </main>
    </div>
  );
}
