// Spec 013: the declare and remove queries and the account-page loader (FR-001, 002, 017, 019).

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
const rowOf = async (id: string) =>
  (await env.db.select().from(users).where(eq(users.id, id)))[0];

describe("declareAdult", () => {
  it("sets the time on a student who has not declared", async () => {
    const { declareAdult, adultDeclaredAt } = await queries();
    const me = await seedUser(env.db);
    expect(await adultDeclaredAt(env.db, me.id)).toBeNull();

    const before = Date.now();
    await declareAdult(env.db, me.id);

    const at = await adultDeclaredAt(env.db, me.id);
    expect(at).toBeInstanceOf(Date);
    expect(Math.abs(at!.getTime() - before)).toBeLessThan(60_000);
  });

  it("keeps the original date when called again", async () => {
    const { declareAdult, adultDeclaredAt } = await queries();
    const me = await seedUser(env.db);
    await declareAdult(env.db, me.id);
    const first = await adultDeclaredAt(env.db, me.id);

    await new Promise((r) => setTimeout(r, 15));
    await declareAdult(env.db, me.id);

    expect((await adultDeclaredAt(env.db, me.id))!.getTime()).toBe(first!.getTime());
  });

  it("two requests at once leave one date", async () => {
    const { declareAdult, adultDeclaredAt } = await queries();
    const me = await seedUser(env.db);
    await Promise.all([declareAdult(env.db, me.id), declareAdult(env.db, me.id)]);
    const at = await adultDeclaredAt(env.db, me.id);
    await new Promise((r) => setTimeout(r, 15));
    await declareAdult(env.db, me.id);
    expect((await adultDeclaredAt(env.db, me.id))!.getTime()).toBe(at!.getTime());
  });

  it("never changes another student's row, or any other column of the same row", async () => {
    const { declareAdult } = await queries();
    const me = await seedUser(env.db);
    const other = await seedUser(env.db);
    const meBefore = await rowOf(me.id);
    const otherBefore = await rowOf(other.id);

    await declareAdult(env.db, me.id);

    expect(await rowOf(other.id)).toEqual(otherBefore);
    expect({ ...(await rowOf(me.id)), adultDeclaredAt: null }).toEqual(meBefore);
  });
});

describe("withdrawAdult", () => {
  it("sets the field back to null", async () => {
    const { declareAdult, withdrawAdult, adultDeclaredAt } = await queries();
    const me = await seedUser(env.db);
    await declareAdult(env.db, me.id);
    await withdrawAdult(env.db, me.id);
    expect(await adultDeclaredAt(env.db, me.id)).toBeNull();
  });

  it("removing when not declared changes nothing", async () => {
    const { withdrawAdult } = await queries();
    const me = await seedUser(env.db);
    const before = await rowOf(me.id);
    await withdrawAdult(env.db, me.id);
    expect(await rowOf(me.id)).toEqual(before);
  });

  it("declaring after a removal records a new, later date", async () => {
    const { declareAdult, withdrawAdult, adultDeclaredAt } = await queries();
    const me = await seedUser(env.db);
    await declareAdult(env.db, me.id);
    const first = await adultDeclaredAt(env.db, me.id);
    await withdrawAdult(env.db, me.id);
    await new Promise((r) => setTimeout(r, 15));
    await declareAdult(env.db, me.id);
    expect((await adultDeclaredAt(env.db, me.id))!.getTime()).toBeGreaterThan(first!.getTime());
  });

  it("never changes another student's row", async () => {
    const { declareAdult, withdrawAdult, adultDeclaredAt } = await queries();
    const me = await seedUser(env.db);
    const other = await seedUser(env.db);
    await declareAdult(env.db, me.id);
    await declareAdult(env.db, other.id);
    await withdrawAdult(env.db, me.id);
    expect(await adultDeclaredAt(env.db, other.id)).not.toBeNull();
  });
});

describe("loadAdultDeclaration", () => {
  it("reports the date, null, or unavailable", async () => {
    const { declareAdult, loadAdultDeclaration } = await queries();
    const me = await seedUser(env.db);

    expect(await loadAdultDeclaration(me.id)).toEqual({ status: "ok", data: null });

    await declareAdult(env.db, me.id);
    const declared = await loadAdultDeclaration(me.id);
    expect(declared.status).toBe("ok");
    expect(declared.status === "ok" && declared.data).toBeInstanceOf(Date);

    env.databaseDown();
    expect(await loadAdultDeclaration(me.id)).toEqual({ status: "unavailable" });
  });
});
