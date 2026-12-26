import "server-only";

import { and, eq, isNull, sql } from "drizzle-orm";

import type { Db } from "@/lib/db/index.server";
import { users } from "@/lib/db/schema";

import { load, type Loaded } from "./history.server";

// ---- pure queries (take the Db and the SESSION user's id, never a client id) --
// Spec 013 / Principle II: the only thing stored is when the student confirmed they are 18 or
// over. Null means not declared. These select or write this one column and nothing else.

/**
 * Declare. One atomic statement: it sets the time (the database's clock) only where the field is
 * still null, so a repeat or a second tab keeps the original date and no read comes first.
 */
export async function declareAdult(db: Db, userId: string): Promise<void> {
  await db
    .update(users)
    .set({ adultDeclaredAt: sql`now()` })
    .where(and(eq(users.id, userId), isNull(users.adultDeclaredAt)));
}

/** Remove the declaration. Idempotent: removing when not declared changes nothing. */
export async function withdrawAdult(db: Db, userId: string): Promise<void> {
  await db.update(users).set({ adultDeclaredAt: null }).where(eq(users.id, userId));
}

/** When this student declared, or null when they have not (or the student does not exist). */
export async function adultDeclaredAt(db: Db, userId: string): Promise<Date | null> {
  const rows = await db
    .select({ at: users.adultDeclaredAt })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  return rows[0]?.at ?? null;
}

// ---- loader for the account page: never throws for an outage ------------------

/** Three states for the page: ok with a date, ok with null, or `unavailable`. */
export const loadAdultDeclaration = (userId: string): Promise<Loaded<Date | null>> =>
  load((db) => adultDeclaredAt(db, userId));
