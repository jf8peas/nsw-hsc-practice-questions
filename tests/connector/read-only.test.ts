// FR-015, FR-027, SC-007: no connector call changes anything, counts as activity, or touches the AI cap or a model.

import { sql } from "drizzle-orm";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { setupTestEnv, type TestEnv } from "../helpers/env";
import { seedAttempt, seedResult, seedUser, seedUsage } from "../helpers/fixtures";
import { callTool, connect, declare, realShort } from "../helpers/connector";

let env: TestEnv;
const chat = vi.fn();
beforeEach(async () => {
  env = await setupTestEnv();
  chat.mockReset();
  vi.doMock("@/lib/openrouter.server", () => ({
    llmGradingConfigured: () => true,
    DEFAULT_MODEL: "mock",
    gradeShortAnswer: (...a: unknown[]) => chat(...a),
    gradeRewrite: (...a: unknown[]) => chat(...a),
    chatCompletion: (...a: unknown[]) => chat(...a),
  }));
});
afterEach(async () => {
  vi.doUnmock("@/lib/openrouter.server");
  await env.close();
});

const TABLES = [
  "users", "attempts", "results", "rewrite_phases", "rewrite_drafts", "paragraph_phases", "unseen_phases", "essay_phases",
  "reference_texts", "connector_connections", "connector_codes", "daily_ai_usage", "daily_concept_usage", "unit_archives", "concept_slots", "concept_versions",
];

async function snapshot() {
  const counts: Record<string, number> = {};
  for (const t of TABLES) {
    const r = await env.testDb.pg.query<{ n: number }>(`select count(*)::int as n from ${t}`);
    counts[t] = r.rows[0].n;
  }
  const last = await env.testDb.pg.query<{ last_answer_at: string | null; last_sign_in_at: string | null }>(`select last_answer_at::text, last_sign_in_at::text from users order by id`);
  return { counts, last: last.rows };
}

describe("every tool is read-only", () => {
  it("leaves every table, last_answer_at, the AI usage and the model untouched", async () => {
    const user = await seedUser(env.db, { lastAnswerAt: new Date("2026-12-01T00:00:00Z") });
    await declare(env, user.id);
    const { unitId, questionId } = await realShort();
    const att = await seedAttempt(env.db, user.id, { unitId, questionIds: [questionId], completedAt: new Date() });
    await seedResult(env.db, { attemptId: att.id, userId: user.id }, { unitId, questionId, answer: "a", marksAwarded: 1, maxMarks: 1 });
    await seedUsage(env.db, user.id, "2026-12-26", 3);
    const { accessToken } = await connect(env, user.id);

    const before = await snapshot();
    for (let i = 0; i < 3; i++) {
      await callTool(accessToken, "list_recent_results");
      await callTool(accessToken, "get_result", { result_id: att.id });
      await callTool(accessToken, "get_result", { result_id: "11111111-1111-4111-8111-111111111111" });
      await callTool(accessToken, "get_things_to_know");
    }
    const after = await snapshot();
    expect(after).toEqual(before);
    expect(chat).not.toHaveBeenCalled();
    const usage = await env.testDb.pg.query<{ n: number }>(`select coalesce(sum(count),0)::int as n from daily_ai_usage`);
    expect(usage.rows[0].n).toBe(3);
    void sql;
  });
});
