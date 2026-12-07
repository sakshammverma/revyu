import { getDb } from "@/server/db";
import { clientIp, handler, HttpError, parseJson, rateLimit, rateLimitKey, rateLimitReached } from "@/server/http";
import { joinBody, mapLoyaltyErrors, rewardsModuleOn } from "@/server/loyaltyRoute";
import type { SlugContext } from "@/server/routes";
import { requireOutlet } from "@/server/services/flow";
import { join, wallet } from "@/server/services/loyalty";
import { isCollecting } from "@/server/services/outletState";

// A 409 PHONE_EXISTS tells the caller that number is a member here. A real
// customer sees it once or twice (new phone, cleared browser); someone walking
// a list of numbers sees it often. Only those answers count, per network and
// per outlet, so ordinary sign-ups are never blocked.
const EXISTS_PER_IP_DAY = 5;
const EXISTS_PER_OUTLET_DAY = 60;

export const POST = handler(async (request: Request, { params }: SlugContext) => {
  const { slug } = await params;
  const db = getDb();
  await rateLimit(request, "loyalty_join", 20, 3600, db);
  const body = await parseJson(request, joinBody);
  const outlet = await requireOutlet(db, slug);
  if (!(isCollecting(outlet.state) && (await rewardsModuleOn(db, outlet)))) throw new HttpError(404, "NOT_AVAILABLE");
  const ipKey = `loyalty_exists:${outlet.id}:${clientIp(request)}`;
  const outletKey = `loyalty_exists_day:${outlet.id}`;
  if (
    (await rateLimitReached(ipKey, EXISTS_PER_IP_DAY, 86400, db)) ||
    (await rateLimitReached(outletKey, EXISTS_PER_OUTLET_DAY, 86400, db))
  ) {
    throw new HttpError(429, "RATE_LIMITED", "Too many tries today. Ask the staff to help you join.");
  }
  try {
    const { member, token } = await mapLoyaltyErrors(() => join(db, outlet.id, body.name, body.phone, body.consent), {
      PHONE_EXISTS: 409,
    });
    return Response.json({ token, wallet: await wallet(db, member, outlet.id) }, { status: 201 });
  } catch (e) {
    if (e instanceof HttpError && e.status === 409) {
      await rateLimitKey(ipKey, EXISTS_PER_IP_DAY, 86400, db).catch(() => {});
      await rateLimitKey(outletKey, EXISTS_PER_OUTLET_DAY, 86400, db).catch(() => {});
    }
    throw e;
  }
});
