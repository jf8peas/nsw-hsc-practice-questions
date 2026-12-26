// US1: an essay flows through the real essay routes (marker stubbed), then Claude reads it through the connector.
// Invented passages only (spec 011). The marker's own reasons are the stub's tokens.

import { afterEach, describe, expect, it, vi } from "vitest";

import { E1 as ECON_1, essayOfWords as econWords, gradeEssay, goodScaffold, restoreEssayEnv, saveEssayDraft, setupEssayEnv, startEssay, startToWriting, saveScaffold, MODEL_WORD as ECON_MODEL, NOTES as ECON_NOTES, SCHOOL, type EssayEnv } from "../helpers/essay";
import {
  E1 as ENG_1,
  INVENTED_QUOTE_FAKE,
  INVENTED_QUOTE_NEAR,
  INVENTED_QUOTE_OK,
  MODEL_WORD as ENG_MODEL,
  NOTES as ENG_NOTES,
  essayOfWords as engWords,
  goodEnglishScaffold,
  gradeEnglish,
  restoreEnglishEnv,
  saveEnglishDraft,
  saveEnglishScaffold,
  setupEnglishEnv,
  startEnglish,
  startEnglishToWriting,
  type EnglishEnv,
} from "../helpers/english-essay";
import { signedInStudent } from "../helpers/routes";
import { callTool, connect, declare } from "../helpers/connector";

vi.mock("next/navigation", async (importOriginal) => ({ ...(await importOriginal<typeof import("next/navigation")>()), notFound: () => { throw new Error("NEXT_NOT_FOUND"); } }));

let env: EssayEnv | EnglishEnv | undefined;
afterEach(async () => {
  restoreEssayEnv();
  restoreEnglishEnv();
  vi.restoreAllMocks();
  await env?.close();
  env = undefined;
});

describe("an Economics essay", () => {
  it("finished: the list names it, and get_result returns plan, essay, mark, criteria, lift points, flagged figures, gaps and the model essay", async () => {
    env = await setupEssayEnv();
    const user = await signedInStudent(env, { name: "Priya Nair", email: "priya@example.com" });
    await declare(env, user.id);
    const a = await startToWriting(ECON_1);
    const essay = `MY-OWN-ESSAY-TEXT ${econWords(690, "[mark:15]")}`;
    expect((await gradeEssay(a, ECON_1, essay)).status).toBe(200);
    const { accessToken } = await connect(env, user.id);

    const list = await callTool(accessToken, "list_recent_results");
    expect(list.text).toContain("Recent results for Priya (newest first)");
    const { getUnit } = await import("@/content");
    expect(list.text).toContain(getUnit("y12-economics-essay-writing")!.title);
    expect(list.text).toContain("15/20");
    expect(list.text).toContain("finished");
    expect(list.text).toContain(`result_id: ${a.attemptId}`);
    expect(list.text).toMatch(/Question: ".+"/);

    const got = await callTool(accessToken, "get_result", { result_id: a.attemptId });
    expect(got.isError).toBe(false);
    for (const must of ["Mark: 15/20", "Criteria:", "Understanding:", "MARKER-REASON-2210", "MARKER-BANDREASON-6631", "MARKER-LIFT-ONE-1182", "MARKER-GAP-7710", "MY-OWN-ESSAY-TEXT", "The student's plan", "Globalisation has strongly lifted China's growth.", ECON_MODEL]) {
      expect(got.text, must).toContain(must);
    }
    // the marking side never reaches Claude
    for (const secret of [ECON_NOTES, SCHOOL, "NOTES-TOKEN", "SCHOOL-TOKEN", "china-wto", "skill-judgement", "conceptsUsedWell"]) expect(got.text, secret).not.toContain(secret);
    expect(got.text).not.toContain("example.com");
  });

  it("not finished: the question, the plan and the draft only: no mark and no model essay", async () => {
    env = await setupEssayEnv();
    const user = await signedInStudent(env);
    await declare(env, user.id);
    const a = await startEssay(ECON_1);
    expect((await saveScaffold(a, ECON_1, "start", goodScaffold())).status).toBe(200);
    await saveEssayDraft(a, ECON_1, "HALF-WRITTEN-DRAFT-TEXT");
    const { accessToken } = await connect(env, user.id);

    const list = await callTool(accessToken, "list_recent_results");
    expect(list.text).toContain("in progress");
    const got = await callTool(accessToken, "get_result", { result_id: a.attemptId });
    expect(got.text).toContain("Status: in progress");
    expect(got.text).toContain("HALF-WRITTEN-DRAFT-TEXT");
    expect(got.text).toContain("The student's plan");
    expect(got.text).not.toContain(ECON_MODEL);
    expect(got.text).not.toMatch(/Mark: \d+\/20/);
    expect(got.text).not.toContain("MARKER-");
    expect(got.text).not.toContain(ECON_NOTES);
  });

  it("an attempt still at the plan shows the plan so far and nothing else", async () => {
    env = await setupEssayEnv();
    const user = await signedInStudent(env);
    await declare(env, user.id);
    const a = await startEssay(ECON_1);
    await saveScaffold(a, ECON_1, "save", goodScaffold());
    const { accessToken } = await connect(env, user.id);
    const got = await callTool(accessToken, "get_result", { result_id: a.attemptId });
    expect(got.isError).toBe(false);
    expect(got.text).toContain("Trade expanded after WTO entry in 2001");
    expect(got.text).not.toContain(ECON_MODEL);
  });
});

