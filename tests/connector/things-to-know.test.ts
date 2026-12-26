// FR-014: get_things_to_know matches what the unit page shows for the same results.

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { UNITS, conceptsOf } from "@/content";
import { formatDate } from "@/lib/format";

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

async function missedConcept() {
  const unit = UNITS.find((u) => u.conceptsReady && !u.sharesProgressWith?.length && u.questions.some((q) => q.type === "short" && (q.concept || q.concepts?.length)))!;
  const q = unit.questions.find((x) => x.type === "short" && (x.concept || x.concepts?.length))!;
  const user = await seedUser(env.db, { name: "Noor Ali", email: "noor.ali@example.com" });
  await declare(env, user.id);
  const att = await seedAttempt(env.db, user.id, { unitId: unit.id, questionIds: [q.id], completedAt: new Date() });
  await seedResult(env.db, { attemptId: att.id, userId: user.id }, { unitId: unit.id, questionId: q.id, answer: "wrong", marksAwarded: 0, maxMarks: 2, gradedBy: "llm" });
  const { accessToken } = await connect(env, user.id);
  return { unit, q, user, accessToken };
}

describe("get_things_to_know", () => {
  it("lists the uncleared concept with how many more correct answers it needs and when it was last missed", async () => {
    const { unit, q, user, accessToken } = await missedConcept();
    const { loadConceptProgress } = await import("@/lib/db/queries/results.server");
    const states = await loadConceptProgress(env.db, user.id, unit);
    expect(states.length).toBeGreaterThan(0);
    const text = (await callTool(accessToken, "get_things_to_know")).text;
    expect(text).toContain(`${unit.title} (unit_id: ${unit.id})`);
    const concepts = conceptsOf(unit);
    for (const s of states) {
      const c = concepts.find((x) => x.id === s.conceptId)!;
      expect(text).toContain(c.term ? `${c.term}: ${c.description}` : c.description);
      // each concept is identified so Claude can look it up (spec 015 FR-015)
      expect(text).toContain(`concept_id: ${s.conceptId}`);
      expect(text).toContain(`needs ${s.count} more correct answer${s.count === 1 ? "" : "s"}`);
      expect(text).toContain(`last missed ${formatDate(s.lastMissedAt)}`);
    }
    // never a question: its id (or text) is not tied to the concept
    expect(text).not.toContain(q.id);
    expect(text).not.toContain(q.prompt.slice(0, 40));
  });

  it("lists the concepts in the same order, with the same counts, as the unit page's own loader (the shared rule)", async () => {
    const { unit, user, accessToken } = await missedConcept();
    const { loadConceptProgress } = await import("@/lib/db/queries/results.server");
    const states = await loadConceptProgress(env.db, user.id, unit);
    const text = (await callTool(accessToken, "get_things_to_know", { unit_id: unit.id })).text;
    const idsInOrder = [...text.matchAll(/concept_id: (\S+)/g)].map((m) => m[1]);
    expect(idsInOrder).toEqual(states.map((s) => s.conceptId));
  });

  it("unit_id filters; nothing uncleared says so; an unknown unit says so", async () => {
    const { unit, accessToken } = await missedConcept();
    const other = UNITS.find((u) => u.id !== unit.id && u.conceptsReady)!;
    expect((await callTool(accessToken, "get_things_to_know", { unit_id: other.id })).text).toBe("Nothing to review: every concept is cleared.");
    expect((await callTool(accessToken, "get_things_to_know", { unit_id: unit.id })).text).toContain(unit.title);
    expect((await callTool(accessToken, "get_things_to_know", { unit_id: "no-such-unit" })).text).toContain("No unit with that unit_id");
  });

  it("a student with no results has nothing to review", async () => {
    const user = await seedUser(env.db);
    await declare(env, user.id);
    const { accessToken } = await connect(env, user.id);
    expect((await callTool(accessToken, "get_things_to_know")).text).toBe("Nothing to review: every concept is cleared.");
  });
});
