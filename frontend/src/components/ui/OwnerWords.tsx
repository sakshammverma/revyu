"use client";

import { common } from "@/lib/i18n/owner/common";
import { useStrings } from "@/lib/i18n/owner/core";

/** "Try again" in the owner's language (English anywhere outside the owner app). */
export function TryAgainText() {
  return <>{useStrings(common).tryAgain}</>;
}
