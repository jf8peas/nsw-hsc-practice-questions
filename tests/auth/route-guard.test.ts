import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const APP = path.resolve(__dirname, "../../app");

/** Routes that are deliberately reachable without a session. Reviewed list: keep it short. */
const PUBLIC_ALLOWLIST = new Set([
  "app/signin/page.tsx",
  "app/api/auth/[...nextauth]/route.ts",
  "app/api/cron/retention/route.ts",
  // Claude connector (spec 014): public at the edge, each authenticates itself and is covered by tests/connector/*:
  // /api/mcp (signed access token, live connection, 18+ declaration on every tool call), the token, register and
  // revoke routes (single-use code, rotating refresh token, signed client id) and the two metadata documents (no data).
  // /oauth/authorize, /api/oauth/consent and /api/account/claude-connection stay GUARDED (requirePageUser / authenticate).
  "app/api/mcp/route.ts",
  "app/api/oauth/token/route.ts",
  "app/api/oauth/register/route.ts",
  "app/api/oauth/revoke/route.ts",
  "app/.well-known/oauth-protected-resource/[[...path]]/route.ts",
  "app/.well-known/oauth-authorization-server/route.ts",
]);

/**
 * Routes that need the session STATE (not just a user), so they call resolveSession:
 * the degraded-capable ones accept an unverified session when the database is down;
 * /api/results/retry needs the database but must tell a deleted student (410) from
 * a signed-out one (401).
 */
const DEGRADED_CAPABLE = new Set([
  "app/api/attempts/route.ts",
  "app/api/grade/route.ts",
  "app/api/results/self-mark/route.ts",
  "app/api/results/retry/route.ts",
  "app/api/transcribe/route.ts",
]);

/**
 * What counts as a guard: `requireUser` / `requirePageUser`, `authenticate()` (lib/api-auth.server.ts,
 * which wraps requireUser and maps 401/503 for API routes), and the teacher variants
 * `authenticateAdmin()` / `requireAdminPage()` (lib/admin.server.ts), which sit on top of those.
 */
const GUARD = /\brequireUser\b|\brequirePageUser\b|\bauthenticate\(|\bauthenticateAdmin\(|\brequireAdminPage\(/;

function walk(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else if (entry.name === "page.tsx" || entry.name === "route.ts") out.push(full);
  }
  return out;
}

const files = walk(APP).map((f) => ({
  rel: path.relative(path.resolve(__dirname, "../.."), f).split(path.sep).join("/"),
  src: fs.readFileSync(f, "utf8"),
}));

describe("every page and route requires a session (R2, FR-001)", () => {
  it("finds the app's pages and routes", () => {
    expect(files.length).toBeGreaterThan(3);
  });

  for (const { rel, src } of files) {
    it(`${rel} is guarded or on the reviewed public allowlist`, () => {
      if (PUBLIC_ALLOWLIST.has(rel)) return;
      // `authenticate()` (lib/api-auth.server.ts) wraps requireUser and maps 401/503 for API routes
      const guarded = GUARD.test(src);
      const degraded = DEGRADED_CAPABLE.has(rel) && /\bresolveSession\b/.test(src);
      expect(guarded || degraded, `${rel} must call requireUser / requirePageUser / authenticate() / authenticateAdmin() / requireAdminPage() (or resolveSession if degraded-capable)`).toBe(true);
    });
  }

  it("the public allowlist only contains files that exist", () => {
    const rels = new Set(files.map((f) => f.rel));
    for (const p of PUBLIC_ALLOWLIST) {
      // routes added by later stories may not exist yet; the sign-in and auth files must
      if (p === "app/api/cron/retention/route.ts") continue;
      expect(rels.has(p), p).toBe(true);
    }
  });
});

describe("the guard check itself", () => {
  it("accepts a route that calls only authenticateAdmin(), and a page that calls only requireAdminPage()", () => {
    expect(GUARD.test("const auth = await authenticateAdmin();")).toBe(true);
    expect(GUARD.test("const user = await requireAdminPage();")).toBe(true);
  });

  it("rejects a route that calls nothing, or only has a guard-like name", () => {
    expect(GUARD.test("export async function POST() { return Response.json({}); }")).toBe(false);
    expect(GUARD.test("const authenticateAdminLater = 1;")).toBe(false);
  });
});

describe("the Claude chat check route (spec 015)", () => {
  const rel = "app/api/account/claude-chat/route.ts";

  it("is NOT public: it is guarded by authenticate(), and the public allowlist is still exactly the reviewed nine", () => {
    expect(PUBLIC_ALLOWLIST.has(rel)).toBe(false);
    expect(PUBLIC_ALLOWLIST.size).toBe(9);
    const file = files.find((f) => f.rel === rel);
    expect(file, rel).toBeDefined();
    expect(/\bauthenticate\(/.test(file!.src)).toBe(true);
  });
});
