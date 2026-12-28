import { redirectToOwnerLogin } from "@/lib/ownerSession";

// Same-origin route handlers (src/app/api/**), so the session cookie just works.
const API_BASE = "";

function withCreds(init: RequestInit = {}): RequestInit {
  return { ...init, credentials: "include" };
}

export class DashboardApiError extends Error {
  code: string;
  status: number;
  constructor(code: string, status: number) {
    super(code);
    this.code = code;
    this.status = status;
  }
}

// ── Demo account ───────────────────────────────────────────────────────────
// The public demo owner is look-only: every POST/PATCH/DELETE answers 403
// DEMO_READ_ONLY. Instead of a generic error the portal shows one friendly
// notice (DemoReadOnlyNotice in the portal layout listens for this event).
export const DEMO_READ_ONLY = "DEMO_READ_ONLY";
export const DEMO_READ_ONLY_EVENT = "revyu:demo-read-only";

/** True for the demo account's refusal, from this client or the hub client (both carry `code`). */
export function isDemoReadOnly(e: unknown): boolean {
  return typeof e === "object" && e !== null && (e as { code?: unknown }).code === DEMO_READ_ONLY;
}

/**
 * Call in a catch block before showing an error: when `e` is the demo refusal it
 * raises the friendly notice and returns true, so the caller shows nothing else.
 */
export function handledAsDemo(e: unknown): boolean {
  if (!isDemoReadOnly(e)) return false;
  if (typeof window !== "undefined") window.dispatchEvent(new Event(DEMO_READ_ONLY_EVENT));
  return true;
}

async function errorFrom(res: Response): Promise<DashboardApiError> {
  const body = await res.json().catch(() => null);
  const err = new DashboardApiError(body?.detail?.error?.code ?? "UNKNOWN", res.status);
  handledAsDemo(err);
  return err;
}

async function get<T>(path: string, { redirectOn401 = true } = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, withCreds({ cache: "no-store" }));
  if (res.status === 401 && redirectOn401) redirectToOwnerLogin();
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new DashboardApiError(body?.detail?.error?.code ?? "UNKNOWN", res.status);
  }
  return res.json();
}

export async function requestOtp(email: string): Promise<void> {
  const res = await fetch(`${API_BASE}/api/app/auth/otp/request`, withCreds({
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  }));
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new DashboardApiError(body?.detail?.error?.code ?? "UNKNOWN", res.status);
  }
}

export async function verifyOtp(email: string, code: string): Promise<void> {
  const res = await fetch(`${API_BASE}/api/app/auth/otp/verify`, withCreds({
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, code }),
  }));
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new DashboardApiError(body?.detail?.error?.code ?? "UNKNOWN", res.status);
  }
}

export interface MyOutlet {
  outlet_id: string;
  business_name: string;
  state: string;
  collecting: boolean;
  slug: string;
}

export interface Overview {
  outlet_id: string;
  business_name: string;
  state: string;
  scans: number;
  completed_flows: number;
  conversion_rate: number;
  trial_flow_count: number;
  /** Private messages received, ever (shown as a count on the locked dashboard, SRS-9.8). */
  feedback_count: number;
  unresolved_count: number;
  dashboard_locked: boolean;
}

/** Mirrors DASHBOARD_LOCKED_STATES on the server: detailed views answer 402 in these states. */
export const isDashboardLocked = (state: string) => state === "locked" || state === "suspended";

export interface FunnelStep {
  step: string;
  count: number;
  drop_off_pct: number | null;
}

export interface Funnel {
  steps: FunnelStep[];
  note: string;
  /** What customers told us after Google (sessions). Absent on older API responses. */
  self_reported?: { came_back: number; said_posted: number };
}

export interface TagFrequency {
  tags: { label: string; count: number }[];
}

export interface RatingInfo {
  baseline_rating: number | null;
  baseline_review_count: number | null;
  current_rating: number | null;
  current_review_count: number | null;
  polled_at: string | null;
}

export interface FeedbackItem {
  id: string;
  rating: number | null;
  message: string;
  contact: string | null;
  resolved: boolean;
  created_at: string;
}

export interface TrendDay {
  /** Calendar day in the outlet's own timezone, "2026-11-17". */
  date: string;
  scans: number;
  completed: number;
}

export interface PeriodTotals {
  scans: number;
  completed: number;
  conversion_rate: number;
}

export type TrendRange = "7d" | "30d";

export interface Trend {
  range: TrendRange;
  timezone: string;
  days: TrendDay[];
  totals: PeriodTotals;
  /** The same number of days just before; null until the outlet has been live that long. */
  previous: PeriodTotals | null;
}

/** Everything the Overview page shows. The detailed parts are null while the dashboard is locked. */
export interface Home {
  overview: Overview;
  range: TrendRange;
  trend: Trend | null;
  funnel: Funnel | null;
  rating: RatingInfo | null;
  /** Newest unresolved private messages (a few; the inbox has the rest). */
  open_feedback: FeedbackItem[] | null;
}

