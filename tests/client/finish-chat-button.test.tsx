// @vitest-environment jsdom
// "Chat with Claude" on a finish screen (spec 015 FR-001, FR-004, FR-005, FR-009, research R3).
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { FinishChatButton } from "@/components/FinishChatButton";
import { launchDesktop } from "@/components/claudeLaunch";

vi.mock("@/components/claudeLaunch", () => ({ launchDesktop: vi.fn() }));

const READY = { state: "ready", prompt: "Teach me", desktopHref: "claude://claude.ai/new?q=Teach%20me", webHref: "https://claude.ai/new" };
const NOT_CONNECTED = { ...READY, state: "not_connected" };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  Object.assign(navigator, { clipboard: { writeText: vi.fn().mockResolvedValue(undefined) } });
  vi.mocked(launchDesktop).mockClear();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const flush = async (ms = 0) => {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
};

describe("FinishChatButton", () => {
  it("asks the check route with the attempt id and shows the connected link when ready", async () => {
    const fetchSpy = vi.fn().mockImplementation(async () => json(READY));
    vi.stubGlobal("fetch", fetchSpy);
    render(<FinishChatButton attemptId="att-1" />);
    const a = await screen.findByRole("link", { name: "Chat with Claude" });
    expect(a.getAttribute("href")).toBe(READY.desktopHref);
    const [url, init] = fetchSpy.mock.calls[0];
    expect(url).toBe("/api/account/claude-chat");
    expect(JSON.parse(init.body)).toEqual({ attemptId: "att-1" });
  });

  it("not_connected shows the connect-first button, which never opens Claude, and turns into the link once connected, with no reload", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(json(NOT_CONNECTED)).mockResolvedValueOnce(json({ state: "not_connected" })).mockImplementation(async () => json({ state: "connected" })));
    render(
      <div>
        <span data-testid="screen">Quiz complete</span>
        <FinishChatButton attemptId="att-1" />
      </div>,
    );
    const btn = await screen.findByRole("button", { name: "Chat with Claude" });
    fireEvent.click(btn);
    await screen.findByText(/Connect Claude first/);
    expect(launchDesktop).not.toHaveBeenCalled();
    Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "visible" });
    act(() => {
      document.dispatchEvent(new Event("visibilitychange"));
    });
    const link = await screen.findByRole("link", { name: "Chat with Claude" });
    expect(link.getAttribute("href")).toBe(READY.desktopHref); // it carried the prompt and links all along
    expect(screen.getByTestId("screen")).toBeTruthy();
  });

  it.each([
    ["hidden", () => json({ state: "hidden" })],
    ["a 503", () => json({ error: "temporarily_unavailable" }, 503)],
    ["a network error", () => Promise.reject(new Error("offline"))],
  ])("%s shows nothing and stops asking", async (_name, make) => {
    const fetchSpy = vi.fn().mockImplementation(make);
    vi.stubGlobal("fetch", fetchSpy);
    const { container } = render(<FinishChatButton attemptId="att-1" />);
    await flush(30_000);
    expect(container.innerHTML).toBe("");
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it("pending: asks again at 1.5, 3, 6 and 12 seconds, shows the button when it saves, and shows nothing if it never does", async () => {
    const fetchSpy = vi.fn().mockImplementation(async () => json({ state: "pending" }));
    vi.stubGlobal("fetch", fetchSpy);
    const { container } = render(<FinishChatButton attemptId="att-1" />);
    await flush(0);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    // each wait starts once the previous answer has arrived, so let the answer settle, then step past the wait
    for (const [wait, calls] of [[1500, 2], [3000, 3], [6000, 4], [12000, 5]] as const) {
      await flush(0);
      await flush(wait + 50);
      expect(fetchSpy).toHaveBeenCalledTimes(calls);
    }
    await flush(0);
    await flush(60_000);
    expect(fetchSpy).toHaveBeenCalledTimes(5); // five asks in all, then it gives up
    expect(container.innerHTML).toBe("");
  });

  it("pending, then saved: the button appears", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(json({ state: "pending" })).mockImplementation(async () => json(READY)));
    render(<FinishChatButton attemptId="att-1" />);
    await flush(0);
    expect(screen.queryByRole("link", { name: "Chat with Claude" })).toBeNull();
    await flush(1500);
    expect(await screen.findByRole("link", { name: "Chat with Claude" })).toBeTruthy();
  });

  it("settled={false} holds the first request back until it becomes true", async () => {
    const fetchSpy = vi.fn().mockImplementation(async () => json(READY));
    vi.stubGlobal("fetch", fetchSpy);
    const { rerender } = render(<FinishChatButton attemptId="att-1" settled={false} />);
    await flush(5000);
    expect(fetchSpy).not.toHaveBeenCalled();
    rerender(<FinishChatButton attemptId="att-1" settled />);
    expect(await screen.findByRole("link", { name: "Chat with Claude" })).toBeTruthy();
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it("once a button is showing, a later failed check never removes it", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(json(NOT_CONNECTED)).mockRejectedValue(new Error("offline")));
    render(<FinishChatButton attemptId="att-1" />);
    fireEvent.click(await screen.findByRole("button", { name: "Chat with Claude" }));
    await screen.findByText(/Connect Claude first/);
    await waitFor(() => expect(screen.getByRole("button", { name: "Chat with Claude" })).toBeTruthy());
  });
});
