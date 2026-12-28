"use client";

import { Icon } from "@/components/hub/Icons";
import { hubStrings } from "@/lib/flow/hubStrings";
import type { FlowLang } from "@/lib/flow/strings";
import { beacon, type ConnectPayload } from "@/lib/hub/api";

const ICONS: Record<string, string> = {
  google_maps: "pin",
  instagram: "instagram",
  facebook: "facebook",
  youtube: "youtube",
  whatsapp: "whatsapp",
  website: "globe",
  phone: "phone",
  email: "mail",
  custom: "link",
};

/** vCard text values escape backslash, comma, semicolon and newlines (RFC 6350 §3.4). */
const vEscape = (v: string) => v.replace(/[\\,;]/g, (c) => `\\${c}`).replace(/\r?\n/g, "\\n");

function vcard(name: string, phone?: string | null, url?: string) {
  const lines = ["BEGIN:VCARD", "VERSION:3.0", `FN:${vEscape(name)}`, `ORG:${vEscape(name)}`];
  if (phone) lines.push(`TEL;TYPE=WORK:${vEscape(phone)}`);
  if (url) lines.push(`URL:${url}`);
  lines.push("END:VCARD");
  const blob = new Blob([lines.join("\r\n")], { type: "text/vcard" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${name.replace(/\W+/g, "-")}.vcf`;
  a.click();
  // Revoking immediately can cancel the download in Safari.
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
}

// Links open in a new context; each tap emits link_clicked {kind} (FR-88).
// Nothing here is conditioned on following or liking anything (FR-91).
export function ConnectView({ data, lang = "en" }: { data: ConnectPayload; lang?: FlowLang }) {
  const t = hubStrings(lang);
  const links = data.links ?? [];
  const profile = data.profile;
  const maps = links.find((l) => l.kind === "google_maps");
  const rest = links.filter((l) => l !== maps);
  const phone = profile?.phone;
  const site = links.find((l) => l.kind === "website")?.url;

  const click = (kind: string) => beacon(data.outlet.id, "link_clicked", { kind });

  return (
    <div className="flex flex-col gap-3">
      {(maps || profile?.address_line) && (
        <a
          href={
            maps?.url ??
            // No Maps link saved: search the address instead of a dead "#".
            `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
              [data.outlet.name, profile?.address_line, profile?.locality].filter(Boolean).join(", "),
            )}`
          }
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => click("google_maps")}
          className="rounded-[20px] bg-white p-4 flex items-center gap-4 min-h-[80px] active:scale-[0.99] transition-transform"
        >
          <span className="w-12 h-12 rounded-2xl bg-night text-white flex items-center justify-center shrink-0">
            <Icon name="pin" className="w-6 h-6" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-display text-xl font-bold text-ink">{t.getDirections}</span>
            <span className="block text-sm text-text-2 leading-snug">
              {[profile?.address_line, profile?.locality].filter(Boolean).join(", ") || t.openInMaps}
            </span>
          </span>
          <Icon name="arrow" className="w-6 h-6 text-ink" />
        </a>
      )}

      {phone && !rest.some((l) => l.kind === "phone") && (
        <a
          href={`tel:${phone}`}
          onClick={() => click("phone")}
          className="rounded-[20px] bg-white p-4 flex items-center gap-4 min-h-[80px]"
        >
          <span className="w-12 h-12 rounded-2xl bg-night text-white flex items-center justify-center shrink-0">
            <Icon name="phone" />
          </span>
          <span className="font-display text-xl font-bold text-ink flex-1">{t.callUs}</span>
          <span className="text-sm text-text-2">{phone}</span>
        </a>
      )}

      {rest.map((l) => (
        <a
          key={l.id}
          href={l.url}
          target={l.url.startsWith("http") ? "_blank" : undefined}
          rel="noopener noreferrer"
          onClick={() => click(l.kind)}
          className="rounded-[20px] bg-white p-4 flex items-center gap-4 min-h-[80px] active:scale-[0.99] transition-transform"
        >
          <span className="w-12 h-12 rounded-2xl bg-night text-white flex items-center justify-center shrink-0">
            <Icon name={ICONS[l.kind] ?? "link"} />
          </span>
          <span className="font-display text-xl font-bold text-ink flex-1 truncate">{l.label || t.linkKinds[l.kind] || t.linkKinds.custom}</span>
          <Icon name="arrow" className="w-6 h-6 text-ink" />
        </a>
      ))}

      {data.open_now && (
        <p className="font-semibold flex items-center gap-2 px-1">
          <Icon name="clock" className="w-4 h-4" />
          {data.open_now.open ? (data.open_now.until ? t.openUntil(data.open_now.until) : t.openNow) : t.closedNow}
        </p>
      )}

      <button
        type="button"
        onClick={() => vcard(data.outlet.name, phone, site)}
        className="btn-pill-light min-h-[48px] mt-1 inline-flex items-center justify-center gap-2"
      >
        <Icon name="download" className="w-4 h-4" /> {t.saveContact}
      </button>
    </div>
  );
}
