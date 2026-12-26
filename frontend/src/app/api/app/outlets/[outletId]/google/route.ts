import { orPlaces503 } from "@/server/gapRoute";
import { handler, HttpError, rateLimitKey } from "@/server/http";
import { ownOutlet, type OutletCtx } from "@/server/hubRoute";
import { requireUnlocked } from "@/server/services/dashboard";
import { buildReport } from "@/server/services/gapReport";

// The owner's own listing, read live from Google. Each call is billed, so it is capped per shop.
export const GET = handler(async (request: Request, ctx: OutletCtx) => {
  const { db, outlet } = await ownOutlet(request, ctx);
  requireUnlocked(outlet);
  const placeId = outlet.googlePlaceId;
  if (!placeId) throw new HttpError(404, "NO_LISTING");
  await rateLimitKey(`google_check:${outlet.id}`, 20, 86400, db);
  const report = await orPlaces503(() => buildReport(placeId));
  return Response.json({ ...report, place_id: placeId });
});
