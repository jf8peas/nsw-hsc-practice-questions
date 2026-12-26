// The guidance and tool descriptions carry the tutoring rules (spec 014 FR-021; spec 015 FR-021 to FR-025b).

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { SERVER_INSTRUCTIONS } from "@/lib/connector/instructions";

import { setupTestEnv, type TestEnv } from "../helpers/env";
import { seedUser } from "../helpers/fixtures";
import { connect, declare, listTools, mcpRequest, rpcOf } from "../helpers/connector";

let env: TestEnv;
beforeEach(async () => {
  env = await setupTestEnv();
});
afterEach(async () => {
  await env.close();
});

describe("the tutoring guidance", () => {
  const T = SERVER_INSTRUCTIONS;
  const words = T.trim().split(/\s+/).length;

  it("sets out the learning chat (FR-021): teach one idea briefly with an example, check, one practice question at a time, hint first, adjust, continue, summarise", () => {
    expect(T).toMatch(/Run a learning chat/);
    expect(T).toMatch(/Teach one idea briefly, with one example/);
    expect(T).toMatch(/Ask one question to check they understood before any practice/);
    expect(T).toMatch(/Ask new practice questions one at a time and wait for each answer/);
    expect(T).toMatch(/give a hint and let them try again before you explain/);
    expect(T).toMatch(/harder after correct answers, and easier \(or re-teach\) after repeated wrong ones/);
    expect(T).toMatch(/Continue until the student stops, then sum up what went well and what to work on/);
  });

  it("starts from the tools, uses the reviewed summary, names the ideas that cost marks and offers another, and handles full marks (FR-022, scenarios 3.1 and 3.2)", () => {
    expect(T).toMatch(/Read first\. For a concept, call get_concept and teach from its reviewed summary if it has one/);
    expect(T).toMatch(/For a result, call get_result, name the ideas that cost marks, begin with the one that cost the most, and offer another/);
    expect(T).toMatch(/If no marks were lost, say so and offer harder practice on the same unit/);
    expect(T).toMatch(/Stay within the 2027 NSW HSC syllabus and the unit concerned/);
  });

  it("practice questions are new, never repeats, never presented as real exam questions (FR-023)", () => {
    expect(T).toMatch(/Practice questions must be new/);
    expect(T).toMatch(/Never repeat a question from their results \(they come back in retests\)/);
    expect(T).toMatch(/never present one as a real HSC or school exam question/);
  });

  it("says its view of an answer is not an app mark and clears nothing, and that the app does not check practice (FR-024, FR-025a)", () => {
    expect(T).toMatch(/The app does not check practice questions or answers/);
    expect(T).toMatch(/Your view of an answer is not an app mark/);
    expect(T).toMatch(/practice here does not clear a concept or change a mark/);
    expect(T).toMatch(/they take a quiz in the app/);
  });

  it("tells Claude to work each practice question through itself and to correct itself openly (FR-025a)", () => {
    expect(T).toMatch(/Work each one through yourself before judging an answer/);
    expect(T).toMatch(/If you were wrong, say so openly/);
  });

  it("tells Claude not to invent economic figures or quotations from set texts (FR-025b)", () => {
    expect(T).toMatch(/Do not invent economic figures or quotations from set texts/);
    expect(T).toMatch(/Use ones in their results or the reviewed summary, or tell them to check/);
  });

  it("keeps every spec 014 rule (FR-025): never write the student's work, do not hand over answers, tool data only, own data only, short voice turns", () => {
    expect(T).toMatch(/Never write or rewrite the student's essay, paragraph or sentence/);
    expect(T).toMatch(/In writing units they write it or say it aloud/);
    expect(T).toMatch(/Do not hand over answers to questions in their results/);
    expect(T).toMatch(/model answer the app already showed them is in the result; still prefer questions/);
    expect(T).toMatch(/Use only what the tools return about the student/);
    expect(T).toMatch(/Do not guess marks, feedback or concepts/);
    expect(T).toMatch(/say so plainly and say what to do/);
    expect(T).toMatch(/Only this student's data is available/);
    expect(T).toMatch(/In voice mode keep turns short, with one question at a time/);
    expect(T).toMatch(/working on paper and saying the result/);
  });

  it("stays short enough for voice, and does NOT hold the 'cannot use the connector' instruction (it is in each prompt, because Claude only gets this text through the connector)", () => {
    expect(words).toBeLessThanOrEqual(450);
    expect(T).not.toMatch(/cannot use the .* connector/i);
    expect(T).not.toMatch(/switch it on/i);
  });

  it("is delivered with initialize, holds no student data, and the tools carry their contract descriptions", async () => {
    const user = await seedUser(env.db, { name: "Nia Park", email: "nia.park@example.com" });
    await declare(env, user.id);
    const { accessToken } = await connect(env, user.id);
    const { POST } = await import("@/app/api/mcp/route");
    const res = await POST(mcpRequest(accessToken, { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "t", version: "1" } } }));
    const result = (await rpcOf(res)).result as { instructions: string; serverInfo: { name: string } };
    expect(result.instructions).toBe(SERVER_INSTRUCTIONS);
    expect(result.serverInfo.name).toBe("nsw-hsc-practice");
    expect(result.instructions).not.toMatch(/Nia|nia\.park/);

    const { msg } = await listTools(accessToken);
    const tools = (msg!.result as { tools: Array<{ name: string; description: string; inputSchema: { properties: Record<string, unknown> } }> }).tools;
    const byName = Object.fromEntries(tools.map((t) => [t.name, t]));
    expect(byName.list_recent_results.description).toContain("Use it first to find the result the student means");
    expect(byName.get_result.description).toContain("A model answer or model essay is included only if the app already shows it");
    expect(byName.get_things_to_know.description).toContain("concept progress");
    expect(byName.get_things_to_know.description).toContain("Each concept shows a concept_id; pass it with its unit_id to get_concept to teach it.");
    expect(byName.get_concept.description).toContain("as the unit page shows it to them");
    expect(byName.get_concept.description).toContain("It does not say which questions the concept appears in.");
    expect(Object.keys(byName.get_concept.inputSchema.properties).sort()).toEqual(["concept_id", "unit_id"]);
    expect(Object.keys(byName.get_result.inputSchema.properties).sort()).toEqual(["question_number", "result_id"]);
    expect(Object.keys(byName.list_recent_results.inputSchema.properties).sort()).toEqual(["cursor", "limit", "unit_id"]);
  });
});
