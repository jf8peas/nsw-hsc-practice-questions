// FR-017, FR-018, SC-004: nothing from the marking side or the answer key reaches Claude, for every quiz unit type,
// finished and in progress. The forbidden strings are the REAL key's rubric, notes, model sentences, target terms and
// concept ids; the essay units' planted markers are checked in tools-essay.test.ts.

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { UNITS } from "@/content";
import { getAnswer } from "@/content/answers";
import { paragraphPhases, rewritePhases, unseenPhases, type ParagraphVerdicts, type SkillVerdicts } from "@/lib/db/schema";
import { SKILL_IDS } from "@/lib/unseen/skills";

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

const skills = (): SkillVerdicts => Object.fromEntries(SKILL_IDS.map((id) => [id, { met: true, reason: "ok" }])) as SkillVerdicts;
const para = (): ParagraphVerdicts => ({ a: { met: true, reason: "ok" }, b: { met: true, reason: "ok" }, c: { met: true, reason: "ok" }, d: { met: true, reason: "ok" } });

function forbiddenFor(questionId: string, unitConcepts: string[]): string[] {
  const key = getAnswer(questionId);
  const out: string[] = [];
  const add = (s: unknown) => {
    if (typeof s === "string" && s.trim().length >= 14) out.push(s.trim());
  };
  key?.rubric.forEach(add);
  add(key?.notes);
  add(key?.markingNotes);
  key?.modelSentences?.forEach(add);
  key?.targetTerms?.forEach((t) => {
    add((t as { definition?: string }).definition);
    add((t as { why?: string }).why);
  });
  unitConcepts.forEach(add);
  return out;
}

