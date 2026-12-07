import { after } from "next/server";

import { getDb } from "@/server/db";
import { handler, parseJson, rateLimit, rateLimitKey } from "@/server/http";
import type { SlugContext } from "@/server/routes";
import { feedbackBody } from "@/server/schemas";
import { requireCollecting, requireOutlet, requireSession, submitFeedback } from "@/server/services/flow";

export const POST = handler(async (request: Request, { params }: SlugContext) => {
  const { slug } = await params;
  const db = getDb();
  // Per IP is a flood guard sized for carrier-grade NAT and venue Wi-Fi, where many
  // customers share an address; per session bounds one client; per outlet is a
  // ceiling on how many owner alert emails a script can trigger. The outlet key is
  // counted only for a real session of this outlet, so junk requests to a public
  // slug can't use it up and switch off private feedback for the shop's customers.
  await rateLimit(request, "feedback", 200, 3600, db);
  const outlet = await requireOutlet(db, slug);
  requireCollecting(outlet);
  const body = await parseJson(request, feedbackBody);
  await rateLimitKey(`feedback_session:${body.session_id}`, 10, 3600, db);
  await requireSession(db, outlet, body.session_id);
  await rateLimitKey(`feedback_outlet:${outlet.id}`, 60, 3600, db);
  const created = await submitFeedback(db, outlet, {
    sessionId: body.session_id,
    rating: body.rating ?? null,
    message: body.message,
    contact: body.contact ?? null,
    feedbackId: body.feedback_id ?? null,
    defer: (task) => after(task),
  });
  return Response.json(created, { status: 201 });
});
