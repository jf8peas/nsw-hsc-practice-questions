import "server-only";

import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

import { verifyConnectorClientId } from "@/lib/tokens.server";

// OAuth helpers for the Claude connector (spec 014, contracts/oauth.md). No state, no database.

/** The only addresses Claude's connectors call back to. Anything else is refused at registration and authorisation. */
export const PINNED_REDIRECT_URIS: readonly string[] = [
  "https://claude.ai/api/mcp/auth_callback",
  "https://claude.com/api/mcp/auth_callback",
];

export const SCOPE = "results:read";

/**
 * The app's public origin from request headers. Vercel forwards the real host; elsewhere the request URL (when
 * known) is the truth, else the Host header (local development).
 */
export function originFrom(headers: Headers, url?: string): string {
  if (url && !process.env.VERCEL) return new URL(url).origin;
  const first = (v: string | null) => v?.split(",")[0]?.trim() || null;
  const host = first(headers.get("x-forwarded-host")) ?? first(headers.get("host"));
  const local = host !== null && /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host);
  const proto = first(headers.get("x-forwarded-proto")) ?? (local ? "http" : "https");
  if (host && /^[a-z0-9.:-]+$/i.test(host) && (proto === "https" || proto === "http")) return `${proto}://${host}`;
  return url ? new URL(url).origin : "";
}

export const publicOrigin = (req: Request): string => originFrom(req.headers, req.url);

/** The address of the MCP endpoint: also the `resource` and the access token's audience. */
export const resourceOf = (origin: string): string => `${origin}/api/mcp`;

/** A redirect address is acceptable only when it is both pinned and one the client registered, compared exactly. */
export function validateRedirect(clientRedirects: readonly string[], redirectUri: string): boolean {
  return PINNED_REDIRECT_URIS.includes(redirectUri) && clientRedirects.includes(redirectUri);
}

const VERIFIER = /^[A-Za-z0-9\-._~]{43,128}$/;
const CHALLENGE = /^[A-Za-z0-9\-_]{43}$/;

/** PKCE, S256 only: base64url(sha256(verifier)) must equal the challenge. */
export function verifyPkce(verifier: unknown, challenge: string): boolean {
  if (typeof verifier !== "string" || !VERIFIER.test(verifier)) return false;
  const expected = createHash("sha256").update(verifier, "ascii").digest("base64url");
  const a = Buffer.from(expected);
  const b = Buffer.from(challenge);
  return a.length === b.length && timingSafeEqual(a, b);
}

export const hashSecret = (value: string): string => createHash("sha256").update(value, "utf8").digest("hex");

/** A fresh 32-byte secret (authorisation code or refresh token). Only its hash is ever stored. */
export const newSecret = (): string => randomBytes(32).toString("base64url");

export interface AuthorizeParams {
  clientId: string;
  redirectUri: string;
  codeChallenge: string;
  state: string;
  scope: string | null;
  /** The redirect addresses inside the client id. */
  clientRedirects: string[];
}

export type AuthorizeError = "invalid_client" | "invalid_redirect" | "invalid_request" | "invalid_target";

/**
 * Validates the authorisation request. Anything wrong returns a typed error and NEVER a redirect target, so an
 * attacker cannot make the app redirect anywhere. Shared by the approval page and the consent route.
 */
export function validateAuthorize(
  get: (name: string) => string | null | undefined,
  origin: string,
): { ok: true; value: AuthorizeParams } | { ok: false; error: AuthorizeError } {
  const clientId = get("client_id") ?? "";
  const clientRedirects = verifyConnectorClientId(clientId);
  if (!clientRedirects) return { ok: false, error: "invalid_client" };
  const redirectUri = get("redirect_uri") ?? "";
  if (!validateRedirect(clientRedirects, redirectUri)) return { ok: false, error: "invalid_redirect" };
  if (get("response_type") !== "code") return { ok: false, error: "invalid_request" };
  if (get("code_challenge_method") !== "S256") return { ok: false, error: "invalid_request" };
  const codeChallenge = get("code_challenge") ?? "";
  if (!CHALLENGE.test(codeChallenge)) return { ok: false, error: "invalid_request" };
  const state = get("state") ?? "";
  if (state.length > 512) return { ok: false, error: "invalid_request" };
  const resource = get("resource");
  if (resource && resource !== resourceOf(origin)) return { ok: false, error: "invalid_target" };
  const scope = get("scope") || null;
  if (scope && scope.length > 200) return { ok: false, error: "invalid_request" };
  return { ok: true, value: { clientId, redirectUri, codeChallenge, state, scope, clientRedirects } };
}
