/**
 * Who runs Revyu, in one place, for the legal pages, contact page and footer.
 * Address and phone are empty until the founder publishes them; every page
 * renders those lines only when they are set, so filling them in here is enough.
 */
export type Business = {
  operatorName: string;
  tradingName: string;
  entityType: string;
  country: string;
  email: string;
  address: string;
  phone: string;
  grievanceOfficer: { name: string; email: string; acknowledgeWithin: string; resolveWithin: string };
  jurisdiction: string;
};

export const BUSINESS: Business = {
  operatorName: "Saksham Verma",
  tradingName: "Revyu",
  entityType: "sole proprietor",
  country: "India",
  email: "revyu.com@gmail.com",
  /** Postal address. Empty hides it everywhere. */
  address: "",
  /** Phone number as it should be shown. Empty hides it everywhere. */
  phone: "",
  grievanceOfficer: {
    name: "Saksham Verma",
    email: "revyu.com@gmail.com",
    acknowledgeWithin: "24 hours",
    resolveWithin: "15 days",
  },
  jurisdiction: "India",
};

export const businessMailto = `mailto:${BUSINESS.email}`;

/** tel: link for the published phone, or null while it is unset. */
export function businessTelHref(): string | null {
  const digits = BUSINESS.phone.replace(/[^\d+]/g, "");
  return digits ? `tel:${digits}` : null;
}
