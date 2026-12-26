// get_concept (spec 015 FR-014 to FR-018): exactly what the unit page shows this student for one concept to review.
// Invented text only (spec 011). Summaries are seeded through the real store functions; nothing here starts generation.

import { afterEach, describe, expect, it, vi } from "vitest";

import { UNITS, conceptsOf, getUnit } from "@/content";
import { formatDate } from "@/lib/format";

import { E1 as ECON_1, essayOfWords, gradeEssay, restoreEssayEnv, setupEssayEnv, startToWriting, type EssayEnv } from "../helpers/essay";
import { setupTestEnv, type TestEnv } from "../helpers/env";
import { seedAttempt, seedResult, seedUser } from "../helpers/fixtures";
import { signedInStudent } from "../helpers/routes";
import { callTool, connect, declare } from "../helpers/connector";

vi.mock("next/navigation", async (importOriginal) => ({ ...(await importOriginal<typeof import("next/navigation")>()), notFound: () => { throw new Error("NEXT_NOT_FOUND"); } }));

let env: TestEnv | EssayEnv | undefined;
afterEach(async () => {
  restoreEssayEnv();
  vi.restoreAllMocks();
  await env?.close();
  env = undefined;
});

const NOT_ON_LIST = "That concept is not on the student's list of things to review. Call get_things_to_know to see the list.";

/** A student who missed a concept in a plain (not shared-progress) unit. */
async function missed() {
  env = await setupTestEnv();
  const unit = UNITS.find((u) => u.conceptsReady && !u.sharesProgressWith?.length && u.flow !== "essay" && u.flow !== "englishEssay" && u.questions.some((q) => q.type === "short" && (q.concept || q.concepts?.length)))!;
  const q = unit.questions.find((x) => x.type === "short" && (x.concept || x.concepts?.length))!;
  const user = await seedUser(env.db, { name: "Noor Ali", email: "noor.ali@example.com" });
  await declare(env, user.id);
  const att = await seedAttempt(env.db, user.id, { unitId: unit.id, questionIds: [q.id], completedAt: new Date() });
  await seedResult(env.db, { attemptId: att.id, userId: user.id }, { unitId: unit.id, questionId: q.id, answer: "wrong", marksAwarded: 0, maxMarks: 2, gradedBy: "llm" });
  const { accessToken } = await connect(env, user.id);
  const { loadConceptProgress } = await import("@/lib/db/queries/results.server");
  const states = await loadConceptProgress(env.db, user.id, unit);
  expect(states.length).toBeGreaterThan(0);
  const state = states[0];
  const concept = conceptsOf(unit).find((c) => c.id === state.conceptId)!;
  return { unit, q, user, accessToken, state, concept, db: env.db };
}

const NOW = new Date("2026-12-20T10:00:00Z");
async function summaryOf(db: TestEnv["db"], conceptId: string, unitId: string, bullets: string[], opts: { approve: boolean; attemptNo?: 1 | 2 }) {
  const store = await import("@/lib/concepts/store.server");
  const v = await store.insertReplacement(db, { conceptId, kind: "summary", unitId, origin: opts.attemptNo === 2 ? "auto_retry" : "first", attemptNo: opts.attemptNo ?? 1, summaryBullets: bullets, generatorModel: "vendor/secret-generator", generatedAt: NOW });
  if (opts.approve) await store.promote(db, conceptId, "summary", v.id, "reviewer", { reviewerModel: "vendor/secret-reviewer", reason: null, at: NOW });
  return v;
}

