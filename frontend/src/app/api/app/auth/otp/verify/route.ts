import { getDb } from "@/server/db";
import { getEnv } from "@/server/env";
import { handler, HttpError, parseJson, rateLimit, rateLimitKey, rateLimitReached } from "@/server/http";
import { otpVerifyBody } from "@/server/schemas";
import { findAccountByEmail, sessionCookie, verifyOtp } from "@/server/services/ownerAuth";

const OTP_FAILS_PER_ACCOUNT_DAY = 20;

export const POST = handler(async (request: Request) => {
  const db = getDb();
  await rateLimit(request, "otp_verify", 20, 900, db);
  const body = await parseJson(request, otpVerifyBody);

  const account = await findAccountByEmail(db, body.email);
  if (!account) throw new HttpError(400, "OTP_INVALID");

  // The 5-attempt limit is per code and a fresh code can be requested, so also cap
  // wrong guesses per account across all codes (from any number of IPs).
  const failKey = `otp_fail:${account.id}`;
  if (await rateLimitReached(failKey, OTP_FAILS_PER_ACCOUNT_DAY, 86400, db)) throw new HttpError(429, "OTP_ATTEMPTS_EXCEEDED");

  const result = await verifyOtp(db, account, body.code);
  if (!result.ok) {
    await rateLimitKey(failKey, OTP_FAILS_PER_ACCOUNT_DAY, 86400, db).catch(() => {});
    throw result.reason === "attempts_exceeded"
      ? new HttpError(429, "OTP_ATTEMPTS_EXCEEDED")
      : new HttpError(400, "OTP_INVALID");
  }
  return Response.json(
    // The token travels only in the HttpOnly cookie, never in a body script can read.
    { expires_at: result.session.expiresAt.toISOString() },
    { headers: { "Set-Cookie": sessionCookie(result.session.rawToken, !getEnv().isLocal) } },
  );
});
