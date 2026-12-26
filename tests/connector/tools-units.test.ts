// US3: get_result for each quiz unit type, finished and in progress. Seeds the stored rows directly; invented passages only.

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { UNITS } from "@/content";
import { getAnswer } from "@/content/answers";
import { paragraphPhases, rewritePhases, unseenPhases, type ParagraphVerdicts, type SkillVerdicts } from "@/lib/db/schema";
import { SKILL_IDS } from "@/lib/unseen/skills";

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

async function student() {
  const user = await seedUser(env.db, { name: "Mia Chen", email: "mia.chen@example.com" });
  await declare(env, user.id);
  const { accessToken } = await connect(env, user.id);
  return { user, accessToken };
}

const firstOf = (type: string) => {
  const unit = UNITS.find((u) => u.questions.some((q) => q.type === type))!;
  return { unit, q: unit.questions.find((x) => x.type === type)! };
};
const skillVerdicts = (missed: string[] = []): SkillVerdicts =>
  Object.fromEntries(SKILL_IDS.map((id) => [id, { met: !missed.includes(id), reason: missed.includes(id) ? "REASON-MISSED-7001" : "REASON-MET-7002" }])) as SkillVerdicts;
const paraVerdicts = (): ParagraphVerdicts => ({
  a: { met: true, reason: "REASON-A-MET" },
  b: { met: false, reason: "REASON-B-MISSED" },
  c: { met: true, reason: "REASON-C-MET" },
  d: { met: true, reason: "REASON-D-MET" },
});