describe("get_concept: a concept on the list", () => {
  it("with an approved summary: name, unit with its id, progress, and the summary points, exactly as the page shows", async () => {
    const { unit, accessToken, state, concept, db } = await missed();
    await summaryOf(db, concept.id, unit.id, ["First reviewed point", "Second reviewed point", "Third reviewed point"], { approve: true });
    const r = await callTool(accessToken, "get_concept", { unit_id: unit.id, concept_id: concept.id });
    expect(r.isError).toBe(false);
    expect(r.text).toContain(`Concept: ${concept.term ? `${concept.term}: ` : ""}${concept.description}`);
    expect(r.text).toContain(`Unit: ${unit.title} (unit_id: ${unit.id})`);
    expect(r.text).toContain(`Progress: needs ${state.count} more correct answer${state.count === 1 ? "" : "s"} to clear · last missed ${formatDate(state.lastMissedAt)}`);
    expect(r.text).toContain("Reviewed summary:\n- First reviewed point\n- Second reviewed point\n- Third reviewed point");
    expect(r.text).not.toContain("none yet");
    expect(r.text).not.toContain("What was missing"); // only essay units have that line
  });

  it("with no summary, or only a pending or a failed one: the rest, and 'none yet'; nothing unreviewed is sent or mentioned", async () => {
    const { unit, accessToken, concept, db } = await missed();
    const none = await callTool(accessToken, "get_concept", { unit_id: unit.id, concept_id: concept.id });
    expect(none.text).toContain("Reviewed summary: none yet. Teach from the description above and the syllabus.");
    expect(none.text).toContain(`Concept: `);

    await summaryOf(db, concept.id, unit.id, ["PENDING-BULLET-TEXT", "pending two", "pending three"], { approve: false });
    const pending = await callTool(accessToken, "get_concept", { unit_id: unit.id, concept_id: concept.id });
    expect(pending.text).toContain("none yet");
    expect(pending.text).not.toContain("PENDING-BULLET-TEXT");

    const store = await import("@/lib/concepts/store.server");
    const failed = await summaryOf(db, concept.id, unit.id, ["FAILED-BULLET-TEXT", "failed two", "failed three"], { approve: false, attemptNo: 2 });
    await store.markReviewed(db, failed.id, { status: "failed_review", reviewerModel: "vendor/secret-reviewer", reason: "SECRET-REVIEW-REASON", at: NOW });
    const afterFail = await callTool(accessToken, "get_concept", { unit_id: unit.id, concept_id: concept.id });
    for (const secret of ["FAILED-BULLET-TEXT", "SECRET-REVIEW-REASON", "PENDING-BULLET-TEXT", "secret-reviewer", "secret-generator", "failed", "pending"]) expect(afterFail.text, secret).not.toContain(secret);
  });

  it("a live approved summary stays the answer while a replacement is only pending: the replacement is never shown", async () => {
    const { unit, accessToken, concept, db } = await missed();
    await summaryOf(db, concept.id, unit.id, ["LIVE-APPROVED-POINT", "live two", "live three"], { approve: true });
    await summaryOf(db, concept.id, unit.id, ["REPLACEMENT-NOT-YET-APPROVED", "replacement two", "replacement three"], { approve: false, attemptNo: 2 });
    const r = await callTool(accessToken, "get_concept", { unit_id: unit.id, concept_id: concept.id });
    expect(r.text).toContain("LIVE-APPROVED-POINT");
    expect(r.text).not.toContain("REPLACEMENT-NOT-YET-APPROVED");
  });

  it("an archived unit works as normal (archiving only hides the unit from the home page)", async () => {
    const { unit, user, accessToken, concept, db } = await missed();
    const { unitArchives } = await import("@/lib/db/schema");
    await db.insert(unitArchives).values({ userId: user.id, unitId: unit.id });
    const r = await callTool(accessToken, "get_concept", { unit_id: unit.id, concept_id: concept.id });
    expect(r.text).toContain(`Unit: ${unit.title}`);
  });

  it("never says which questions carry the concept, and never lists the past misses of any other concept", async () => {
    const { unit, q, accessToken, concept } = await missed();
    const r = await callTool(accessToken, "get_concept", { unit_id: unit.id, concept_id: concept.id });
    expect(r.text).not.toContain(q.id);
    expect(r.text).not.toContain(q.prompt.slice(0, 40));
    expect(r.text).not.toMatch(/question|tagged|marks? (lost|awarded)|wrong/i);
    for (const other of conceptsOf(unit).filter((c) => c.id !== concept.id)) expect(r.text).not.toContain(other.id);
  });
});

