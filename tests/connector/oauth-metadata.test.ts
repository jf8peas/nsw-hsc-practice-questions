import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllEnvs();
});

const get = (url: string, headers: Record<string, string> = {}) => new Request(url, { headers });

describe("well-known metadata (spec 014, contracts/oauth.md)", () => {
  it("authorization-server metadata: S256 only, public clients, DCR, no CIMD", async () => {
    const { GET } = await import("@/app/.well-known/oauth-authorization-server/route");
    const res = GET(get("https://app.example/.well-known/oauth-authorization-server"));
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toContain("max-age=300");
    const body = await res.json();
    expect(body).toEqual({
      issuer: "https://app.example",
      authorization_endpoint: "https://app.example/oauth/authorize",
      token_endpoint: "https://app.example/api/oauth/token",
      registration_endpoint: "https://app.example/api/oauth/register",
      revocation_endpoint: "https://app.example/api/oauth/revoke",
      response_types_supported: ["code"],
      grant_types_supported: ["authorization_code", "refresh_token"],
      code_challenge_methods_supported: ["S256"],
      token_endpoint_auth_methods_supported: ["none"],
      scopes_supported: ["results:read", "offline_access"],
    });
    expect(body).not.toHaveProperty("client_id_metadata_document_supported");
  });

  it("protected-resource metadata, and the path-suffixed URL gives the same body", async () => {
    const { GET } = await import("@/app/.well-known/oauth-protected-resource/[[...path]]/route");
    const a = await GET(get("https://app.example/.well-known/oauth-protected-resource")).json();
    const b = await GET(get("https://app.example/.well-known/oauth-protected-resource/api/mcp")).json();
    expect(a).toEqual({
      resource: "https://app.example/api/mcp",
      authorization_servers: ["https://app.example"],
      scopes_supported: ["results:read"],
      bearer_methods_supported: ["header"],
    });
    expect(b).toEqual(a);
    expect(a.resource.endsWith("/api/mcp")).toBe(true);
  });

  it("forwarded headers count only on Vercel; elsewhere the request URL is the origin", async () => {
    const { publicOrigin } = await import("@/lib/connector/oauth.server");
    const spoof = { "x-forwarded-host": "evil.example", "x-forwarded-proto": "https" };
    vi.stubEnv("VERCEL", "");
    expect(publicOrigin(get("http://localhost:3000/x", spoof))).toBe("http://localhost:3000");
    vi.stubEnv("VERCEL", "1");
    expect(publicOrigin(get("http://localhost:3000/x", { "x-forwarded-host": "app.example", "x-forwarded-proto": "https" }))).toBe("https://app.example");
    expect(publicOrigin(get("http://localhost:3000/x", { "x-forwarded-host": "bad host!", "x-forwarded-proto": "https" }))).not.toContain("bad host");
  });
});
