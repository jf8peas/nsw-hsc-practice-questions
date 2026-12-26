import "server-only";

import { getUnit } from "@/content";
import { adultDeclarationState } from "@/lib/adult-declaration.server";
import { DbUnavailableError, dbCall } from "@/lib/db/index.server";
import { getAttemptForUser } from "@/lib/db/queries/attempts.server";
import { connectionSince } from "@/lib/db/queries/connector.server";
import { formatDate } from "@/lib/format";

import { buildChatPrompt, chatLinks } from "./prompt";

// Who may see a "Chat with Claude" or "Learn with Claude" button, and what the finish screen's check route replies
// (spec 015 FR-001, FR-005, FR-009, research R3, R10, contracts/chat-buttons.md sections 1 and 2). Reads only: no write,
// no model call. Every read is scoped to the student it is given. The connector itself still checks the declaration and
// the connection on every tool call (spec 014), so a stale button is harmless.

/** `hidden`: not declared, or the declaration cannot be checked (FR-005). */
export type ChatAccess = "hidden" | "not_connected" | "connected";

export type ChatReadiness =
  | { state: "hidden" }
  | { state: "pending" }
  /** Finished, but Claude is not connected. Carries the same prompt and links as `ready`, so the button can turn into the link when the student connects, with no reload. */
  | { state: "not_connected"; prompt: string; desktopHref: string; webHref: string }
  | { state: "ready"; prompt: string; desktopHref: string; webHref: string };

/**
 * The student's access, or `"unavailable"` when the database cannot be read (the route turns that into a 503; pages treat
 * it as hidden). The declaration is read first and from the database, never from a session copy; anything but a current
 * declaration is hidden.
 */
export async function readChatAccess(userId: string): Promise<ChatAccess | "unavailable"> {
  const declared = await adultDeclarationState(userId);
  if (declared === "unavailable") return "unavailable";
  if (declared === "not_declared") return "hidden";
  try {
    const connection = await dbCall((db) => connectionSince(db, userId));
    return connection ? "connected" : "not_connected";
  } catch (error) {
    if (error instanceof DbUnavailableError) return "unavailable";
    throw error;
  }
}

/** For pages: an unreadable database shows no button. */
export async function loadChatAccess(userId: string): Promise<ChatAccess> {
  const access = await readChatAccess(userId);
  return access === "unavailable" ? "hidden" : access;
}

/**
 * The readiness of one attempt's finish screen. A malformed, unknown or another student's attempt id gets the same
 * `hidden` as an undeclared student, so the route cannot be used to probe ids. `pending` means the attempt has not saved
 * as finished yet (the client asks again a few times). `"unavailable"` when the database cannot be read.
 */
export async function chatReadiness(userId: string, attemptId: string): Promise<ChatReadiness | "unavailable"> {
  const access = await readChatAccess(userId);
  if (access === "unavailable") return "unavailable";
  if (access === "hidden") return { state: "hidden" };
  let attempt;
  try {
    attempt = await dbCall((db) => getAttemptForUser(db, userId, attemptId));
  } catch (error) {
    if (error instanceof DbUnavailableError) return "unavailable";
    throw error;
  }
  if (!attempt) return { state: "hidden" };
  if (!attempt.completedAt) return { state: "pending" };
  const prompt = buildChatPrompt({
    unitTitle: getUnit(attempt.unitId)?.title ?? attempt.unitId,
    dateLabel: formatDate(attempt.startedAt),
    attemptId: attempt.id,
  });
  return { state: access === "connected" ? "ready" : "not_connected", prompt, ...chatLinks(prompt) };
}
