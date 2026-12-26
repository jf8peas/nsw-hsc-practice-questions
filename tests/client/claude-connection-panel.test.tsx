// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const navigation = vi.hoisted(() => ({ refresh: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: navigation.refresh }) }));

import { ClaudeConnectionPanel } from "@/components/ClaudeConnectionPanel";

let fetchMock: ReturnType<typeof vi.fn>;
beforeEach(() => {
  navigation.refresh.mockClear();
  fetchMock = vi.fn(async () => ({ ok: true }));
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("ClaudeConnectionPanel", () => {
  it("Disconnect Claude sends a DELETE that carries nothing, then refreshes", async () => {
    render(<ClaudeConnectionPanel state={{ kind: "connected", since: "26 December 2026", declared: true }} />);
    fireEvent.click(screen.getByRole("button", { name: "Disconnect Claude" }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledWith("/api/account/claude-connection", { method: "DELETE" }));
    await waitFor(() => expect(navigation.refresh).toHaveBeenCalledTimes(1));
  });

  it("a failure shows an alert and still refreshes so the true state shows", async () => {
    fetchMock.mockResolvedValueOnce({ ok: false });
    render(<ClaudeConnectionPanel state={{ kind: "connected", since: "26 December 2026", declared: true }} />);
    fireEvent.click(screen.getByRole("button", { name: "Disconnect Claude" }));
    await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("did not work"));
    expect(navigation.refresh).toHaveBeenCalled();
  });

  it("a second tap while it runs does nothing", async () => {
    let release: (v: { ok: boolean }) => void = () => {};
    fetchMock.mockImplementationOnce(() => new Promise((r) => (release = r)));
    render(<ClaudeConnectionPanel state={{ kind: "connected", since: "x", declared: true }} />);
    const btn = screen.getByRole("button");
    fireEvent.click(btn);
    fireEvent.click(btn);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    release({ ok: true });
    await waitFor(() => expect(navigation.refresh).toHaveBeenCalled());
  });

  it("ready: shows the address and copies it", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });
    render(<ClaudeConnectionPanel state={{ kind: "ready", address: "https://app.example/api/mcp" }} />);
    expect(screen.getByText("https://app.example/api/mcp")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Copy address" }));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith("https://app.example/api/mcp"));
    expect(await screen.findByText("Address copied.")).toBeTruthy();
  });

  it("unavailable claims no state and has no button", () => {
    render(<ClaudeConnectionPanel state={{ kind: "unavailable" }} />);
    expect(screen.queryByRole("button")).toBeNull();
    expect(document.body.textContent).toContain("cannot be shown right now");
  });
});
