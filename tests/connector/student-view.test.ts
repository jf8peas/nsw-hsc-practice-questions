// The shared student-view module (spec 014 FR-020): what a student may see of their own attempt. Every unit type,
// finished and in progress. Another student's id and a malformed id are both null.

import { afterEach, describe, expect, it } from "vitest";

import { UNITS } from "@/content";
import { getAnswer } from "@/content/answers";
import { unseenPhases, type SkillVerdicts } from "@/lib/db/schema";
import { SKILL_IDS } from "@/lib/unseen/skills";

import { asSessionUser, setupTestEnv, type TestEnv } from "../helpers/env";
import { seedAttempt, seedResult, seedUser } from "../helpers/fixtures";

let env: TestEnv;
afterEach(async () => {
  await env?.close();
});

const UNIT = "y12-english-advanced-unseen-texts";
const QID = `${UNIT}.fs25-q1`;
const verdicts = (missed: string[] = []): SkillVerdicts =>
  Object.fromEntries(SKILL_IDS.map((id) => [id, { met: !missed.includes(id), reason: missed.includes(id) ? "REASON-MISSED-7001" : "REASON-MET-7002" }])) as SkillVerdicts;

async function load(userId: string, attemptId: string) {
  const { loadStudentAttempt } = await import("@/lib/student-view/attempt.server");
  return loadStudentAttempt(env.db, userId, attemptId);
}

async function seededUnseen(opts: { final: boolean; retried?: boolean }) {
  env = await setupTestEnv();
  const me = await seedUser(env.db);
  const attempt = await seedAttempt(env.db, me.id, { unitId: UNIT, questionIds: [QID], completedAt: opts.final ? new Date() : null });
  await env.db.insert(unseenPhases).values({
    attemptId: attempt.id, userId: me.id, unitId: UNIT, questionId: QID, maxMarks: 3,
    status: opts.final ? "final" : "try1",
    ...(opts.final ? { ending: opts.retried ? "retried" : "declined", recordedMark: opts.retried ? 2 : 1 } : {}),
    try1Text: "FIRST-TRY-TEXT the poem uses repetition", try1Mark: 1, try1Verdicts: verdicts(["technique-effect"]),
    try1Feedback: "Name the effect.", try1BiggestGap: "GAP-TEXT-9930", try1PromptVersion: "unseen-pilot-5", try1Model: "m",
    ...(opts.retried
      ? { try2Text: "RETRY-TEXT the repetition shows resistance", try2Mark: 2, try2Verdicts: verdicts(), try2Feedback: "Better.", try2BiggestGap: "Add a quotation.", try2PromptVersion: "unseen-pilot-5", try2Model: "m" }
      : {}),
  });
  if (opts.final) {
    await seedResult(env.db, { attemptId: attempt.id, userId: me.id }, { unitId: UNIT, questionId: QID, answer: "x", marksAwarded: 1, maxMarks: 3, gradedBy: "llm", feedback: "x" });
  }
  return { me, attempt };
}

describe("unseen-text question", () => {
  it("in progress: both tries so far, with verdicts and feedback, and NO model answer", async () => {
    const { me, attempt } = await seededUnseen({ final: false, retried: true });
    const view = await load(me.id, attempt.id);
    expect(view?.state).toBe("in_progress");
    const q = view!.questions[0];
    expect(q.kind).toBe("unseen");
    if (q.kind !== "unseen" && q.kind !== "comparative") throw new Error("kind");
    expect(q.state).toBe("in_progress");
    expect(q.detail?.try1.text).toContain("FIRST-TRY-TEXT");
    expect(q.detail?.try2?.text).toContain("RETRY-TEXT");
    expect(q.detail?.try1.biggestGap).toBe("GAP-TEXT-9930");
    expect(q.detail?.modelAnswer).toBeNull();
    expect(q.texts.length).toBeGreaterThan(0);
    const model = getAnswer(QID)?.modelAnswer;
    if (model) expect(JSON.stringify(view)).not.toContain(model.slice(0, 40));
  });

  it("final: the model answer appears, because the page shows it", async () => {
    const { me, attempt } = await seededUnseen({ final: true, retried: true });
    const view = await load(me.id, attempt.id);
    expect(view?.state).toBe("finished");
    const q = view!.questions[0];
    if (q.kind !== "unseen" && q.kind !== "comparative") throw new Error("kind");
    expect(q.state).toBe("finished");
    expect(q.detail?.modelAnswer).toBeTruthy();
  });

  it("another student's attempt id and a malformed id are both null", async () => {
    const { attempt } = await seededUnseen({ final: true });
    const other = await seedUser(env.db);
    expect(await load(other.id, attempt.id)).toBeNull();
    expect(await load(other.id, "not-a-uuid")).toBeNull();
    expect(await load(other.id, "00000000-0000-4000-8000-000000000000")).toBeNull();
  });
});

