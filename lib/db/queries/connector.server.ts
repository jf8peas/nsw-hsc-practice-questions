import "server-only";

import { and, asc, desc, eq, lt, ne, sql } from "drizzle-orm";

import type { Db } from "@/lib/db/index.server";
import { attempts, connectorCodes, connectorConnections, results, users } from "@/lib/db/schema";

import { load, type Loaded } from "./history.server";

// Claude connector storage (spec 014, data-model.md). Hashes only. Every function takes an owner id from a
// verified token or the session, never from a client value. The Neon HTTP driver has no interactive
// transactions, so every step here is one atomic statement (createConnection is two, see its note).

export interface CodeRow {
  codeHash: string;
  userId: string;
  clientId: string;
  redirectUri: string;
  codeChallenge: string;
  expiresAt: Date;
}

export async function insertCode(db: Db, input: Omit<CodeRow, "expiresAt"> & { expiresAt: Date }): Promise<void> {
  await db.insert(connectorCodes).values(input);
}

/** Atomically takes the code (single use). The caller checks `expiresAt`; an expired code is still burned. */
export async function consumeCode(db: Db, codeHash: string): Promise<CodeRow | null> {
  const [row] = await db.delete(connectorCodes).where(eq(connectorCodes.codeHash, codeHash)).returning();
  return row ?? null;
}

/** Deletes codes that expired before `now`. Returns how many. */
export async function pruneExpiredCodes(db: Db, now: Date = new Date()): Promise<number> {
  const rows = await db.delete(connectorCodes).where(lt(connectorCodes.expiresAt, now)).returning({ h: connectorCodes.codeHash });
  return rows.length;
}

export interface Connection {
  id: string;
  userId: string;
  clientId: string;
  createdAt: Date;
}

/**
 * Creates a connection, and REPLACES every earlier connection of the same student (spec 015 FR-009b, research R13).
 *
 * The app cannot see that a student removed the connector in Claude, so the old row would otherwise stay behind (it was
 * kept up to five deep) with a refresh token nothing will ever use, and the Account page would keep saying "connected
 * since" the first add. A new approval is the student saying "this is my connection now". The cost: a second Claude
 * account added to the same app account replaces the first (its next call gets "connection is no longer active").
 *
 * Two statements (the Neon HTTP driver has no interactive transaction): insert the new row, then delete the student's
 * others. A failure between them leaves an extra row, which the next add or "Disconnect Claude" removes; it never grants
 * more access than the student approved.
 */
export async function createConnection(
  db: Db,
  input: { userId: string; clientId: string; refreshHash: string },
): Promise<Connection> {
  const [row] = await db
    .insert(connectorConnections)
    .values({ userId: input.userId, clientId: input.clientId, refreshHash: input.refreshHash })
    .returning();
  await db.delete(connectorConnections).where(and(eq(connectorConnections.userId, input.userId), ne(connectorConnections.id, row.id)));
  return { id: row.id, userId: row.userId, clientId: row.clientId, createdAt: row.createdAt };
}

/** The connection `connectionId`, only if it belongs to `userId`; null when it was disconnected. */
export async function getConnection(db: Db, connectionId: string, userId: string): Promise<Connection | null> {
  const [row] = await db
    .select()
    .from(connectorConnections)
    .where(and(eq(connectorConnections.id, connectionId), eq(connectorConnections.userId, userId)));
  return row ? { id: row.id, userId: row.userId, clientId: row.clientId, createdAt: row.createdAt } : null;
}

/** Rotates the refresh token in one statement. Null when `oldHash` is not the current one. */
export async function rotateRefresh(
  db: Db,
  oldHash: string,
  newHash: string,
): Promise<{ id: string; userId: string; clientId: string } | null> {
  const [row] = await db
    .update(connectorConnections)
    .set({ previousRefreshHash: connectorConnections.refreshHash, refreshHash: newHash, rotatedAt: sql`now()` })
    .where(eq(connectorConnections.refreshHash, oldHash))
    .returning({ id: connectorConnections.id, userId: connectorConnections.userId, clientId: connectorConnections.clientId });
  return row ?? null;
}

/** Reuse of a rotated-out refresh token: deletes the connection. Returns whether one was deleted. */
export async function deleteConnectionByPreviousHash(db: Db, hash: string): Promise<boolean> {
  const rows = await db.delete(connectorConnections).where(eq(connectorConnections.previousRefreshHash, hash)).returning({ id: connectorConnections.id });
  return rows.length > 0;
}

export async function deleteConnectionByRefreshHash(db: Db, hash: string): Promise<boolean> {
  const rows = await db.delete(connectorConnections).where(eq(connectorConnections.refreshHash, hash)).returning({ id: connectorConnections.id });
  return rows.length > 0;
}

