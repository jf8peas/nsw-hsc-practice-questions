import { DbUnavailableError, dbCall } from "@/lib/db/index.server";
import {
  consumeCode,
  createConnection,
  deleteConnection,
  deleteConnectionByPreviousHash,
  rotateRefresh,
} from "@/lib/db/queries/connector.server";
import { hashSecret, newSecret, publicOrigin, resourceOf, SCOPE, verifyPkce } from "@/lib/connector/oauth.server";
import { clientIp } from "@/lib/grade-common.server";
import { checkOauthIpRateLimit } from "@/lib/ratelimit.server";
import { signConnectorAccessToken, verifyConnectorClientId, CONNECTOR_ACCESS_TTL_SECONDS } from "@/lib/tokens.server";

export const runtime = "nodejs";

const NO_STORE = { "Cache-Control": "no-store", Pragma: "no-cache" };
const err = (error: string, status = 400) => Response.json({ error }, { status, headers: NO_STORE });

/**
 * The OAuth token endpoint (spec 014, contracts/oauth.md). Public: it checks a single-use code with PKCE, or a
 * rotating refresh token, and returns nothing about any student. A code is consumed FIRST, so a failed attempt
 * burns it. Presenting a refresh token that was already rotated deletes the connection (reuse detection).
 * A database outage is 503 so Claude retries instead of discarding its token. The 18+ declaration is NOT checked
 * here: a token for an undeclared student opens nothing, because every tool call checks it (R11).
 */
export async function POST(req: Request) {
  const limit = await checkOauthIpRateLimit(clientIp(req));
  if (!limit.ok) {
    return Response.json({ error: "temporarily_unavailable" }, { status: 429, headers: { ...NO_STORE, "Retry-After": String(limit.retryAfter ?? 60) } });
  }
  let form: URLSearchParams;
  try {
    const text = await req.text();
    if (text.length > 8192) return err("invalid_request");
    form = new URLSearchParams(text);
  } catch {
    return err("invalid_request");
  }
  const aud = resourceOf(publicOrigin(req));

  try {
    const grant = form.get("grant_type");
    if (grant === "authorization_code") {
      const code = form.get("code") ?? "";
      const redirectUri = form.get("redirect_uri") ?? "";
      const clientId = form.get("client_id") ?? "";
      const verifier = form.get("code_verifier") ?? "";
      if (!code || !verifier || !clientId) return err("invalid_request");
      // consumed before anything else is checked
      const row = await dbCall((db) => consumeCode(db, hashSecret(code)));
      if (!row || row.expiresAt.getTime() <= Date.now()) return err("invalid_grant");
      if (row.clientId !== clientId || row.redirectUri !== redirectUri) return err("invalid_grant");
      if (!verifyPkce(verifier, row.codeChallenge)) return err("invalid_grant");
      const refresh = newSecret();
      const connection = await dbCall((db) => createConnection(db, { userId: row.userId, clientId, refreshHash: hashSecret(refresh) }));
      return Response.json(
        {
          access_token: signConnectorAccessToken({ cid: connection.id, uid: row.userId, aud }),
          token_type: "Bearer",
          expires_in: CONNECTOR_ACCESS_TTL_SECONDS,
          refresh_token: refresh,
          scope: SCOPE,
        },
        { headers: NO_STORE },
      );
    }

    if (grant === "refresh_token") {
      const presented = form.get("refresh_token") ?? "";
      const clientId = form.get("client_id") ?? "";
      if (!presented || !clientId) return err("invalid_request");
      if (!verifyConnectorClientId(clientId)) return err("invalid_grant");
      const oldHash = hashSecret(presented);
      const next = newSecret();
      const rotated = await dbCall((db) => rotateRefresh(db, oldHash, hashSecret(next)));
      if (!rotated) {
        // not the current token: if it was a rotated-out one, someone used it twice, so the connection goes
        await dbCall((db) => deleteConnectionByPreviousHash(db, oldHash));
        return err("invalid_grant");
      }
      if (rotated.clientId !== clientId) {
        await dbCall((db) => deleteConnection(db, rotated.id, rotated.userId));
        return err("invalid_grant");
      }
      return Response.json(
        {
          access_token: signConnectorAccessToken({ cid: rotated.id, uid: rotated.userId, aud }),
          token_type: "Bearer",
          expires_in: CONNECTOR_ACCESS_TTL_SECONDS,
          refresh_token: next,
          scope: SCOPE,
        },
        { headers: NO_STORE },
      );
    }
    return err("unsupported_grant_type");
  } catch (error) {
    if (error instanceof DbUnavailableError) return err("temporarily_unavailable", 503);
    throw error;
  }
}
