/**
 * Customer flow: config, session, private feedback. Port of
 * backend/app/api/flow.py. This is the CR-3 boundary - nothing here may hide
 * or condition the Google link on rating (documents/03-COMPLIANCE.md).
 */
import { and, asc, eq, sql } from "drizzle-orm";

import { schema, type DbLike } from "@/server/db";
import { HttpError } from "@/server/http";
import { notify } from "@/server/notifications";
import { isCollecting } from "./outletState";

const { accounts, outlets, outletProfiles, privateFeedback, tags } = schema;
// `sessions` in the DB; named to avoid confusion with HTTP/auth sessions.
const customerSessions = schema.sessions;

export type Outlet = typeof outlets.$inferSelect;

const DEFAULT_LOCALE = "en";

/** SRS-1.1: slugs resolve case-insensitively (people retype printed URLs). */
export async function findOutletBySlug(db: DbLike, slug: string): Promise<Outlet | null> {
  const [outlet] = await db
    .select()
    .from(outlets)
    .where(sql`lower(${outlets.slug}) = lower(${slug})`)
    .limit(1);
  return outlet ?? null;
}

/** SRS-1.4: unknown slug gives a branded 404, no existence leak. */
export async function requireOutlet(db: DbLike, slug: string): Promise<Outlet> {
  const outlet = await findOutletBySlug(db, slug);
  if (!outlet) throw new HttpError(404, "OUTLET_NOT_FOUND");
  return outlet;
}

export interface FlowConfig {
  collecting: boolean;
  preview: boolean;
  /** The outlet's language: the page's lang attribute and the first choice for tag text. */
  locale: string;
  outlet: {
    id: string;
    business_name: string;
    logo_url: string | null;
    vertical: string;
    /** The shop's area, from the owner's profile. Used only as a fact in the draft's opener. */
    locality: string | null;
    google_review_url: string | null;
  };
  tags: { id: string; label: string; phrases: string[]; sort_order: number }[];
}

function pickLocale<T>(values: Record<string, T> | null, empty: T, locale: string = DEFAULT_LOCALE): T {
  if (!values) return empty;
  for (const l of [locale, DEFAULT_LOCALE]) {
    const preferred = values[l];
    if (preferred !== undefined && !(Array.isArray(preferred) ? preferred.length === 0 : preferred === "")) {
      return preferred;
    }
  }
  const first = Object.values(values)[0];
  return first ?? empty;
}

/** Shared by the public flow and the admin approval preview (SRS-19.2). */
export async function buildFlowConfig(
  db: DbLike,
  outlet: Outlet,
  opts: { forcePreview?: boolean } = {},
): Promise<FlowConfig> {
  const collecting = isCollecting(outlet.state) && !opts.forcePreview;
  const preview = Boolean(opts.forcePreview) || outlet.state === "draft"; // SRS-11.17
  const showFullFlow = collecting || preview;

  let tagConfigs: FlowConfig["tags"] = [];
  let locality: string | null = null;
  if (showFullFlow) {
    // Client-side draft assembly (OD-8): phrases ship with config so the draft
    // screen needs no round trip, the worst drop-off point.
    const [rows, [profile]] = await Promise.all([
      db
        .select()
        .from(tags)
        .where(and(eq(tags.outletId, outlet.id), eq(tags.active, true)))
        .orderBy(asc(tags.sortOrder)),
      db.select({ locality: outletProfiles.locality }).from(outletProfiles).where(eq(outletProfiles.outletId, outlet.id)).limit(1),
    ]);
    locality = profile?.locality ?? null;
    tagConfigs = rows.map((tag) => ({
      id: tag.id,
      label: pickLocale(tag.label as Record<string, string>, "", outlet.locale.split("-")[0]),
      phrases: pickLocale(tag.phrases as Record<string, string[]>, [], outlet.locale.split("-")[0]),
      sort_order: tag.sortOrder,
    }));
  }

  return {
    collecting,
    preview,
    locale: outlet.locale,
    outlet: {
      id: outlet.id,
      business_name: outlet.businessName,
      logo_url: outlet.logoUrl,
      vertical: outlet.vertical,
      locality,
      google_review_url: showFullFlow ? outlet.googleReviewUrl : null,
    },
    tags: tagConfigs,
  };
}

/** null = unknown slug (callers decide between a 404 page and a 404 response). */
export async function getFlowConfig(db: DbLike, slug: string): Promise<FlowConfig | null> {
  const outlet = await findOutletBySlug(db, slug);
  return outlet ? buildFlowConfig(db, outlet) : null;
}

