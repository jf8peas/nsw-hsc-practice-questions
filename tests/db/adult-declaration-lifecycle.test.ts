// Spec 013 (FR-004, FR-005, FR-006): signing in never changes the declaration, declaring and
// removing are not activity for retention, and the declaration goes with the student.

import { eq } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { users } from "@/lib/db/schema";

import { setupTestEnv, type TestEnv } from "../helpers/env";
import { seedUser } from "../helpers/fixtures";

let env: TestEnv;
beforeEach(async () => {
  env = await setupTestEnv();
});
afterEach(async () => {
  await env.close();
});

const queries = () => import("@/lib/db/queries/adultDeclaration.server");
const accounts = () => import("@/lib/db/queries/users.server");
const retention = () => import("@/lib/retention.server");
const rowOf = async (id: string) => (await env.db.select().from(users).where(eq(users.id, id)))[0];

describe("signing in", () => {
  it("leaves a declaration unchanged, and a never-declared student null", async () => {
    const { declareAdult, adultDeclaredAt } = await queries();
    const { upsertUserOnSignIn } = await accounts();
    const declared = await seedUser(env.db, { googleSub: "sub-declared", email: "d@example.com" });
    const never = await seedUser(env.db, { googleSub: "sub-never", email: "n@example.com" });
    await declareAdult(env.db, declared.id);
    const at = await adultDeclaredAt(env.db, declared.id);

    await upsertUserOnSignIn(env.db, { sub: "sub-declared", name: "New Name", email: "d@example.com" });
    await upsertUserOnSignIn(env.db, { sub: "sub-never", name: "Other", email: "n@example.com" });

    expect((await adultDeclaredAt(env.db, declared.id))!.getTime()).toBe(at!.getTime());
    expect(await adultDeclaredAt(env.db, never.id)).toBeNull();
  });
});

describe("not activity", () => {
  it("declaring and removing change none of created_at, last_sign_in_at or last_answer_at", async () => {
    const { declareAdult, withdrawAdult } = await queries();
    const me = await seedUser(env.db, { lastAnswerAt: new Date("2026-06-01T00:00:00Z") });
    const before = await rowOf(me.id);

    await declareAdult(env.db, me.id);
    await withdrawAdult(env.db, me.id);
    await declareAdult(env.db, me.id);

    const after = await rowOf(me.id);
    expect(after.createdAt).toEqual(before.createdAt);
    expect(after.lastSignInAt).toEqual(before.lastSignInAt);
    expect(after.lastAnswerAt).toEqual(before.lastAnswerAt);
  });

  it("retention ignores the declaration: a recent declaration does not keep an inactive student", async () => {
    const { runRetention } = await retention();
    const old = new Date("2024-01-01T00:00:00Z");
    const stale = await seedUser(env.db, {
      createdAt: old,
      lastSignInAt: old,
      adultDeclaredAt: new Date("2026-12-01T00:00:00Z"),
    });
    const fresh = await seedUser(env.db, {
      createdAt: old,
      lastSignInAt: new Date("2026-12-01T00:00:00Z"),
    });

    const out = await runRetention(env.db, new Date("2026-12-26T00:00:00Z"));

    expect(out.deletedStudents).toBe(1);
    expect(await rowOf(stale.id)).toBeUndefined();
    expect(await rowOf(fresh.id)).toBeDefined();
  });
});

describe("deletion", () => {
  it("deleting a declared student removes the declaration; signing in again starts undeclared", async () => {
    const { declareAdult, adultDeclaredAt } = await queries();
    const { upsertUserOnSignIn, deleteUsersByEmail } = await accounts();
    const me = await seedUser(env.db, { googleSub: "sub-gone", email: "gone@example.com" });
    await declareAdult(env.db, me.id);

    await deleteUsersByEmail(env.db, "GONE@example.com");
    expect(await rowOf(me.id)).toBeUndefined();

    const newId = await upsertUserOnSignIn(env.db, {
      sub: "sub-gone",
      name: "Back Again",
      email: "gone@example.com",
    });
    expect(newId).not.toBe(me.id);
    expect(await adultDeclaredAt(env.db, newId)).toBeNull();
  });

  it("retention deleting a declared student takes the declaration with it", async () => {
    const { runRetention } = await retention();
    const old = new Date("2023-01-01T00:00:00Z");
    const me = await seedUser(env.db, {
      createdAt: old,
      lastSignInAt: old,
      adultDeclaredAt: new Date("2023-02-01T00:00:00Z"),
    });
    await runRetention(env.db, new Date("2026-12-26T00:00:00Z"));
    expect(await rowOf(me.id)).toBeUndefined();
  });
});
