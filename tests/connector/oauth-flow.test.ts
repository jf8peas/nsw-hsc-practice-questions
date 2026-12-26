import { eq } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { connectorConnections } from "@/lib/db/schema";
import { signConnectorAccessToken } from "@/lib/tokens.server";

import { asSessionUser, setupTestEnv, type TestEnv } from "../helpers/env";
import { seedUser } from "../helpers/fixtures";
import { CALLBACK, MCP_URL, approve, authorizeFields, callTool, declare, pkce, registerClient, tokenRequest } from "../helpers/connector";

let env: TestEnv;
beforeEach(async () => {
  env = await setupTestEnv();
});
afterEach(async () => {
  await env.close();
});

async function connectedViaFlow() {
  const user = await seedUser(env.db);
  await declare(env, user.id);
  env.signedInAs(asSessionUser(user));
  const clientId = await registerClient();
  const { verifier, challenge } = pkce();
  const { status, code, location } = await approve(authorizeFields(clientId, challenge));
  expect(status).toBe(303);
  expect(location?.startsWith(CALLBACK)).toBe(true);
  expect(new URL(location!).searchParams.get("state")).toBe("st-123");
  const { POST } = await import("@/app/api/oauth/token/route");
  return { user, clientId, verifier, challenge, code: code!, POST };
}

describe("authorization code flow", () => {
  it("register → consent → token → tools works end to end", async () => {
    const { clientId, verifier, code, POST } = await connectedViaFlow();
    const res = await POST(tokenRequest({ grant_type: "authorization_code", code, redirect_uri: CALLBACK, client_id: clientId, code_verifier: verifier }));
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toContain("no-store");
    const t = await res.json();
    expect(t).toMatchObject({ token_type: "Bearer", expires_in: 3600, scope: "results:read" });
    const listed = await callTool(t.access_token, "list_recent_results");
    expect(listed.status).toBe(200);
    expect(listed.isError).toBe(false);
    expect(listed.text).toBe("No results yet.");
  });

  it("adding the connector AGAIN (a second full approval) works, and leaves exactly one connection: the first is replaced (spec 015 scenario 4.6)", async () => {
    const first = await connectedViaFlow();
    const t1 = await (await first.POST(tokenRequest({ grant_type: "authorization_code", code: first.code, redirect_uri: CALLBACK, client_id: first.clientId, code_verifier: first.verifier }))).json();
    expect((await callTool(t1.access_token, "list_recent_results")).isError).toBe(false);
    expect(await env.db.select().from(connectorConnections)).toHaveLength(1);

    // the student removed the connector in Claude only, and adds it again from the Account page: a new registration, consent and code
    const clientId2 = await registerClient();
    const second = pkce();
    const approved = await approve(authorizeFields(clientId2, second.challenge));
    expect(approved.code).toBeTruthy();
    const t2 = await (await first.POST(tokenRequest({ grant_type: "authorization_code", code: approved.code!, redirect_uri: CALLBACK, client_id: clientId2, code_verifier: second.verifier }))).json();
    expect((await callTool(t2.access_token, "list_recent_results")).isError).toBe(false);

    const rows = await env.db.select().from(connectorConnections).where(eq(connectorConnections.userId, first.user.id));
    expect(rows).toHaveLength(1); // no stale connection behind
    // the first connection is gone: its refresh token no longer works and its access token gets the 'no longer active' reply
    const stale = await first.POST(tokenRequest({ grant_type: "refresh_token", refresh_token: t1.refresh_token, client_id: first.clientId }));
    expect(stale.status).toBe(400);
    const old = await callTool(t1.access_token, "list_recent_results");
    expect(old.isError).toBe(true);
    expect(old.text).toContain("no longer active");
    // the Account page's 'connected since' is the second approval
    const { connectionSince } = await import("@/lib/db/queries/connector.server");
    expect((await connectionSince(env.db, first.user.id))?.since.getTime()).toBe(rows[0].createdAt.getTime());
  });

  it.each([
    ["a wrong verifier", (c: { verifier: string }) => ({ code_verifier: c.verifier.slice(1) + "x" })],
    ["a different client id", () => ({ client_id: "c1.AAAA.BBBB" })],
    ["a wrong redirect address", () => ({ redirect_uri: "https://claude.com/api/mcp/auth_callback" })],
  ])("%s gives invalid_grant, and the code is burned", async (_n, tweak) => {
    const c = await connectedViaFlow();
    const base = { grant_type: "authorization_code", code: c.code, redirect_uri: CALLBACK, client_id: c.clientId, code_verifier: c.verifier };
    const bad = await c.POST(tokenRequest({ ...base, ...tweak(c) }));
    expect(bad.status).toBe(400);
    expect((await bad.json()).error).toMatch(/invalid_grant|invalid_client/);
    const retry = await c.POST(tokenRequest(base));
    expect(retry.status).toBe(400);
    expect((await retry.json()).error).toBe("invalid_grant");
    expect(await env.db.select().from(connectorConnections)).toHaveLength(0);
  });

  it("a plain challenge is refused at authorization; a reused code and an expired code give invalid_grant", async () => {
    const user = await seedUser(env.db);
    await declare(env, user.id);
    env.signedInAs(asSessionUser(user));
    const clientId = await registerClient();
    const { verifier, challenge } = pkce();
    const plain = await approve(authorizeFields(clientId, verifier, { code_challenge_method: "plain" }));
    expect(plain.code).toBeNull();
    expect(plain.location?.startsWith("/oauth/authorize")).toBe(true);

    const { POST } = await import("@/app/api/oauth/token/route");
    const first = await approve(authorizeFields(clientId, challenge));
    const body = { grant_type: "authorization_code", code: first.code!, redirect_uri: CALLBACK, client_id: clientId, code_verifier: verifier };
    expect((await POST(tokenRequest(body))).status).toBe(200);
    expect((await POST(tokenRequest(body))).status).toBe(400); // reused

    const second = await approve(authorizeFields(clientId, challenge));
    const real = Date.now;
    Date.now = () => real() + 61_000;
    try {
      const late = await POST(tokenRequest({ ...body, code: second.code! }));
      expect(late.status).toBe(400);
      expect((await late.json()).error).toBe("invalid_grant");
    } finally {
      Date.now = real;
    }
  });
});

