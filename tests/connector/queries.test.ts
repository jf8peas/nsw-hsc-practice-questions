import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { connectorCodes, connectorConnections, users } from "@/lib/db/schema";

import { createTestDb, type TestDb } from "../helpers/db";
import { seedAttempt, seedResult, seedUser } from "../helpers/fixtures";

vi.mock("server-only", () => ({}));

let t: TestDb;
let q: typeof import("@/lib/db/queries/connector.server");

beforeAll(async () => {
  t = await createTestDb();
  q = await import("@/lib/db/queries/connector.server");
});
afterAll(async () => {
  await t.close();
});

const code = (userId: string, hash: string, expiresAt = new Date(Date.now() + 60_000)) => ({
  codeHash: hash,
  userId,
  clientId: "c1.x.y",
  redirectUri: "https://claude.ai/api/mcp/auth_callback",
  codeChallenge: "challenge",
  expiresAt,
});

describe("codes", () => {
  it("a code works once, even when two requests race", async () => {
    const u = await seedUser(t.db);
    await q.insertCode(t.db, code(u.id, "h-race"));
    const [a, b] = await Promise.all([q.consumeCode(t.db, "h-race"), q.consumeCode(t.db, "h-race")]);
    expect([a, b].filter(Boolean)).toHaveLength(1);
    expect(await q.consumeCode(t.db, "h-race")).toBeNull();
  });

  it("an expired code is still burned and prunable", async () => {
    const u = await seedUser(t.db);
    await q.insertCode(t.db, code(u.id, "h-old", new Date(Date.now() - 1000)));
    await q.insertCode(t.db, code(u.id, "h-new"));
    expect(await q.pruneExpiredCodes(t.db)).toBe(1);
    const left = await t.db.select().from(connectorCodes).where(eq(connectorCodes.userId, u.id));
    expect(left.map((c) => c.codeHash)).toEqual(["h-new"]);
  });
});

describe("connections", () => {
  it("a new approval REPLACES the student's earlier connections, and no one else's (spec 015 research R13)", async () => {
    const u = await seedUser(t.db);
    const other = await seedUser(t.db);
    const theirs = await q.createConnection(t.db, { userId: other.id, clientId: "c", refreshHash: `other-${other.id}` });
    const first = await q.createConnection(t.db, { userId: u.id, clientId: "c1", refreshHash: `rh-${u.id}-1` });
    expect((await t.db.select().from(connectorConnections).where(eq(connectorConnections.userId, u.id))).map((r) => r.id)).toEqual([first.id]);

    const second = await q.createConnection(t.db, { userId: u.id, clientId: "c2", refreshHash: `rh-${u.id}-2` });
    const rows = await t.db.select().from(connectorConnections).where(eq(connectorConnections.userId, u.id));
    expect(rows.map((r) => r.id)).toEqual([second.id]); // exactly one: the new one
    expect(await q.getConnection(t.db, first.id, u.id)).toBeNull(); // the earlier one is gone, with its refresh token
    expect(await q.rotateRefresh(t.db, `rh-${u.id}-1`, `zz-${u.id}`)).toBeNull();
    expect(await q.getConnection(t.db, theirs.id, other.id)).not.toBeNull(); // another student's connection is untouched
  });

  it("'connected since' is the date of the latest approval", async () => {
    const u = await seedUser(t.db);
    await q.createConnection(t.db, { userId: u.id, clientId: "c", refreshHash: `s1-${u.id}` });
    await new Promise((r) => setTimeout(r, 20));
    const second = await q.createConnection(t.db, { userId: u.id, clientId: "c", refreshHash: `s2-${u.id}` });
    expect((await q.connectionSince(t.db, u.id))?.since.getTime()).toBe(second.createdAt.getTime());
  });

  it("rotateRefresh succeeds once; the old hash is then reuse", async () => {
    const u = await seedUser(t.db);
    const c = await q.createConnection(t.db, { userId: u.id, clientId: "c", refreshHash: `a-${u.id}` });
    const first = await q.rotateRefresh(t.db, `a-${u.id}`, `b-${u.id}`);
    expect(first?.id).toBe(c.id);
    expect(await q.rotateRefresh(t.db, `a-${u.id}`, `z-${u.id}`)).toBeNull();
    expect(await q.deleteConnectionByPreviousHash(t.db, `a-${u.id}`)).toBe(true);
    expect(await q.getConnection(t.db, c.id, u.id)).toBeNull();
  });

  it("getConnection and deleteConnection are scoped to the owner", async () => {
    const a = await seedUser(t.db);
    const b = await seedUser(t.db);
    const c = await q.createConnection(t.db, { userId: a.id, clientId: "c", refreshHash: `own-${a.id}` });
    expect(await q.getConnection(t.db, c.id, b.id)).toBeNull();
    expect(await q.deleteConnection(t.db, c.id, b.id)).toBe(false);
    expect((await q.getConnection(t.db, c.id, a.id))?.id).toBe(c.id);
  });

  it("deleteAllForUser touches only that student, codes included", async () => {
    const a = await seedUser(t.db);
    const b = await seedUser(t.db);
    await q.createConnection(t.db, { userId: a.id, clientId: "c", refreshHash: `da-${a.id}` });
    await q.createConnection(t.db, { userId: a.id, clientId: "c", refreshHash: `db-${a.id}` });
    await q.createConnection(t.db, { userId: b.id, clientId: "c", refreshHash: `dc-${b.id}` });
    await q.insertCode(t.db, code(a.id, `ca-${a.id}`));
    await q.insertCode(t.db, code(b.id, `cb-${b.id}`));
    // a's second connection replaced its first (spec 015), so one row is left to delete; the codes go too
    expect(await q.deleteAllForUser(t.db, a.id)).toBe(1);
    expect(await q.connectionSince(t.db, a.id)).toBeNull();
    expect(await q.connectionSince(t.db, b.id)).not.toBeNull();
    expect(await t.db.select().from(connectorCodes).where(eq(connectorCodes.userId, a.id))).toHaveLength(0);
    expect(await t.db.select().from(connectorCodes).where(eq(connectorCodes.userId, b.id))).toHaveLength(1);
  });

  it("deleting the student deletes their connections and codes (cascade)", async () => {
    const u = await seedUser(t.db);
    await q.createConnection(t.db, { userId: u.id, clientId: "c", refreshHash: `cas-${u.id}` });
    await q.insertCode(t.db, code(u.id, `cas-code-${u.id}`));
    await t.db.delete(users).where(eq(users.id, u.id));
    expect(await t.db.select().from(connectorConnections).where(eq(connectorConnections.userId, u.id))).toHaveLength(0);
    expect(await t.db.select().from(connectorCodes).where(eq(connectorCodes.userId, u.id))).toHaveLength(0);
  });
});

