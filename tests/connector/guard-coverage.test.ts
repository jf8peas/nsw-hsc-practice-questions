// FR-002, FR-003: every tool is registered through withStudent, and each one refuses in each failing state.

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { setupTestEnv, type TestEnv } from "../helpers/env";
import { seedUser } from "../helpers/fixtures";
import { callTool, connect, declare } from "../helpers/connector";

let env: TestEnv;
beforeEach(async () => {
  env = await setupTestEnv();
});
afterEach(async () => {
  await env.close();
});

describe("withStudent covers every tool", () => {
  it("the registered tool list is exactly the guarded tools, so a tool that bypasses the guard fails here", async () => {
    const { TOOLS } = await import("@/lib/connector/tools.server");
    const { isGuarded } = await import("@/lib/connector/guard.server");
    expect(TOOLS.length).toBeGreaterThanOrEqual(3);
    for (const tool of TOOLS) {
      expect(isGuarded(tool.run), `${tool.name} must be registered through withStudent`).toBe(true);
      expect((tool.run as unknown as { toolName: string }).toolName).toBe(tool.name);
    }
    expect(new Set(TOOLS.map((t) => t.name)).size).toBe(TOOLS.length);
  });

  it("the guard reads the owner from the token, never from the input", async () => {
    const { TOOLS } = await import("@/lib/connector/tools.server");
    for (const tool of TOOLS) {
      const keys = Object.keys((tool.inputSchema as unknown as { shape: Record<string, unknown> }).shape);
      for (const forbidden of ["user_id", "userId", "uid", "email", "marks", "answer", "student"]) {
        expect(keys, `${tool.name} must not take ${forbidden}`).not.toContain(forbidden);
      }
    }
  });

  it("each tool refuses with no data when the connection is gone, the student is not declared, or the database is down", async () => {
    const { TOOLS } = await import("@/lib/connector/tools.server");
    const user = await seedUser(env.db);
    await declare(env, user.id);
    const { accessToken, connectionId } = await connect(env, user.id);
    const q = await import("@/lib/db/queries/connector.server");

    // one argument object that satisfies every tool's input (a tool ignores keys it does not take)
    const args = { result_id: "x", unit_id: "x", concept_id: "x" };
    await declare(env, user.id, false);
    for (const t of TOOLS) expect((await callTool(accessToken, t.name, args)).text, t.name).toContain("18 or over");

    await declare(env, user.id, true);
    env.databaseDown();
    for (const t of TOOLS) expect((await callTool(accessToken, t.name, args)).text, t.name).toContain("cannot be reached");
    env.databaseUp();

    await q.deleteConnection(env.db, connectionId, user.id);
    for (const t of TOOLS) expect((await callTool(accessToken, t.name, args)).text, t.name).toContain("no longer active");
  });
});