/**
 * Sessions and private feedback exist only for an outlet whose QR is live. The
 * page never offers the flow otherwise (neutral screen, or preview, which
 * records nothing), so this only refuses scripts: they can't store messages
 * or email the owner of a draft, suspended or cancelled outlet.
 */
export function requireCollecting(outlet: Outlet): void {
  if (!isCollecting(outlet.state)) throw new HttpError(409, "NOT_COLLECTING");
}

/** The flow session must exist and belong to this outlet. */
export async function requireSession(db: DbLike, outlet: Outlet, sessionId: string): Promise<{ id: string }> {
  const [session] = await db
    .select({ id: customerSessions.id, outletId: customerSessions.outletId })
    .from(customerSessions)
    .where(eq(customerSessions.id, sessionId))
    .limit(1);
  if (!session || session.outletId !== outlet.id) throw new HttpError(400, "INVALID_SESSION");
  return { id: session.id };
}

export async function createSession(
  db: DbLike,
  outlet: Outlet,
  input: { sessionId: string; deviceHash: string | null },
): Promise<{ session_id: string; started_at: string }> {
  requireCollecting(outlet);
  // Idempotent by session_id: a client retry or a React effect firing twice
  // must not error the customer flow. ON CONFLICT replaces the old
  // catch-IntegrityError-and-reread dance.
  await db
    .insert(customerSessions)
    .values({
      id: input.sessionId,
      outletId: outlet.id,
      deviceHash: input.deviceHash,
      completed: false,
      countedForTrial: false,
      startedAt: new Date(),
    })
    .onConflictDoNothing({ target: customerSessions.id });
  const [row] = await db.select().from(customerSessions).where(eq(customerSessions.id, input.sessionId)).limit(1);
  return { session_id: row.id, started_at: row.startedAt.toISOString() };
}

export async function submitFeedback(
  db: DbLike,
  outlet: Outlet,
  input: {
    sessionId: string;
    rating: number | null;
    message: string;
    contact: string | null;
    feedbackId?: string | null;
    /**
     * Runs the owner alert email. A route passes `after` so the customer's request
     * ends as soon as the message is saved instead of waiting on the mail provider
     * (10-15s timeouts). Without it the email is sent before returning.
     */
    defer?: (task: () => Promise<void>) => void;
  },
): Promise<{ id: string; created_at: string }> {
  requireCollecting(outlet);
  const session = await requireSession(db, outlet, input.sessionId);

  const message = input.message.trim();
  if (!message) throw new HttpError(400, "EMPTY_MESSAGE");

  const saved = await db.transaction(async (tx) => {
    const id = input.feedbackId ?? crypto.randomUUID();
    const createdAt = new Date();
    const inserted = await tx
      .insert(privateFeedback)
      .values({
        id,
        outletId: outlet.id,
        sessionId: session.id,
        rating: input.rating,
        message,
        contact: input.contact,
        resolved: false,
        createdAt,
      })
      .onConflictDoNothing({ target: privateFeedback.id })
      .returning({ id: privateFeedback.id });
    if (inserted.length === 0) {
      // A retry of a message that already landed: same answer, no second email.
      const [prior] = await tx
        .select({ id: privateFeedback.id, outletId: privateFeedback.outletId, createdAt: privateFeedback.createdAt })
        .from(privateFeedback)
        .where(eq(privateFeedback.id, id))
        .limit(1);
      if (!prior || prior.outletId !== outlet.id) throw new HttpError(409, "CONFLICT");
      return { id: prior.id, created_at: prior.createdAt.toISOString(), fresh: false };
    }
    return { id, created_at: createdAt.toISOString(), fresh: true };
  });

  if (saved.fresh) {
    const alertOwner = async () => {
      const [account] = await db.select().from(accounts).where(eq(accounts.id, outlet.accountId)).limit(1);
      if (!account) return;
      await notify(db, {
        accountId: account.id,
        outletId: outlet.id,
        toEmail: account.ownerEmail,
        template: "private_feedback_received",
        data: { business_name: outlet.businessName, rating: input.rating ?? "n/a" },
      });
    };
    if (input.defer) {
      input.defer(() => alertOwner().catch((e) => console.error("private feedback alert failed:", e)));
    } else {
      await alertOwner();
    }
  }
  // CR-3 / SRS-7.5: submitting feedback never suppresses the Google link.
  // Nothing here instructs the client to hide anything, by design.
  return { id: saved.id, created_at: saved.created_at };
}