describe("recentAttempts", () => {
  it("includes an attempt with no results, newest first, and never another student's", async () => {
    const a = await seedUser(t.db);
    const b = await seedUser(t.db);
    const old = await seedAttempt(t.db, a.id, { startedAt: new Date("2026-12-01T00:00:00Z"), questionIds: ["y11-physics-preliminary.q1"] });
    await seedResult(t.db, { attemptId: old.id, userId: a.id }, { marksAwarded: 2, maxMarks: 3 });
    const planning = await seedAttempt(t.db, a.id, { startedAt: new Date("2026-12-10T00:00:00Z"), unitId: "y12-economics-essay-writing", questionIds: ["essay-x"] });
    await seedAttempt(t.db, b.id, { startedAt: new Date("2026-12-20T00:00:00Z") });
    const { rows, next } = await q.recentAttempts(t.db, a.id, { limit: 10 });
    expect(next).toBeNull();
    expect(rows.map((r) => r.id)).toEqual([planning.id, old.id]);
    expect(rows[0]).toMatchObject({ answered: 0, marks: 0, max: 0, total: 1, firstQuestionId: "essay-x" });
    expect(rows[1]).toMatchObject({ answered: 1, marks: 2, max: 3 });
  });

  it("pages with the cursor without repeating or skipping a row, including equal start times", async () => {
    const u = await seedUser(t.db);
    const same = new Date("2026-11-01T00:00:00Z");
    const made: string[] = [];
    for (let i = 0; i < 7; i++) {
      const row = await seedAttempt(t.db, u.id, { startedAt: i < 4 ? same : new Date(same.getTime() + i * 1000) });
      made.push(row.id);
    }
    const seen: string[] = [];
    let cursor: string | undefined;
    for (let guard = 0; guard < 10; guard++) {
      const page = await q.recentAttempts(t.db, u.id, { limit: 3, cursor });
      seen.push(...page.rows.map((r) => r.id));
      if (!page.next) break;
      cursor = page.next;
    }
    expect(seen).toHaveLength(7);
    expect(new Set(seen).size).toBe(7);
    expect([...seen].sort()).toEqual([...made].sort());
  });

  it("filters by unit and ignores a malformed cursor", async () => {
    const u = await seedUser(t.db);
    await seedAttempt(t.db, u.id, { unitId: "y11-physics-preliminary" });
    await seedAttempt(t.db, u.id, { unitId: "y12-economics-essay-writing", questionIds: ["e1"] });
    const only = await q.recentAttempts(t.db, u.id, { limit: 10, unitId: "y12-economics-essay-writing" });
    expect(only.rows).toHaveLength(1);
    const bad = await q.recentAttempts(t.db, u.id, { limit: 10, cursor: "not-a-cursor'; drop table users;--" });
    expect(bad.rows).toHaveLength(2);
  });
});