/** Deletes one connection, only if it belongs to `userId`. */
export async function deleteConnection(db: Db, connectionId: string, userId: string): Promise<boolean> {
  const rows = await db
    .delete(connectorConnections)
    .where(and(eq(connectorConnections.id, connectionId), eq(connectorConnections.userId, userId)))
    .returning({ id: connectorConnections.id });
  return rows.length > 0;
}

/** "Disconnect Claude": every connection and pending code of this student, and no one else's. */
export async function deleteAllForUser(db: Db, userId: string): Promise<number> {
  const conns = await db.delete(connectorConnections).where(eq(connectorConnections.userId, userId)).returning({ id: connectorConnections.id });
  await db.delete(connectorCodes).where(eq(connectorCodes.userId, userId));
  return conns.length;
}

/** The earliest approval still in force, or null when Claude is not connected. */
export async function connectionSince(db: Db, userId: string): Promise<{ since: Date } | null> {
  const [row] = await db
    .select({ since: connectorConnections.createdAt })
    .from(connectorConnections)
    .where(eq(connectorConnections.userId, userId))
    .orderBy(asc(connectorConnections.createdAt))
    .limit(1);
  return row ? { since: row.since } : null;
}

export const loadConnectionSummary = (userId: string): Promise<Loaded<{ since: Date } | null>> =>
  load((db) => connectionSince(db, userId));

// ---- the recent-results list ------------------------------------------------------------

export interface RecentAttempt {
  id: string;
  unitId: string;
  startedAt: Date;
  completedAt: Date | null;
  total: number;
  firstQuestionId: string | null;
  marks: number;
  max: number;
  answered: number;
}

interface Cursor {
  /** started_at as Postgres text, so microseconds survive the round trip. */
  t: string;
  id: string;
}

export function encodeCursor(c: Cursor): string {
  return Buffer.from(JSON.stringify(c)).toString("base64url");
}

export function decodeCursor(raw: string | undefined): Cursor | null {
  if (!raw || raw.length > 200) return null;
  try {
    const c = JSON.parse(Buffer.from(raw, "base64url").toString("utf8")) as Partial<Cursor>;
    if (typeof c.t !== "string" || typeof c.id !== "string") return null;
    if (!/^[0-9 :.+\-T]+$/.test(c.t) || !/^[0-9a-f-]{36}$/i.test(c.id)) return null;
    return { t: c.t, id: c.id };
  } catch {
    return null;
  }
}

/**
 * The student's attempts, newest first, INCLUDING attempts with no saved result (an essay being planned), with a
 * stable (started_at, id) cursor. `limit` rows plus one to tell whether there is more.
 */
export async function recentAttempts(
  db: Db,
  userId: string,
  opts: { limit: number; cursor?: string; unitId?: string },
): Promise<{ rows: RecentAttempt[]; next: string | null }> {
  const cursor = decodeCursor(opts.cursor);
  const startedText = sql<string>`${attempts.startedAt}::text`;
  const rows = await db
    .select({
      id: attempts.id,
      unitId: attempts.unitId,
      startedAt: attempts.startedAt,
      startedText,
      completedAt: attempts.completedAt,
      total: sql<number>`cardinality(${attempts.questionIds})::int`,
      firstQuestionId: sql<string | null>`${attempts.questionIds}[1]`,
      marks: sql<number>`coalesce(sum(${results.marksAwarded}), 0)::int`,
      max: sql<number>`coalesce(sum(${results.maxMarks}), 0)::int`,
      answered: sql<number>`count(${results.id})::int`,
    })
    .from(attempts)
    .leftJoin(results, and(eq(results.attemptId, attempts.id), eq(results.userId, attempts.userId)))
    .where(
      and(
        eq(attempts.userId, userId),
        opts.unitId ? eq(attempts.unitId, opts.unitId) : undefined,
        cursor ? sql`(${attempts.startedAt}, ${attempts.id}) < (${cursor.t}::timestamptz, ${cursor.id}::uuid)` : undefined,
      ),
    )
    .groupBy(attempts.id)
    .orderBy(desc(attempts.startedAt), desc(attempts.id))
    .limit(opts.limit + 1);

  const page = rows.slice(0, opts.limit);
  const more = rows.length > opts.limit;
  const last = page[page.length - 1];
  return {
    rows: page.map((r) => ({
      id: r.id,
      unitId: r.unitId,
      startedAt: r.startedAt,
      completedAt: r.completedAt,
      total: r.total,
      firstQuestionId: r.firstQuestionId,
      marks: r.marks,
      max: r.max,
      answered: r.answered,
    })),
    next: more && last ? encodeCursor({ t: last.startedText, id: last.id }) : null,
  };
}

/** The student's first name for a greeting, or null. Never the email. */
export async function firstNameOf(db: Db, userId: string): Promise<string | null> {
  const [row] = await db.select({ name: users.name }).from(users).where(eq(users.id, userId));
  const first = (row?.name ?? "").trim().split(/\s+/)[0] ?? "";
  return first && !first.includes("@") ? first.slice(0, 40) : null;
}
