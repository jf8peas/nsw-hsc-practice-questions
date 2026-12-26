// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ChatWithClaudeButton } from "@/components/ChatWithClaudeButton";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const PROMPT = 'Help me understand my NSW HSC Practice result "X" from 1 January 2027.';
const HREF = "https://claude.ai/new?q=abc";

describe("ChatWithClaudeButton", () => {
  it("is a link that opens Claude in a new tab, safely", () => {
    render(<ChatWithClaudeButton prompt={PROMPT} href={HREF} />);
    const a = screen.getByRole("link", { name: "Chat with Claude" });
    expect(a.getAttribute("href")).toBe(HREF);
    expect(a.getAttribute("target")).toBe("_blank");
    expect(a.getAttribute("rel")).toBe("noopener noreferrer");
    expect(a.style.minHeight).toBe("44px");
  });

  it("copies the prompt on tap and says so", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });
    render(<ChatWithClaudeButton prompt={PROMPT} href={HREF} />);
    fireEvent.click(screen.getByRole("link"));
    await waitFor(() => expect(screen.getByRole("status").textContent).toContain("Prompt copied. If it does not appear in Claude, paste it."));
    expect(writeText).toHaveBeenCalledWith(PROMPT);
    expect(screen.queryByRole("textbox")).toBeNull();
  });

  it("when the clipboard is refused, shows the prompt in a read-only box with the same message", async () => {
    Object.assign(navigator, { clipboard: { writeText: vi.fn().mockRejectedValue(new Error("denied")) } });
    render(<ChatWithClaudeButton prompt={PROMPT} href={HREF} />);
    fireEvent.click(screen.getByRole("link"));
    const box = (await screen.findByRole("textbox")) as HTMLTextAreaElement;
    expect(box.readOnly).toBe(true);
    expect(box.value).toBe(PROMPT);
    expect(screen.getByRole("status").textContent).toContain("Prompt copied. If it does not appear in Claude, paste it.");
  });
});