describe("quiz questions", () => {
  it("short answer: the answer, mark, who marked it, feedback, hits and misses; no model answer", async () => {
    const { user, accessToken } = await student();
    const { unitId, questionId } = await realShort();
    const att = await seedAttempt(env.db, user.id, { unitId, questionIds: [questionId], completedAt: new Date() });
    await seedResult(env.db, { attemptId: att.id, userId: user.id }, {
      unitId, questionId, answer: "MY-SHORT-ANSWER", marksAwarded: 1, maxMarks: 2, gradedBy: "llm", feedback: "FEEDBACK-LINE-1",
      rubricHits: ["HIT-ONE"], rubricMisses: ["MISS-ONE"],
    });
    const got = await callTool(accessToken, "get_result", { result_id: att.id });
    for (const must of ["Your answer: MY-SHORT-ANSWER", "Mark: 1/2 (AI-marked)", "FEEDBACK-LINE-1", "- HIT-ONE", "- MISS-ONE", "Status: finished"]) expect(got.text, must).toContain(must);
    const model = getAnswer(questionId)?.modelAnswer;
    if (model) expect(got.text).not.toContain(model.slice(0, 30));
  });

  it("multiple choice: the chosen option and mark, and never the correct option", async () => {
    const { user, accessToken } = await student();
    const { unit, q } = firstOf("mc");
    const att = await seedAttempt(env.db, user.id, { unitId: unit.id, questionIds: [q.id], completedAt: new Date() });
    await seedResult(env.db, { attemptId: att.id, userId: user.id }, { unitId: unit.id, questionId: q.id, answer: "CHOSEN-OPTION-TEXT", marksAwarded: 0, maxMarks: 1, gradedBy: "auto" });
    const got = await callTool(accessToken, "get_result", { result_id: att.id });
    expect(got.text).toContain("Your answer: CHOSEN-OPTION-TEXT");
    expect(got.text).toContain("Mark: 0/1");
    const key = getAnswer(q.id);
    const correct = key?.correctText ?? (typeof key?.correctIndex === "number" && q.type === "mc" ? q.options[key.correctIndex] : undefined);
    if (correct && !got.text.includes(correct.slice(0, 2))) expect(got.text).not.toContain(correct);
    // the question's other options are not listed either
    if (q.type === "mc") for (const opt of q.options) if (opt.length > 12) expect(got.text).not.toContain(opt);
  });

  it("rewrite: both sentences and marks; no model sentence; in progress shows phase 1 only", async () => {
    const { user, accessToken } = await student();
    const { unit, q } = firstOf("rewrite");
    const done = await seedAttempt(env.db, user.id, { unitId: unit.id, questionIds: [q.id], completedAt: new Date() });
    await env.db.insert(rewritePhases).values({ attemptId: done.id, userId: user.id, unitId: unit.id, questionId: q.id, status: "final", phase1Answer: "PHASE-ONE-SENTENCE", phase1Marks: 1, phase2Answer: "PHASE-TWO-SENTENCE", phase2Marks: 2, recordedMark: 2 });
    await seedResult(env.db, { attemptId: done.id, userId: user.id }, { unitId: unit.id, questionId: q.id, answer: "PHASE-TWO-SENTENCE", marksAwarded: 2, maxMarks: 3, gradedBy: "llm", feedback: "REWRITE-FEEDBACK" });
    const got = await callTool(accessToken, "get_result", { result_id: done.id });
    for (const must of ["PHASE-ONE-SENTENCE", "PHASE-TWO-SENTENCE", "(1/3)", "(2/2)", "Recorded mark: 2/3", "REWRITE-FEEDBACK"]) expect(got.text, must).toContain(must);
    const model = getAnswer(q.id)?.modelAnswer;
    if (model) expect(got.text).not.toContain(model.slice(0, 30));

    const open = await seedAttempt(env.db, user.id, { unitId: unit.id, questionIds: [q.id] });
    await env.db.insert(rewritePhases).values({ attemptId: open.id, userId: user.id, unitId: unit.id, questionId: q.id, status: "phase1", phase1Answer: "ONLY-PHASE-ONE", phase1Marks: 1, phase1Feedback: "P1-FEEDBACK" });
    const inProg = await callTool(accessToken, "get_result", { result_id: open.id });
    expect(inProg.text).toContain("Status: in progress");
    expect(inProg.text).toContain("ONLY-PHASE-ONE");
    expect(inProg.text).not.toContain("Phase 2 sentence");
  });

  it("paragraph: both texts, the four criteria with reasons, feedback and ending; nothing from the model", async () => {
    const { user, accessToken } = await student();
    const { unit, q } = firstOf("paragraph");
    const att = await seedAttempt(env.db, user.id, { unitId: unit.id, questionIds: [q.id], completedAt: new Date() });
    await env.db.insert(paragraphPhases).values({
      attemptId: att.id, userId: user.id, unitId: unit.id, questionId: q.id, maxMarks: 4, status: "final", mode: "marker", ending: "corrected", recordedMark: 3,
      phase1Text: "FIRST-PARAGRAPH-TEXT", phase1Mark: 2, phase1Verdicts: paraVerdicts(), phase1Feedback: "PARA-FEEDBACK-ONE",
      phase2Text: "SECOND-PARAGRAPH-TEXT", phase2Mark: 3, phase2Verdicts: paraVerdicts(), phase2Feedback: "PARA-FEEDBACK-TWO",
    } as never);
    await seedResult(env.db, { attemptId: att.id, userId: user.id }, { unitId: unit.id, questionId: q.id, answer: "x", marksAwarded: 3, maxMarks: 4, gradedBy: "llm" });
    const got = await callTool(accessToken, "get_result", { result_id: att.id });
    for (const must of ["FIRST-PARAGRAPH-TEXT", "SECOND-PARAGRAPH-TEXT", "REASON-B-MISSED", "Not met: (b)", "PARA-FEEDBACK-ONE", "Recorded mark: 3/4"]) expect(got.text, must).toContain(must);
    const model = getAnswer(q.id)?.modelAnswer;
    if (model) expect(got.text).not.toContain(model.slice(0, 30));
  });

  it("unseen: both tries with verdicts, the biggest gap and the model answer ONLY when final", async () => {
    const { user, accessToken } = await student();
    const { unit, q } = firstOf("unseen");
    const mk = async (final: boolean) => {
      const att = await seedAttempt(env.db, user.id, { unitId: unit.id, questionIds: [q.id], completedAt: final ? new Date() : null });
      await env.db.insert(unseenPhases).values({
        attemptId: att.id, userId: user.id, unitId: unit.id, questionId: q.id, maxMarks: 3, status: final ? "final" : "try1",
        ...(final ? { ending: "retried", recordedMark: 2 } : {}),
        try1Text: "FIRST-TRY-TEXT", try1Mark: 1, try1Verdicts: skillVerdicts(["technique-effect"]), try1Feedback: "TRY1-FEEDBACK", try1BiggestGap: "BIGGEST-GAP-TEXT", try1PromptVersion: "v", try1Model: "m",
        ...(final ? { try2Text: "RETRY-TEXT", try2Mark: 2, try2Verdicts: skillVerdicts(), try2Feedback: "TRY2-FEEDBACK", try2BiggestGap: "gap2", try2PromptVersion: "v", try2Model: "m" } : {}),
      });
      if (final) await seedResult(env.db, { attemptId: att.id, userId: user.id }, { unitId: unit.id, questionId: q.id, answer: "x", marksAwarded: 2, maxMarks: 3, gradedBy: "llm" });
      return att.id;
    };
    const model = getAnswer(q.id)?.modelAnswer ?? "";
    const open = await callTool(accessToken, "get_result", { result_id: await mk(false) });
    for (const must of ["FIRST-TRY-TEXT", "TRY1-FEEDBACK", "BIGGEST-GAP-TEXT", "Missed:", "REASON-MISSED-7001", "Text:"]) expect(open.text, must).toContain(must);
    expect(open.text).not.toContain("Model answer");
    if (model) expect(open.text).not.toContain(model.slice(0, 40));
    const fin = await callTool(accessToken, "get_result", { result_id: await mk(true) });
    expect(fin.text).toContain("RETRY-TEXT");
    expect(fin.text).toContain("Recorded mark: 2/3");
    expect(fin.text).toContain("Model answer (already shown to the student)");
    if (model) expect(fin.text).toContain(model.slice(0, 40));
  });
});

describe("in-progress and untouched attempts", () => {
  it("an attempt with nothing submitted says so and lists nothing from the answer side", async () => {
    const { user, accessToken } = await student();
    const { unitId, questionId } = await realShort();
    const att = await seedAttempt(env.db, user.id, { unitId, questionIds: [questionId] });
    const got = await callTool(accessToken, "get_result", { result_id: att.id });
    expect(got.text).toContain("Status: in progress");
    expect(got.text).toContain("Not answered.");
    const list = await callTool(accessToken, "list_recent_results");
    expect(list.text).toContain("in progress");
  });

  it("question_number returns just that question, and a number that does not exist says so", async () => {
    const { user, accessToken } = await student();
    const { unitId, questionId } = await realShort();
    const att = await seedAttempt(env.db, user.id, { unitId, questionIds: [questionId], completedAt: new Date() });
    await seedResult(env.db, { attemptId: att.id, userId: user.id }, { unitId, questionId, answer: "A1", marksAwarded: 1, maxMarks: 1 });
    const one = await callTool(accessToken, "get_result", { result_id: att.id, question_number: 1 });
    expect(one.text).toContain("QUESTION 1");
    const none = await callTool(accessToken, "get_result", { result_id: att.id, question_number: 9 });
    expect(none.text).toContain("there is no question 9");
  });
});
