import { SELLS_MAX } from "@/lib/marketing/salesTypes";
import { requireSales } from "@/server/auth/sales";
import { getDb } from "@/server/db";
import { orPlaces503 } from "@/server/gapRoute";
import { handler, HttpError, rateLimitKey } from "@/server/http";
import { placeIdSchema } from "@/server/schemas";
import { buildProspect } from "@/server/services/salesDemo";

/**
 * The shop's public Google numbers and its nearby rivals. Two billed Places calls.
 * ?sells= is the presenter's own word for what the shop sells, when our guess is wrong.
 */
export const GET = handler(async (request: Request) => {
  const db = getDb();
  await requireSales(request, db);
  const params = new URL(request.url).searchParams;
  const placeId = placeIdSchema.safeParse(params.get("place_id") ?? undefined);
  const sells = params.get("sells")?.trim() || null;
  if (!placeId.success || (sells && sells.length > SELLS_MAX)) throw new HttpError(422, "VALIDATION_ERROR");
  await rateLimitKey("marketing_places", 300, 86400, db);
  return Response.json(await orPlaces503(() => buildProspect(placeId.data, sells)));
});
