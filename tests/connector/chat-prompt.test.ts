import { describe, expect, it } from "vitest";

import { buildChatPrompt, chatLink } from "@/lib/connector/prompt";

const ID = "7c1f2e0a-1111-4222-8333-444455556666";

describe("the Chat with Claude prompt (FR-022, FR-024)", () => {
  it("names the unit, the date and the result id, in under 300 characters", () => {
    const p = buildChatPrompt({ unitTitle: "Economics essay writing", dateLabel: "14 December 2026", attemptId: ID });
    expect(p.length).toBeLessThanOrEqual(300);
    expect(p).toContain('"Economics essay writing"');
    expect(p).toContain("14 December 2026");
    expect(p).toContain(`result_id ${ID}`);
    expect(p).toContain("NSW HSC Practice connector");
  });

  it("is capped even for a very long title, and carries no answer, marks or feedback", () => {
    const p = buildChatPrompt({ unitTitle: "T".repeat(500), dateLabel: "1 January 2027", attemptId: ID });
    expect(p.length).toBeLessThanOrEqual(300);
    const secretAnswer = "MY-SECRET-ANSWER";
    const secretMarks = "15/20";
    const secretFeedback = "MARKER-FEEDBACK";
    for (const s of [secretAnswer, secretMarks, secretFeedback]) expect(p).not.toContain(s);
  });

  it("the link is https://claude.ai/new?q= plus the encoded prompt", () => {
    const p = buildChatPrompt({ unitTitle: "A & B", dateLabel: "1 January 2027", attemptId: ID });
    const link = chatLink(p);
    expect(link.startsWith("https://claude.ai/new?q=")).toBe(true);
    expect(decodeURIComponent(link.slice("https://claude.ai/new?q=".length))).toBe(p);
    expect(link).not.toContain("claude://");
  });
});