describe("refresh tokens", () => {
  async function tokens() {
    const c = await connectedViaFlow();
    const res = await c.POST(tokenRequest({ grant_type: "authorization_code", code: c.code, redirect_uri: CALLBACK, client_id: c.clientId, code_verifier: c.verifier }));
    return { ...c, t: await res.json() };
  }

  it("a refresh rotates; reusing the old refresh token deletes the connection", async () => {
    const c = await tokens();
    const r1 = await c.POST(tokenRequest({ grant_type: "refresh_token", refresh_token: c.t.refresh_token, client_id: c.clientId }));
    expect(r1.status).toBe(200);
    const t2 = await r1.json();
    expect(t2.refresh_token).not.toBe(c.t.refresh_token);
    expect((await callTool(t2.access_token, "list_recent_results")).isError).toBe(false);

    const reuse = await c.POST(tokenRequest({ grant_type: "refresh_token", refresh_token: c.t.refresh_token, client_id: c.clientId }));
    expect(reuse.status).toBe(400);
    expect((await reuse.json()).error).toBe("invalid_grant");
    expect(await env.db.select().from(connectorConnections)).toHaveLength(0);
    const after = await callTool(t2.access_token, "list_recent_results");
    expect(after.isError).toBe(true);
    expect(after.text).toContain("no longer active");
    const r3 = await c.POST(tokenRequest({ grant_type: "refresh_token", refresh_token: t2.refresh_token, client_id: c.clientId }));
    expect(r3.status).toBe(400);
  });

  it("an unknown refresh token is always invalid_grant", async () => {
    const c = await tokens();
    const r = await c.POST(tokenRequest({ grant_type: "refresh_token", refresh_token: "nope", client_id: c.clientId }));
    expect(r.status).toBe(400);
    expect((await r.json()).error).toBe("invalid_grant");
  });

  it("revoke deletes the connection and always answers 200", async () => {
    const c = await tokens();
    const { POST: revoke } = await import("@/app/api/oauth/revoke/route");
    const mk = (token: string) =>
      new Request("http://localhost/api/oauth/revoke", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ token }) });
    expect((await revoke(mk("garbage"))).status).toBe(200);
    expect(await env.db.select().from(connectorConnections)).toHaveLength(1);
    expect((await revoke(mk(c.t.refresh_token))).status).toBe(200);
    expect(await env.db.select().from(connectorConnections)).toHaveLength(0);
    expect((await callTool(c.t.access_token, "get_things_to_know")).text).toContain("no longer active");
  });

  it("revoking with an access token deletes the connection it names", async () => {
    const c = await tokens();
    const { POST: revoke } = await import("@/app/api/oauth/revoke/route");
    const res = await revoke(new Request("http://localhost/api/oauth/revoke", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ token: c.t.access_token }) }));
    expect(res.status).toBe(200);
    expect(await env.db.select().from(connectorConnections).where(eq(connectorConnections.userId, c.user.id))).toHaveLength(0);
  });
});

describe("tokens and outages", () => {
  it("a forged token, one for another origin, and an expired one are all refused at the route", async () => {
    const c = await (async () => {
      const user = await seedUser(env.db);
      await declare(env, user.id);
      const { connect } = await import("../helpers/connector");
      return { user, ...(await connect(env, user.id)) };
    })();
    const other = signConnectorAccessToken({ cid: c.connectionId, uid: c.user.id, aud: "https://other.example/api/mcp" });
    expect((await callTool(other, "list_recent_results")).status).toBe(401);
    expect((await callTool(c.accessToken + "x", "list_recent_results")).status).toBe(401);
    const expired = signConnectorAccessToken({ cid: c.connectionId, uid: c.user.id, aud: MCP_URL }, Date.now() - 2 * 3600_000);
    expect((await callTool(expired, "list_recent_results")).status).toBe(401);
  });

  it("the token route answers 503, not 400, when the database is down", async () => {
    const c = await connectedViaFlow();
    env.databaseDown();
    const res = await c.POST(tokenRequest({ grant_type: "authorization_code", code: c.code, redirect_uri: CALLBACK, client_id: c.clientId, code_verifier: c.verifier }));
    expect(res.status).toBe(503);
    const refresh = await c.POST(tokenRequest({ grant_type: "refresh_token", refresh_token: "abc", client_id: c.clientId }));
    expect(refresh.status).toBe(503);
  });

  it("an unsupported grant type is refused", async () => {
    const { POST } = await import("@/app/api/oauth/token/route");
    const res = await POST(tokenRequest({ grant_type: "password" }));
    expect(res.status).toBe(400);
    expect((await res.json()).error).toBe("unsupported_grant_type");
  });
});
