// POST /api/account/claude-chat (spec 015, contracts/chat-buttons.md section 2). Session required; reads only; no model call.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { asSessionUser, setupTestEnv, type TestEnv } from "../helpers/env";
import { seedAttempt, seedUser } from "../helpers/fixtures";
import { connect, declare } from "../helpers/connector";

let env: TestEnv;
const chat = vi.fn(async () => null);
beforeEach(async () => {
  env = await setupTestEnv();
  chat.mockClear();
  // any model call from this route would be a bug: make it fail loudly if it happens
  vi.doMock("@/lib/openrouter.server", () => ({
    llmGradingConfigured: () => true,
    DEFAULT_MODEL: "mock",
    gradeShortAnswer: chat,
    gradeRewrite: chat,
    chatCompletion: chat,
  }));
});
afterEach(async () => {
  vi.doUnmock("@/lib/openrouter.server");
  await env.close();
});

const call = async (body: unknown, raw = false) => {
  const { POST } = await import("@/app/api/account/claude-chat/route");
  return POST(new Request("http://localhost/api/account/claude-chat", { method: "POST", headers: { "content-type": "application/json" }, body: raw ? (body as string) : JSON.stringify(body) }));
};

async function student(opts: { declared?: boolean; connected?: boolean } = {}) {
  const u = await seedUser(env.db);
  if (opts.declared !== false) await declare(env, u.id);
  if (opts.connected) await connect(env, u.id);
  env.signedInAs(asSessionUser(u));
  return u;
}

describe("POST /api/account/claude-chat", () => {
  it("is 401 signed out", async () => {
    await seedUser(env.db);
    env.signedOut();
    expect((await call({})).status).toBe(401);
  });

  it("is 400 when the body is not a JSON object", async () => {
    await student();
    expect((await call("not json", true)).status).toBe(400);
    expect((await call([1, 2])).status).toBe(400);
    expect((await call(null)).status).toBe(400);
  });

  it("with an attempt id gives the readiness, never cached", async () => {
    const u = await student({ connected: true });
    const done = await seedAttempt(env.db, u.id, { completedAt: new Date() });
    const open = await seedAttempt(env.db, u.id);
    const ready = await call({ attemptId: done.id });
    expect(ready.status).toBe(200);
    expect(ready.headers.get("cache-control")).toBe("no-store");
    const body = await ready.json();
    expect(body.state).toBe("ready");
    expect(body.prompt).toContain(`result_id ${done.id}`);
    expect(body.desktopHref).toMatch(/^claude:\/\/claude\.ai\/new\?q=/);
    expect(body.webHref).toBe("https://claude.ai/new");
    expect(await (await call({ attemptId: open.id })).json()).toEqual({ state: "pending" });
  });

  it("gives not_connected when finished and not connected, and the same hidden for undeclared, foreign, unknown and malformed ids", async () => {
    const u = await student({ connected: false });
    const mine = await seedAttempt(env.db, u.id, { completedAt: new Date() });
    const nc = await (await call({ attemptId: mine.id })).json();
    expect(nc.state).toBe("not_connected");
    expect(nc.prompt).toContain(`result_id ${mine.id}`);
    expect(nc.desktopHref.startsWith("claude://claude.ai/new?q=")).toBe(true);

    const other = await seedUser(env.db);
    const theirs = await seedAttempt(env.db, other.id, { completedAt: new Date() });
    const hidden = [theirs.id, "00000000-0000-4000-8000-000000000000", "nope", 42].map((attemptId) => call({ attemptId }));
    const texts = await Promise.all((await Promise.all(hidden)).map((r) => r.text()));
    for (const t of texts) expect(JSON.parse(t)).toEqual({ state: "hidden" });
    expect(new Set(texts).size).toBe(1);

    const undeclared = await student({ declared: false });
    const own = await seedAttempt(env.db, undeclared.id, { completedAt: new Date() });
    expect(await (await call({ attemptId: own.id })).json()).toEqual({ state: "hidden" });
  });

  it("without an attempt id returns only the connection state and nothing else", async () => {
    await student({ connected: true });
    expect(await (await call({})).json()).toEqual({ state: "connected" });
    await student({ connected: false });
    expect(await (await call({})).json()).toEqual({ state: "not_connected" });
    await student({ declared: false });
    expect(await (await call({})).json()).toEqual({ state: "hidden" });
  });

  it("is 503 when the database is down", async () => {
    await student({ connected: true });
    env.databaseDown();
    expect((await call({})).status).toBe(503);
    expect((await call({ attemptId: "00000000-0000-4000-8000-000000000000" })).status).toBe(503);
  });

  it("writes nothing and calls no model", async () => {
    const u = await student({ connected: true });
    const done = await seedAttempt(env.db, u.id, { completedAt: new Date() });
    const { connectorConnections, attempts, results, dailyAiUsage, users } = await import("@/lib/db/schema");
    const counts = () => Promise.all([connectorConnections, attempts, results, dailyAiUsage, users].map(async (t) => (await env.db.select().from(t)).length));
    const before = await counts();
    await call({ attemptId: done.id });
    await call({});
    expect(await counts()).toEqual(before);
    expect(chat).not.toHaveBeenCalled();
  });
});
