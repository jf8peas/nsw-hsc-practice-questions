import { DbUnavailableError, dbCall } from "@/lib/db/index.server";
import { deleteConnection, deleteConnectionByRefreshHash } from "@/lib/db/queries/connector.server";
import { hashSecret, publicOrigin, resourceOf } from "@/lib/connector/oauth.server";
import { clientIp } from "@/lib/grade-common.server";
import { checkOauthIpRateLimit } from "@/lib/ratelimit.server";
import { verifyConnectorAccessToken } from "@/lib/tokens.server";

export const runtime = "nodejs";

const NO_STORE = { "Cache-Control": "no-store" };

/**
 * RFC 7009 token revocation (spec 014). Public. A refresh token deletes its connection; an access token deletes the
 * connection it names. Always 200 whether or not the token was valid, so it reveals nothing; 503 only when the
 * database is down, so the client retries.
 */
export async function POST(req: Request) {
  const limit = await checkOauthIpRateLimit(clientIp(req));
  if (!limit.ok) {
    return Response.json({ error: "temporarily_unavailable" }, { status: 429, headers: { ...NO_STORE, "Retry-After": String(limit.retryAfter ?? 60) } });
  }
  let token = "";
  try {
    const text = await req.text();
    if (text.length <= 8192) token = new URLSearchParams(text).get("token") ?? "";
  } catch {
    token = "";
  }
  if (!token) return new Response(null, { status: 200, headers: NO_STORE });

  try {
    const deleted = await dbCall((db) => deleteConnectionByRefreshHash(db, hashSecret(token)));
    if (!deleted) {
      const access = verifyConnectorAccessToken(token, { aud: resourceOf(publicOrigin(req)) });
      if (access.ok) await dbCall((db) => deleteConnection(db, access.payload.cid, access.payload.uid));
    }
    return new Response(null, { status: 200, headers: NO_STORE });
  } catch (error) {
    if (error instanceof DbUnavailableError) return Response.json({ error: "temporarily_unavailable" }, { status: 503, headers: NO_STORE });
    throw error;
  }
}
