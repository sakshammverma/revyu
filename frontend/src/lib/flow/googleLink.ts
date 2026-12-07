/**
 * Where the Google option sends the customer.
 *
 * Instagram, Facebook, WhatsApp and LinkedIn open links in their own WebView on
 * Android, where the customer isn't signed in to Google, so the review page
 * asks them to sign in (and many give up). There, and only there, the same tap
 * opens the same URL in Chrome through an intent; if Chrome isn't installed
 * the WebView loads the original URL (S.browser_fallback_url). Everything else
 * (normal browsers, iOS, desktop) gets the URL unchanged.
 *
 * CR-3: this depends on the browser only, never on the rating, and it is still
 * one tap on the same button with the same label.
 */

/** In-app browser markers in the user agent (Facebook: FBAN/FBAV/FB_IAB; LinkedIn: LinkedInApp). */
const IN_APP = /\b(?:Instagram|FBAN|FBAV|FB_IAB|FB4A|WhatsApp|LinkedInApp)\b/i;

export function isAndroidInAppBrowser(userAgent: string | null | undefined): boolean {
  const ua = userAgent ?? "";
  return /\bAndroid\b/i.test(ua) && IN_APP.test(ua);
}

export function googleReviewHref(url: string, userAgent: string | null | undefined): string {
  if (!isAndroidInAppBrowser(userAgent)) return url;
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return url;
  }
  if (parsed.protocol !== "https:") return url;
  // The intent's own "#Intent" fragment takes the hash's place; review links carry none.
  return (
    `intent://${parsed.host}${parsed.pathname}${parsed.search}` +
    `#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(url)};end`
  );
}
