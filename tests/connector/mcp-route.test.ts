import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { asSessionUser, setupTestEnv, type TestEnv } from "../helpers/env";
import { seedUser } from "../helpers/fixtures";
import { MCP_URL, callTool, connect, declare, listTools, mcpRequest, rpcOf } from "../helpers/connector";

let env: TestEnv;
beforeEach(async () => {
  env = await setupTestEnv();
});
afterEach(async () => {
  delete process.env.CONNECTOR_RATE_LIMIT;
  await env.close();
});

const body = { jsonrpc: "2.0", id: 1, method: "tools/list" };

describe("/api/mcp authentication", () => {
  it("no bearer, a bad bearer and an expired bearer get 401 with the metadata address", async () => {
    const { POST } = await import("@/app/api/mcp/route");
    const { signConnectorAccessToken } = await import("@/lib/tokens.server");
    const expired = signConnectorAccessToken({ cid: "c", uid: "u", aud: MCP_URL }, Date.now() - 2 * 3600_000);
    for (const token of [null, "garbage", expired]) {
      const res = await POST(mcpRequest(token, body));
      expect(res.status).toBe(401);
      expect(res.headers.get("www-authenticate")).toBe(
        'Bearer resource_metadata="http://localhost/.well-known/oauth-protected-resource", error="invalid_token"',
      );
      expect(await res.text()).not.toMatch(/student|email|result/i);
    }
  });

  it("is not callable with a Google session cookie alone", async () => {
    const user = await seedUser(env.db);
    env.signedInAs(asSessionUser(user));
    const { POST } = await import("@/app/api/mcp/route");
    const res = await POST(mcpRequest(null, body, { headers: { "content-type": "application/json", cookie: "authjs.session-token=anything" } }));
    expect(res.status).toBe(401);
  });

  it("a valid bearer lists the four read-only tools; GET and DELETE are 405", async () => {
    const user = await seedUser(env.db);
    await declare(env, user.id);
    const { accessToken } = await connect(env, user.id);
    const { status, msg } = await listTools(accessToken);
    expect(status).toBe(200);
    const tools = (msg!.result as { tools: Array<{ name: string; annotations: { readOnlyHint: boolean; destructiveHint: boolean } }> }).tools;
    expect(tools.map((t) => t.name).sort()).toEqual(["get_concept", "get_result", "get_things_to_know", "list_recent_results"]);
    for (const t of tools) {
      expect(t.annotations.readOnlyHint).toBe(true);
      expect(t.annotations.destructiveHint).toBe(false);
    }
    const { GET, DELETE } = await import("@/app/api/mcp/route");
    expect((await GET(new Request(MCP_URL, { headers: { authorization: `Bearer ${accessToken}` } }))).status).toBe(405);
    expect((await DELETE(new Request(MCP_URL, { method: "DELETE", headers: { authorization: `Bearer ${accessToken}` } }))).status).toBe(405);
  });

  it("initialize returns the tutoring instructions", async () => {
    const user = await seedUser(env.db);
    const { accessToken } = await connect(env, user.id);
    const { POST } = await import("@/app/api/mcp/route");
    const res = await POST(mcpRequest(accessToken, { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "t", version: "1" } } }));
    expect(res.status).toBe(200);
    const msg = (await rpcOf(res)).result as { instructions: string };
    expect(msg.instructions).toContain("Run a learning chat");
    expect(msg.instructions).toContain("Never write or rewrite the student");
  });

  it("is limited per student with Retry-After, and another student is unaffected", async () => {
    process.env.CONNECTOR_RATE_LIMIT = "2";
    const a = await seedUser(env.db);
    const b = await seedUser(env.db);
    await declare(env, a.id);
    await declare(env, b.id);
    const ta = (await connect(env, a.id)).accessToken;
    const tb = (await connect(env, b.id)).accessToken;
    const { POST } = await import("@/app/api/mcp/route");
    expect((await POST(mcpRequest(ta, body))).status).toBe(200);
    expect((await POST(mcpRequest(ta, body))).status).toBe(200);
    const blocked = await POST(mcpRequest(ta, body));
    expect(blocked.status).toBe(429);
    expect(Number(blocked.headers.get("retry-after"))).toBeGreaterThan(0);
    expect((await POST(mcpRequest(tb, body))).status).toBe(200);
    expect((await callTool(ta, "list_recent_results")).status).toBe(429);
  });
});
