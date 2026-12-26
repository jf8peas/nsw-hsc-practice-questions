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
vi.mock("next/headers", () => ({ headers: async () => new Headers({ host: "localhost" }) }));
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
    expect(screen.getByRole("button", { name: "I confirm I am 18 or over" })).toBeTruthy();
    expect(document.body.textContent).toContain("such as chatting with Claude about your results");
  });

  it("shows the declared state with the date in Sydney time", async () => {
    // 13:30 UTC on 25 December is 00:30 on 26 December in Sydney (UTC+11).
    await renderPage(new Date("2026-12-25T13:30:00Z"));
    await show();
    expect(document.body.textContent).toContain("You confirmed you are 18 or over on 26 December 2026.");
    expect(screen.getByRole("button", { name: "Remove my confirmation" })).toBeTruthy();
  });

  it("opens in an outage and claims neither state", async () => {
    const e = await renderPage(new Date("2026-12-25T13:30:00Z"));
    e.databaseDown();
    await show();

    expect(document.body.textContent).toContain("This setting cannot be shown right now.");
    expect(screen.queryByRole("button")).toBeNull();
    expect(document.body.textContent).not.toContain("You confirmed");
    expect(document.body.textContent).not.toContain("I confirm I am 18");
    expect(document.body.textContent).not.toContain("such as chatting with Claude");
    // The name and email still come from the session.
    expect(screen.getByText("ada@example.com")).toBeTruthy();
  });
});

describe("the Claude section (spec 014)", () => {
  async function connectFor(row: { id: string }) {
    const q = await import("@/lib/db/queries/connector.server");
    await q.createConnection(env!.db, { userId: row.id, clientId: "c", refreshHash: `rh-${row.id}` });
  }

  it("not declared: the 18-or-over note, no address and no button", async () => {
    await renderPage();
    await show();
    expect(document.body.textContent).toContain("Claude chat is for students who are 18 or over.");
    expect(document.body.textContent).not.toContain("/api/mcp");
    expect(screen.queryByRole("button", { name: "Copy address" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Disconnect Claude" })).toBeNull();
  });

  it("declared and not connected: the address, the steps and Copy", async () => {
    await renderPage(new Date("2026-12-25T13:30:00Z"));
    await show();
    expect(document.body.textContent).toContain("http://localhost/api/mcp");
    expect(document.body.textContent).toContain("Sign in with the same Google account");
    expect(document.body.textContent).toContain("2-year");
    expect(screen.getByRole("button", { name: "Copy address" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Disconnect Claude" })).toBeNull();
  });

  it("connected: when it began and Disconnect Claude; no address", async () => {
    const e = await renderPage(new Date("2026-12-25T13:30:00Z"));
    const [row] = await e.db.select().from((await import("@/lib/db/schema")).users);
    await connectFor(row);
    await show();
    expect(document.body.textContent).toContain("Claude is connected (since ");
    expect(screen.getByRole("button", { name: "Disconnect Claude" })).toBeTruthy();
    expect(document.body.textContent).not.toContain("/api/mcp");
    // spec 015 FR-009b: it can be added again without disconnecting first; the page hands the panel the connector address
    const add = screen.getByRole("link", { name: "Add to Claude" }) as HTMLAnchorElement;
    expect(new URL(add.href).searchParams.get("connectorUrl")).toBe("http://localhost/api/mcp");
    expect(new URL(add.href).searchParams.get("connectorName")).toBe("NSW HSC Practice");
  });

  it("connected but the declaration was withdrawn: still offers Disconnect and says Claude can read nothing", async () => {
    const e = await renderPage();
    const [row] = await e.db.select().from((await import("@/lib/db/schema")).users);
    await connectFor(row);
    await show();
    expect(screen.getByRole("button", { name: "Disconnect Claude" })).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Add to Claude" })).toBeNull(); // adding again would not help while it is off
    expect(document.body.textContent).toContain("Claude cannot read anything while your 18+ confirmation is off");
  });

  it("database unavailable: claims neither state", async () => {
    const e = await renderPage(new Date("2026-12-25T13:30:00Z"));
    e.databaseDown();
    await show();
    expect(screen.queryByRole("button", { name: "Disconnect Claude" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Copy address" })).toBeNull();
    expect(document.body.textContent).not.toContain("Claude is connected");
  });
});
