import { getDb } from "@/server/db";
import { clientIp, handler, HttpError, parseJson, rateLimit, rateLimitKey, rateLimitReached } from "@/server/http";
import { staffLoginBody } from "@/server/loyaltyRoute";
import type { SlugContext } from "@/server/routes";
import { requireOutlet } from "@/server/services/flow";
import { findPin, makeStaffToken } from "@/server/services/loyalty";

// Wrong PINs from one network lock only that network out, so a stranger can't
// keep the shop's staff from logging in. The outlet-wide daily ceiling is the
// backstop against a PIN guessed from many networks.
const PIN_FAILS_PER_IP_HOUR = 10;
const PIN_FAILS_PER_OUTLET_DAY = 200;

export const POST = handler(async (request: Request, { params }: SlugContext) => {
  const { slug } = await params;
  const db = getDb();
  await rateLimit(request, "staff_login", 10, 900, db);
  const body = await parseJson(request, staffLoginBody);
  const outlet = await requireOutlet(db, slug);
  // Only failures count, so staff who type the PIN right are never blocked by
  // their own logins.
  const ipKey = `staff_pin_fail:${outlet.id}:${clientIp(request)}`;
  const outletKey = `staff_pin_fail_day:${outlet.id}`;
  if (
    (await rateLimitReached(ipKey, PIN_FAILS_PER_IP_HOUR, 3600, db)) ||
    (await rateLimitReached(outletKey, PIN_FAILS_PER_OUTLET_DAY, 86400, db))
  ) {
    throw new HttpError(429, "RATE_LIMITED", "Too many wrong PINs. Try again in an hour, or ask the owner.");
  }
  const pin = await findPin(db, outlet.id, body.pin);
  if (!pin) {
    await rateLimitKey(ipKey, PIN_FAILS_PER_IP_HOUR, 3600, db).catch(() => {});
    await rateLimitKey(outletKey, PIN_FAILS_PER_OUTLET_DAY, 86400, db).catch(() => {});
    throw new HttpError(401, "BAD_PIN", "Wrong PIN.");
  }
  return Response.json({
    token: makeStaffToken(outlet.id, pin.id),
    label: pin.label,
    outlet_name: outlet.businessName,
  });
});
