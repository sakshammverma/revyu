"use client";

import { useEffect, useRef } from "react";

import { useToast } from "@/components/ui";
import { DEMO_READ_ONLY_EVENT } from "@/lib/dashboard/api";
import { useStrings } from "@/lib/i18n/owner/core";
import { shellText } from "@/lib/i18n/owner/shell";

// Several calls can be refused at once (a save that also reloads, a retry tap):
// show the notice once per burst, not once per request.
const QUIET_MS = 4000;

/** Shows one friendly toast when the public demo account tries to change something (403 DEMO_READ_ONLY). */
export function DemoReadOnlyNotice() {
  const { toast } = useToast();
  const t = useStrings(shellText);
  const message = useRef(t.demoReadOnly);
  useEffect(() => {
    message.current = t.demoReadOnly;
  });
  useEffect(() => {
    let last = 0;
    const onDemo = () => {
      const now = Date.now();
      if (now - last < QUIET_MS) return;
      last = now;
      toast(message.current, { tone: "info" });
    };
    window.addEventListener(DEMO_READ_ONLY_EVENT, onDemo);
    return () => window.removeEventListener(DEMO_READ_ONLY_EVENT, onDemo);
  }, [toast]);
  return null;
}
