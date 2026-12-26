import { describe, expect, it } from "vitest";

import { originFrom } from "@/lib/connector/oauth.server";

const h = (o: Record<string, string>) => new Headers(o);

describe("originFrom (the address shown on /account and used as the token audience)", () => {
  it("accepts a Vercel host with hyphens", () => {
    expect(originFrom(h({ host: "nsw-hsc-practice-questions.vercel.app", "x-forwarded-proto": "https" }))).toBe(
      "https://nsw-hsc-practice-questions.vercel.app",
    );
  });

  it("prefers x-forwarded-host and takes the first value", () => {
    expect(originFrom(h({ "x-forwarded-host": "app.example.com, other", host: "internal" }))).toBe("https://app.example.com");
  });

  it("uses http for localhost with a port when no protocol is forwarded", () => {
    expect(originFrom(h({ host: "localhost:3000" }))).toBe("http://localhost:3000");
  });

  it("rejects a host with unexpected characters and falls back to nothing without a url", () => {
    expect(originFrom(h({ host: "evil.com/path" }))).toBe("");
    expect(originFrom(h({ host: "a b" }))).toBe("");
  });
});
