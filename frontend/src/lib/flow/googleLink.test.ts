import { describe, expect, it } from "vitest";

import { googleReviewHref, isAndroidInAppBrowser } from "./googleLink";

const URL_ = "https://search.google.com/local/writereview?placeid=ChIJabc123";

const UA = {
  instagramAndroid:
    "Mozilla/5.0 (Linux; Android 13; RMX3630 Build/TP1A.220905.001; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/125.0.6422.165 Mobile Safari/537.36 Instagram 334.0.0.42.95 Android (33/13; 480dpi; 1080x2400; realme; RMX3630; RE58B2L1; qcom; en_IN; 611255621)",
  facebookAndroid:
    "Mozilla/5.0 (Linux; Android 14; SM-A146B Build/UP1A.231005.007; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/126.0.6478.71 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/470.0.0.43.108;]",
  linkedinAndroid:
    "Mozilla/5.0 (Linux; Android 12; M2101K6P Build/SKQ1.210908.001; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/120.0.6099.230 Mobile Safari/537.36 LinkedInApp",
  chromeAndroid:
    "Mozilla/5.0 (Linux; Android 14; SM-A146B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36",
  instagramIos:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 334.0.0.30.98 (iPhone14,5; iOS 17_5; en_IN; en-IN; scale=3.00; 1170x2532; 610889745)",
  desktop:
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
};

describe("googleReviewHref", () => {
  it.each([UA.instagramAndroid, UA.facebookAndroid, UA.linkedinAndroid])(
    "opens Chrome through an intent from an Android in-app browser",
    (ua) => {
      expect(isAndroidInAppBrowser(ua)).toBe(true);
      expect(googleReviewHref(URL_, ua)).toBe(
        "intent://search.google.com/local/writereview?placeid=ChIJabc123" +
          "#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=" +
          encodeURIComponent(URL_) +
          ";end",
      );
    },
  );

  it.each([UA.chromeAndroid, UA.instagramIos, UA.desktop, "", null])("leaves every other browser alone (%#)", (ua) => {
    expect(googleReviewHref(URL_, ua)).toBe(URL_);
  });

  it("never rewrites a URL it can't safely carry", () => {
    expect(googleReviewHref("not a url", UA.instagramAndroid)).toBe("not a url");
    expect(googleReviewHref("http://g.page/r/abc/review", UA.instagramAndroid)).toBe("http://g.page/r/abc/review");
  });
});
