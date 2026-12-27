// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ChatWithClaudeButton } from "@/components/ChatWithClaudeButton";

vi.mock("@/components/claudeLaunch", () => ({ launchDesktop: vi.fn() }));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const PROMPT = 'Teach me from my NSW HSC Practice result "X" from 1 January 2027.';
const DESKTOP = "claude://claude.ai/new?q=abc";
const WEB = "https://claude.ai/new";
const props = { label: "Chat with Claude", prompt: PROMPT, desktopHref: DESKTOP, webHref: WEB };

describe("ChatWithClaudeButton, connected", () => {
  it("is a link to the desktop address (no new tab), at least 44px tall", () => {
    render(<ChatWithClaudeButton {...props} connected />);
    const a = screen.getByRole("link", { name: "Chat with Claude" });
    expect(a.getAttribute("href")).toBe(DESKTOP);
    expect(a.getAttribute("target")).toBeNull();
    expect((a as HTMLElement).style.minHeight).toBe("44px");
  });

  it("copies the prompt on press and tells the student to send it and press the voice button, with the browser link", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });
    render(<ChatWithClaudeButton {...props} connected />);
    fireEvent.click(screen.getByRole("link", { name: "Chat with Claude" }));
    await waitFor(() => expect(screen.getByRole("status").textContent).toContain("Prompt copied."));
    expect(writeText).toHaveBeenCalledWith(PROMPT);
    const text = screen.getByRole("status").textContent!;
    expect(text).toContain("In Claude, send the prompt, then press the voice button to talk.");
    expect(text).toContain("Claude did not open?");
    expect(text).not.toMatch(/voice (mode )?(starts|will start|begins|turns on) (by itself|automatically)/i);
    const web = screen.getByRole("link", { name: "Open Claude in your browser" });
    expect(web.getAttribute("href")).toBe(WEB);
    expect(web.getAttribute("href")).not.toContain("?q=");
    expect(web.getAttribute("target")).toBe("_blank");
    expect(web.getAttribute("rel")).toBe("noopener noreferrer");
    expect(screen.queryByRole("textbox")).toBeNull();
  });

  it("when the clipboard is refused, shows the prompt in a read-only box and still offers the browser link", async () => {
    Object.assign(navigator, { clipboard: { writeText: vi.fn().mockRejectedValue(new Error("denied")) } });
    render(<ChatWithClaudeButton {...props} connected />);
    fireEvent.click(screen.getByRole("link", { name: "Chat with Claude" }));
    const box = (await screen.findByRole("textbox")) as HTMLTextAreaElement;
    expect(box.readOnly).toBe(true);
    expect(box.value).toBe(PROMPT);
    const text = screen.getByRole("status").textContent!;
    expect(text).not.toContain("Prompt copied.");
    expect(text).toContain("Copy this prompt and paste it into Claude:");
    expect(text).toContain("press the voice button");
    expect(screen.getByRole("link", { name: "Open Claude in your browser" })).toBeTruthy();
  });

  it("uses the accessible name it is given, which includes the visible label (FR-006)", () => {
    render(<ChatWithClaudeButton {...props} label="Learn with Claude" accessibleName="Learn with Claude: Banked tracks" connected />);
    expect(screen.getByRole("link", { name: "Learn with Claude: Banked tracks" })).toBeTruthy();
  });

  it("shows the chat-and-sparkle icon before the label, and the icon is decorative", () => {
    render(<ChatWithClaudeButton {...props} connected />);
    const a = screen.getByRole("link", { name: "Chat with Claude" });
    expect(a.textContent).toBe("Chat with Claude");
    const svg = a.querySelector("svg")!;
    expect(svg).toBeTruthy();
    expect(svg.getAttribute("aria-hidden")).toBe("true");
    expect(a.firstElementChild).toBe(svg); // icon first, then the label
  });

  it("compact is the icon alone, named and titled by accessibleName; the not-connected one too", () => {
    render(<ChatWithClaudeButton {...props} label="Learn with Claude" accessibleName="Learn with Claude: Banked tracks" compact connected />);
    const a = screen.getByRole("link", { name: "Learn with Claude: Banked tracks" });
    expect(a.textContent).toBe("");
    expect(a.getAttribute("title")).toBe("Learn with Claude: Banked tracks");
    cleanup();
    render(<ChatWithClaudeButton {...props} label="Learn with Claude" accessibleName="Learn with Claude: Banked tracks" compact connected={false} />);
    const b = screen.getByRole("button", { name: "Learn with Claude: Banked tracks" });
    expect(b.textContent).toBe("");
    expect(b.querySelector("svg")).toBeTruthy();
  });

  it("makes no network request when pressed", async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    Object.assign(navigator, { clipboard: { writeText: vi.fn().mockResolvedValue(undefined) } });
    render(<ChatWithClaudeButton {...props} connected />);
    fireEvent.click(screen.getByRole("link", { name: "Chat with Claude" }));
    await waitFor(() => expect(screen.getByRole("status").textContent).toContain("Prompt copied."));
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});

describe("ChatWithClaudeButton, not connected (FR-009)", () => {
  const stillNotConnected = () => vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ state: "not_connected" }), { status: 200 })));

  it("is a button with no claude:// address", () => {
    render(<ChatWithClaudeButton {...props} connected={false} />);
    expect(screen.getByRole("button", { name: "Chat with Claude" })).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Chat with Claude" })).toBeNull();
    expect(document.body.innerHTML).not.toContain("claude://");
  });

  it("pressing it says to connect first, links to Account in a NEW TAB, and never opens Claude", async () => {
    stillNotConnected();
    const { launchDesktop } = await import("@/components/claudeLaunch");
    render(<ChatWithClaudeButton {...props} connected={false} />);
    fireEvent.click(screen.getByRole("button", { name: "Chat with Claude" }));
    const note = await screen.findByText(/Connect Claude first/);
    expect(note.textContent).toContain("then come back here and press this again.");
    const account = screen.getByRole("link", { name: "Go to Account" });
    expect(account.getAttribute("href")).toBe("/account");
    expect(account.getAttribute("target")).toBe("_blank");
    expect(account.getAttribute("rel")).toBe("noopener noreferrer");
    expect(launchDesktop).not.toHaveBeenCalled();
    expect(document.body.innerHTML).not.toContain("claude://");
  });

  it("the Account link never loses the page: it is not a button that navigates this tab", async () => {
    stillNotConnected();
    render(<ChatWithClaudeButton {...props} connected={false} />);
    fireEvent.click(screen.getByRole("button", { name: "Chat with Claude" }));
    await screen.findByText(/Connect Claude first/);
    expect(screen.getByRole("link", { name: "Go to Account" }).getAttribute("target")).toBe("_blank");
  });
});
