import { requireSales } from "@/server/auth/sales";
import { getDb } from "@/server/db";
import { handler } from "@/server/http";
import { googleUsage } from "@/server/services/googleUsage";

/** Google searches used today and this month, for the sales demo's warning. No Google calls. */
export const GET = handler(async (request: Request) => {
  const db = getDb();
  await requireSales(request, db);
  return Response.json(await googleUsage(db));
});
