import { requireSales } from "@/server/auth/sales";
import { getDb } from "@/server/db";
import { orPlaces503 } from "@/server/gapRoute";
import { handler, HttpError, rateLimitKey } from "@/server/http";
import { findShops, mapsLinkIn, searchFrom } from "@/server/services/places";

/** Find the shop for the sales demo, near the presenter (?lat=&lng=). Two billed Places calls, under a global daily cap. */
export const GET = handler(async (request: Request) => {
  const db = getDb();
  await requireSales(request, db);
  const q = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  // A full Google Maps address is far longer than any shop name.
  if (q.length < 2 || q.length > (mapsLinkIn(q) ? 2000 : 200)) throw new HttpError(422, "VALIDATION_ERROR");
  await rateLimitKey("marketing_places", 300, 86400, db);
  return Response.json({ results: await orPlaces503(() => findShops(q, searchFrom(request))) });
});
