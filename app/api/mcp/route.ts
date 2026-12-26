import { createMcpHandler } from "@modelcontextprotocol/server";

import { verifyBearer } from "@/lib/connector/auth.server";
import { SCOPE, publicOrigin } from "@/lib/connector/oauth.server";
import { buildServer } from "@/lib/connector/tools.server";
import { checkConnectorRateLimit } from "@/lib/ratelimit.server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

const NO_STORE = { "Cache-Control": "no-store" };

// Stateless: a fresh server per request, bound to the student the verified token names (spec 014).
const handler = createMcpHandler((ctx) => {
  const uid = ctx.authInfo?.extra?.uid;
  const cid = ctx.authInfo?.clientId;
  if (typeof uid !== "string" || typeof cid !== "string") throw new Error("unauthenticated");
  return buildServer({ uid, cid });
});

/**
 * The Claude connector's MCP endpoint (spec 014). Public at the edge (middleware), authenticated here: a signed,
 * unexpired access token for this app's own `/api/mcp`, then a per-student rate limit. Reading anything still needs a
 * live connection and a current 18+ declaration, checked by the guard on EVERY tool call. A missing, bad or expired
 * token gets 401 with the metadata address and nothing else. No model is called and no student activity is recorded.
 */
async function route(req: Request): Promise<Response> {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: { ...NO_STORE, Allow: "POST" } });
  }
  const auth = verifyBearer(req);
  if (!auth) {
    return new Response(JSON.stringify({ error: "invalid_token" }), {
      status: 401,
      headers: {
        ...NO_STORE,
        "Content-Type": "application/json",
        "WWW-Authenticate": `Bearer resource_metadata="${publicOrigin(req)}/.well-known/oauth-protected-resource", error="invalid_token"`,
      },
    });
  }
  const limit = await checkConnectorRateLimit(auth.uid);
  if (!limit.ok) {
    return new Response("Too many requests. Please wait and try again.", {
      status: 429,
      headers: { ...NO_STORE, "Retry-After": String(limit.retryAfter ?? 60) },
    });
  }
  const res = await handler.fetch(req, { authInfo: { token: "", clientId: auth.cid, scopes: [SCOPE], extra: { uid: auth.uid } } });
  const headers = new Headers(res.headers);
  headers.set("Cache-Control", "no-store");
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
}

export { route as GET, route as POST, route as DELETE };
