import { NextResponse } from "next/server";

import { authenticate } from "@/lib/api-auth.server";
import { chatReadiness, readChatAccess } from "@/lib/connector/chat.server";

export const runtime = "nodejs";

const NO_STORE = { "Cache-Control": "no-store" };
const UNAVAILABLE = () => NextResponse.json({ error: "temporarily_unavailable" }, { status: 503, headers: NO_STORE });

/**
 * The check behind the "Chat with Claude" and "Learn with Claude" buttons (spec 015 FR-001, FR-005, FR-009a, research R3 and
 * R14, contracts/chat-buttons.md section 2). Needs a signed-in session and reads only that student's own rows: it writes
 * nothing and calls no model.
 *
 *  - With an `attemptId` (a finish screen): the attempt's readiness: hidden, pending, not_connected, or ready with the
 *    prompt and links. A malformed, unknown or another student's id gets the same `hidden` as an undeclared student.
 *  - Without one (a button re-checking the connection): only hidden, not_connected or connected.
 */
export async function POST(request: Request) {
  const auth = await authenticate();
  if (auth.response) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400, headers: NO_STORE });
  }
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return NextResponse.json({ error: "bad_request" }, { status: 400, headers: NO_STORE });
  }
  const attemptId = (body as { attemptId?: unknown }).attemptId;

  if (attemptId === undefined) {
    const access = await readChatAccess(auth.user.id);
    if (access === "unavailable") return UNAVAILABLE();
    return NextResponse.json({ state: access }, { headers: NO_STORE });
  }
  // a non-string id is treated like any other id the student does not own
  const reply = typeof attemptId === "string" ? await chatReadiness(auth.user.id, attemptId) : ({ state: "hidden" } as const);
  if (reply === "unavailable") return UNAVAILABLE();
  return NextResponse.json(reply, { headers: NO_STORE });
}
