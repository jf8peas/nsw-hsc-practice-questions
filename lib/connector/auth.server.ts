import "server-only";

import { verifyConnectorAccessToken } from "@/lib/tokens.server";

import type { ConnectorAuth } from "./guard.server";
import { publicOrigin, resourceOf } from "./oauth.server";

/**
 * Reads and verifies the bearer token of a connector request: signature, expiry and audience (this app's own
 * `/api/mcp`). No database access. A valid token is only half of the answer: the guard still checks that the
 * connection exists and that the student is declared, on every tool call.
 */
export function verifyBearer(req: Request, nowMs: number = Date.now()): ConnectorAuth | null {
  const header = req.headers.get("authorization") ?? "";
  const match = /^Bearer\s+(\S+)$/i.exec(header);
  if (!match) return null;
  const verified = verifyConnectorAccessToken(match[1], { aud: resourceOf(publicOrigin(req)) }, nowMs);
  if (!verified.ok) return null;
  return { uid: verified.payload.uid, cid: verified.payload.cid };
}
