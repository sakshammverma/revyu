import { sql } from "drizzle-orm";

import type { DbLike } from "./index";

/**
 * The Alembic revision this code was written against (the head in
 * backend/alembic/versions). Alembic is the only migration tool, so a deploy can
 * reach a database that was never migrated; /api/health compares the two so that
 * shows up as "degraded" instead of as 500s on signup and billing.
 * schemaVersion.test.ts fails when a new migration lands without updating this.
 */
export const EXPECTED_ALEMBIC_HEAD = "b8f4d2e6a193";

/** The database's current Alembic revision, or null when it has none. */
export async function currentAlembicRevision(db: DbLike): Promise<string | null> {
  const rows = await db.execute<{ version_num: string }>(sql`select version_num from alembic_version`);
  return rows[0]?.version_num ?? null;
}
