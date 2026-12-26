import { NextResponse } from "next/server";

import { authenticate } from "@/lib/api-auth.server";
import { DbUnavailableError, dbCall } from "@/lib/db/index.server";
import { declareAdult, withdrawAdult } from "@/lib/db/queries/adultDeclaration.server";

export const runtime = "nodejs";

const UNAVAILABLE = () => NextResponse.json({ error: "temporarily_unavailable" }, { status: 503 });

/**
 * The student's 18+ declaration (spec 013): POST declares, DELETE removes. Neither reads the
 * request: the student is the session user and the time is the database's clock (Principle I).
 * Only the session user's own row is touched (Principle IX). Both are safe to repeat. A 503 can
 * follow a write that landed, so the page re-reads the saved state after any failure.
 */
export async function POST() {
  const auth = await authenticate();
  if (auth.response) return auth.response;

  try {
    await dbCall((db) => declareAdult(db, auth.user.id));
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof DbUnavailableError) return UNAVAILABLE();
    throw error;
  }
}

export async function DELETE() {
  const auth = await authenticate();
  if (auth.response) return auth.response;

  try {
    await dbCall((db) => withdrawAdult(db, auth.user.id));
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof DbUnavailableError) return UNAVAILABLE();
    throw error;
  }
}
