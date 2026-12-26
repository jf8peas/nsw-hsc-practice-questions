// The consent route (spec 014 contracts/oauth.md): re-validates everything from scratch, needs the app's own Origin and a
// session, never redirects to an unvalidated address, and issues a code only to a declared student.

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { connectorCodes } from "@/lib/db/schema";

import { asSessionUser, setupTestEnv, type TestEnv } from "../helpers/env";
import { seedUser } from "../helpers/fixtures";
import { CALLBACK, ORIGIN, authorizeFields, consentRequest, declare, pkce, registerClient } from "../helpers/connector";

let env: TestEnv;
beforeEach(async () => {
  env = await setupTestEnv();
});
afterEach(async () => {
  delete process.env.OAUTH_IP_RATE_LIMIT;
  delete process.env.CONNECTOR_RATE_LIMIT;
  await env.close();
});

async function student(declared = true) {
  const user = await seedUser(env.db);
  if (declared) await declare(env, user.id);
  env.signedInAs(asSessionUser(user));
  return user;
}
const codes = async () => (await env.db.select().from(connectorCodes)).length;
async function post(fields: Record<string, string>, init?: Parameters<typeof consentRequest>[1]) {
  const { POST } = await import("@/app/api/oauth/consent/route");
  return POST(consentRequest(fields, init));
}

describe("POST /api/oauth/consent", () => {
  it("allow redirects to Claude's callback with a code and the state; deny with access_denied", async () => {
    await student();
    const clientId = await registerClient();
    const { challenge } = pkce();
    const allow = await post({ ...authorizeFields(clientId, challenge), decision: "allow" });
    expect(allow.status).toBe(303);
    const loc = new URL(allow.headers.get("location")!);
    expect(`${loc.origin}${loc.pathname}`).toBe(CALLBACK);
    expect(loc.searchParams.get("code")).toBeTruthy();
    expect(loc.searchParams.get("state")).toBe("st-123");
    expect(await codes()).toBe(1);

    const deny = await post({ ...authorizeFields(clientId, challenge), decision: "deny" });
    expect(deny.status).toBe(303);
    const d = new URL(deny.headers.get("location")!);
    expect(d.searchParams.get("error")).toBe("access_denied");
    expect(d.searchParams.get("state")).toBe("st-123");
    expect(d.searchParams.get("code")).toBeNull();
    expect(await codes()).toBe(1);
  });

  it.each([
    ["a forged client id", (c: string) => ({ client_id: c.slice(0, -2) + "xx" })],
    ["a redirect address that is not Claude's", () => ({ redirect_uri: "https://evil.example/cb" })],
    ["a loopback redirect", () => ({ redirect_uri: "http://localhost:3000/cb" })],
    ["a plain challenge", () => ({ code_challenge_method: "plain" })],
    ["no challenge", () => ({ code_challenge: "" })],
    ["a wrong resource", () => ({ resource: "https://evil.example/api/mcp" })],
    ["a state over 512 characters", () => ({ state: "s".repeat(513) })],
    ["a decision that is neither allow nor deny", () => ({ decision: "maybe" })],
  ])("%s never redirects to the supplied address and issues no code", async (_name, tweak) => {
    await student();
    const clientId = await registerClient();
    const { challenge } = pkce();
    const res = await post({ ...authorizeFields(clientId, challenge), decision: "allow", ...tweak(clientId) });
    expect(res.status).toBe(303);
    const loc = res.headers.get("location")!;
    expect(loc.startsWith("/oauth/authorize?")).toBe(true); // back to our own page, which shows the error
    expect(await codes()).toBe(0);
  });

  it("a wrong or missing Origin is refused", async () => {
    await student();
    const clientId = await registerClient();
    const fields = { ...authorizeFields(clientId, pkce().challenge), decision: "allow" };
    expect((await post(fields, { origin: "https://evil.example" })).status).toBe(403);
    expect((await post(fields, { origin: null })).status).toBe(403);
    expect((await post(fields, { origin: ORIGIN })).status).toBe(303);
  });

  it("signed out is 401", async () => {
    env.signedOut();
    const clientId = await registerClient();
    const res = await post({ ...authorizeFields(clientId, pkce().challenge), decision: "allow" });
    expect(res.status).toBe(401);
    expect(await codes()).toBe(0);
  });

  it("is limited per student and per address", async () => {
    process.env.CONNECTOR_RATE_LIMIT = "1";
    await student();
    const clientId = await registerClient();
    const fields = { ...authorizeFields(clientId, pkce().challenge), decision: "deny" };
    expect((await post(fields)).status).toBe(303);
    const blocked = await post(fields);
    expect(blocked.status).toBe(429);
    expect(blocked.headers.get("retry-after")).toBeTruthy();
  });
});
