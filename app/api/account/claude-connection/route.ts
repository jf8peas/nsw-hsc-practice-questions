import { NextResponse } from "next/server";

import { authenticate } from "@/lib/api-auth.server";
import { DbUnavailableError, dbCall } from "@/lib/db/index.server";
import { deleteAllForUser } from "@/lib/db/queries/connector.server";

export const runtime = "nodejs";

/**
 * "Disconnect Claude" (spec 014 FR-007). Takes nothing from the client: it deletes every connection and pending code of
 * the SESSION user and no one else's. Idempotent. After it, Claude's next call finds no connection and returns no data.
 */
export async function DELETE() {
  const auth = await authenticate();
  if (auth.response) return auth.response;
  try {
    await dbCall((db) => deleteAllForUser(db, auth.user.id));
    return NextResponse.json({ connected: false }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof DbUnavailableError) return NextResponse.json({ error: "temporarily_unavailable" }, { status: 503 });
    throw error;
  }
}
