import { describe, expect, it } from "vitest";

import { UNCONFIGURED_BODY, decideAccess, isPublicPath, safeCallbackUrl } from "@/lib/access";
import { REQUIRED_ENV } from "@/lib/config";

const FULL_ENV = Object.fromEntries(REQUIRED_ENV.map((n) => [n, "x"]));

describe("signed-out access (SC-007)", () => {
  it("redirects signed-out page requests to /signin with a callbackUrl", () => {
    expect(decideAccess({ pathname: "/unit/y11-physics-preliminary", search: "?a=1", authed: false, nodeEnv: "development" })).toEqual({
      type: "redirect-signin",
      callbackUrl: "/unit/y11-physics-preliminary?a=1",
    });
    expect(decideAccess({ pathname: "/", authed: false, nodeEnv: "development" }).type).toBe("redirect-signin");
  });

  it("answers signed-out API requests with 401", () => {
    for (const p of ["/api/grade", "/api/attempts", "/api/results/retry", "/api/results/self-mark"]) {
      expect(decideAccess({ pathname: p, authed: false, nodeEnv: "development" }).type).toBe("unauthenticated-api");
    }
  });

  it("lets public paths through without a session", () => {
    for (const p of ["/signin", "/api/auth/signin", "/api/auth/callback/google", "/api/auth/session", "/api/cron/retention"]) {
      expect(decideAccess({ pathname: p, authed: false, nodeEnv: "development" }).type).toBe("next");
      expect(isPublicPath(p)).toBe(true);
    }
  });

  it("lets the Claude connector routes through without a session; they authenticate themselves (spec 014)", () => {
    for (const p of [
      "/api/mcp",
      "/api/oauth/token",
      "/api/oauth/register",
      "/api/oauth/revoke",
      "/.well-known/oauth-protected-resource",
      "/.well-known/oauth-protected-resource/api/mcp",
      "/.well-known/oauth-authorization-server",
    ]) {
      expect(decideAccess({ pathname: p, authed: false, nodeEnv: "development" }).type, p).toBe("next");
    }
  });

  it("keeps the approval page and consent route behind the Google session (spec 014)", () => {
    expect(decideAccess({ pathname: "/oauth/authorize", search: "?client_id=x", authed: false, nodeEnv: "development" })).toEqual({
      type: "redirect-signin",
      callbackUrl: "/oauth/authorize?client_id=x",
    });
    expect(decideAccess({ pathname: "/api/oauth/consent", authed: false, nodeEnv: "development" }).type).toBe("unauthenticated-api");
    expect(decideAccess({ pathname: "/api/account/claude-connection", authed: false, nodeEnv: "development" }).type).toBe("unauthenticated-api");
  });

  it("does not treat look-alike paths as public", () => {
    for (const p of ["/api/mcpx", "/api/mcp/x", "/api/oauth/tokenx", "/api/oauth/consent", "/oauth/authorize", "/.well-known/other", "/.well-known", "/api/oauth"]) {
      expect(isPublicPath(p), p).toBe(false);
    }
    for (const p of ["/signin/extra", "/api/authx", "/api/cron/retention/x", "/api/cron", "/unit/signin"]) {
      expect(isPublicPath(p)).toBe(false);
    }
  });

  it("lets signed-in requests through", () => {
    expect(decideAccess({ pathname: "/progress", authed: true, nodeEnv: "development" }).type).toBe("next");
    expect(decideAccess({ pathname: "/api/grade", authed: true, nodeEnv: "development" }).type).toBe("next");
  });
});

describe("fail closed in production (SC-010)", () => {
  it.each(REQUIRED_ENV)("refuses every request when %s is missing", (name) => {
    const env = { ...FULL_ENV, [name]: undefined };
    for (const authed of [true, false]) {
      for (const pathname of ["/", "/signin", "/api/grade", "/api/auth/session", "/api/cron/retention"]) {
        const d = decideAccess({ pathname, authed, nodeEnv: "production", env });
        expect(d).toEqual({ type: "unconfigured", missing: [name] });
      }
    }
  });

  it("the 503 body names no variables", () => {
    for (const name of REQUIRED_ENV) expect(UNCONFIGURED_BODY).not.toContain(name);
  });

  it("serves normally in production when fully configured", () => {
    expect(decideAccess({ pathname: "/signin", authed: false, nodeEnv: "production", env: FULL_ENV }).type).toBe("next");
    expect(decideAccess({ pathname: "/", authed: true, nodeEnv: "production", env: FULL_ENV }).type).toBe("next");
  });

  it("does not fail closed outside production (local dev may lack Google config)", () => {
    expect(decideAccess({ pathname: "/signin", authed: false, nodeEnv: "development", env: {} }).type).toBe("next");
  });
});

describe("callbackUrl handling", () => {
  it("honours only same-origin relative paths", () => {
    expect(safeCallbackUrl("/unit/x/quiz?attempt=1")).toBe("/unit/x/quiz?attempt=1");
    expect(safeCallbackUrl("/")).toBe("/");
  });

  it("ignores external, protocol-relative and malformed targets", () => {
    for (const bad of ["https://evil.example", "//evil.example", "/\\evil.example", "javascript:alert(1)", "evil.example", "", null, undefined, "/ok\r\nSet-Cookie: x=1"]) {
      expect(safeCallbackUrl(bad as string | null | undefined)).toBe("/");
    }
  });
});

describe("the concept routes and the teacher page (spec 002)", () => {
  const STUDENT_API = [
    "/api/units/y11-economics-preliminary/concepts/ensure",
    "/api/units/y11-economics-preliminary/concepts/status",
    "/api/concepts/y11-economics-preliminary.c-scarcity/illustration",
  ];
  const TEACHER_API = [
    "/api/admin/concepts/regenerate",
    "/api/admin/concepts/y11-economics-preliminary.c-scarcity/illustration",
  ];

  it("answers signed-out API requests with 401, and sends a signed-out teacher page to sign-in", () => {
    for (const p of [...STUDENT_API, ...TEACHER_API]) {
      expect(decideAccess({ pathname: p, authed: false, nodeEnv: "development" }).type).toBe("unauthenticated-api");
      expect(isPublicPath(p)).toBe(false);
    }
    expect(decideAccess({ pathname: "/admin/concepts", authed: false, nodeEnv: "development" }).type).toBe("redirect-signin");
    expect(isPublicPath("/admin/concepts")).toBe(false);
  });

  it("the optional concept settings are not required, so leaving them unset never refuses to serve", () => {
    const optional = ["REVIEW_MODEL", "ILLUSTRATION_MODEL", "CONCEPT_MODEL", "CONCEPT_DAILY_CAP", "CONCEPT_RATE_LIMIT", "ADMIN_EMAILS", "OPENROUTER_BASE_URL"];
    for (const name of optional) expect(REQUIRED_ENV).not.toContain(name);
    // production with only the required variables serves everything for a signed-in student
    for (const p of [...STUDENT_API, ...TEACHER_API, "/admin/concepts", "/unit/y11-economics-preliminary"]) {
      expect(decideAccess({ pathname: p, authed: true, nodeEnv: "production", env: FULL_ENV }).type).toBe("next");
    }
  });

  it("still fails closed in production when a required variable is missing", () => {
    for (const name of REQUIRED_ENV) {
      const d = decideAccess({ pathname: "/admin/concepts", authed: true, nodeEnv: "production", env: { ...FULL_ENV, [name]: undefined } });
      expect(d).toEqual({ type: "unconfigured", missing: [name] });
    }
  });
});
