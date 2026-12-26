// @vitest-environment jsdom
//
// The approval page (spec 014): an invalid request shows an error and no form; a declared student sees the consent
// screen with the fixed wording; the 18+ gate is covered in declaration-gate.test.tsx.

import { cleanup, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { asSessionUser, setupTestEnv, type TestEnv } from "../helpers/env";
import { seedUser } from "../helpers/fixtures";
import { authorizeFields, declare, pkce, registerClient } from "../helpers/connector";

vi.mock("@/components/Shell", () => ({ Shell: ({ children }: { children: ReactNode }) => <div>{children}</div> }));
vi.mock("next/headers", () => ({ headers: async () => new Headers({ host: "localhost" }) }));

let env: TestEnv | undefined;
afterEach(async () => {
  cleanup();
  await env?.close();
  env = undefined;
});

async function show(query: Record<string, string>) {
  const { default: Page } = await import("@/app/oauth/authorize/page");
  render(await Page({ searchParams: Promise.resolve(query) }));
}

async function declaredStudent() {
  env = await setupTestEnv();
  const user = await seedUser(env.db, { name: "Ada Lovelace" });
  await declare(env, user.id);
  env.signedInAs(asSessionUser(user));
  return user;
}

describe("/oauth/authorize", () => {
  it("shows the consent wording with Allow and Cancel for a declared student", async () => {
    await declaredStudent();
    const clientId = await registerClient();
    await show(authorizeFields(clientId, pkce().challenge));
    const text = document.body.textContent ?? "";
    expect(text).toContain("Claude wants to read your NSW HSC Practice results.");
    expect(text).toContain("It cannot change anything, and it cannot read anyone else");
    expect(text).toContain("The results and concept progress you ask Claude about are sent to your Claude account and stay in your Claude chat history");
    expect(text).toContain("outside the app");
    expect(text).toContain("2-year deletion");
    expect(text).toContain("disconnect at any time from Account");
    expect(text).toContain("Ada");
    expect(text).not.toContain("example.com");
    expect(screen.getByRole("button", { name: "Allow" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Cancel" })).toBeTruthy();
    const form = document.querySelector("form")!;
    expect(form.getAttribute("action")).toBe("/api/oauth/consent");
    expect(form.getAttribute("method")).toBe("post");
  });

  it.each([
    ["a forged client", (c: string) => ({ client_id: c.slice(0, -2) + "xx" })],
    ["a foreign redirect", () => ({ redirect_uri: "https://evil.example/cb" })],
    ["a plain challenge", () => ({ code_challenge_method: "plain" })],
    ["a foreign resource", () => ({ resource: "https://evil.example/api/mcp" })],
  ])("%s shows an error and no consent form", async (_n, tweak) => {
    await declaredStudent();
    const clientId = await registerClient();
    await show({ ...authorizeFields(clientId, pkce().challenge), ...tweak(clientId) });
    expect(document.body.textContent).toContain("This connection request is not valid");
    expect(document.querySelector("form")).toBeNull();
    expect(screen.queryByRole("button", { name: "Allow" })).toBeNull();
  });
});

describe("the 18+ gate on the approval page (spec 014 FR-001)", () => {
  it("an undeclared student is told the connector is for 18 or over, with a link to Account and no form", async () => {
    env = await setupTestEnv();
    const user = await seedUser(env.db);
    env.signedInAs(asSessionUser(user));
    const clientId = await registerClient();
    await show(authorizeFields(clientId, pkce().challenge));
    expect(document.body.textContent).toContain("This connector is for students who are 18 or over");
    expect(document.querySelector("a")?.getAttribute("href")).toBe("/account");
    expect(document.querySelector("form")).toBeNull();
    expect(screen.queryByRole("button", { name: "Allow" })).toBeNull();
  });

  it("a student whose declaration was withdrawn is gated too", async () => {
    const user = await declaredStudent();
    await declare(env!, user.id, false);
    const clientId = await registerClient();
    await show(authorizeFields(clientId, pkce().challenge));
    expect(document.body.textContent).toContain("18 or over");
    expect(document.querySelector("form")).toBeNull();
  });

  it("when the database is down it says to try again shortly and shows no form", async () => {
    const user = await declaredStudent();
    void user;
    const clientId = await registerClient();
    env!.databaseDown();
    await show(authorizeFields(clientId, pkce().challenge));
    expect(document.body.textContent).toContain("try again shortly");
    expect(document.body.textContent).not.toContain("18 or over");
    expect(document.querySelector("form")).toBeNull();
  });
});
