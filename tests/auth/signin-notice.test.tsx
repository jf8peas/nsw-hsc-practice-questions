// @vitest-environment jsdom
//
// The sign-in page's "What we keep" list (spec 013 FR-024, FR-025, FR-027): it names the 18+
// confirmation date and says what happens to an answer photo. Spec 014 FR-025: the "is not shared"
// line now also says that results and concept progress you ask Claude about go to your own Claude account and stay in
// your Claude chat history, outside the 2-year deletion. Every other line is unchanged.

import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ redirect: vi.fn() }));
vi.mock("@/lib/auth.server", () => ({ auth: vi.fn(async () => null), signIn: vi.fn() }));

afterEach(cleanup);

async function items() {
  const { default: SignInPage } = await import("@/app/signin/page");
  render(await SignInPage({ searchParams: Promise.resolve({}) }));
  const list = screen.getByRole("heading", { name: "What we keep" }).parentElement!;
  return within(list)
    .getAllByRole("listitem")
    .map((li) => li.textContent!.replace(/\s+/g, " ").trim());
}

describe("sign-in notice: What we keep", () => {
  it("says the 18+ confirmation date is kept if the student chooses to confirm", async () => {
    expect(await items()).toContain(
      "If you choose to confirm you are 18 or over, the date you confirmed it.",
    );
  });

  it("says a photo of an answer goes to an AI provider, may be used for training, is not kept", async () => {
    const photo = (await items()).find((t) => t.startsWith("A photo of an answer"));
    expect(photo).toBe(
      "A photo of an answer is sent to an AI provider to be read. The provider may use it for training. We do not keep the photo, so keep personal information out of your photos.",
    );
  });

  it("says results sent to Claude leave the app and stay in the student's Claude history (spec 014 FR-025)", async () => {
    const line = (await items()).find((t) => t.startsWith("It is stored in Australia (Sydney) and is not shared."));
    expect(line).toBe(
      "It is stored in Australia (Sydney) and is not shared. The one exception is if you choose to connect Claude: the results and concept progress you ask Claude about go to your own Claude account and stay in your Claude chat history, outside the 2-year deletion.",
    );
  });

  it("leaves the other existing lines unchanged", async () => {
    const list = await items();
    expect(list).toContain("Your name and email address, from your Google account.");
    expect(list).toContain(
      "All of it is deleted automatically 2 years after you last used the site, and earlier if you ask your teacher.",
    );
    expect(list.some((t) => t.includes("sent to a third-party AI provider (OpenRouter)"))).toBe(true);
  });
});
