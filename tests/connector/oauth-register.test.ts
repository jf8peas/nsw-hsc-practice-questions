import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { connectorCodes, connectorConnections } from "@/lib/db/schema";

import { setupTestEnv, type TestEnv } from "../helpers/env";
import { CALLBACK } from "../helpers/connector";

let env: TestEnv;
beforeEach(async () => {
  env = await setupTestEnv();
});
afterEach(async () => {
  delete process.env.OAUTH_IP_RATE_LIMIT;
  await env.close();
});

const reg = (body: unknown, ip = "203.0.113.5") =>
  new Request("http://localhost/api/oauth/register", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": ip },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });

async function counts() {
  return [(await env.db.select().from(connectorConnections)).length, (await env.db.select().from(connectorCodes)).length];
}

describe("POST /api/oauth/register", () => {
  it("accepts both Claude callback addresses and returns a signed client id; nothing is written", async () => {
    const { POST } = await import("@/app/api/oauth/register/route");
    const before = await counts();
    const res = await POST(reg({ redirect_uris: [CALLBACK, "https://claude.com/api/mcp/auth_callback"], token_endpoint_auth_method: "none", client_name: "Claude" }));
    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body.client_id.startsWith("c1.")).toBe(true);
    expect(body.token_endpoint_auth_method).toBe("none");
    expect(body.redirect_uris).toHaveLength(2);
    expect(body).not.toHaveProperty("client_secret");
    const { verifyConnectorClientId } = await import("@/lib/tokens.server");
    expect(verifyConnectorClientId(body.client_id)).toEqual(body.redirect_uris);
    expect(await counts()).toEqual(before);
  });

  it.each([
    ["another address", { redirect_uris: ["https://evil.example/cb"] }, "invalid_redirect_uri"],
    ["a loopback address", { redirect_uris: ["http://localhost:6274/oauth/callback"] }, "invalid_redirect_uri"],
    ["a wildcard", { redirect_uris: ["https://claude.ai/*"] }, "invalid_redirect_uri"],
    ["a near-miss address", { redirect_uris: ["https://claude.ai/api/mcp/auth_callback/"] }, "invalid_redirect_uri"],
    ["three addresses", { redirect_uris: [CALLBACK, CALLBACK, CALLBACK] }, "invalid_redirect_uri"],
    ["none", { redirect_uris: [] }, "invalid_redirect_uri"],
    ["a client secret method", { redirect_uris: [CALLBACK], token_endpoint_auth_method: "client_secret_basic" }, "invalid_client_metadata"],
    ["an unknown grant", { redirect_uris: [CALLBACK], grant_types: ["password"] }, "invalid_client_metadata"],
  ])("refuses %s", async (_n, body, error) => {
    const { POST } = await import("@/app/api/oauth/register/route");
    const before = await counts();
    const res = await POST(reg(body));
    expect(res.status).toBe(400);
    expect((await res.json()).error).toBe(error);
    expect(await counts()).toEqual(before);
  });

  it("refuses a body over 4 KB and one that is not JSON", async () => {
    const { POST } = await import("@/app/api/oauth/register/route");
    expect((await POST(reg({ redirect_uris: [CALLBACK], client_name: "x".repeat(5000) }))).status).toBe(400);
    expect((await POST(reg("not json"))).status).toBe(400);
    expect((await POST(reg("[1,2]"))).status).toBe(400);
  });

  it("is limited per address", async () => {
    process.env.OAUTH_IP_RATE_LIMIT = "2";
    const { POST } = await import("@/app/api/oauth/register/route");
    expect((await POST(reg({ redirect_uris: [CALLBACK] }, "198.51.100.1"))).status).toBe(201);
    expect((await POST(reg({ redirect_uris: [CALLBACK] }, "198.51.100.1"))).status).toBe(201);
    const blocked = await POST(reg({ redirect_uris: [CALLBACK] }, "198.51.100.1"));
    expect(blocked.status).toBe(429);
    expect(blocked.headers.get("retry-after")).toBeTruthy();
    expect((await POST(reg({ redirect_uris: [CALLBACK] }, "198.51.100.2"))).status).toBe(201);
  });
});
