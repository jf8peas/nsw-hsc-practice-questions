// Who may see a chat button, and a finish screen's readiness (spec 015 FR-001, FR-005, FR-009; research R3, R10).

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { setupTestEnv, type TestEnv } from "../helpers/env";
import { seedAttempt, seedUser } from "../helpers/fixtures";
import { connect, declare } from "../helpers/connector";

let env: TestEnv;
beforeEach(async () => {
  env = await setupTestEnv();
});
afterEach(async () => {
  await env.close();
});

const load = async () => import("@/lib/connector/chat.server");
const finished = (userId: string) => seedAttempt(env.db, userId, { completedAt: new Date() });

describe("loadChatAccess (FR-005, FR-009)", () => {
  it("is hidden for an undeclared student and when the database cannot be read", async () => {
    const { loadChatAccess } = await load();
    const u = await seedUser(env.db);
    expect(await loadChatAccess(u.id)).toBe("hidden");
    await declare(env, u.id);
    await connect(env, u.id);
    env.databaseDown();
    expect(await loadChatAccess(u.id)).toBe("hidden");
  });

  it("is not_connected for a declared student with no connection, connected with one, and hidden again once the declaration is withdrawn", async () => {
    const { loadChatAccess } = await load();
    const u = await seedUser(env.db);
    await declare(env, u.id);
    expect(await loadChatAccess(u.id)).toBe("not_connected");
    await connect(env, u.id);
    expect(await loadChatAccess(u.id)).toBe("connected");
    await declare(env, u.id, false);
    expect(await loadChatAccess(u.id)).toBe("hidden");
  });

  it("readChatAccess tells an unreadable database apart (the route turns it into a 503)", async () => {
    const { readChatAccess } = await load();
    const u = await seedUser(env.db);
    await declare(env, u.id);
    env.databaseDown();
    expect(await readChatAccess(u.id)).toBe("unavailable");
  });
});

describe("chatReadiness (FR-001)", () => {
  it("is hidden for malformed, unknown and another student's attempt ids, with byte-identical replies", async () => {
    const { chatReadiness } = await load();
    const me = await seedUser(env.db);
    const other = await seedUser(env.db);
    await declare(env, me.id);
    await connect(env, me.id);
    const theirs = await finished(other.id);
    const replies = await Promise.all(["not-a-uuid", "00000000-0000-4000-8000-000000000000", theirs.id].map((id) => chatReadiness(me.id, id)));
    for (const r of replies) expect(r).toEqual({ state: "hidden" });
    expect(new Set(replies.map((r) => JSON.stringify(r))).size).toBe(1);
  });

  it("is hidden for an undeclared student even on their own finished attempt", async () => {
    const { chatReadiness } = await load();
    const u = await seedUser(env.db);
    const a = await finished(u.id);
    expect(await chatReadiness(u.id, a.id)).toEqual({ state: "hidden" });
  });

  it("is pending before the attempt has saved as finished", async () => {
    const { chatReadiness } = await load();
    const u = await seedUser(env.db);
    await declare(env, u.id);
    await connect(env, u.id);
    const open = await seedAttempt(env.db, u.id);
    expect(await chatReadiness(u.id, open.id)).toEqual({ state: "pending" });
  });

  it("is not_connected when finished and Claude is not connected", async () => {
    const { chatReadiness } = await load();
    const u = await seedUser(env.db);
    await declare(env, u.id);
    const a = await finished(u.id);
    const r = await chatReadiness(u.id, a.id);
    if (r === "unavailable" || r.state !== "not_connected") throw new Error("expected not_connected");
    expect(r.prompt).toContain(`result_id ${a.id}`); // the prompt and links come too, so the button can turn into the link
    expect(r.desktopHref.startsWith("claude://claude.ai/new?q=")).toBe(true);
  });

  it("is ready with the prompt and both links when finished and connected", async () => {
    const { chatReadiness } = await load();
    const { CONNECTOR_NAME, FALLBACK_INSTRUCTION } = await import("@/lib/connector/prompt");
    const { getUnit } = await import("@/content");
    const u = await seedUser(env.db);
    await declare(env, u.id);
    await connect(env, u.id);
    const a = await finished(u.id);
    const r = await chatReadiness(u.id, a.id);
    expect(r).not.toBe("unavailable");
    if (r === "unavailable" || r.state !== "ready") throw new Error("expected ready");
    expect(r.prompt).toContain(`"${getUnit(a.unitId)!.title}"`);
    expect(r.prompt).toContain(`result_id ${a.id}`);
    expect(r.prompt).toContain(`Use the ${CONNECTOR_NAME} connector`);
    expect(r.prompt.endsWith(FALLBACK_INSTRUCTION)).toBe(true);
    expect(r.desktopHref.startsWith("claude://claude.ai/new?q=")).toBe(true);
    expect(decodeURIComponent(r.desktopHref.slice("claude://claude.ai/new?q=".length))).toBe(r.prompt);
    expect(r.webHref).toBe("https://claude.ai/new");
  });

  it("is unavailable when the database cannot be read", async () => {
    const { chatReadiness } = await load();
    const u = await seedUser(env.db);
    await declare(env, u.id);
    const a = await finished(u.id);
    env.databaseDown();
    expect(await chatReadiness(u.id, a.id)).toBe("unavailable");
  });
});
