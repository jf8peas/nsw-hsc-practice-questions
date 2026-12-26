import { publicOrigin, resourceOf, SCOPE } from "@/lib/connector/oauth.server";

export const runtime = "nodejs";

/**
 * RFC 9728 protected-resource metadata for the Claude connector (spec 014). Public: it names the resource and its
 * authorisation server and carries no student data. Served at `/.well-known/oauth-protected-resource` and, with
 * the resource path appended, at `/.well-known/oauth-protected-resource/api/mcp` (the same body).
 */
export function GET(req: Request) {
  const origin = publicOrigin(req);
  return Response.json(
    {
      resource: resourceOf(origin),
      authorization_servers: [origin],
      scopes_supported: [SCOPE],
      bearer_methods_supported: ["header"],
    },
    { headers: { "Cache-Control": "public, max-age=300" } },
  );
}
