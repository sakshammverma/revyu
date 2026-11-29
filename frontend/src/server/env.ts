/**
 * Server-side configuration. Mirrors backend/app/core/config.py: same variable
 * names, same rule that any non-local ENVIRONMENT refuses to run with default
 * secrets or missing provider keys. Read lazily so `next build` works without
 * secrets. Never import this from client code.
 */

export interface Env {
  environment: string;
  isLocal: boolean;
  databaseUrl: string;
  disableRateLimits: boolean;
  frontendBaseUrl: string;
  adminSessionSecret: string;
  /** Signs staff-console tokens (same variable as FastAPI's AUTH_SECRET). */
  authSecret: string;
  /** Bearer secret for /api/cron/*. Vercel Cron sends it automatically when this env var is set. */
  cronSecret: string;
  emailProviderApiKey: string;
  /** SMTP login, an alternative to the Resend key (any provider: Gmail app password, Brevo, Zoho, SES...). */
  smtpHost: string;
  smtpPort: number;
  smtpUser: string;
  smtpPass: string;
  emailFromAddress: string;
  /** Where new Growth Service requests are emailed. Empty = log only. */
  adminNotifyEmail: string;
  /** Public origin encoded into printed QR codes (/r/{slug}). */
  publicFlowBaseUrl: string;
  googlePlacesApiKey: string;
  razorpayKeyId: string;
  razorpayKeySecret: string;
  razorpayWebhookSecret: string;
  /** Plan ids created once in the Razorpay dashboard. */
  razorpayPlanIdMonthly: string;
  razorpayPlanIdAnnual: string;
  /** Supabase project URL + service-role key, used for Storage uploads. Server-only. */
  supabaseUrl: string;
  supabaseServiceRoleKey: string;
  /** When set, this email gets a fixed OTP "000000" without a real email send. */
  demoAccountEmail: string;
  /** Shared PIN for field agents to unlock the /marketing sales demo. Empty = admin secret only. */
  salesDemoPin: string;
}

let cached: Env | undefined;

