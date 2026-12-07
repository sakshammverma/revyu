import { cookies, headers } from "next/headers";

import { LANG_COOKIE, resolveFlowLanguage, type FlowLang } from "@/lib/flow/strings";

/**
 * The customer's language for a server-rendered /r/ page: their saved choice,
 * else the outlet's language, else the phone's (see resolveFlowLanguage).
 * Decided on the server so the page never flashes from one language to another.
 */
export async function requestFlowLanguage(
  outletLocale?: string | null,
): Promise<{ lang: FlowLang; offered: FlowLang[] }> {
  const [cookieStore, headerList] = await Promise.all([cookies(), headers()]);
  return resolveFlowLanguage({
    saved: cookieStore.get(LANG_COOKIE)?.value,
    outletLocale,
    acceptLanguage: headerList.get("accept-language"),
  });
}
