// US4 / FR-021: the guidance and tool descriptions carry the tutoring rules. (No change was needed to the text.)

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { SERVER_INSTRUCTIONS } from "@/lib/connector/instructions";

import { setupTestEnv, type TestEnv } from "../helpers/env";
import { seedUser } from "../helpers/fixtures";
import { connect, declare, listTools, mcpRequest, rpcOf } from "../helpers/connector";

let env: TestEnv;
beforeEach(async () => {
  env = await setupTestEnv();
});
afterEach(async () => {
  await env.close();
});

describe("the tutoring guidance", () => {
  it("states every rule", () => {
    const t = SERVER_INSTRUCTIONS;
    expect(t).toMatch(/Explain why marks were lost/);
    expect(t).toMatch(/ask guiding questions/);
    expect(t).toMatch(/Past questions come back in retests/);
    expect(t).toMatch(/Never rewrite the student's essay, paragraph or sentence/);
    expect(t).toMatch(/2027 NSW HSC syllabus and the unit/);
    expect(t).toMatch(/Use only what the tools return/);
    expect(t).toMatch(/Only this student's results/);
  });

  it("is delivered with initialize, holds no student data, and the tools carry their contract descriptions", async () => {
    const user = await seedUser(env.db, { name: "Nia Park", email: "nia.park@example.com" });
    await declare(env, user.id);
    const { accessToken } = await connect(env, user.id);
    const { POST } = await import("@/app/api/mcp/route");
    const res = await POST(mcpRequest(accessToken, { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "t", version: "1" } } }));
    const result = (await rpcOf(res)).result as { instructions: string; serverInfo: { name: string } };
    expect(result.instructions).toBe(SERVER_INSTRUCTIONS);
    expect(result.serverInfo.name).toBe("nsw-hsc-practice");
    expect(result.instructions).not.toMatch(/Nia|nia\.park/);

    const { msg } = await listTools(accessToken);
    const tools = (msg!.result as { tools: Array<{ name: string; description: string; inputSchema: { properties: Record<string, unknown> } }> }).tools;
    const byName = Object.fromEntries(tools.map((t) => [t.name, t]));
    expect(byName.list_recent_results.description).toContain("Use it first to find the result the student means");
    expect(byName.get_result.description).toContain("A model answer or model essay is included only if the app already shows it");
    expect(byName.get_things_to_know.description).toContain("concept progress");
    expect(Object.keys(byName.get_result.inputSchema.properties).sort()).toEqual(["question_number", "result_id"]);
    expect(Object.keys(byName.list_recent_results.inputSchema.properties).sort()).toEqual(["cursor", "limit", "unit_id"]);
  });
});
