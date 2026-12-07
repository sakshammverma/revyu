import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { EXPECTED_ALEMBIC_HEAD } from "./schemaVersion";

/** Pure file check (no DB): the head of the Alembic chain is the revision nothing revises. */
function alembicHead(): string {
  const dir = path.join(process.cwd(), "..", "backend", "alembic", "versions");
  const revisions = new Set<string>();
  const parents = new Set<string>();
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".py"))) {
    const src = readFileSync(path.join(dir, file), "utf-8");
    const rev = src.match(/^revision[^=]*=\s*["']([0-9a-f]+)["']/m)?.[1];
    const down = src.match(/^down_revision[^=]*=\s*["']([0-9a-f]+)["']/m)?.[1];
    if (rev) revisions.add(rev);
    if (down) parents.add(down);
  }
  const heads = [...revisions].filter((r) => !parents.has(r));
  expect(heads, "the Alembic chain must have exactly one head").toHaveLength(1);
  return heads[0];
}

describe("EXPECTED_ALEMBIC_HEAD", () => {
  it("matches the head of backend/alembic/versions (update it with every migration)", () => {
    expect(EXPECTED_ALEMBIC_HEAD).toBe(alembicHead());
  });
});
