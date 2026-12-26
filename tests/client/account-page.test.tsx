// @vitest-environment jsdom
//
// The /account page (spec 013): the right state for declared, not declared and database
// unavailable, with the name and email read-only. In an outage it never claims either state.

import { cleanup, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { asSessionUser, setupTestEnv, type TestEnv } from "../helpers/env";
import { seedUser } from "../helpers/fixtures";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
// The real Shell renders the async UserMenu, which jsdom cannot render; the header has its own test.
vi.mock("@/components/Shell", () => ({
  Shell: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

let env: TestEnv | undefined;
afterEach(async () => {
  cleanup();
  await env?.close();
  env = undefined;
});

async function renderPage(declaredAt?: Date | null) {
  env = await setupTestEnv();
  const row = await seedUser(env.db, {
    name: "Ada Lovelace",
    email: "ada@example.com",
    ...(declaredAt ? { adultDeclaredAt: declaredAt } : {}),
  });
  env.signedInAs(asSessionUser(row));
  return env;
}

async function show() {
  const { default: AccountPage } = await import("@/app/account/page");
  render(await AccountPage());
}

describe("/account", () => {
  it("shows name and email read-only and the not-declared state", async () => {
    await renderPage();
    await show();
    expect(screen.getByRole("heading", { name: "Features for students 18 and over" })).toBeTruthy();
    expect(screen.getByText("Ada Lovelace")).toBeTruthy();
    expect(screen.getByText("ada@example.com")).toBeTruthy();
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.getByRole("button").textContent).toBe("I confirm I am 18 or over");
    expect(document.body.textContent).toContain("There are none yet.");
  });

  it("shows the declared state with the date in Sydney time", async () => {
    // 13:30 UTC on 25 December is 00:30 on 26 December in Sydney (UTC+11).
    await renderPage(new Date("2026-12-25T13:30:00Z"));
    await show();
    expect(document.body.textContent).toContain("You confirmed you are 18 or over on 26 December 2026.");
    expect(screen.getByRole("button").textContent).toBe("Remove my confirmation");
  });

  it("opens in an outage and claims neither state", async () => {
    const e = await renderPage(new Date("2026-12-25T13:30:00Z"));
    e.databaseDown();
    await show();

    expect(document.body.textContent).toContain("This setting cannot be shown right now.");
    expect(screen.queryByRole("button")).toBeNull();
    expect(document.body.textContent).not.toContain("You confirmed");
    expect(document.body.textContent).not.toContain("I confirm I am 18");
    expect(document.body.textContent).not.toContain("There are none yet");
    // The name and email still come from the session.
    expect(screen.getByText("ada@example.com")).toBeTruthy();
  });
});