export const getHome = (outletId: string, range: TrendRange = "30d") =>
  get<Home>(`/api/app/outlets/${outletId}/home?range=${range}`);
export const getMyOutlet = (opts?: { redirectOn401?: boolean }) =>
  get<MyOutlet>("/api/app/outlets/mine", opts);
export const getOverview = (outletId: string) => get<Overview>(`/api/app/outlets/${outletId}/overview`);
export const getFunnel = (outletId: string, range = "30d") =>
  get<Funnel>(`/api/app/outlets/${outletId}/funnel?range=${range}`);
export const getTagFrequency = (outletId: string, range = "30d") =>
  get<TagFrequency>(`/api/app/outlets/${outletId}/tags?range=${range}`);
export const getRating = (outletId: string) => get<RatingInfo>(`/api/app/outlets/${outletId}/rating`);
export const getFeedbackInbox = (outletId: string) =>
  get<{ items: FeedbackItem[] }>(`/api/app/outlets/${outletId}/feedback`);

export async function resolveFeedback(feedbackId: string, resolved: boolean): Promise<void> {
  const res = await fetch(
    `${API_BASE}/api/app/feedback/${feedbackId}`,
    withCreds({
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resolved }),
    })
  );
  if (res.status === 401) redirectToOwnerLogin();
  if (!res.ok) throw await errorFrom(res);
}

async function send<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(
    `${API_BASE}${path}`,
    withCreds({
      method,
      headers: { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  );
  if (res.status === 401 && path !== "/api/app/auth/logout") redirectToOwnerLogin();
  if (!res.ok) throw await errorFrom(res);
  return res.status === 204 ? (undefined as T) : res.json();
}

export const logout = () => send<void>("POST", "/api/app/auth/logout");

// ── Billing ────────────────────────────────────────────────────────────────
export interface PlanOption {
  code: string;
  amount_minor: number;
  currency_code: string;
}

export interface BillingStatus {
  outlet_id: string;
  state: string;
  subscription_status: string | null;
  plan: string | null;
  current_period_end: string | null;
  trial_days_left: number | null;
  trial_days_total: number;
  credits_left: number | null;
  scans_waiting: number;
  can_pay: boolean;
  /** Payment was authorised at signup, or a plan is running: nothing left for the owner to do. */
  payment_set_up?: boolean;
  /** A paid plan is running and can be cancelled (at the end of the paid period, no refund). */
  can_cancel?: boolean;
  /** Set once the owner has cancelled: access and collection continue until then. */
  cancels_at?: string | null;
  plans: PlanOption[];
  annual_saving_minor: number;
  payments: { amount_minor: number; currency_code: string; status: string; created_at: string }[];
  referral_discounts_earned: number;
}

export interface CheckoutInfo {
  provider: string;
  mode: string;
  amount_minor: number;
  currency_code: string;
  key_id: string | null;
  subscription_id: string | null;
  order_id: string | null;
  trial_days: number;
  prefill: { name: string; email: string; contact: string };
}

export const getBillingStatus = () => get<BillingStatus>("/api/app/billing/status");
export const createBillingCheckout = (plan: string) =>
  send<{ checkout: CheckoutInfo; subscription_id: string }>("POST", "/api/app/billing/checkout", { plan });
export const confirmBilling = (body: {
  razorpay_payment_id: string;
  razorpay_signature: string;
  razorpay_subscription_id?: string | null;
  razorpay_order_id?: string | null;
}) => send<BillingStatus>("POST", "/api/app/billing/confirm", body);
/** Cancels at the end of the paid period (no refund); answers the updated status. */
export const cancelBilling = () => send<BillingStatus>("POST", "/api/app/billing/cancel");

// ── Referrals ──────────────────────────────────────────────────────────────
export interface ReferralOverview {
  code: string;
  link: string;
  discount_percent: number;
  pending: number;
  earned: number;
  applied: number;
  referrals: { business_name: string; status: string; created_at: string }[];
}

export const getReferrals = () => get<ReferralOverview>("/api/app/referrals");

// ── Competitor Watch ───────────────────────────────────────────────────────
export interface Standing {
  id: string | null;
  name: string;
  rating: number | null;
  review_count: number | null;
  /** Reviews gained since the previous weekly check; null until there are two checks. */
  delta: number | null;
}

export interface CompetitorsView {
  limit: number;
  me: Standing;
  competitors: Standing[];
  headline: string;
}

export const getCompetitors = () => get<CompetitorsView>("/api/app/competitors");
export const addCompetitor = (place_id: string, name: string) =>
  send<CompetitorsView>("POST", "/api/app/competitors", { place_id, name });
export const removeCompetitor = (id: string) => send<CompetitorsView>("DELETE", `/api/app/competitors/${id}`);
