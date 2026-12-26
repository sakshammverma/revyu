/** Calls behind "Get found on Google" and the WhatsApp ask. */
import type { GapReport } from "@/lib/gap/api";
import { ownerTransport } from "@/lib/hub/api";

export interface Topic {
  id: string | null;
  label: string;
}
export interface SiteState {
  published: boolean;
  missing: ("area" | "contact")[];
  path: string;
}
export type GoogleCheck = GapReport & { place_id: string };

const base = (outletId: string) => `/api/app/outlets/${outletId}`;

export const getGoogleCheck = (outletId: string) => ownerTransport<GoogleCheck>("GET", `${base(outletId)}/google`);
export const getTopics = (outletId: string) => ownerTransport<{ max: number; topics: Topic[] }>("GET", `${base(outletId)}/topics`);
export const saveTopics = (outletId: string, topics: Topic[]) =>
  ownerTransport<{ max: number; topics: Topic[] }>("PUT", `${base(outletId)}/topics`, { topics });
export const getSite = (outletId: string) => ownerTransport<SiteState>("GET", `${base(outletId)}/site`);
export const setSite = (outletId: string, published: boolean) => ownerTransport<SiteState>("PUT", `${base(outletId)}/site`, { published });

/** wa.me wants the country code. A bare 10-digit number is an Indian mobile. */
export function waNumber(raw: string): string | null {
  const digits = raw.replace(/\D/g, "").replace(/^0+/, "");
  if (digits.length === 10) return `91${digits}`;
  return digits.length >= 11 && digits.length <= 15 ? digits : null;
}
export const waLink = (digits: string | null, text: string) => `https://wa.me/${digits ?? ""}?text=${encodeURIComponent(text)}`;
