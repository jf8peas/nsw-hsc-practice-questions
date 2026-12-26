// US7: per-student limits that never touch the AI cap, and a log line with nothing personal in it.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { asSessionUser, setupTestEnv, type TestEnv } from "../helpers/env";
import { seedAttempt, seedResult, seedUser, seedUsage } from "../helpers/fixtures";
import { CALLBACK, approve, authorizeFields, callTool, connect, declare, pkce, realShort, registerClient, tokenRequest } from "../helpers/connector";

let env: TestEnv;
beforeEach(async () => {
  env = await setupTestEnv();
});
afterEach(async () => {
  delete process.env.CONNECTOR_RATE_LIMIT;
  vi.restoreAllMocks();
  await env.close();
});

describe("limits", () => {
  it("CONNECTOR_RATE_LIMIT=2 blocks the third request for that student only, and the AI cap is untouched", async () => {
    process.env.CONNECTOR_RATE_LIMIT = "2";
    const a = await seedUser(env.db);
    const b = await seedUser(env.db);
    await declare(env, a.id);
    await declare(env, b.id);
    await seedUsage(env.db, a.id, "2026-12-26", 5);
    const ta = (await connect(env, a.id)).accessToken;
    const tb = (await connect(env, b.id)).accessToken;
    expect((await callTool(ta, "list_recent_results")).status).toBe(200);
    expect((await callTool(ta, "list_recent_results")).status).toBe(200);
    expect((await callTool(ta, "list_recent_results")).status).toBe(429);
    expect((await callTool(tb, "list_recent_results")).status).toBe(200);
    const usage = await env.testDb.pg.query<{ n: number }>(`select coalesce(sum(count),0)::int as n from daily_ai_usage`);
    expect(usage.rows[0].n).toBe(5);
  });
});

describe("logs", () => {
  it("one line per tool call: hashed student, tool, outcome, duration; nothing from the student or the tokens", async () => {
    const lines: string[] = [];
    const grab = (...args: unknown[]) => void lines.push(args.map((a) => (typeof a === "string" ? a : JSON.stringify(a))).join(" "));
    vi.spyOn(console, "info").mockImplementation(grab);
    vi.spyOn(console, "log").mockImplementation(grab);
    vi.spyOn(console, "warn").mockImplementation(grab);
    vi.spyOn(console, "error").mockImplementation(grab);

    const user = await seedUser(env.db, { name: "Quentin Quimby", email: "quentin.quimby@example.com" });
    await declare(env, user.id);
    env.signedInAs(asSessionUser(user));
    const { unitId, questionId } = await realShort();
    const att = await seedAttempt(env.db, user.id, { unitId, questionIds: [questionId], completedAt: new Date() });
    await seedResult(env.db, { attemptId: att.id, userId: user.id }, { unitId, questionId, answer: "QUENTIN-PRIVATE-ANSWER", marksAwarded: 1, maxMarks: 2, gradedBy: "llm", feedback: "QUENTIN-PRIVATE-FEEDBACK" });

    // the whole flow: register, approve, token, tools (ok, not found, not declared, no connection)
    const clientId = await registerClient();
    const { verifier, challenge } = pkce();
    const { code } = await approve(authorizeFields(clientId, challenge));
    const { POST } = await import("@/app/api/oauth/token/route");
    const t = await (await POST(tokenRequest({ grant_type: "authorization_code", code: code!, redirect_uri: CALLBACK, client_id: clientId, code_verifier: verifier }))).json();
    await callTool(t.access_token, "list_recent_results");
    await callTool(t.access_token, "get_result", { result_id: att.id });
    await callTool(t.access_token, "get_result", { result_id: "11111111-1111-4111-8111-111111111111" });
    await callTool(t.access_token, "get_things_to_know");
    await callTool(t.access_token, "get_concept", { unit_id: unitId, concept_id: `${unitId}.c-no-such-concept` });
    await declare(env, user.id, false);
    await callTool(t.access_token, "list_recent_results");
    await POST(tokenRequest({ grant_type: "refresh_token", refresh_token: "bad-refresh-value-123", client_id: clientId }));

    const connectorLines = lines.filter((l) => l.startsWith("[connector]"));
    expect(connectorLines.length).toBe(6);
    expect(connectorLines.map((l) => /tool=(\S+)/.exec(l)![1])).toContain("get_concept"); // the new tool is logged by name only
    for (const l of connectorLines) expect(l).toMatch(/^\[connector\] tool=\S+ outcome=\S+ user=[0-9a-f]{64} duration_ms=\d+$/);
    expect(connectorLines.map((l) => /outcome=(\S+)/.exec(l)![1])).toEqual(["ok", "ok", "not_found", "ok", "not_found", "not_declared"]);

    const all = lines.join("\n");
    for (const secret of [
      "Quentin", "Quimby", "quentin.quimby", "QUENTIN-PRIVATE", att.id, t.access_token, t.refresh_token, code!, verifier, challenge,
      clientId, "bad-refresh-value-123", user.id, "auth_callback",
    ]) {
      expect(all, secret.slice(0, 20)).not.toContain(secret);
    }
  });
});
