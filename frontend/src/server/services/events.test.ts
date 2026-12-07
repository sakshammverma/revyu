import { and, eq } from "drizzle-orm";
import { describe, expect, it } from "vitest";

import { schema } from "@/server/db";
import { addEvent, inRolledBackTx, makeAccount, makeOutlet, makeSession } from "@/server/testing/helpers";
import { MAX_CREDITS_PER_IP_PER_DAY, isLinkPreviewBot, recordEvents, sanitizePayload } from "./events";

const { events, notifications, outlets, sessions } = schema;

describe("sanitizePayload (CR-1: no free text in events)", () => {
  it("drops long strings and nested objects, keeps counts and flags", () => {
    const clean = sanitizePayload({
      length: 42,
      changed: true,
      text: "x".repeat(65),
      nested: { review: "great" },
      tag_ids: ["a", "y".repeat(100)],
      keep: "short",
      nothing: null,
    });
    expect(clean).toEqual({ length: 42, changed: true, tag_ids: ["a"], keep: "short", nothing: null });
  });

  it("passes null and empty payloads through", () => {
    expect(sanitizePayload(null)).toBeNull();
    expect(sanitizePayload(undefined)).toBeNull();
    expect(sanitizePayload({})).toEqual({});
  });
});

describe("recordEvents", () => {
  it("returns 0 for an unknown outlet", () =>
    inRolledBackTx(async (db) => {
      const r = await recordEvents(db, {
        outletId: crypto.randomUUID(),
        sessionId: null,
        events: [{ type: "scan" }],
      });
      expect(r.accepted).toBe(0);
    }));

  it.each(["draft", "pending_payment", "pending_approval", "rejected"])(
    "records nothing for a %s outlet (SRS-11.17)",
    (state) =>
      inRolledBackTx(async (db) => {
        const outlet = await makeOutlet(db, await makeAccount(db), { state });
        const r = await recordEvents(db, { outletId: outlet.id, sessionId: null, events: [{ type: "scan" }] });
        expect(r.accepted).toBe(0);
        expect(await db.select().from(events).where(eq(events.outletId, outlet.id))).toHaveLength(0);
      }),
  );

  it("drops unknown event types without failing the batch", () =>
    inRolledBackTx(async (db) => {
      const outlet = await makeOutlet(db, await makeAccount(db));
      const r = await recordEvents(db, {
        outletId: outlet.id,
        sessionId: null,
        events: [{ type: "scan" }, { type: "not_a_real_event" }, { type: "flow_start" }],
      });
      expect(r.accepted).toBe(2);
    }));

  it("sends the first_scan email only for the first scan", () =>
    inRolledBackTx(async (db) => {
      const outlet = await makeOutlet(db, await makeAccount(db));
      const count = async () =>
        (
          await db
            .select()
            .from(notifications)
            .where(and(eq(notifications.outletId, outlet.id), eq(notifications.template, "first_scan")))
        ).length;
      await recordEvents(db, { outletId: outlet.id, sessionId: null, events: [{ type: "scan" }] });
      expect(await count()).toBe(1);
      await recordEvents(db, { outletId: outlet.id, sessionId: null, events: [{ type: "scan" }] });
      expect(await count()).toBe(1);
    }));

  it("stores sanitised payloads only", () =>
    inRolledBackTx(async (db) => {
      const outlet = await makeOutlet(db, await makeAccount(db));
      await recordEvents(db, {
        outletId: outlet.id,
        sessionId: null,
        events: [{ type: "draft_edited", payload: { length: 12, text: "z".repeat(200) } }],
      });
      const [row] = await db.select().from(events).where(eq(events.outletId, outlet.id));
      expect(row.payload).toEqual({ length: 12 });
    }));

  it("a bare copy_tapped earns no trial credit", () =>
    inRolledBackTx(async (db) => {
      const outlet = await makeOutlet(db, await makeAccount(db));
      const s = await makeSession(db, outlet, { ageSeconds: 60 }); // old enough, never rated
      await recordEvents(db, { outletId: outlet.id, sessionId: s.id, events: [{ type: "copy_tapped" }] });
      const [o] = await db.select().from(outlets).where(eq(outlets.id, outlet.id));
      expect(o.trialFlowCount).toBe(0);
    }));

  it("a rated, aged session's copy_tapped earns exactly one credit", () =>
    inRolledBackTx(async (db) => {
      const outlet = await makeOutlet(db, await makeAccount(db));
      const s = await makeSession(db, outlet, { ageSeconds: 30 });
      await addEvent(db, outlet, s.id, "rating_selected");
      await recordEvents(db, { outletId: outlet.id, sessionId: s.id, events: [{ type: "copy_tapped" }] });
      await recordEvents(db, { outletId: outlet.id, sessionId: s.id, events: [{ type: "copy_tapped" }] });
      const [o] = await db.select().from(outlets).where(eq(outlets.id, outlet.id));
      expect(o.trialFlowCount).toBe(1);
      const [row] = await db.select().from(sessions).where(eq(sessions.id, s.id));
      expect(row.completed).toBe(true);
      expect(row.countedForTrial).toBe(true);
    }));

  it("rating + copy_tapped in one batch earns no credit (the rating must come first)", () =>
    inRolledBackTx(async (db) => {
      const outlet = await makeOutlet(db, await makeAccount(db));
      const s = await makeSession(db, outlet, { ageSeconds: 30 });
      await recordEvents(db, {
        outletId: outlet.id,
        sessionId: s.id,
        events: [{ type: "rating_selected" }, { type: "copy_tapped" }],
      });
      const [o] = await db.select().from(outlets).where(eq(outlets.id, outlet.id));
      expect(o.trialFlowCount).toBe(0);
    }));

  it("a session without a device hash earns no credit", () =>
    inRolledBackTx(async (db) => {
      const outlet = await makeOutlet(db, await makeAccount(db));
      const s = await makeSession(db, outlet, { ageSeconds: 30, device: null });
      await addEvent(db, outlet, s.id, "rating_selected");
      await recordEvents(db, { outletId: outlet.id, sessionId: s.id, events: [{ type: "copy_tapped" }] });
      const [o] = await db.select().from(outlets).where(eq(outlets.id, outlet.id));
      expect(o.trialFlowCount).toBe(0);
    }));

  it("one IP consumes at most MAX_CREDITS_PER_IP_PER_DAY credits per outlet", () =>
    inRolledBackTx(async (db) => {
      const outlet = await makeOutlet(db, await makeAccount(db));
      const ip = `203.0.113.${Math.floor(Math.random() * 250)}-${crypto.randomUUID()}`;
      for (let i = 0; i < MAX_CREDITS_PER_IP_PER_DAY + 2; i++) {
        const s = await makeSession(db, outlet, { ageSeconds: 30 });
        await addEvent(db, outlet, s.id, "rating_selected");
        await recordEvents(db, { outletId: outlet.id, sessionId: s.id, events: [{ type: "copy_tapped" }], clientIp: ip });
      }
      const [o] = await db.select().from(outlets).where(eq(outlets.id, outlet.id));
      expect(o.trialFlowCount).toBe(MAX_CREDITS_PER_IP_PER_DAY);
    }));

  it("events never carry another outlet's session id", () =>
    inRolledBackTx(async (db) => {
      const account = await makeAccount(db);
      const outlet = await makeOutlet(db, account);
      const other = await makeOutlet(db, account);
      const s = await makeSession(db, other, { ageSeconds: 30 });
      await recordEvents(db, { outletId: outlet.id, sessionId: s.id, events: [{ type: "flow_start" }] });
      const [row] = await db.select().from(events).where(eq(events.outletId, outlet.id));
      expect(row.sessionId).toBeNull();
    }));

  it("a session from another outlet never meters this one", () =>
    inRolledBackTx(async (db) => {
      const account = await makeAccount(db);
      const outlet = await makeOutlet(db, account);
      const other = await makeOutlet(db, account);
      const s = await makeSession(db, other, { ageSeconds: 30 });
      await addEvent(db, other, s.id, "rating_selected");
      await recordEvents(db, { outletId: outlet.id, sessionId: s.id, events: [{ type: "copy_tapped" }] });
      const [o] = await db.select().from(outlets).where(eq(outlets.id, outlet.id));
      expect(o.trialFlowCount).toBe(0);
    }));
});

