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
      await callTool(accessToken, "get_concept", { unit_id: unitId, concept_id: `${unitId}.c-anything` }); // not on the list
    }
    const after = await snapshot();
    expect(after).toEqual(before);
    expect(chat).not.toHaveBeenCalled();
    const usage = await env.testDb.pg.query<{ n: number }>(`select coalesce(sum(count),0)::int as n from daily_ai_usage`);
    expect(usage.rows[0].n).toBe(3);
    void sql;
  });
});

// ---- spec 015 FR-020, SC-007: a concept lookup starts no AI work and changes nothing ----------------------------------------
describe("get_concept starts no AI work and changes nothing (spec 015)", () => {
  it("on a concept that IS on the list, with and without a summary: every table is untouched, the model is never called, and no concept is prepared", async () => {
    const { UNITS, conceptsOf } = await import("@/content");
    const unit = UNITS.find((u) => u.conceptsReady && !u.sharesProgressWith?.length && u.flow !== "essay" && u.flow !== "englishEssay" && u.questions.some((q) => q.type === "short" && (q.concept || q.concepts?.length)))!;
    const q = unit.questions.find((x) => x.type === "short" && (x.concept || x.concepts?.length))!;
    const user = await seedUser(env.db);
    await declare(env, user.id);
    const att = await seedAttempt(env.db, user.id, { unitId: unit.id, questionIds: [q.id], completedAt: new Date() });
    await seedResult(env.db, { attemptId: att.id, userId: user.id }, { unitId: unit.id, questionId: q.id, answer: "wrong", marksAwarded: 0, maxMarks: 2 });
    await seedUsage(env.db, user.id, "2026-12-26", 2);
    const { accessToken } = await connect(env, user.id);
    const { loadConceptProgress } = await import("@/lib/db/queries/results.server");
    const listed = (await loadConceptProgress(env.db, user.id, unit))[0].conceptId;
    expect(conceptsOf(unit).some((c) => c.id === listed)).toBe(true);

    const before = await snapshot();
    for (let i = 0; i < 3; i++) {
      const r = await callTool(accessToken, "get_concept", { unit_id: unit.id, concept_id: listed });
      expect(r.text).toContain("Reviewed summary: none yet."); // no summary exists, and none is prepared
    }
    expect(await snapshot()).toEqual(before);
    expect(chat).not.toHaveBeenCalled();
    const slots = await env.testDb.pg.query<{ n: number }>(`select count(*)::int as n from concept_slots`);
    const versions = await env.testDb.pg.query<{ n: number }>(`select count(*)::int as n from concept_versions`);
    expect([slots.rows[0].n, versions.rows[0].n]).toEqual([0, 0]);
    const usage = await env.testDb.pg.query<{ n: number }>(`select coalesce(sum(count),0)::int as n from daily_ai_usage`);
    expect(usage.rows[0].n).toBe(2);
  });

  it("the connector's code never reaches the generation path (an import-graph check)", async () => {
    const fs = await import("node:fs");
    const path = await import("node:path");
    const root = path.resolve(__dirname, "../..");
    const seen = new Set<string>();
    const bad: string[] = [];
    // generation starts only from /api/units/[unitId]/concepts/ensure, through these modules (the ensure route's own imports:
    // the model port, the pipeline, the planner and the lease/claim helpers; the read path, loadApprovedContent, is not among them)
    const GENERATION = /lib\/concepts\/(llm|pipeline|plan|approve|prompts|svg|weighting)(\.server)?\.ts$|lib\/background\.server\.ts$/;
    const resolve = (from: string, spec: string): string | null => {
      const base = spec.startsWith("@/") ? path.join(root, spec.slice(2)) : spec.startsWith(".") ? path.resolve(path.dirname(from), spec) : null;
      if (!base) return null;
      for (const ext of [".ts", ".tsx", "/index.ts"]) if (fs.existsSync(base + ext)) return base + ext;
      return null;
    };
    const walk = (file: string) => {
      if (seen.has(file)) return;
      seen.add(file);
      const rel = path.relative(root, file).split(path.sep).join("/");
      if (GENERATION.test(rel)) bad.push(rel);
      const src = fs.readFileSync(file, "utf8");
      for (const m of src.matchAll(/from\s+["']([^"']+)["']/g)) {
        const next = resolve(file, m[1]);
        if (next) walk(next);
      }
    };
    walk(path.join(root, "lib/connector/tools.server.ts"));
    walk(path.join(root, "lib/student-view/concepts.server.ts"));
    expect(bad).toEqual([]);
    expect(seen.size).toBeGreaterThan(10); // the walk really followed the imports
  });
});
