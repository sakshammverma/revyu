import { requireOwner } from "@/server/auth/owner";
import { getDb } from "@/server/db";
import { handler, rateLimitKey } from "@/server/http";
import { cancelBilling } from "@/server/services/ownerBilling";

export const POST = handler(async (request: Request) => {
  const db = getDb();
  const owner = await requireOwner(request, db);
  await rateLimitKey(`billing_cancel:${owner.id}`, 10, 3600, db);
  return Response.json(await cancelBilling(db, owner));
});
