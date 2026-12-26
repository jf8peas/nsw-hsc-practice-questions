// SC-005: for every concept to review in the test set, what Claude receives from get_concept matches what the unit page
// shows, with 0 differences. The page's own loaders feed `conceptItems`; the rendered ConceptPanel and the tool are both
// checked against it. Invented text only (spec 011).

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { UNITS, conceptsOf, getUnit } from "@/content";
import { formatDate } from "@/lib/format";
import type { Unit } from "@/lib/types";

import { E1 as ECON_1, essayOfWords, gradeEssay, restoreEssayEnv, setupEssayEnv, startToWriting, type EssayEnv } from "../helpers/essay";
import { setupTestEnv, type TestEnv } from "../helpers/env";
import { seedAttempt, seedResult, seedUser } from "../helpers/fixtures";
import { signedInStudent } from "../helpers/routes";
import { callTool, connect, declare } from "../helpers/connector";

vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  useRouter: () => ({ refresh: () => {} }),
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
}));

let env: TestEnv | EssayEnv | undefined;
afterEach(async () => {
  restoreEssayEnv();
  vi.restoreAllMocks();
  await env?.close();
  env = undefined;
});

const NOW = new Date("2026-12-20T10:00:00Z");

/** Every concept the unit page lists for this student must equal what get_concept returns for it. */
async function expectParity(db: TestEnv["db"], userId: string, unit: Unit, accessToken: string) {
  const { loadUnitConceptProgress, loadConceptContentViewForPage } = await import("@/lib/db/queries/concepts.server");
  const { conceptItems } = await import("@/lib/student-view/concepts");
  const { gapDetailsFor } = await import("@/lib/student-view/concepts.server");
  const { ConceptPanel } = await import("@/components/ConceptPanel");

  const progress = await loadUnitConceptProgress(userId, unit);
  expect(progress.status).toBe("ok");
  if (progress.status !== "ok") return 0;
  const view = await loadConceptContentViewForPage(progress.data.map((s) => s.conceptId));
  const details = Object.fromEntries(await gapDetailsFor(db, userId, unit));
  const items = conceptItems({ concepts: conceptsOf(unit) }, progress.data, view.status === "ok" ? view.data.content : new Map(), details);
  expect(items.length).toBeGreaterThan(0);
  const html = renderToStaticMarkup(createElement(ConceptPanel, { unit, progress, view, details } as never));

  for (const item of items) {
    const got = (await callTool(accessToken, "get_concept", { unit_id: unit.id, concept_id: item.conceptId })).text;
    // name and description, unit, count, date
    expect(got, item.conceptId).toContain(`Concept: ${item.term ? `${item.term}: ` : ""}${item.description}`);
    expect(got).toContain(`Unit: ${unit.title} (unit_id: ${unit.id})`);
    const needs = `${item.count} more correct answer${item.count === 1 ? "" : "s"}`;
    expect(got).toContain(`needs ${needs} to clear · last missed ${formatDate(item.lastMissedAt)}`);
    expect(html).toContain(`${needs} needed`); // the page says the same count
    // the summary points: on the page if and only if in the reply, in the same order
    if (item.bullets) {
      expect(got).toContain(`Reviewed summary:\n${item.bullets.map((b) => `- ${b}`).join("\n")}`);
      for (const b of item.bullets) expect(html).toContain(b);
    } else {
      expect(got).toContain("Reviewed summary: none yet.");
    }
    // the what-was-missing line: on the page if and only if in the reply
    if (item.detail) {
      expect(got).toContain(`What was missing (from the student's latest essay that listed it): ${item.detail}`);
      expect(html).toContain(item.detail);
    } else {
      expect(got).not.toContain("What was missing");
    }
  }
  return items.length;
}

