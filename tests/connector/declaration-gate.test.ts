// FR-001 to FR-003, FR-029: no declaration, no data, at the door and on every call, failing closed.

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { connectorCodes } from "@/lib/db/schema";

import { asSessionUser, setupTestEnv, type TestEnv } from "../helpers/env";
import { seedAttempt, seedResult, seedUser } from "../helpers/fixtures";
import { authorizeFields, callTool, connect, consentRequest, declare, pkce, realShort, registerClient } from "../helpers/connector";

let env: TestEnv;
beforeEach(async () => {
  env = await setupTestEnv();
});
afterEach(async () => {
  await env.close();
});

const NOT_ADULT = "This connector is for students who are 18 or over.";
const UNREACHABLE = "cannot be reached right now";
const NO_CONNECTION = "no longer active";
const TOOLS: Array<[string, Record<string, unknown>]> = [
  ["list_recent_results", {}],
  ["get_result", { result_id: "00000000-0000-4000-8000-000000000000" }],
  ["get_things_to_know", {}],
  ["get_concept", { unit_id: "y11-physics-preliminary", concept_id: "y11-physics-preliminary.c-anything" }],
];

async function seeded() {
  const user = await seedUser(env.db, { name: "Sam Student", email: "sam.student@example.com" });
  await declare(env, user.id);
  const { unitId, questionId } = await realShort();
  const attempt = await seedAttempt(env.db, user.id, { unitId, questionIds: [questionId], completedAt: new Date() });
  await seedResult(env.db, { attemptId: attempt.id, userId: user.id }, { unitId, questionId, answer: "SECRET-ANSWER-TEXT", marksAwarded: 1, maxMarks: 1 });
  const conn = await connect(env, user.id);
  return { user, attempt, ...conn };
}

describe("the consent route", () => {
  it("issues no code to an undeclared student, and sends them back to the approval page", async () => {
    const user = await seedUser(env.db);
    env.signedInAs(asSessionUser(user));
    const clientId = await registerClient();
    const { POST } = await import("@/app/api/oauth/consent/route");
    const res = await POST(consentRequest({ ...authorizeFields(clientId, pkce().challenge), decision: "allow" }));
    expect(res.status).toBe(303);
    expect(res.headers.get("location")?.startsWith("/oauth/authorize?")).toBe(true);
    expect(await env.db.select().from(connectorCodes)).toHaveLength(0);
  });

  it("issues no code when the declaration cannot be read", async () => {
    const user = await seedUser(env.db);
    await declare(env, user.id);
    env.signedInAs(asSessionUser(user));
    const clientId = await registerClient();
    const { POST } = await import("@/app/api/oauth/consent/route");
    // let the session and rate-limit lookups through, then lose the database before the declaration read
    env.resetCalls();
    env.failAfterCalls(1);
    const res = await POST(consentRequest({ ...authorizeFields(clientId, pkce().challenge), decision: "allow" }));
    env.databaseUp();
    expect(res.status).toBe(303);
    expect(res.headers.get("location")?.startsWith("/oauth/authorize?")).toBe(true);
    expect(await env.db.select().from(connectorCodes)).toHaveLength(0);
  });
});

describe("every tool call", () => {
  it("works for a declared, connected student", async () => {
    const s = await seeded();
    for (const [name, args] of TOOLS.slice(0, 1).concat(TOOLS.slice(2))) {
      const r = await callTool(s.accessToken, name, args);
      expect(r.isError, name).toBe(false);
    }
  });

  it("returns no data the moment the student withdraws, and again after re-declaring without reconnecting", async () => {
    const s = await seeded();
    expect((await callTool(s.accessToken, "list_recent_results")).text).toContain("result_id");
    await declare(env, s.user.id, false); // withdrawn on the account page
    for (const [name, args] of TOOLS) {
      const r = await callTool(s.accessToken, name, args);
      expect(r.isError, name).toBe(true);
      expect(r.text, name).toContain(NOT_ADULT);
      expect(r.text).not.toContain("result_id");
      expect(r.text).not.toContain("SECRET-ANSWER-TEXT");
    }
    await declare(env, s.user.id, true);
    expect((await callTool(s.accessToken, "list_recent_results")).isError).toBe(false);
  });

  it("returns no data after the teacher clears the declaration with the README SQL", async () => {
    const s = await seeded();
    await env.testDb.pg.query(`update users set adult_declared_at = null where email = 'sam.student@example.com'`);
    for (const [name, args] of TOOLS) {
      const r = await callTool(s.accessToken, name, args);
      expect(r.isError, name).toBe(true);
      expect(r.text).toContain(NOT_ADULT);
    }
  });

  it("fails closed when the database goes down mid-session, with no data", async () => {
    const s = await seeded();
    env.databaseDown();
    for (const [name, args] of TOOLS) {
      const r = await callTool(s.accessToken, name, args);
      expect(r.isError, name).toBe(true);
      expect(r.text).toContain(UNREACHABLE);
      expect(r.text).not.toContain("result_id");
    }
  });

  it("a connection that was disconnected gets the 'no longer active' reply", async () => {
    const s = await seeded();
    const { deleteAllForUser } = await import("@/lib/db/queries/connector.server");
    await deleteAllForUser(env.db, s.user.id);
    for (const [name, args] of TOOLS) {
      const r = await callTool(s.accessToken, name, args);
      expect(r.isError, name).toBe(true);
      expect(r.text).toContain(NO_CONNECTION);
    }
  });

  it("an error inside a tool returns a generic reply with no student text", async () => {
    const s = await seeded();
    env.state.genericError = true;
    const r = await callTool(s.accessToken, "list_recent_results");
    env.state.genericError = false;
    expect(r.isError).toBe(true);
    expect(r.text).not.toContain("SECRET-ANSWER-TEXT");
  });
});
