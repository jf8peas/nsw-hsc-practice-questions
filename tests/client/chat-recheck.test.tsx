// @vitest-environment jsdom
// The connection re-check (spec 015 FR-009a, scenario 4.7, research R14): a not-connected button checks again when
// pressed and when the student returns to the page, with no reload; a connected button never checks.
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ChatWithClaudeButton } from "@/components/ChatWithClaudeButton";
import { launchDesktop } from "@/components/claudeLaunch";

vi.mock("@/components/claudeLaunch", () => ({ launchDesktop: vi.fn() }));

const PROMPT = "Teach me this idea";
const props = { label: "Learn with Claude", prompt: PROMPT, desktopHref: "claude://claude.ai/new?q=x", webHref: "https://claude.ai/new" };
const reply = (state: string, status = 200) => new Response(JSON.stringify({ state }), { status });

beforeEach(() => {
  Object.assign(navigator, { clipboard: { writeText: vi.fn().mockResolvedValue(undefined) } });
  vi.mocked(launchDesktop).mockClear();
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const comeBack = () => {
  Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "visible" });
  act(() => {
    document.dispatchEvent(new Event("visibilitychange"));
    window.dispatchEvent(new Event("focus"));
  });
};

describe("re-check on press", () => {
  it("posts to the check route with no attempt id", async () => {
    const fetchSpy = vi.fn().mockImplementation(async () => reply("not_connected"));
    vi.stubGlobal("fetch", fetchSpy);
    render(<ChatWithClaudeButton {...props} connected={false} />);
    fireEvent.click(screen.getByRole("button", { name: "Learn with Claude" }));
    await screen.findByText(/Connect Claude first/);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    const [url, init] = fetchSpy.mock.calls[0];
    expect(url).toBe("/api/account/claude-chat");
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body)).toEqual({});
  });

  it("connected now: it becomes the link, copies, opens Claude in that press, and shows the panel with the browser link", async () => {
    vi.stubGlobal("fetch", vi.fn().mockImplementation(async () => reply("connected")));
    render(<ChatWithClaudeButton {...props} connected={false} />);
    fireEvent.click(screen.getByRole("button", { name: "Learn with Claude" }));
    await waitFor(() => expect(launchDesktop).toHaveBeenCalledWith("claude://claude.ai/new?q=x"));
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith(PROMPT);
    expect(await screen.findByRole("link", { name: "Learn with Claude" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Open Claude in your browser" })).toBeTruthy();
    expect(screen.queryByText(/Connect Claude first/)).toBeNull();
  });

  it("still not connected: the message, and Claude does not open", async () => {
    vi.stubGlobal("fetch", vi.fn().mockImplementation(async () => reply("not_connected")));
    render(<ChatWithClaudeButton {...props} connected={false} />);
    fireEvent.click(screen.getByRole("button", { name: "Learn with Claude" }));
    await screen.findByText(/Connect Claude first/);
    expect(launchDesktop).not.toHaveBeenCalled();
  });

  it("hidden (the declaration was withdrawn): the button goes", async () => {
    vi.stubGlobal("fetch", vi.fn().mockImplementation(async () => reply("hidden")));
    render(<ChatWithClaudeButton {...props} connected={false} />);
    fireEvent.click(screen.getByRole("button", { name: "Learn with Claude" }));
    await waitFor(() => expect(screen.queryByRole("button", { name: "Learn with Claude" })).toBeNull());
    expect(launchDesktop).not.toHaveBeenCalled();
  });

  it("a failed check (503 or offline) keeps the connect-first message", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(reply("x", 503)));
    render(<ChatWithClaudeButton {...props} connected={false} />);
    fireEvent.click(screen.getByRole("button", { name: "Learn with Claude" }));
    await screen.findByText(/Connect Claude first/);
    cleanup();
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    render(<ChatWithClaudeButton {...props} connected={false} />);
    fireEvent.click(screen.getByRole("button", { name: "Learn with Claude" }));
    await screen.findByText(/Connect Claude first/);
    expect(launchDesktop).not.toHaveBeenCalled();
  });
});

describe("re-check on return to the page (scenario 4.7)", () => {
  it("flips to the connected link by itself, with no reload, and says to press again", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(reply("not_connected")).mockImplementation(async () => reply("connected")));
    render(
      <div>
        <span data-testid="finish-screen">Quiz complete</span>
        <ChatWithClaudeButton {...props} connected={false} />
      </div>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Learn with Claude" }));
    await screen.findByText(/Connect Claude first/);
    comeBack();
    expect(await screen.findByText("Claude is connected. Press the button again to open it.")).toBeTruthy();
    const link = screen.getByRole("link", { name: "Learn with Claude" });
    expect(link.getAttribute("href")).toBe("claude://claude.ai/new?q=x");
    expect(screen.getByTestId("finish-screen")).toBeTruthy(); // the page was not reloaded or remounted
  });

  it("five buttons on one page share ONE request when the student returns", async () => {
    const fetchSpy = vi.fn().mockImplementation(async () => reply("connected"));
    vi.stubGlobal("fetch", fetchSpy);
    render(
      <div>
        {[1, 2, 3, 4, 5].map((n) => (
          <ChatWithClaudeButton key={n} {...props} accessibleName={`Learn with Claude: concept ${n}`} connected={false} />
        ))}
      </div>,
    );
    comeBack();
    await waitFor(() => expect(screen.getAllByRole("link")).toHaveLength(5));
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it("a connected button makes no request on press, on focus or on return", async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);
    render(<ChatWithClaudeButton {...props} connected />);
    comeBack();
    fireEvent.click(screen.getByRole("link", { name: "Learn with Claude" }));
    await waitFor(() => expect(screen.getByRole("status").textContent).toContain("Prompt copied."));
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("stops listening once connected (a later return makes no request)", async () => {
    const fetchSpy = vi.fn().mockImplementation(async () => reply("connected"));
    vi.stubGlobal("fetch", fetchSpy);
    render(<ChatWithClaudeButton {...props} connected={false} />);
    comeBack();
    await screen.findByRole("link", { name: "Learn with Claude" });
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    comeBack();
    await Promise.resolve();
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });
});
