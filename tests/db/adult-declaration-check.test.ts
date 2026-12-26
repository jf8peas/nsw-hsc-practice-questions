// Spec 013 (FR-020, Principle II, Quality Gates): hasDeclaredAdult answers yes only for a current
// declaration, reads the database on every call, and answers no for everything else, including a
// database that cannot be reached.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { asSessionUser, setupTestEnv, type TestEnv } from "../helpers/env";
import { seedUser } from "../helpers/fixtures";

let env: TestEnv;
beforeEach(async () => {
  env = await setupTestEnv();
});
afterEach(async () => {
  vi.restoreAllMocks();
  await env.close();
});

const check = async () => (await import("@/lib/adult-declaration.server")).hasDeclaredAdult;
const queries = () => import("@/lib/db/queries/adultDeclaration.server");

describe("hasDeclaredAdult", () => {
  it("says no for a student who never declared", async () => {
    const me = await seedUser(env.db);
    expect(await (await check())(me.id)).toBe(false);
  });

  it("says yes only for a current declaration, and no again after removal", async () => {
    const { declareAdult, withdrawAdult } = await queries();
    const has = await check();
    const me = await seedUser(env.db);

    await declareAdult(env.db, me.id);
    expect(await has(me.id)).toBe(true);

    await withdrawAdult(env.db, me.id);
    expect(await has(me.id)).toBe(false);

    await declareAdult(env.db, me.id);
    expect(await has(me.id)).toBe(true);
  });

  it("says no when the database cannot be reached", async () => {
    const { declareAdult } = await queries();
    const me = await seedUser(env.db);
    await declareAdult(env.db, me.id);

    env.databaseDown();
    expect(await (await check())(me.id)).toBe(false);
  });

  it("says no for an unknown student and for an id that is not a uuid", async () => {
    const has = await check();
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await has("00000000-0000-4000-8000-000000000000")).toBe(false);
    expect(await has("not-a-uuid")).toBe(false);
  });

  it("says no on any other error and logs only the error, not the student", async () => {
    const { declareAdult } = await queries();
    const me = await seedUser(env.db);
    await declareAdult(env.db, me.id);
    const log = vi.spyOn(console, "error").mockImplementation(() => {});

    env.state.genericError = true;
    expect(await (await check())(me.id)).toBe(false);

    expect(log).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(log.mock.calls)).not.toContain(me.id);
  });

  it("still says no after a removal while the student's earlier session is valid", async () => {
    const { declareAdult } = await queries();
    const route = await import("@/app/api/account/adult-declaration/route");
    const has = await check();
    const me = await seedUser(env.db);
    env.signedInAs(asSessionUser(me)); // a session issued before the removal stays valid

    await declareAdult(env.db, me.id);
    expect(await has(me.id)).toBe(true);

    expect((await route.DELETE()).status).toBe(200);

    // The same signed-in identity, no re-sign-in: the check reads the database, not the session.
    expect(await has(me.id)).toBe(false);
  });
});
