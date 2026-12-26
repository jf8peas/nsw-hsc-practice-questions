// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const navigation = vi.hoisted(() => ({ refresh: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: navigation.refresh }) }));

import { ClaudeConnectionPanel } from "@/components/ClaudeConnectionPanel";
import { CONNECTOR_NAME, FALLBACK_INSTRUCTION, buildChatPrompt, buildConceptPrompt } from "@/lib/connector/prompt";

const ADDRESS = "https://app.example/api/mcp";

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
    render(<ClaudeConnectionPanel state={{ kind: "connected", since: "26 December 2026", declared: true, address: ADDRESS }} />);
    fireEvent.click(screen.getByRole("button", { name: "Disconnect Claude" }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledWith("/api/account/claude-connection", { method: "DELETE" }));
    await waitFor(() => expect(navigation.refresh).toHaveBeenCalledTimes(1));
  });

  it("a failure shows an alert and still refreshes so the true state shows", async () => {
    fetchMock.mockResolvedValueOnce({ ok: false });
    render(<ClaudeConnectionPanel state={{ kind: "connected", since: "26 December 2026", declared: true, address: ADDRESS }} />);
    fireEvent.click(screen.getByRole("button", { name: "Disconnect Claude" }));
    await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("did not work"));
    expect(navigation.refresh).toHaveBeenCalled();
  });

  it("a second tap while it runs does nothing", async () => {
    let release: (v: { ok: boolean }) => void = () => {};
    fetchMock.mockImplementationOnce(() => new Promise((r) => (release = r)));
    render(<ClaudeConnectionPanel state={{ kind: "connected", since: "x", declared: true, address: ADDRESS }} />);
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
    const add = screen.getByRole("link", { name: "Add to Claude" }) as HTMLAnchorElement;
    expect(new URL(add.href).searchParams.get("connectorName")).toBe("NSW HSC Practice");
    expect(new URL(add.href).searchParams.get("connectorUrl")).toBe("https://app.example/api/mcp");
    fireEvent.click(screen.getByRole("button", { name: "Copy address" }));
    await waitFor(() => expect(writeText).toHaveBeenCalledWith("https://app.example/api/mcp"));
    expect(await screen.findByText("Address copied.")).toBeTruthy();
  });

  it("unavailable claims no state and has no button", () => {
    render(<ClaudeConnectionPanel state={{ kind: "unavailable" }} />);
    expect(screen.queryByRole("button")).toBeNull();
    expect(document.body.textContent).toContain("cannot be shown right now");
  });

  // ---- "Add to Claude" in the connected state (spec 015 FR-009b, FR-009c, scenario 4.6) ----------------------------------
  it("connected: 'Add to Claude' sits beside 'Disconnect Claude', names the connector and carries the address, and says no need to disconnect first", () => {
    render(<ClaudeConnectionPanel state={{ kind: "connected", since: "27 December 2026", declared: true, address: ADDRESS }} />);
    const add = screen.getByRole("link", { name: "Add to Claude" }) as HTMLAnchorElement;
    const url = new URL(add.href);
    expect(url.searchParams.get("connectorName")).toBe(CONNECTOR_NAME);
    expect(url.searchParams.get("connectorUrl")).toBe(ADDRESS);
    expect(add.getAttribute("target")).toBe("_blank");
    expect(add.getAttribute("rel")).toBe("noopener noreferrer");
    const disconnect = screen.getByRole("button", { name: "Disconnect Claude" });
    expect(add.parentElement).toBe(disconnect.parentElement); // side by side
    expect(screen.getByText(/add it again here\. You do not need to disconnect first/)).toBeTruthy();
    expect(screen.getByText(/remove that one in Claude first/)).toBeTruthy();
  });

  it("connected: 'Add to Claude' is still there after a failed disconnect", async () => {
    fetchMock.mockResolvedValueOnce({ ok: false });
    render(<ClaudeConnectionPanel state={{ kind: "connected", since: "x", declared: true, address: ADDRESS }} />);
    fireEvent.click(screen.getByRole("button", { name: "Disconnect Claude" }));
    await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("did not work"));
    expect(screen.getByRole("link", { name: "Add to Claude" })).toBeTruthy();
  });

  it("connected but the 18+ confirmation is off: no 'Add to Claude' (adding again would not help), and the explanation shows", () => {
    render(<ClaudeConnectionPanel state={{ kind: "connected", since: "x", declared: false, address: ADDRESS }} />);
    expect(screen.queryByRole("link", { name: "Add to Claude" })).toBeNull();
    expect(screen.getByText(/Claude cannot read anything while your 18\+ confirmation is off/)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Disconnect Claude" })).toBeTruthy();
  });

  it("ready: 'Add to Claude' and 'Copy address' are both there", () => {
    render(<ClaudeConnectionPanel state={{ kind: "ready", address: ADDRESS }} />);
    expect(screen.getByRole("link", { name: "Add to Claude" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Copy address" })).toBeTruthy();
  });

  it("the connector name in the add link, and in both prompts, is the one shared value (FR-009c)", () => {
    render(<ClaudeConnectionPanel state={{ kind: "connected", since: "x", declared: true, address: ADDRESS }} />);
    const fromLink = new URL((screen.getByRole("link", { name: "Add to Claude" }) as HTMLAnchorElement).href).searchParams.get("connectorName")!;
    const result = buildChatPrompt({ unitTitle: "Unit", dateLabel: "1 January 2027", attemptId: "id-1" });
    const concept = buildConceptPrompt({ conceptName: "Idea", unitTitle: "Unit", unitId: "u", conceptId: "u.c-1" });
    expect(fromLink).toBe(CONNECTOR_NAME);
    for (const p of [result, concept]) {
      expect(p).toContain(`Use the ${fromLink} connector`);
      expect(p).toContain(FALLBACK_INSTRUCTION);
    }
  });
});
