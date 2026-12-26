import { clientIp } from "@/lib/grade-common.server";
import { PINNED_REDIRECT_URIS } from "@/lib/connector/oauth.server";
import { checkOauthIpRateLimit } from "@/lib/ratelimit.server";
import { signConnectorClientId } from "@/lib/tokens.server";

export const runtime = "nodejs";

const MAX_BODY = 4096;
const NO_STORE = { "Cache-Control": "no-store" };

const fail = (error: "invalid_redirect_uri" | "invalid_client_metadata", status = 400) =>
  Response.json({ error }, { status, headers: NO_STORE });

/**
 * RFC 7591 dynamic client registration (spec 014). Public, and it WRITES NOTHING: the client id is a signed value
 * that carries the registered redirect addresses, so an unauthenticated caller cannot fill the database. Only
 * Claude's own callback addresses are accepted; the client is public (auth method `none`).
 */
export async function POST(req: Request) {
  const limit = await checkOauthIpRateLimit(clientIp(req));
  if (!limit.ok) {
    return Response.json({ error: "temporarily_unavailable" }, { status: 429, headers: { ...NO_STORE, "Retry-After": String(limit.retryAfter ?? 60) } });
  }
  const text = await req.text();
  if (text.length > MAX_BODY) return fail("invalid_client_metadata");
  let body: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(text);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return fail("invalid_client_metadata");
    body = parsed as Record<string, unknown>;
  } catch {
    return fail("invalid_client_metadata");
  }

  const uris = body.redirect_uris;
  if (!Array.isArray(uris) || uris.length < 1 || uris.length > 2 || !uris.every((u) => typeof u === "string" && PINNED_REDIRECT_URIS.includes(u))) {
    return fail("invalid_redirect_uri");
  }
  const method = body.token_endpoint_auth_method;
  if (method !== undefined && method !== "none") return fail("invalid_client_metadata");
  const grants = body.grant_types;
  const allowedGrants = ["authorization_code", "refresh_token"];
  if (grants !== undefined && (!Array.isArray(grants) || !grants.every((g) => typeof g === "string" && allowedGrants.includes(g)))) {
    return fail("invalid_client_metadata");
  }
  const responses = body.response_types;
  if (responses !== undefined && (!Array.isArray(responses) || !responses.every((r) => r === "code"))) {
    return fail("invalid_client_metadata");
  }

  const redirectUris = [...new Set(uris as string[])];
  return Response.json(
    {
      client_id: signConnectorClientId(redirectUris),
      redirect_uris: redirectUris,
      token_endpoint_auth_method: "none",
      grant_types: (grants as string[] | undefined) ?? allowedGrants,
      response_types: ["code"],
      client_id_issued_at: Math.floor(Date.now() / 1000),
    },
    { status: 201, headers: NO_STORE },
  );
}
