// Spec 013 (FR-021 to FR-023): the teacher clears a false declaration with the statement printed in
// the README, run exactly as written. It clears only that student, whatever the letter case of the
// email, and the student can declare again. docs/teacher-queries.sql stays read-only.

import fs from "node:fs";
import path from "node:path";

import { eq } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { users } from "@/lib/db/schema";

import { setupTestEnv, type TestEnv } from "../helpers/env";
import { seedUser } from "../helpers/fixtures";

const ROOT = path.resolve(__dirname, "../..");
const readme = fs.readFileSync(path.join(ROOT, "README.md"), "utf8");

/** The statement from the README's "For the teacher" section, exactly as printed. */
function clearingStatement(): string {
  const section = readme.slice(readme.indexOf("### For the teacher"));
  const m = section.match(/```sql\n\s*(update users set adult_declared_at = null[^\n]*;)\n\s*```/);
  if (!m) throw new Error("README: clearing statement not found in 'For the teacher'");
  return m[1];
}

let env: TestEnv;
beforeEach(async () => {
  env = await setupTestEnv();
});
afterEach(async () => {
  await env.close();
});

const declaredAt = async (id: string) =>
  (await env.db.select({ at: users.adultDeclaredAt }).from(users).where(eq(users.id, id)))[0].at;

describe("the README's clearing statement", () => {
  it("is the statement the spec gives", () => {
    expect(clearingStatement()).toBe(
      "update users set adult_declared_at = null where lower(email) = lower('student@example.com');",
    );
  });

  it("clears only that student and ignores letter case in the email", async () => {
    const when = new Date("2026-12-01T00:00:00Z");
    const target = await seedUser(env.db, { email: "Student@Example.COM", adultDeclaredAt: when });
    const other = await seedUser(env.db, { email: "other@example.com", adultDeclaredAt: when });
    const partial = await seedUser(env.db, { email: "xstudent@example.com", adultDeclaredAt: when });

    await env.testDb.pg.exec(clearingStatement());

    expect(await declaredAt(target.id)).toBeNull();
    expect(await declaredAt(other.id)).not.toBeNull();
    expect(await declaredAt(partial.id)).not.toBeNull();
  });

  it("lets the student declare again afterwards", async () => {
    const { declareAdult } = await import("@/lib/db/queries/adultDeclaration.server");
    const me = await seedUser(env.db, {
      email: "student@example.com",
      adultDeclaredAt: new Date("2026-12-01T00:00:00Z"),
    });
    await env.testDb.pg.exec(clearingStatement());
    await declareAdult(env.db, me.id);
    expect(await declaredAt(me.id)).not.toBeNull();
  });
});

describe("docs/teacher-queries.sql", () => {
  it("is read-only and never mentions the declaration", () => {
    const sql = fs.readFileSync(path.join(ROOT, "docs/teacher-queries.sql"), "utf8");
    expect(sql).not.toContain("adult_declared_at");
  });
});