describe("post_confirmed is counted once per session", () => {
  it("drops a repeat 'Yes, I posted it' across batches and within one batch", () =>
    inRolledBackTx(async (db) => {
      const outlet = await makeOutlet(db, await makeAccount(db));
      const s = await makeSession(db, outlet);
      const send = (n: number) =>
        recordEvents(db, {
          outletId: outlet.id,
          sessionId: s.id,
          events: Array.from({ length: n }, () => ({ type: "post_confirmed", payload: { rating: 5 } })),
        });
      expect((await send(2)).accepted).toBe(1);
      expect((await send(1)).accepted).toBe(0);
      const rows = await db
        .select()
        .from(events)
        .where(and(eq(events.sessionId, s.id), eq(events.type, "post_confirmed")));
      expect(rows).toHaveLength(1);
    }));

  it("still records other events in the same batch", () =>
    inRolledBackTx(async (db) => {
      const outlet = await makeOutlet(db, await makeAccount(db));
      const s = await makeSession(db, outlet);
      await addEvent(db, outlet, s.id, "post_confirmed");
      const r = await recordEvents(db, {
        outletId: outlet.id,
        sessionId: s.id,
        events: [{ type: "review_return" }, { type: "post_confirmed" }],
      });
      expect(r.accepted).toBe(1);
    }));
});

describe("isLinkPreviewBot", () => {
  it.each([
    "WhatsApp/2.23.20.0 A",
    "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)",
    "TelegramBot (like TwitterBot)",
    "Slackbot-LinkExpanding 1.0 (+https://api.slack.com/robots)",
    "Twitterbot/1.0",
    "Mozilla/5.0 (compatible; Discordbot/2.0; +https://discordapp.com)",
    "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
    "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)",
    "LinkedInBot/1.0 (compatible; Mozilla/5.0)",
    "SomeNewPreviewer/1.0 link preview",
    "Mozilla/5.0 (compatible; ExampleCrawler/3.1)",
    "",
  ])("skips %j", (ua) => {
    expect(isLinkPreviewBot(ua)).toBe(true);
  });

  it.each([
    "Mozilla/5.0 (Linux; Android 14; SM-A146B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36",
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1",
    // People in in-app browsers are people.
    "Mozilla/5.0 (Linux; Android 13; RMX3630 Build/TP1A.220905.001; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/125.0.6422.165 Mobile Safari/537.36 Instagram 334.0.0.42.95 Android",
    "Mozilla/5.0 (Linux; Android 12; CUBOT X30 Build/SP1A) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36",
  ])("counts %j", (ua) => {
    expect(isLinkPreviewBot(ua)).toBe(false);
  });
});
