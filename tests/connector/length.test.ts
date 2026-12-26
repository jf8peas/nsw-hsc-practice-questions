// FR-012 edge case: a reply is capped at 40,000 characters by dropping WHOLE questions from the end; one question is
// never cut mid-text. Paging with limit and next_cursor returns every attempt once.

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { UNITS } from "@/content";

import { setupTestEnv, type TestEnv } from "../helpers/env";
import { seedAttempt, seedResult, seedUser } from "../helpers/fixtures";
import { callTool, connect, declare } from "../helpers/connector";

let env: TestEnv;
beforeEach(async () => {
  env = await setupTestEnv();
});
afterEach(async () => {
  await env.close();
});

async function longAttempt(questions: number, chars: number) {
  const unit = [...UNITS].sort((a, b) => b.questions.filter((q) => q.type === "short").length - a.questions.filter((q) => q.type === "short").length)[0];
  const ids = unit.questions.filter((q) => q.type === "short").slice(0, questions).map((q) => q.id);
  expect(ids.length).toBe(questions);
  const user = await seedUser(env.db);
  await declare(env, user.id);
  const att = await seedAttempt(env.db, user.id, { unitId: unit.id, questionIds: ids, completedAt: new Date() });
  for (const [i, questionId] of ids.entries()) {
    await seedResult(env.db, { attemptId: att.id, userId: user.id }, { unitId: unit.id, questionId, answer: `Q${i + 1}-START ${"long ".repeat(chars / 5)}Q${i + 1}-END`, marksAwarded: 1, maxMarks: 2 });
  }
  const { accessToken } = await connect(env, user.id);
  return { att, accessToken, total: ids.length };
}

describe("the 40,000 character rule", () => {
  it("drops whole questions from the end and says which, and question_number returns the rest", async () => {
    const { att, accessToken, total } = await longAttempt(12, 6000);
    const got = await callTool(accessToken, "get_result", { result_id: att.id });
    expect(got.text.length).toBeLessThanOrEqual(40_500);
    const shown = [...got.text.matchAll(/QUESTION (\d+)/g)].map((m) => Number(m[1]));
    expect(shown.length).toBeGreaterThan(0);
    expect(shown.length).toBeLessThan(total);
    for (const n of shown) {
      expect(got.text).toContain(`Q${n}-START`);
      expect(got.text).toContain(`Q${n}-END`); // never cut mid-text
    }
    expect(got.text).toContain(`Shortened: showing questions 1 to ${shown.length} of ${total}. Ask again with question_number for the others.`);
    const last = await callTool(accessToken, "get_result", { result_id: att.id, question_number: total });
    expect(last.text).toContain(`Q${total}-END`);
    expect(last.text).not.toContain("Shortened");
  });

  it("a result under the limit is returned whole, with no note", async () => {
    const { att, accessToken, total } = await longAttempt(3, 500);
    const got = await callTool(accessToken, "get_result", { result_id: att.id });
    expect(got.text).not.toContain("Shortened");
    for (let n = 1; n <= total; n++) expect(got.text).toContain(`Q${n}-END`);
  });

  it("one very long question is returned in full, not cut", async () => {
    const { att, accessToken } = await longAttempt(1, 9000);
    const got = await callTool(accessToken, "get_result", { result_id: att.id });
    expect(got.text).toContain("Q1-START");
    expect(got.text).toContain("Q1-END");
  });
});

describe("list paging", () => {
  it("limit and next_cursor return every attempt exactly once", async () => {
    const user = await seedUser(env.db);
    await declare(env, user.id);
    const { accessToken } = await connect(env, user.id);
    const made: string[] = [];
    for (let i = 0; i < 7; i++) made.push((await seedAttempt(env.db, user.id, { startedAt: new Date(Date.UTC(2026, 10, 1 + i)) })).id);
    const seen: string[] = [];
    let cursor: string | undefined;
    for (let guard = 0; guard < 6; guard++) {
      const r = await callTool(accessToken, "list_recent_results", { limit: 3, ...(cursor ? { cursor } : {}) });
      seen.push(...[...r.text.matchAll(/result_id: ([0-9a-f-]{36})/g)].map((m) => m[1]));
      cursor = /next_cursor: (\S+)/.exec(r.text)?.[1];
      if (!cursor) break;
    }
    expect(seen).toHaveLength(7);
    expect(new Set(seen).size).toBe(7);
    expect(seen).toEqual([...made].reverse());
  });

  it("an unknown unit_id says so and a bad limit is refused by the schema", async () => {
    const user = await seedUser(env.db);
    await declare(env, user.id);
    const { accessToken } = await connect(env, user.id);
    expect((await callTool(accessToken, "list_recent_results", { unit_id: "nope" })).text).toContain("No unit with that unit_id");
    const bad = await callTool(accessToken, "list_recent_results", { limit: 500 });
    expect(bad.isError).toBe(true);
  });
});