describe("the never-receive list across every quiz unit type", () => {
  it("no rubric, marking note, model sentence, target-term note or concept id appears in any reply", async () => {
    const user = await seedUser(env.db, { name: "Zed Other", email: "zed.other@example.com" });
    await declare(env, user.id);
    const { accessToken } = await connect(env, user.id);
    const ids: string[] = [];
    const forbidden: string[] = [];

    let nth = 0;
    const pick = (type: string) => {
      const unit = UNITS.find((u) => u.questions.filter((q) => q.type === type).length >= 2)!;
      return { unit, q: unit.questions.filter((x) => x.type === type)[nth] };
    };
    const conceptIdsOf = (unit: (typeof UNITS)[number], q: (typeof UNITS)[number]["questions"][number]) =>
      [q.concept, ...(q.concepts ?? []), ...(unit.concepts ?? []).map((c) => c.id)].filter((x): x is string => typeof x === "string");

    // short answer and MC (finished)
    for (const type of ["short", "mc"] as const) {
      const { unit, q } = pick(type);
      const att = await seedAttempt(env.db, user.id, { unitId: unit.id, questionIds: [q.id], completedAt: new Date() });
      await seedResult(env.db, { attemptId: att.id, userId: user.id }, { unitId: unit.id, questionId: q.id, answer: "an answer", marksAwarded: 0, maxMarks: 1, gradedBy: "llm", feedback: "ok" });
      ids.push(att.id);
      forbidden.push(...forbiddenFor(q.id, conceptIdsOf(unit, q)));
    }
    // rewrite, paragraph, unseen: one finished and one in progress each
    for (const final of [true, false]) {
      nth = final ? 0 : 1;
      const rw = pick("rewrite");
      const a1 = await seedAttempt(env.db, user.id, { unitId: rw.unit.id, questionIds: [rw.q.id], completedAt: final ? new Date() : null });
      await env.db.insert(rewritePhases).values({ attemptId: a1.id, userId: user.id, unitId: rw.unit.id, questionId: rw.q.id, status: final ? "final" : "phase1", phase1Answer: "p1", phase1Marks: 1, ...(final ? { phase2Answer: "p2", phase2Marks: 1, recordedMark: 2 } : {}) });
      if (final) await seedResult(env.db, { attemptId: a1.id, userId: user.id }, { unitId: rw.unit.id, questionId: rw.q.id, answer: "p2", marksAwarded: 2, maxMarks: 3 });
      ids.push(a1.id);
      forbidden.push(...forbiddenFor(rw.q.id, conceptIdsOf(rw.unit, rw.q)));

      const pg = pick("paragraph");
      const a2 = await seedAttempt(env.db, user.id, { unitId: pg.unit.id, questionIds: [pg.q.id], completedAt: final ? new Date() : null });
      await env.db.insert(paragraphPhases).values({
        attemptId: a2.id, userId: user.id, unitId: pg.unit.id, questionId: pg.q.id, maxMarks: 4, status: final ? "final" : "phase1", mode: "marker",
        ...(final ? { ending: "full_marks", recordedMark: 4 } : {}), phase1Text: "t", phase1Mark: 4, phase1Verdicts: para(), phase1Feedback: "f",
      } as never);
      if (final) await seedResult(env.db, { attemptId: a2.id, userId: user.id }, { unitId: pg.unit.id, questionId: pg.q.id, answer: "t", marksAwarded: 4, maxMarks: 4 });
      ids.push(a2.id);
      forbidden.push(...forbiddenFor(pg.q.id, conceptIdsOf(pg.unit, pg.q)));

      const un = pick("unseen");
      const a3 = await seedAttempt(env.db, user.id, { unitId: un.unit.id, questionIds: [un.q.id], completedAt: final ? new Date() : null });
      await env.db.insert(unseenPhases).values({
        attemptId: a3.id, userId: user.id, unitId: un.unit.id, questionId: un.q.id, maxMarks: 3, status: final ? "final" : "try1",
        ...(final ? { ending: "declined", recordedMark: 1 } : {}), try1Text: "t", try1Mark: 1, try1Verdicts: skills(), try1Feedback: "f", try1BiggestGap: "g", try1PromptVersion: "v", try1Model: "m",
      });
      if (final) await seedResult(env.db, { attemptId: a3.id, userId: user.id }, { unitId: un.unit.id, questionId: un.q.id, answer: "t", marksAwarded: 1, maxMarks: 3 });
      ids.push(a3.id);
      // the unseen key holds the marking criteria and notes
      const k = getAnswer(un.q.id)?.unseen as unknown as Record<string, unknown> | undefined;
      const walk = (v: unknown) => {
        if (typeof v === "string" && v.trim().length >= 20 && v !== getAnswer(un.q.id)?.modelAnswer) forbidden.push(v.trim());
        else if (Array.isArray(v)) v.forEach(walk);
        else if (v && typeof v === "object") Object.values(v).forEach(walk);
      };
      if (k) for (const [name, v] of Object.entries(k)) if (name !== "modelAnswer" && name !== "model") walk(v);
      forbidden.push(...conceptIdsOf(un.unit, un.q));
    }

    expect(forbidden.length).toBeGreaterThan(5);
    // get_things_to_know now NAMES each concept by id so Claude can look it up (spec 015 FR-015): those `concept_id:` lines are
    // the one place an id may appear. Everywhere else (the list, every result) a concept id is still a leak.
    const things = (await callTool(accessToken, "get_things_to_know")).text.split("\n").filter((l) => !/^\s*concept_id: /.test(l)).join("\n");
    const replies = [(await callTool(accessToken, "list_recent_results", { limit: 50 })).text, things];
    for (const id of ids) replies.push((await callTool(accessToken, "get_result", { result_id: id })).text);
    const everything = replies.join("\n=====\n");
    for (const secret of forbidden) {
      // a rubric line that happens to equal text the page itself shows (the question prompt) is not a leak
      // (and a concept's own description is the text "Things I need to know" shows)
      const shown = UNITS.some((u) => u.questions.some((q) => q.prompt.includes(secret)) || (u.concepts ?? []).some((c) => c.description.includes(secret) || (c.term ?? "") === secret));
      if (!shown) expect(everything, secret.slice(0, 40)).not.toContain(secret);
    }
    expect(everything).not.toContain("zed.other");
    expect(everything).not.toMatch(/conceptTags|markingNotes|rubric/i);
  });
});
