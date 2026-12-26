// One list drives the desktop sidebar, the mobile tab bar and the "More" page, so they can't drift apart.
// The product's promise in the same three words the website uses.
export type NavGroup = "Home" | "Found" | "Trusted" | "Back" | "Account";
export const NAV_GROUPS: NavGroup[] = ["Home", "Found", "Trusted", "Back", "Account"];

export interface NavItem {
  href: string;
  label: string;
  icon: string;
  group: NavGroup;
  note: string;
  /** Shorter label for the five-slot mobile tab bar, where long names wrap. */
  tabLabel?: string;
}

export const NAV: NavItem[] = [
  { href: "/app", label: "Overview", tabLabel: "Home", icon: "home", group: "Home", note: "Your rating, your scans and today’s small jobs" },
  { href: "/app/google", label: "Google listing", tabLabel: "Google", icon: "pin", group: "Found", note: "Complete your listing, your shop page and replies" },
  { href: "/app/competitors", label: "Nearby shops", icon: "flag", group: "Found", note: "See who near you is gaining reviews" },
  { href: "/app/qr", label: "QR & ask", tabLabel: "QR", icon: "qr", group: "Trusted", note: "Your QR code, print files and WhatsApp link" },
  { href: "/app/feedback", label: "Private messages", icon: "mail", group: "Trusted", note: "What customers told only you" },
  { href: "/app/insights", label: "Insights", icon: "chart", group: "Trusted", note: "What customers praise and where they stop" },
  { href: "/app/regulars", label: "Regulars", icon: "heart", group: "Back", note: "Who comes often and who stopped coming" },
  { href: "/app/hub", label: "Rewards & page", icon: "gift", group: "Back", note: "Rewards, menu, links and what customers see" },
  { href: "/app/billing", label: "Billing", icon: "card", group: "Account", note: "Your plan, payments and invoices" },
  { href: "/app/referrals", label: "Refer & save", icon: "share", group: "Account", note: "70% off when a referral subscribes" },
  { href: "/app/grow", label: "Services", icon: "sparkle", group: "Account", note: "Website, video and content, done for you" },
];

// The mobile bottom bar: found, trusted, back, around the QR key. Everything else lives under "More".
export const MOBILE_PRIMARY = ["/app", "/app/google", "/app/qr", "/app/regulars"];

export function isActive(pathname: string, href: string) {
  return href === "/app" ? pathname === "/app" : pathname.startsWith(href);
}
