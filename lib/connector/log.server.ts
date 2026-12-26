import "server-only";

import { createHash } from "node:crypto";

/**
 * One line per connector tool call (spec 014 FR-028, as lib/essay/log.server.ts). The student id is hashed.
 * Only the tool, the outcome and the duration are logged: never a result id, name, email, answer, feedback,
 * token, code or redirect address.
 */
export type ConnectorOutcome =
  | "ok"
  | "not_found"
  | "not_declared"
  | "no_connection"
  | "rate_limited"
  | "db_unavailable"
  | "error";

export function logConnector(input: { tool: string; outcome: ConnectorOutcome; userId: string; durationMs: number }): void {
  const user = createHash("sha256").update(input.userId, "utf8").digest("hex");
  console.info(`[connector] tool=${input.tool} outcome=${input.outcome} user=${user} duration_ms=${Math.max(0, Math.round(input.durationMs))}`);
}