describe("multiple-choice and short answer", () => {
  it("a wrong MC option shows its explanation only when the unit's explanations are complete", async () => {
    env = await setupTestEnv();
    const me = await seedUser(env.db);
    const complete = UNITS.find((u) => u.explanationsComplete && u.questions.some((q) => q.type === "mc" && Object.keys(getAnswer(q.id)?.wrongExplanations ?? {}).length > 0));
    expect(complete, "a unit with complete explanations").toBeTruthy();
    const mc = complete!.questions.find((q) => q.type === "mc" && Object.keys(getAnswer(q.id)?.wrongExplanations ?? {}).length > 0)!;
    const wrong = Object.keys(getAnswer(mc.id)!.wrongExplanations!)[0];
    const attempt = await seedAttempt(env.db, me.id, { unitId: complete!.id, questionIds: [mc.id], completedAt: new Date() });
    await seedResult(env.db, { attemptId: attempt.id, userId: me.id }, { unitId: complete!.id, questionId: mc.id, answer: wrong, marksAwarded: 0, maxMarks: 1, gradedBy: "auto" });
    const view = await load(me.id, attempt.id);
    const q = view!.questions[0];
    expect(q.kind).toBe("mc");
    if (q.kind !== "mc") throw new Error("kind");
    expect(q.answer).toBe(wrong);
    expect(q.whyWrong).toBe(getAnswer(mc.id)!.wrongExplanations![wrong]);
    expect(q.state).toBe("finished");

    const incomplete = UNITS.find((u) => !u.explanationsComplete && u.questions.some((x) => x.type === "mc"));
    if (!incomplete) return; // every shipped MC unit is complete: nothing to compare
    const mc2 = incomplete!.questions.find((x) => x.type === "mc")!;
    const a2 = await seedAttempt(env.db, me.id, { unitId: incomplete!.id, questionIds: [mc2.id], completedAt: new Date() });
    await seedResult(env.db, { attemptId: a2.id, userId: me.id }, { unitId: incomplete!.id, questionId: mc2.id, answer: "whatever", marksAwarded: 0, maxMarks: 1, gradedBy: "auto" });
    const v2 = await load(me.id, a2.id);
    const q2 = v2!.questions[0];
    if (q2.kind !== "mc") throw new Error("kind");
    expect(q2.whyWrong).toBeNull();
  });

  it("a question with nothing submitted is not_started and carries no answer", async () => {
    env = await setupTestEnv();
    const me = await seedUser(env.db);
    const unit = UNITS.find((u) => u.questions.some((q) => q.type === "short"))!;
    const q = unit.questions.find((x) => x.type === "short")!;
    const attempt = await seedAttempt(env.db, me.id, { unitId: unit.id, questionIds: [q.id] });
    const view = await load(me.id, attempt.id);
    const only = view!.questions[0];
    expect(only.state).toBe("not_started");
    if (only.kind !== "short") throw new Error("kind");
    expect(only.answer).toBeNull();
    expect(only.marks).toBeNull();
    expect(view!.state).toBe("in_progress");
  });
});

describe("the view has no field for the answer key or the marking side", () => {
  it("a question's view exposes prompt, formula, source, diagram alt and marks only", async () => {
    env = await setupTestEnv();
    const me = await seedUser(env.db);
    const unit = UNITS.find((u) => u.questions.some((q) => q.type === "short"))!;
    const q = unit.questions.find((x) => x.type === "short")!;
    const attempt = await seedAttempt(env.db, me.id, { unitId: unit.id, questionIds: [q.id], completedAt: new Date() });
    await seedResult(env.db, { attemptId: attempt.id, userId: me.id }, { unitId: unit.id, questionId: q.id, answer: "my answer", marksAwarded: 1, maxMarks: 2, gradedBy: "llm", feedback: "ok" });
    const view = await load(me.id, attempt.id);
    const json = JSON.stringify(view);
    for (const forbidden of ["rubric", "modelAnswer", "markingNotes", "conceptTags", "concepts\":"]) expect(json).not.toContain(forbidden);
    const key = getAnswer(q.id);
    if (key?.modelAnswer) expect(json).not.toContain(key.modelAnswer.slice(0, 30));
  });
});
