import { sql } from "drizzle-orm";

import { getDb } from "@/server/db";
import { currentAlembicRevision, EXPECTED_ALEMBIC_HEAD } from "@/server/db/schemaVersion";
import { getEnv } from "@/server/env";

/** Liveness, database reachability and schema version, for uptime monitors (replaces FastAPI /health). */
export async function GET() {
  // A bad production config throws before any query runs; log why (variable names stay in
  // the logs, never in this public response) so "db: false" isn't a dead end.
  try {
    getEnv();
  } catch (e) {
    console.error("health: invalid configuration:", e instanceof Error ? e.message : e);
    return Response.json({ status: "degraded", config: false, db: false, schema: false }, { status: 503 });
  }
  const db = getDb();
  try {
    await db.execute(sql`select 1`);
  } catch (e) {
    console.error("health: database unreachable:", e instanceof Error ? e.message : e);
    return Response.json({ status: "degraded", config: true, db: false, schema: false }, { status: 503 });
  }
  // A reachable database that was never migrated (alembic upgrade head) still breaks
  // every query on the newer tables, so it is not healthy either.
  let revision: string | null = null;
  try {
    revision = await currentAlembicRevision(db);
  } catch (e) {
    console.error("health: cannot read alembic_version:", e instanceof Error ? e.message : e);
  }
  if (revision !== EXPECTED_ALEMBIC_HEAD) {
    console.error(`health: database schema is at ${revision ?? "unknown"}, code expects ${EXPECTED_ALEMBIC_HEAD}; run alembic upgrade head`);
    return Response.json({ status: "degraded", config: true, db: true, schema: false }, { status: 503 });
  }
  return Response.json({ status: "ok", config: true, db: true, schema: true });
}
