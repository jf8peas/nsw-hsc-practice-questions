// POST/DELETE /api/account/adult-declaration (spec 013, contracts/adult-declaration.md).
// The client sends nothing: the student is the session user, the time is the database's.

import { eq } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { users } from "@/lib/db/schema";

import { asSessionUser, setupTestEnv, type TestEnv } from "../helpers/env";
import { seedUser } from "../helpers/fixtures";

let env: TestEnv;
beforeEach(async () => {
  env = await setupTestEnv();
});
afterEach(async () => {
  await env.close();
});

async function student() {
  const row = await seedUser(env.db);
  env.signedInAs(asSessionUser(row));
  return row;
}

async function call(method: "POST" | "DELETE") {
  const route = await import("@/app/api/account/adult-declaration/route");
  const res = await route[method]();
  return { status: res.status, body: await res.json() };
}

const declaredAt = async (id: string) =>
  (await env.db.select({ at: users.adultDeclaredAt }).from(users).where(eq(users.id, id)))[0].at;

describe("POST /api/account/adult-declaration", () => {
  it("401 when signed out", async () => {
    env.signedOut();
    expect((await call("POST")).status).toBe(401);
  });

  it("declares the signed-in student and answers { ok: true }", async () => {
    const me = await student();
    const res = await call("POST");
    expect(res).toEqual({ status: 200, body: { ok: true } });
    expect(await declaredAt(me.id)).toBeInstanceOf(Date);
  });

  it("declaring again keeps the original date", async () => {
    const me = await student();
    await call("POST");
    const first = await declaredAt(me.id);
    await new Promise((r) => setTimeout(r, 15));
    expect((await call("POST")).status).toBe(200);
    expect((await declaredAt(me.id))!.getTime()).toBe(first!.getTime());
  });

  it("ignores a user id or date sent in the body", async () => {
    const me = await student();
    const other = await seedUser(env.db);
    const route = await import("@/app/api/account/adult-declaration/route");
    // The handler takes no request at all; extra arguments are ignored like any body would be.
    const post = route.POST as unknown as (req: Request) => Promise<Response>;
    const res = await post(
      new Request("http://localhost/api/account/adult-declaration", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ userId: other.id, user_id: other.id, adultDeclaredAt: "2001-01-01T00:00:00Z" }),
      }),
    );
    expect(res.status).toBe(200);
    expect(await declaredAt(other.id)).toBeNull();
    const at = await declaredAt(me.id);
    expect(at!.getUTCFullYear()).toBeGreaterThan(2020);
  });

  it("never changes another student's row", async () => {
    const other = await seedUser(env.db);
    await student();
    await call("POST");
    expect(await declaredAt(other.id)).toBeNull();
  });

  it("503 with the database down, never 401", async () => {
    await student();
    env.databaseDown();
    expect(await call("POST")).toEqual({ status: 503, body: { error: "temporarily_unavailable" } });
  });
});

describe("DELETE /api/account/adult-declaration", () => {
  it("401 when signed out", async () => {
    env.signedOut();
    expect((await call("DELETE")).status).toBe(401);
  });

  it("removes the declaration and answers { ok: true }", async () => {
    const me = await student();
    await call("POST");
    expect(await call("DELETE")).toEqual({ status: 200, body: { ok: true } });
    expect(await declaredAt(me.id)).toBeNull();
  });

  it("removing twice is fine", async () => {
    const me = await student();
    await call("POST");
    await call("DELETE");
    expect((await call("DELETE")).status).toBe(200);
    expect(await declaredAt(me.id)).toBeNull();
  });

  it("declare, remove, declare again records a new date", async () => {
    const me = await student();
    await call("POST");
    const first = await declaredAt(me.id);
    await call("DELETE");
    await new Promise((r) => setTimeout(r, 15));
    await call("POST");
    expect((await declaredAt(me.id))!.getTime()).toBeGreaterThan(first!.getTime());
  });

  it("never changes another student's row", async () => {
    const other = await seedUser(env.db, { adultDeclaredAt: new Date("2026-01-01T00:00:00Z") });
    await student();
    await call("POST");
    await call("DELETE");
    expect((await declaredAt(other.id))!.toISOString()).toBe("2026-01-01T00:00:00.000Z");
  });

  it("503 with the database down, never 401", async () => {
    await student();
    env.databaseDown();
    expect(await call("DELETE")).toEqual({ status: 503, body: { error: "temporarily_unavailable" } });
  });
});
