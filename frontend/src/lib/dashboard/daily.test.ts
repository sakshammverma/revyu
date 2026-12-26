import { describe, expect, it } from "vitest";

import { awayMembers, daysAway, oneVisitAway } from "./regulars";
import { waLink, waNumber } from "./tools";
import { tasksFor } from "@/components/dashboard/TodayCard";

const NOW = Date.parse("2026-12-27T10:00:00Z");
const ago = (days: number) => new Date(NOW - days * 86_400_000).toISOString();

describe("regulars", () => {
  it("counts whole days since the last visit, and nothing when there was none", () => {
    expect(daysAway({ last_visit: ago(3.5) }, NOW)).toBe(3);
    expect(daysAway({ last_visit: null }, NOW)).toBeNull();
    expect(daysAway({ last_visit: ago(-1) }, NOW)).toBe(0);
  });

  it("lists people away for 30 days or more, longest first, counting from joining if they never came", () => {
    const rows = [
      { id: "recent", last_visit: ago(29), joined_at: ago(200) },
      { id: "edge", last_visit: ago(30), joined_at: ago(200) },
      { id: "never", last_visit: null, joined_at: ago(60) },
      { id: "new", last_visit: null, joined_at: ago(2) },
      { id: "long", last_visit: ago(90), joined_at: ago(200) },
    ];
    expect(awayMembers(rows, NOW).map((r) => r.id)).toEqual(["long", "never", "edge"]);
  });

  it("finds members whose next visit completes a reward", () => {
    expect(oneVisitAway([{ visits: 4 }, { visits: 5 }, { visits: 9 }], [5, 10]).map((m) => m.visits)).toEqual([4, 9]);
    expect(oneVisitAway([{ visits: 4 }], [])).toEqual([]);
  });
});

describe("WhatsApp numbers", () => {
  it("adds India's code to a ten digit number and keeps a full one", () => {
    expect(waNumber("98765 43210")).toBe("919876543210");
    expect(waNumber("098765-43210")).toBe("919876543210");
    expect(waNumber("+91 98765 43210")).toBe("919876543210");
    expect(waNumber("12345")).toBeNull();
    expect(waNumber("")).toBeNull();
  });

  it("opens the contact picker when there is no number, and encodes the message", () => {
    expect(waLink(null, "Hi & bye")).toBe("https://wa.me/?text=Hi%20%26%20bye");
  });
});

describe("today's jobs", () => {
  it("never gives more than three, and asks for the sign first while nobody has scanned", () => {
    for (let weekday = 0; weekday < 7; weekday++) {
      const tasks = tasksFor({ scans: 0, away: 2, hasRewards: false, weekday });
      expect(tasks.length).toBeLessThanOrEqual(3);
      expect(tasks[0]).toBe("move");
      expect(tasks).toContain("away");
      expect(new Set(tasks).size).toBe(tasks.length);
    }
  });

  it("suggests rewards only to shops without them", () => {
    expect(tasksFor({ scans: 5, away: 0, hasRewards: false, weekday: 1 })).toContain("rewards");
    expect(tasksFor({ scans: 5, away: 0, hasRewards: true, weekday: 1 })).toEqual(["ask", "photo"]);
  });
});