describe("get_concept matches the unit page (SC-005)", () => {
  it("a plain unit, some concepts with an approved summary and some without", async () => {
    env = await setupTestEnv();
    const unit = UNITS.find((u) => u.conceptsReady && !u.sharesProgressWith?.length && u.flow !== "essay" && u.flow !== "englishEssay" && u.questions.filter((q) => q.type === "short" && (q.concept || q.concepts?.length)).length >= 2)!;
    const user = await seedUser(env.db);
    await declare(env, user.id);
    const att = await seedAttempt(env.db, user.id, { unitId: unit.id, questionIds: [], completedAt: new Date() });
    const qs = unit.questions.filter((q) => q.type === "short" && (q.concept || q.concepts?.length)).slice(0, 3);
    let minute = 0;
    for (const q of qs) await seedResult(env.db, { attemptId: att.id, userId: user.id }, { unitId: unit.id, questionId: q.id, marksAwarded: 0, maxMarks: 2, createdAt: new Date(Date.UTC(2026, 10, 20, 9, minute++)) });
    const { accessToken } = await connect(env, user.id);

    const { loadConceptProgress } = await import("@/lib/db/queries/results.server");
    const states = await loadConceptProgress(env.db, user.id, unit);
    const store = await import("@/lib/concepts/store.server");
    const first = states[0].conceptId;
    const v = await store.insertReplacement(env.db, { conceptId: first, kind: "summary", unitId: unit.id, origin: "first", attemptNo: 1, summaryBullets: ["Parity point one", "Parity point two", "Parity point three"], generatorModel: "m", generatedAt: NOW });
    await store.promote(env.db, first, "summary", v.id, "reviewer", { reviewerModel: "r", reason: null, at: NOW });
    if (states.length > 1) await store.insertReplacement(env.db, { conceptId: states[1].conceptId, kind: "summary", unitId: unit.id, origin: "first", attemptNo: 1, summaryBullets: ["Unapproved one", "Unapproved two", "Unapproved three"], generatorModel: "m", generatedAt: NOW });

    const n = await expectParity(env.db, user.id, unit, accessToken);
    expect(n).toBe(states.length);
  });

  it("a shared-progress unit shows the same shared count in the tool as on its page", async () => {
    env = await setupTestEnv();
    const unseen = getUnit("y12-english-advanced-unseen-texts")!;
    const comparative = getUnit("y12-english-advanced-comparative-texts")!;
    const sharedIds = conceptsOf(unseen).filter((c) => conceptsOf(comparative).some((x) => x.id === c.id)).slice(0, 2).map((c) => c.id);
    const own = conceptsOf(comparative).find((c) => !conceptsOf(unseen).some((x) => x.id === c.id))!;
    const user = await seedUser(env.db);
    await declare(env, user.id);
    const a1 = await seedAttempt(env.db, user.id, { unitId: unseen.id, questionIds: [], completedAt: new Date() });
    const a2 = await seedAttempt(env.db, user.id, { unitId: comparative.id, questionIds: [], completedAt: new Date() });
    // a miss in the unseen unit, a use in the comparative unit, a miss of the comparative unit's own skill
    await seedResult(env.db, { attemptId: a1.id, userId: user.id }, { unitId: unseen.id, questionId: unseen.questions[0].id, marksAwarded: 0, maxMarks: 3, createdAt: new Date(Date.UTC(2026, 10, 20, 9, 1)), conceptOutcomes: sharedIds.map((conceptId) => ({ conceptId, correct: false })) });
    await seedResult(env.db, { attemptId: a2.id, userId: user.id }, { unitId: comparative.id, questionId: comparative.questions[0].id, marksAwarded: 1, maxMarks: 3, createdAt: new Date(Date.UTC(2026, 10, 20, 9, 2)), conceptOutcomes: [{ conceptId: sharedIds[0], correct: true }, { conceptId: own.id, correct: false }] });
    const { accessToken } = await connect(env, user.id);
    expect(await expectParity(env.db, user.id, comparative, accessToken)).toBeGreaterThanOrEqual(2);
    expect(await expectParity(env.db, user.id, unseen, accessToken)).toBeGreaterThanOrEqual(1);
  });

  it("an essay unit with its what-was-missing line", async () => {
    env = await setupEssayEnv();
    const user = await signedInStudent(env);
    await declare(env, user.id);
    const a = await startToWriting(ECON_1);
    expect((await gradeEssay(a, ECON_1, essayOfWords(690, "[mark:15]"))).status).toBe(200);
    const { accessToken } = await connect(env, user.id);
    const n = await expectParity(env.db, user.id, getUnit("y12-economics-essay-writing")!, accessToken);
    expect(n).toBeGreaterThan(0);
  });
});