describe("get_concept: the one 'not on the list' reply (FR-018)", () => {
  it("is byte-identical for a cleared, a never-listed, a removed and an unknown concept, an unknown unit, and a unit with no concepts", async () => {
    env = await setupTestEnv();
    const unit = UNITS.find((u) => u.conceptsReady && !u.sharesProgressWith?.length && u.flow !== "essay" && u.flow !== "englishEssay" && conceptsOf(u).length >= 2)!;
    const [cleared, neverListed] = conceptsOf(unit);
    const user = await seedUser(env.db);
    await declare(env, user.id);
    const att = await seedAttempt(env.db, user.id, { unitId: unit.id, questionIds: [], completedAt: new Date() });
    const at = (m: number) => new Date(Date.UTC(2026, 10, 20, 9, m));
    // one miss, then enough correct uses (conceptOutcomes replay) to clear it
    await seedResult(env.db, { attemptId: att.id, userId: user.id }, { unitId: unit.id, questionId: `${unit.id}.x1`, marksAwarded: 0, maxMarks: 1, createdAt: at(1), conceptOutcomes: [{ conceptId: cleared.id, correct: false }] });
    for (let i = 0; i < 3; i++) await seedResult(env.db, { attemptId: att.id, userId: user.id }, { unitId: unit.id, questionId: `${unit.id}.x${i + 2}`, marksAwarded: 1, maxMarks: 1, createdAt: at(2 + i), conceptOutcomes: [{ conceptId: cleared.id, correct: true }] });
    const { accessToken } = await connect(env, user.id);

    // sanity: it really is cleared (not on the things-to-know list)
    expect((await callTool(accessToken, "get_things_to_know", { unit_id: unit.id })).text).not.toContain(cleared.id);

    const noConcepts = UNITS.find((u) => !u.conceptsReady)!;
    const asks: Array<[string, string]> = [
      [unit.id, cleared.id],
      [unit.id, neverListed.id],
      [unit.id, `${unit.id}.c-removed-from-the-app`],
      [unit.id, "no-such-concept"],
      ["no-such-unit", cleared.id],
      [noConcepts.id, "anything"],
    ];
    const replies = [];
    for (const [unit_id, concept_id] of asks) replies.push(await callTool(accessToken, "get_concept", { unit_id, concept_id }));
    for (const r of replies) {
      expect(r.isError).toBe(false);
      expect(r.text).toBe(NOT_ON_LIST);
    }
    expect(new Set(replies.map((r) => r.text)).size).toBe(1);
  });
});

describe("get_concept: shared progress (spec 009 FR-022)", () => {
  it("in the comparative unit it shows the shared count that a miss in the unseen unit set, for the unit named", async () => {
    env = await setupTestEnv();
    const unseen = getUnit("y12-english-advanced-unseen-texts")!;
    const comparative = getUnit("y12-english-advanced-comparative-texts")!;
    const shared = conceptsOf(unseen).find((c) => conceptsOf(comparative).some((x) => x.id === c.id))!;
    expect(shared).toBeTruthy();
    const user = await seedUser(env.db);
    await declare(env, user.id);
    const att = await seedAttempt(env.db, user.id, { unitId: unseen.id, questionIds: [], completedAt: new Date() });
    await seedResult(env.db, { attemptId: att.id, userId: user.id }, { unitId: unseen.id, questionId: unseen.questions[0].id, marksAwarded: 0, maxMarks: 3, conceptOutcomes: [{ conceptId: shared.id, correct: false }] });
    const { accessToken } = await connect(env, user.id);
    const { loadConceptProgress } = await import("@/lib/db/queries/results.server");
    const pageCount = (await loadConceptProgress(env.db, user.id, comparative)).find((s) => s.conceptId === shared.id)!.count;
    const r = await callTool(accessToken, "get_concept", { unit_id: comparative.id, concept_id: shared.id });
    expect(r.text).toContain(`Unit: ${comparative.title} (unit_id: ${comparative.id})`);
    expect(r.text).toContain(`needs ${pageCount} more correct answer${pageCount === 1 ? "" : "s"}`);
  });
});

describe("get_concept: an essay unit's 'what was missing' line", () => {
  it("is the same sentence the unit page shows", async () => {
    env = await setupEssayEnv();
    const user = await signedInStudent(env);
    await declare(env, user.id);
    const a = await startToWriting(ECON_1);
    expect((await gradeEssay(a, ECON_1, essayOfWords(690, "[mark:15]"))).status).toBe(200);
    const { accessToken } = await connect(env, user.id);
    const unit = getUnit("y12-economics-essay-writing")!;

    const list = (await callTool(accessToken, "get_things_to_know", { unit_id: unit.id })).text;
    const conceptId = list.match(/concept_id: (\S+)/)![1];
    const { gapDetailsFor } = await import("@/lib/student-view/concepts.server");
    const onPage = (await gapDetailsFor(env.db, user.id, unit)).get(conceptId);
    expect(onPage).toContain("MARKER-GAP-7710");

    const r = await callTool(accessToken, "get_concept", { unit_id: unit.id, concept_id: conceptId });
    expect(r.text).toContain(`What was missing (from the student's latest essay that listed it): ${onPage}`);
    // and nothing of the marking side
    for (const secret of ["MARKER-REASON-2210", "MARKER-BANDREASON-6631", "MARKER-LIFT-ONE-1182", "NOTES-TOKEN", "SCHOOL-TOKEN"]) expect(r.text, secret).not.toContain(secret);
  });
});
