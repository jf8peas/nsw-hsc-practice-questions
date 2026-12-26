// Spec 013 (FR-003, SC-005): migration 0011 adds users.adult_declared_at as null for every
// student who existed before it, with no default and no back-fill.

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { createTestDbThrough, type PartialTestDb } from "../helpers/db";

let t: PartialTestDb;

beforeAll(async () => {
  t = await createTestDbThrough("0010_english_essay");
  await t.pg.query(
    `insert into users (google_sub, name, email) values ('sub-before', 'Before Student', 'before@example.com')`,
  );
  await t.migrateRest();
});
afterAll(async () => {
  await t.close();
});

describe("migration 0011: adult_declared_at", () => {
  it("did not exist before and exists after, nullable with no default", async () => {
    const res = await t.pg.query<{ is_nullable: string; column_default: string | null }>(
      `select is_nullable, column_default from information_schema.columns
       where table_schema = 'public' and table_name = 'users' and column_name = 'adult_declared_at'`,
    );
    expect(res.rows).toEqual([{ is_nullable: "YES", column_default: null }]);
  });

  it("leaves a student who existed before the migration not declared", async () => {
    const res = await t.pg.query<{ adult_declared_at: string | null }>(
      `select adult_declared_at from users where google_sub = 'sub-before'`,
    );
    expect(res.rows).toEqual([{ adult_declared_at: null }]);
  });
});
