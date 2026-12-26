// FR-004, FR-019, FR-029: each student sees only their own results; another student's id looks exactly like an unknown one.

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { setupTestEnv, type TestEnv } from "../helpers/env";
import { seedAttempt, seedResult, seedUser } from "../helpers/fixtures";
import { callTool, connect, declare, realShort } from "../helpers/connector";

let env: TestEnv;
beforeEach(async () => {
  env = await setupTestEnv();
});
afterEach(async () => {
  await env.close();
});

async function twoStudents() {
  const a = await seedUser(env.db, { name: "Alice Anders", email: "alice.anders@example.com" });
  const b = await seedUser(env.db, { name: "Bob Barker", email: "bob.barker@example.com" });
  await declare(env, a.id);
  await declare(env, b.id);
  const ta = await connect(env, a.id);
  const tb = await connect(env, b.id);
  const { unitId, questionId } = await realShort();
  const attA = await seedAttempt(env.db, a.id, { unitId, questionIds: [questionId], completedAt: new Date() });
  await seedResult(env.db, { attemptId: attA.id, userId: a.id }, { unitId, questionId, answer: "ALICE-ANSWER-TEXT", marksAwarded: 1, maxMarks: 2, gradedBy: "llm" });
  const attB = await seedAttempt(env.db, b.id, { unitId, questionIds: [questionId], completedAt: new Date() });
  await seedResult(env.db, { attemptId: attB.id, userId: b.id }, { unitId, questionId, answer: "BOB-ANSWER-TEXT", marksAwarded: 2, maxMarks: 2, gradedBy: "llm" });
  return { a, b, ta, tb, attA, attB };
}

describe("isolation between students", () => {
  it("an unknown id, another student's id and a malformed id give byte-identical text", async () => {
    const { ta, attB } = await twoStudents();
    const unknown = await callTool(ta.accessToken, "get_result", { result_id: "11111111-1111-4111-8111-111111111111" });
    const others = await callTool(ta.accessToken, "get_result", { result_id: attB.id });
    const malformed = await callTool(ta.accessToken, "get_result", { result_id: "not-an-id'; --" });
    expect(unknown.isError).toBe(true);
    expect(others.text).toBe(unknown.text);
    expect(malformed.text).toBe(unknown.text);
    expect(others.text).not.toContain("BOB");
  });

  it("each student's list holds only their own attempts, and their own id opens", async () => {
    const { ta, tb, attA, attB } = await twoStudents();
    const la = await callTool(ta.accessToken, "list_recent_results");
    const lb = await callTool(tb.accessToken, "list_recent_results");
    expect(la.text).toContain(attA.id);
    expect(la.text).not.toContain(attB.id);
    expect(lb.text).toContain(attB.id);
    expect(lb.text).not.toContain(attA.id);
    expect((await callTool(ta.accessToken, "get_result", { result_id: attA.id })).text).toContain("ALICE-ANSWER-TEXT");
  });

  it("no reply contains another student's name or email, or the student's own email", async () => {
    const { ta, attA } = await twoStudents();
    const replies = [
      await callTool(ta.accessToken, "list_recent_results"),
      await callTool(ta.accessToken, "get_result", { result_id: attA.id }),
      await callTool(ta.accessToken, "get_things_to_know"),
      await callTool(ta.accessToken, "get_concept", { unit_id: "y11-physics-preliminary", concept_id: "y11-physics-preliminary.c-anything" }),
    ];
    for (const r of replies) {
      expect(r.text).not.toMatch(/bob|barker/i);
      expect(r.text).not.toContain("@example.com");
      expect(r.text).not.toContain("alice.anders");
    }
    expect(replies[0].text).toContain("Alice");
    expect(replies[0].text).not.toContain("Anders");
  });
});
