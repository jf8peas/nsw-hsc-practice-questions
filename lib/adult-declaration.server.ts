import "server-only";

import { DbUnavailableError, dbCall } from "@/lib/db/index.server";
import { adultDeclaredAt } from "@/lib/db/queries/adultDeclaration.server";

/**
 * Has this student declared they are 18 or over? (spec 013, Principle II)
 *
 * For later features that are only for students 18 and over. Nothing calls it yet. A feature
 * MUST call it on each request: it reads the database every time, never the sign-in session
 * (a session lasts 30 days, so a copy there could outlive a removal), and has no cache.
 *
 * True only when a declaration is currently saved. A missing value, a removed declaration, an
 * unavailable database and any other error all answer false, so it can never answer yes by
 * accident. The declaration is self-declared and unverified.
 */
export async function hasDeclaredAdult(userId: string): Promise<boolean> {
  try {
    return (await dbCall((db) => adultDeclaredAt(db, userId))) !== null;
  } catch (error) {
    if (!(error instanceof DbUnavailableError)) {
      // Name and message only: never the student's id or any answer text.
      console.error(
        "hasDeclaredAdult failed:",
        error instanceof Error ? `${error.name}: ${error.message}` : "unknown error",
      );
    }
    return false;
  }
}

/**
 * Like hasDeclaredAdult, but tells "not declared" apart from "cannot be checked" so a page can say
 * "try again shortly" instead of "you have not declared". Either way a caller MUST NOT treat anything
 * but "declared" as permission (spec 014 FR-003): it reads the database on every call, no cache.
 */
export async function adultDeclarationState(userId: string): Promise<"declared" | "not_declared" | "unavailable"> {
  try {
    return (await dbCall((db) => adultDeclaredAt(db, userId))) !== null ? "declared" : "not_declared";
  } catch (error) {
    if (!(error instanceof DbUnavailableError)) {
      console.error("adultDeclarationState failed:", error instanceof Error ? `${error.name}: ${error.message}` : "unknown error");
    }
    return "unavailable";
  }
}
