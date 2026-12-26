import { describe, expect, it } from "vitest";

import { UNITS, conceptsOf } from "@/content";
import {
  CONNECTOR_NAME,
  FALLBACK_INSTRUCTION,
  MAX_PROMPT,
  buildChatPrompt,
  buildConceptPrompt,
  chatLinks,
  connectorInstallLink,
} from "@/lib/connector/prompt";

const ID = "7c1f2e0a-1111-4222-8333-444455556666";
const FALLBACK =
  "If you cannot use the NSW HSC Practice connector, say so, tell me to switch it on or add it again from the Account page of the NSW HSC Practice app, and do not guess.";

const resultPrompt = (over: Partial<Parameters<typeof buildChatPrompt>[0]> = {}) =>
  buildChatPrompt({ unitTitle: "Economics essay writing", dateLabel: "14 December 2026", attemptId: ID, ...over });
const conceptPrompt = (over: Partial<Parameters<typeof buildConceptPrompt>[0]> = {}) =>
  buildConceptPrompt({ conceptName: "Banked tracks", unitTitle: "Advanced Mechanics", unitId: "y12-physics-advanced-mechanics", conceptId: "y12-physics-advanced-mechanics.c-banked", ...over });

describe("the result prompt (FR-011, FR-013a)", () => {
  it("names the unit and date, carries the result id, names the connector, and asks to teach then practise", () => {
    const p = resultPrompt();
    expect(p).toContain('"Economics essay writing"');
    expect(p).toContain("14 December 2026");
    expect(p).toContain(`result_id ${ID}`);
    expect(p).toContain(`Use the ${CONNECTOR_NAME} connector`);
    expect(p).toContain("teach the ideas that cost me marks, then give me practice questions");
  });

  it("ends with the instruction for when Claude cannot use the connector, word for word", () => {
    expect(FALLBACK_INSTRUCTION).toBe(FALLBACK);
    expect(resultPrompt().endsWith(FALLBACK)).toBe(true);
  });

  it("a very long title is shortened with an ellipsis, but the id and the instruction are never cut", () => {
    const p = resultPrompt({ unitTitle: "T".repeat(500) });
    expect(p).toContain("…");
    expect(p).toContain(`result_id ${ID}`);
    expect(p.endsWith(FALLBACK)).toBe(true);
    expect(p.length).toBeLessThanOrEqual(MAX_PROMPT);
  });

  it("carries no answer, marks or feedback", () => {
    const p = resultPrompt();
    for (const s of ["MY-SECRET-ANSWER", "15/20", "MARKER-FEEDBACK", "priya@example.com", "Priya"]) expect(p).not.toContain(s);
  });
});

describe("the concept prompt (FR-012, FR-013a)", () => {
  it("names the unit and the concept, carries BOTH ids, names the connector, and asks to teach then practise", () => {
    const p = conceptPrompt();
    expect(p).toContain('"Banked tracks"');
    expect(p).toContain('"Advanced Mechanics"');
    expect(p).toContain("unit_id y12-physics-advanced-mechanics");
    expect(p).toContain("concept_id y12-physics-advanced-mechanics.c-banked");
    expect(p).toContain(`Use the ${CONNECTOR_NAME} connector to look it up`);
    expect(p).toContain("Teach me this idea from NSW HSC Practice, then give me practice questions");
  });

  it("ends with the same fallback instruction as the result prompt", () => {
    expect(conceptPrompt().endsWith(FALLBACK)).toBe(true);
  });

  it("shortens only the names: a long concept name and unit title never cut an id or the instruction", () => {
    const p = conceptPrompt({ conceptName: "C".repeat(300), unitTitle: "U".repeat(300) });
    expect(p).toContain("concept_id y12-physics-advanced-mechanics.c-banked");
    expect(p).toContain("unit_id y12-physics-advanced-mechanics");
    expect(p.endsWith(FALLBACK)).toBe(true);
    expect(p.length).toBeLessThanOrEqual(MAX_PROMPT);
  });
});

describe("every real concept and unit fits (research R8)", () => {
  it("both prompts are at most 600 characters with both ids and the instruction intact", () => {
    expect(MAX_PROMPT).toBe(600);
    let longest = 0;
    for (const unit of UNITS) {
      const r = buildChatPrompt({ unitTitle: unit.title, dateLabel: "27 December 2026", attemptId: ID });
      expect(r.length, unit.id).toBeLessThanOrEqual(MAX_PROMPT);
      expect(r.endsWith(FALLBACK)).toBe(true);
      for (const c of conceptsOf(unit)) {
        const p = buildConceptPrompt({ conceptName: c.term ?? c.description, unitTitle: unit.title, unitId: unit.id, conceptId: c.id });
        longest = Math.max(longest, p.length);
        expect(p.length, c.id).toBeLessThanOrEqual(MAX_PROMPT);
        expect(p, c.id).toContain(`unit_id ${unit.id}`);
        expect(p, c.id).toContain(`concept_id ${c.id}`);
        expect(p.endsWith(FALLBACK), c.id).toBe(true);
      }
    }
    expect(longest).toBeGreaterThan(0);
  });
});

describe("the links (research R1, R2)", () => {
  it("the desktop link is claude://claude.ai/new?q= plus the encoded prompt; the web link is plain, with no prefill assumed", () => {
    const p = resultPrompt({ unitTitle: "A & B" });
    const { desktopHref, webHref } = chatLinks(p);
    expect(desktopHref.startsWith("claude://claude.ai/new?q=")).toBe(true);
    expect(decodeURIComponent(desktopHref.slice("claude://claude.ai/new?q=".length))).toBe(p);
    expect(webHref).toBe("https://claude.ai/new");
    expect(webHref).not.toContain("?q=");
  });
});

describe("one connector name (FR-009c)", () => {
  it("the install link gives the connector the same name both prompts use", () => {
    const url = new URL(connectorInstallLink("https://app.example/api/mcp"));
    expect(url.origin + url.pathname).toBe("https://claude.ai/customize/connectors");
    expect(url.searchParams.get("modal")).toBe("add-custom-connector");
    expect(url.searchParams.get("connectorUrl")).toBe("https://app.example/api/mcp");
    const name = url.searchParams.get("connectorName");
    expect(name).toBe(CONNECTOR_NAME);
    expect(name).toBe("NSW HSC Practice");
    expect(resultPrompt()).toContain(`Use the ${name} connector`);
    expect(conceptPrompt()).toContain(`Use the ${name} connector`);
    expect(FALLBACK_INSTRUCTION).toContain(`the ${name} connector`);
  });
});
