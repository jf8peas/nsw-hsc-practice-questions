import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";

import type { Db } from "@/lib/db/index.server";
import * as schema from "@/lib/db/schema";

export interface TestDb {
  db: Db;
  pg: PGlite;
  close: () => Promise<void>;
}

/**
 * A fresh in-memory Postgres (PGlite) with every committed migration in
 * ./drizzle applied. This runs the same SQL production runs.
 */
export async function createTestDb(): Promise<TestDb> {
  const pg = new PGlite();
  const db = drizzle(pg, { schema });
  await migrate(db, { migrationsFolder: path.resolve(__dirname, "../../drizzle") });
  return { db: db as unknown as Db, pg, close: () => pg.close() };
}

export interface PartialTestDb extends TestDb {
  /** Apply every migration that has not been applied yet (the real ./drizzle folder). */
  migrateRest: () => Promise<void>;
}

/**
 * Like createTestDb, but stops after the migration tagged `lastTag` (e.g. "0010_english_essay"),
 * so a test can add rows as an older schema had them and then run the rest. The rest are applied
 * with Drizzle's own migrator, so its bookkeeping decides what is still to run.
 */
export async function createTestDbThrough(lastTag: string): Promise<PartialTestDb> {
  const real = path.resolve(__dirname, "../../drizzle");
  const journal = JSON.parse(fs.readFileSync(path.join(real, "meta/_journal.json"), "utf8")) as {
    entries: { tag: string }[];
  };
  const upTo = journal.entries.findIndex((e) => e.tag === lastTag);
  if (upTo === -1) throw new Error(`No migration tagged ${lastTag}`);

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "drizzle-partial-"));
  fs.mkdirSync(path.join(tmp, "meta"));
  const kept = journal.entries.slice(0, upTo + 1);
  fs.writeFileSync(
    path.join(tmp, "meta/_journal.json"),
    JSON.stringify({ ...journal, entries: kept }),
  );
  for (const e of kept) fs.copyFileSync(path.join(real, `${e.tag}.sql`), path.join(tmp, `${e.tag}.sql`));

  const pg = new PGlite();
  const db = drizzle(pg, { schema });
  await migrate(db, { migrationsFolder: tmp });
  return {
    db: db as unknown as Db,
    pg,
    migrateRest: () => migrate(db, { migrationsFolder: real }),
    close: async () => {
      await pg.close();
      fs.rmSync(tmp, { recursive: true, force: true });
    },
  };
}
