import { publicOrigin, SCOPE } from "@/lib/connector/oauth.server";

export const runtime = "nodejs";

/**
 * RFC 8414 authorisation-server metadata for the Claude connector (spec 014). Public, no student data.
 * PKCE S256 only, public clients only, dynamic registration. `client_id_metadata_document_supported` is NOT
 * advertised, so Claude registers with the register endpoint.
 */
export function GET(req: Request) {
  const origin = publicOrigin(req);
  return Response.json(
    {
      issuer: origin,
      authorization_endpoint: `${origin}/oauth/authorize`,
      token_endpoint: `${origin}/api/oauth/token`,
      registration_endpoint: `${origin}/api/oauth/register`,
      revocation_endpoint: `${origin}/api/oauth/revoke`,
      response_types_supported: ["code"],
      grant_types_supported: ["authorization_code", "refresh_token"],
      code_challenge_methods_supported: ["S256"],
      token_endpoint_auth_methods_supported: ["none"],
      scopes_supported: [SCOPE, "offline_access"],
    },
    { headers: { "Cache-Control": "public, max-age=300" } },
  );
}
