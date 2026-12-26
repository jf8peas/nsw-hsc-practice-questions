import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { connectorCodes, connectorConnections } from "@/lib/db/schema";

import { asSessionUser, setupTestEnv, type TestEnv } from "../helpers/env";
import { seedUser } from "../helpers/fixtures";
import { authorizeFields, callTool, connect, declare, pkce, registerClient, approve } from "../helpers/connector";

let env: TestEnv;
beforeEach(async () => {
  env = await setupTestEnv();
});
afterEach(async () => {
  await env.close();
});

async function del() {
  const { DELETE } = await import("@/app/api/account/claude-connection/route");
  return DELETE();
}

describe("DELETE /api/account/claude-connection", () => {
  it("is 401 signed out and changes nothing", async () => {
    const u = await seedUser(env.db);
    await connect(env, u.id);
    env.signedOut();
    expect((await del()).status).toBe(401);
    expect(await env.db.select().from(connectorConnections)).toHaveLength(1);
  });

  it("deletes all of the student's connections and pending codes, and no one else's; then the old token is refused", async () => {
    const a = await seedUser(env.db);
    const b = await seedUser(env.db);
    await declare(env, a.id);
    await declare(env, b.id);
    const ta = await connect(env, a.id);
    await connect(env, a.id);
    await connect(env, b.id);
    env.signedInAs(asSessionUser(a));
    const clientId = await registerClient();
    expect((await approve(authorizeFields(clientId, pkce().challenge))).code).toBeTruthy();
    expect(await env.db.select().from(connectorCodes)).toHaveLength(1);

    const res = await del();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ connected: false });
    const left = await env.db.select().from(connectorConnections);
    expect(left).toHaveLength(1);
    expect(left[0].userId).toBe(b.id);
    expect(await env.db.select().from(connectorCodes)).toHaveLength(0);

    const after = await callTool(ta.accessToken, "list_recent_results");
    expect(after.isError).toBe(true);
    expect(after.text).toContain("no longer active");
  });

  it("is idempotent", async () => {
    const u = await seedUser(env.db);
    env.signedInAs(asSessionUser(u));
    expect((await del()).status).toBe(200);
    expect((await del()).status).toBe(200);
  });

  it("is 503 when the database is down", async () => {
    const u = await seedUser(env.db);
    env.signedInAs(asSessionUser(u));
    env.databaseDown();
    expect((await del()).status).toBe(503);
  });

  it("ignores anything in a request body: it only ever acts on the session user", async () => {
    const a = await seedUser(env.db);
    const b = await seedUser(env.db);
    await connect(env, b.id);
    env.signedInAs(asSessionUser(a));
    const { DELETE } = await import("@/app/api/account/claude-connection/route");
    const res = await (DELETE as unknown as (r: Request) => Promise<Response>)(
      new Request("http://localhost/api/account/claude-connection", { method: "DELETE", body: JSON.stringify({ userId: b.id }) }),
    );
    expect(res.status).toBe(200);
    expect(await env.db.select().from(connectorConnections)).toHaveLength(1);
  });
});
