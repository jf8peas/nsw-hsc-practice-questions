// @vitest-environment jsdom
//
// "Things I need to know" for the essay unit (spec 010 FR-038 to FR-040): the panel lists an uncleared concept with its
// one-line "what was missing" under it, says an idea clears after 2 later essays and that a redo does not clear it,
// and a unit with no details renders exactly as before.

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ConceptPanel } from "@/components/ConceptPanel";
import type { Unit } from "@/lib/types";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => {} }) }));
afterEach(cleanup);

const WTO = "y12-economics-essay-writing.c-china-wto";
const unit = {
  id: "y12-economics-essay-writing",
  flow: "essay",
  conceptsReady: true,
  questions: [],
  concepts: [{ id: WTO, term: "China", description: "WTO accession (2001) and export-led growth", clearAfter: 2 }],
} as unknown as Unit;
const progress = { status: "ok", data: [{ conceptId: WTO, count: 2, lastMissedAt: new Date() }] } as never;

describe("the concept panel for the essay unit", () => {
  it("lists the concept with the sentence about what was missing", () => {
    render(<ConceptPanel unit={unit} progress={progress} details={{ [WTO]: "WTO named but no effect on exports shown" }} />);
    expect(screen.getByText(/WTO accession \(2001\)/)).toBeTruthy();
    expect(screen.getByText("WTO named but no effect on exports shown")).toBeTruthy();
    expect(screen.getByText("Things I need to know")).toBeTruthy();
  });

  it("explains that 2 later essays clear an idea and a redo does not", () => {
    render(<ConceptPanel unit={unit} progress={progress} details={{}} />);
    expect(screen.getByText(/clears after 2 later essays use it correctly; redoing the same essay does not clear it/)).toBeTruthy();
  });

  it("shows no detail line when there is none, and an all-clear message when nothing is uncleared", () => {
    const { container } = render(<ConceptPanel unit={unit} progress={progress} />);
    expect(container.querySelector(".concept-detail")).toBeNull();
    cleanup();
    render(<ConceptPanel unit={unit} progress={{ status: "ok", data: [] } as never} />);
    expect(screen.getByText(/Ideas a marked essay misses will show up here/)).toBeTruthy();
  });
});

// ---- "Learn with Claude" (spec 015 FR-002, FR-006) ---------------------------------------------------------------------------
describe("Learn with Claude on the concept list", () => {
  const second = "y12-economics-essay-writing.c-nepal-aid";
  const two = {
    ...unit,
    title: "Economics essay writing",
    concepts: [
      { id: WTO, term: "China", description: "WTO accession (2001) and export-led growth", clearAfter: 2 },
      { id: second, term: "Nepal", description: "Aid dependence and remittances", clearAfter: 2 },
    ],
  } as unknown as Unit;
  const both = { status: "ok", data: [{ conceptId: WTO, count: 2, lastMissedAt: new Date() }, { conceptId: second, count: 1, lastMissedAt: new Date() }] } as never;

  it("puts one button beside each concept, told apart by name, and none when the panel is not given a chat state", () => {
    render(<ConceptPanel unit={two} progress={both} chat="connected" />);
    const china = screen.getByRole("link", { name: "Learn with Claude: China" });
    const nepal = screen.getByRole("link", { name: "Learn with Claude: Nepal" });
    expect(china).not.toBe(nepal);
    expect(china.getAttribute("href")).toMatch(/^claude:\/\/claude\.ai\/new\?q=/);
    expect(decodeURIComponent(china.getAttribute("href")!)).toContain(`concept_id ${WTO}`);
    expect(decodeURIComponent(nepal.getAttribute("href")!)).toContain(`concept_id ${second}`);
    cleanup();
    const { container } = render(<ConceptPanel unit={two} progress={both} />);
    expect(container.textContent).not.toContain("Learn with Claude");
  });

  it("each button is the small icon alone: no visible label, a tooltip and an accessible name, and a decorative icon", () => {
    render(<ConceptPanel unit={two} progress={both} chat="connected" />);
    const china = screen.getByRole("link", { name: "Learn with Claude: China" });
    expect(china.textContent).toBe(""); // no text: just the icon
    expect(china.getAttribute("title")).toBe("Learn with Claude: China");
    expect(china.className).toContain("chat-icon-btn");
    const svg = china.querySelector("svg")!;
    expect(svg.getAttribute("aria-hidden")).toBe("true");
  });

  it("not connected: connect-first buttons, which have no claude:// address", () => {
    const { container } = render(<ConceptPanel unit={two} progress={both} chat="not_connected" />);
    expect(screen.getAllByRole("button", { name: /^Learn with Claude: / })).toHaveLength(2);
    expect(container.innerHTML).not.toContain("claude://");
  });

  it("a concept with an approved summary opens as before, and its button sits after the <details>, not inside <summary>", () => {
    const view = { status: "ok", data: { content: new Map([[WTO, { summary: { versionId: "v1", bullets: ["Point one", "Point two", "Point three"] }, illustration: null }]]), pending: false, version: "x" } } as never;
    const { container } = render(<ConceptPanel unit={two} progress={both} view={view} chat="connected" />);
    const details = container.querySelector("details")!;
    expect(details).toBeTruthy();
    expect(details.querySelector("summary a")).toBeNull();
    expect(details.parentElement!.querySelector(":scope > .chat-claude")).toBeTruthy();
  });
});
