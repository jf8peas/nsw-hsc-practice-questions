import { createHash, randomBytes } from "node:crypto";

import { eq } from "drizzle-orm";

import { users } from "@/lib/db/schema";

import type { TestEnv } from "./env";

export const ORIGIN = "http://localhost";
export const MCP_URL = `${ORIGIN}/api/mcp`;
export const CALLBACK = "https://claude.ai/api/mcp/auth_callback";

export const b64url = (b: Buffer) => b.toString("base64url");
export const sha256b64url = (s: string) => createHash("sha256").update(s, "ascii").digest("base64url");

/** A PKCE pair (S256). */
export function pkce() {
  const verifier = b64url(randomBytes(48));
  return { verifier, challenge: sha256b64url(verifier) };
}

export const declare = (env: TestEnv, userId: string, on = true) =>
  env.db.update(users).set({ adultDeclaredAt: on ? new Date() : null }).where(eq(users.id, userId));

/** A connected student: a connection row plus a valid access token for it. Loads the modules under the CURRENT mocks. */
export async function connect(env: TestEnv, userId: string, opts: { clientId?: string } = {}) {
  const q = await import("@/lib/db/queries/connector.server");
  const tokens = await import("@/lib/tokens.server");
  const oauth = await import("@/lib/connector/oauth.server");
  const refresh = oauth.newSecret();
  const clientId = opts.clientId ?? tokens.signConnectorClientId([CALLBACK]);
  const conn = await q.createConnection(env.db, { userId, clientId, refreshHash: oauth.hashSecret(refresh) });
  const accessToken = tokens.signConnectorAccessToken({ cid: conn.id, uid: userId, aud: MCP_URL });
  return { accessToken, refresh, connectionId: conn.id, clientId };
}

export function mcpRequest(token: string | null, body: unknown, init: RequestInit = {}): Request {
  return new Request(MCP_URL, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: "application/json, text/event-stream",
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
    ...init,
  });
}

/** The JSON-RPC message in an MCP reply (a single SSE `message` event, or plain JSON). */
export async function rpcOf(res: Response): Promise<{ result?: Record<string, unknown>; error?: unknown }> {
  const text = await res.text();
  const data = text.split("\n").find((l) => l.startsWith("data:"));
  return JSON.parse(data ? data.slice(5).trim() : text);
}

export async function callTool(token: string, name: string, args: Record<string, unknown> = {}) {
  const { POST } = await import("@/app/api/mcp/route");
  const res = await POST(mcpRequest(token, { jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } }));
  if (res.status !== 200) return { status: res.status, text: "", isError: true, raw: null as unknown };
  const msg = await rpcOf(res);
  const result = msg.result as { content?: Array<{ text: string }>; isError?: boolean } | undefined;
  return { status: 200, text: result?.content?.map((c) => c.text).join("\n") ?? "", isError: result?.isError === true, raw: msg };
}

export async function listTools(token: string) {
  const { POST } = await import("@/app/api/mcp/route");
  const res = await POST(mcpRequest(token, { jsonrpc: "2.0", id: 1, method: "tools/list" }));
  return { status: res.status, msg: res.status === 200 ? await rpcOf(res) : null };
}

export const consentRequest = (fields: Record<string, string>, init: { origin?: string | null; ip?: string } = {}) =>
  new Request(`${ORIGIN}/api/oauth/consent`, {
    method: "POST",
    headers: {
      "content-type": "application/x-www-form-urlencoded",
      ...(init.origin === null ? {} : { origin: init.origin ?? ORIGIN }),
      ...(init.ip ? { "x-forwarded-for": init.ip } : {}),
    },
    body: new URLSearchParams(fields).toString(),
  });

export const tokenRequest = (fields: Record<string, string>, ip = "203.0.113.50") =>
  new Request(`${ORIGIN}/api/oauth/token`, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded", "x-forwarded-for": ip },
    body: new URLSearchParams(fields).toString(),
  });

/** Registers a client and returns its id (through the real route). */
export async function registerClient(): Promise<string> {
  const { POST } = await import("@/app/api/oauth/register/route");
  const res = await POST(
    new Request(`${ORIGIN}/api/oauth/register`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ redirect_uris: [CALLBACK] }) }),
  );
  return (await res.json()).client_id as string;
}

export function authorizeFields(clientId: string, challenge: string, extra: Record<string, string> = {}): Record<string, string> {
  return {
    response_type: "code",
    client_id: clientId,
    redirect_uri: CALLBACK,
    code_challenge: challenge,
    code_challenge_method: "S256",
    state: "st-123",
    scope: "results:read",
    ...extra,
  };
}

/** Approve through the real consent route; returns the code from the redirect. */
export async function approve(fields: Record<string, string>): Promise<{ status: number; location: string | null; code: string | null }> {
  const { POST } = await import("@/app/api/oauth/consent/route");
  const res = await POST(consentRequest({ ...fields, decision: "allow" }));
  const location = res.headers.get("location");
  return { status: res.status, location, code: location ? new URL(location, ORIGIN).searchParams.get("code") : null };
}

/** A real short-answer question to seed results against. */
export async function realShort(): Promise<{ unitId: string; questionId: string }> {
  const { UNITS } = await import("@/content");
  const unit = UNITS.find((u) => u.questions.some((q) => q.type === "short"))!;
  return { unitId: unit.id, questionId: unit.questions.find((q) => q.type === "short")!.id };
}