/** Accepts the Python-style `postgresql+psycopg://` too, so one URL works for both stacks. */
export function normalizeDatabaseUrl(raw: string): string {
  return raw.replace(/^postgres(ql)?(\+\w+)?:\/\//, "postgresql://");
}

export function loadEnv(source: Record<string, string | undefined> = process.env): Env {
  // Fail closed: "local" turns on mock payments, fake Places data and default
  // secrets, so it is only the default for a dev server. A production build
  // (NODE_ENV=production, which Vercel always sets) or any Vercel deployment
  // with no ENVIRONMENT runs with the full production checks.
  const deployed = source.NODE_ENV === "production" || Boolean(source.VERCEL_ENV);
  const environment = source.ENVIRONMENT || (deployed ? "production" : "local");
  const isLocal = environment === "local";
  const databaseUrl = normalizeDatabaseUrl(source.DATABASE_POOL_URL || source.DATABASE_URL || "");

  const env: Env = {
    environment,
    isLocal,
    databaseUrl,
    // Honoured only when ENVIRONMENT=local, so repeated e2e runs are not throttled.
    disableRateLimits: isLocal && source.DISABLE_RATE_LIMITS === "true",
    frontendBaseUrl: source.FRONTEND_BASE_URL ?? "http://localhost:3000",
    adminSessionSecret: source.ADMIN_SESSION_SECRET ?? "change-me",
    authSecret: source.AUTH_SECRET ?? "change-me",
    cronSecret: source.CRON_SECRET ?? "",
    emailProviderApiKey: source.EMAIL_PROVIDER_API_KEY ?? "",
    smtpHost: source.SMTP_HOST ?? "",
    smtpPort: Number(source.SMTP_PORT) || 587,
    smtpUser: source.SMTP_USER ?? "",
    smtpPass: source.SMTP_PASS ?? "",
    emailFromAddress: source.EMAIL_FROM_ADDRESS ?? "noreply@revyu.co.in",
    adminNotifyEmail: source.ADMIN_NOTIFY_EMAIL ?? "",
    publicFlowBaseUrl: source.PUBLIC_FLOW_BASE_URL ?? "http://localhost:3000",
    googlePlacesApiKey: source.GOOGLE_PLACES_API_KEY ?? "",
    razorpayKeyId: source.RAZORPAY_KEY_ID ?? "",
    razorpayKeySecret: source.RAZORPAY_KEY_SECRET ?? "",
    razorpayWebhookSecret: source.RAZORPAY_WEBHOOK_SECRET ?? "",
    razorpayPlanIdMonthly: source.RAZORPAY_PLAN_ID_MONTHLY ?? "",
    razorpayPlanIdAnnual: source.RAZORPAY_PLAN_ID_ANNUAL ?? "",
    supabaseUrl: (source.SUPABASE_URL ?? "").replace(/\/+$/, ""),
    supabaseServiceRoleKey: source.SUPABASE_SERVICE_ROLE_KEY ?? "",
    demoAccountEmail: source.DEMO_ACCOUNT_EMAIL ?? "",
    salesDemoPin: source.SALES_DEMO_PIN ?? "",
  };

  const problems: string[] = [];
  if (!databaseUrl) problems.push("DATABASE_URL is required");
  if (!isLocal) {
    for (const [name, value] of [
      ["ADMIN_SESSION_SECRET", env.adminSessionSecret],
      ["AUTH_SECRET", env.authSecret],
      ["CRON_SECRET", env.cronSecret],
    ] as const) {
      if (value === "" || value === "change-me" || value.length < 24) {
        problems.push(`${name} must be a random value of 24+ characters`);
      }
    }
    for (const name of [
      "RAZORPAY_KEY_ID",
      "RAZORPAY_KEY_SECRET",
      "RAZORPAY_WEBHOOK_SECRET",
      // Without these every signup fails with PAYMENT_UNAVAILABLE.
      "RAZORPAY_PLAN_ID_MONTHLY",
      "RAZORPAY_PLAN_ID_ANNUAL",
      "GOOGLE_PLACES_API_KEY",
      // Owner uploads go to Supabase Storage; a serverless disk is not durable.
      "SUPABASE_URL",
      "SUPABASE_SERVICE_ROLE_KEY",
    ]) {
      if (!source[name]) problems.push(`${name} is required when ENVIRONMENT=${environment}`);
    }
  }
  if (!isLocal) {
    // Emailed login links and printed QR codes embed these; localhost would ship dead links.
    for (const [name, value] of [
      ["FRONTEND_BASE_URL", source.FRONTEND_BASE_URL],
      ["PUBLIC_FLOW_BASE_URL", source.PUBLIC_FLOW_BASE_URL],
    ] as const) {
      if (!value || !/^https:\/\//i.test(value) || /localhost|127\.0\.0\.1/i.test(value)) {
        problems.push(`${name} must be your public https:// address (not localhost) when ENVIRONMENT=${environment}`);
      }
    }
  }
  if (
    !isLocal &&
    env.salesDemoPin !== "" &&
    (env.salesDemoPin.length < 8 || !/[0-9]/.test(env.salesDemoPin) || !/[^0-9]/.test(env.salesDemoPin))
  ) {
    // It guards billed Places calls; a short or all-digit PIN is guessable even with the lockout.
    problems.push("SALES_DEMO_PIN must be at least 8 characters with letters and digits (or empty to disable it)");
  }
  if (!isLocal && !env.emailProviderApiKey && !(env.smtpHost && env.smtpUser && env.smtpPass)) {
    problems.push(
      `EMAIL_PROVIDER_API_KEY (Resend) or SMTP_HOST + SMTP_USER + SMTP_PASS is required when ENVIRONMENT=${environment}`,
    );
  }
  if (problems.length) throw new Error("Unsafe configuration: " + problems.join("; "));
  return env;
}

export function getEnv(): Env {
  return (cached ??= loadEnv());
}