describe("an English essay", () => {
  it("finished: quote flags (near and not found), the mark and the model essay; an accurate quotation is not listed", async () => {
    env = await setupEnglishEnv();
    const user = await signedInStudent(env, { name: "Sam Lee", email: "sam.lee@example.com" });
    await declare(env, user.id);
    const a = await startEnglishToWriting();
    const essay = `${engWords(880, "[mark:14]")} "${INVENTED_QUOTE_OK}" and "${INVENTED_QUOTE_NEAR}" and "${INVENTED_QUOTE_FAKE}"`;
    expect((await gradeEnglish(a, ENG_1, essay)).status).toBe(200);
    const { accessToken } = await connect(env, user.id);

    const got = await callTool(accessToken, "get_result", { result_id: a.attemptId });
    expect(got.isError).toBe(false);
    expect(got.text).toContain("Mark: 13/20");
    expect(got.text).toContain("Quote checks:");
    expect(got.text).toContain("The lantern trembled in the salt wind"); // the near match's exact correction, as the page shows it
    expect(got.text).toContain(INVENTED_QUOTE_FAKE);
    expect(got.text).toContain("was not found in the play");
    expect(got.text).not.toContain(`"${INVENTED_QUOTE_OK}" is close`);
    expect(got.text).toContain(ENG_MODEL);
    for (const secret of [ENG_NOTES, "ENOTES-TOKEN", "markingNotes", "referenceTextHash", "usedWell", "rawMark"]) expect(got.text, secret).not.toContain(secret);
    expect(got.text).not.toContain("sam.lee@example.com");
  });

  it("not finished: plan and draft only, no model essay, no marking field", async () => {
    env = await setupEnglishEnv();
    const user = await signedInStudent(env);
    await declare(env, user.id);
    const a = await startEnglish(ENG_1);
    await saveEnglishScaffold(a, ENG_1, "start", goodEnglishScaffold());
    await saveEnglishDraft(a, ENG_1, "MY OWN UNFINISHED DRAFT");
    const { accessToken } = await connect(env, user.id);
    const got = await callTool(accessToken, "get_result", { result_id: a.attemptId });
    expect(got.text).toContain("MY OWN UNFINISHED DRAFT");
    expect(got.text).toContain("Thesis:");
    expect(got.text).not.toContain(ENG_MODEL);
    expect(got.text).not.toMatch(/Mark: \d+\/20/);
    const list = await callTool(accessToken, "list_recent_results");
    expect(list.text).toContain("in progress");
  });
});
