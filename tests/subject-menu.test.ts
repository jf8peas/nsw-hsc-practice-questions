// The pure grouping behind the subject menu and the subject page (lib/subject-menu.ts, spec 016):
// a subject page's years and rows (archiving, "Show all", the all-archived note) and the home
// cards (counts, year levels, the distinct-concept review number).

import { describe, expect, it } from "vitest";

import { groupByYear, subjectCards, subjectUnitsView } from "@/lib/subject-menu";
import { sydneyDate } from "@/lib/sydney";
import type { Unit } from "@/lib/types";
import type { SubjectSlug } from "@/lib/subjects";

const daysAgo = (n: number) => sydneyDate(new Date(Date.now() - n * 86_400_000));

const unit = (
  id: string,
  over: Partial<Pick<Unit, "year" | "created" | "subject">> = {},
): Unit => ({
  id,
  year: "Year 12",
  subject: "physics",
  topic: "Fixtures",
  type: "Topic Quiz",
  title: id,
  description: "",
  created: daysAgo(30),
  order: 0,
  questions: [],
  ...over,
});

const OLD = "fx-old";
const FRESH = "fx-fresh";
const archiveUnits = () => [unit(OLD, { created: daysAgo(30) }), unit(FRESH, { created: daysAgo(5) })];

describe("groupByYear", () => {
  it("lists Year 12 before Year 11, newest first in each", () => {
    const groups = groupByYear([
      unit("a", { year: "Year 11", created: "2026-01-01" }),
      unit("b", { year: "Year 12", created: "2026-02-01" }),
      unit("c", { year: "Year 12", created: "2026-03-01" }),
      unit("d", { year: "Year 11", created: "2026-04-01" }),
    ]);
    expect(groups.map((g) => g.year)).toEqual(["Year 12", "Year 11"]);
    expect(groups[0].units.map((u) => u.id)).toEqual(["c", "b"]);
    expect(groups[1].units.map((u) => u.id)).toEqual(["d", "a"]);
  });

  it("leaves out a year with no units", () => {
    const groups = groupByYear([unit("a", { year: "Year 12" })]);
    expect(groups.map((g) => g.year)).toEqual(["Year 12"]);
    expect(groupByYear([])).toEqual([]);
  });

  it("does not change the list it is given", () => {
    const input = [unit("a", { created: "2026-01-01" }), unit("b", { created: "2026-02-01" })];
    groupByYear(input);
    expect(input.map((u) => u.id)).toEqual(["a", "b"]);
  });
});

describe("subjectUnitsView", () => {
  const yearOf = (view: ReturnType<typeof subjectUnitsView>, year = "Year 12") => view.years.find((y) => y.year === year)!;

  it("hides archived units by default and keeps the archivable/archived flags", () => {
    const view = subjectUnitsView(archiveUnits(), new Set([OLD]), false);
    const old = yearOf(view).units.find((r) => r.unit.id === OLD)!;
    const fresh = yearOf(view).units.find((r) => r.unit.id === FRESH)!;
    expect(old.archived).toBe(true);
    expect(old.visible).toBe(false);
    expect(old.canArchive).toBe(false);
    expect(fresh.visible).toBe(true);
    expect(fresh.canArchive).toBe(false); // too young
    expect(yearOf(view).visibleUnits.map((r) => r.unit.id)).toEqual([FRESH]);
    expect(yearOf(view).hidden).toBe(false);
    expect(view.allArchived).toBe(false);
    expect(view.showSwitch).toBe(true);
  });

  it('"Show all" shows archived units too', () => {
    const view = subjectUnitsView(archiveUnits(), new Set([OLD]), true);
    expect(yearOf(view).visibleUnits.map((r) => r.unit.id)).toEqual([FRESH, OLD]);
    expect(yearOf(view).hidden).toBe(false);
    expect(view.allArchived).toBe(false);
  });

  it("offers Archive on an old, unarchived unit", () => {
    const view = subjectUnitsView(archiveUnits(), new Set(), false);
    const old = yearOf(view).units.find((r) => r.unit.id === OLD)!;
    expect(old.canArchive).toBe(true);
    expect(old.visible).toBe(true);
    expect(view.showSwitch).toBe(true);
  });

  it("hides an all-archived year when Show all is off and shows it when on", () => {
    const off = subjectUnitsView(archiveUnits(), new Set([OLD, FRESH]), false);
    expect(yearOf(off).hidden).toBe(true);
    expect(yearOf(off).visibleUnits).toHaveLength(0);
    expect(off.allArchived).toBe(true);

    const on = subjectUnitsView(archiveUnits(), new Set([OLD, FRESH]), true);
    expect(yearOf(on).hidden).toBe(false);
    expect(yearOf(on).visibleUnits.map((r) => r.unit.id)).toEqual([FRESH, OLD]);
    expect(on.allArchived).toBe(false);
  });

  it("allArchived is true only when every year with units is hidden", () => {
    const units = [unit("y12", { year: "Year 12" }), unit("y11", { year: "Year 11" })];

    const one = subjectUnitsView(units, new Set(["y12"]), false);
    expect(yearOf(one, "Year 12").hidden).toBe(true);
    expect(yearOf(one, "Year 11").hidden).toBe(false);
    expect(one.allArchived).toBe(false);

    const both = subjectUnitsView(units, new Set(["y12", "y11"]), false);
    expect(both.years.every((y) => y.hidden)).toBe(true);
    expect(both.allArchived).toBe(true);

    const showAll = subjectUnitsView(units, new Set(["y12", "y11"]), true);
    expect(showAll.years.some((y) => y.hidden)).toBe(false);
    expect(showAll.allArchived).toBe(false);
  });

  it("a year with no units is left out and does not stop allArchived", () => {
    const view = subjectUnitsView([unit("y12", { year: "Year 12" })], new Set(["y12"]), false);
    expect(view.years.map((y) => y.year)).toEqual(["Year 12"]);
    expect(view.allArchived).toBe(true);
  });

  it("an empty archive set shows everything with no note", () => {
    const view = subjectUnitsView(archiveUnits(), new Set(), false);
    expect(yearOf(view).visibleUnits.map((r) => r.unit.id)).toEqual([FRESH, OLD]);
    expect(yearOf(view).hidden).toBe(false);
    expect(view.allArchived).toBe(false);
  });

  it("shows no switch when nothing is archived and nothing is old enough", () => {
    const view = subjectUnitsView([unit(FRESH, { created: daysAgo(5) })], new Set(), false);
    expect(view.showSwitch).toBe(false);
  });

  it("no units gives no rows and nothing archived", () => {
    const view = subjectUnitsView([], new Set(), false);
    expect(view.years).toEqual([]);
    expect(view.allArchived).toBe(false);
    expect(view.showSwitch).toBe(false);
  });
});

describe("subjectCards", () => {
  const u = (id: string, subject: SubjectSlug, year: Unit["year"] = "Year 12") => unit(id, { subject, year });
  const ids = (entries: Record<string, string[]>) => new Map(Object.entries(entries));
  const none = new Set<string>();
  const noReviews = new Map<string, string[]>();

  it("lists subjects alphabetically and gives no card to a subject with no units", () => {
    const units = [u("p", "physics"), u("e", "economics")];
    expect(subjectCards(units, none, noReviews).map((c) => c.subject.slug)).toEqual(["economics", "physics"]);
  });

  it('reads "1 unit" against "n units" through unitCount', () => {
    const cards = subjectCards([u("a", "physics"), u("b", "physics"), u("c", "english")], none, noReviews);
    expect(cards.find((c) => c.subject.slug === "physics")!.unitCount).toBe(2);
    expect(cards.find((c) => c.subject.slug === "english")!.unitCount).toBe(1);
  });

  it("labels the year levels from the unarchived units", () => {
    const units = [u("a", "physics", "Year 12"), u("b", "physics", "Year 11"), u("c", "english", "Year 12"), u("d", "economics", "Year 11")];
    const by = (slug: string) => subjectCards(units, none, noReviews).find((c) => c.subject.slug === slug)!;
    expect(by("physics").yearLevels).toBe("Year 11 & 12");
    expect(by("english").yearLevels).toBe("Year 12");
    expect(by("economics").yearLevels).toBe("Year 11");
    // archive the Year 11 unit: the label follows what is left
    const after = subjectCards(units, new Set(["b"]), noReviews).find((c) => c.subject.slug === "physics")!;
    expect(after.yearLevels).toBe("Year 12");
    expect(after.unitCount).toBe(1);
  });

  it("leaves archived units out of every number", () => {
    const units = [u("a", "physics"), u("b", "physics")];
    const card = subjectCards(units, new Set(["b"]), ids({ a: ["c1"], b: ["c2", "c3"] }))[0];
    expect(card.unitCount).toBe(1);
    expect(card.toReview).toBe(1);
  });

  it("keeps the card when every unit is archived: allArchived, no count, no review number", () => {
    const units = [u("a", "physics"), u("b", "physics", "Year 11")];
    const card = subjectCards(units, new Set(["a", "b"]), ids({ a: ["c1"], b: ["c2"] }))[0];
    expect(card.allArchived).toBe(true);
    expect(card.unitCount).toBe(0);
    expect(card.yearLevels).toBe("");
    expect(card.toReview).toBe(0);
  });

  it("counts a skill shared by two units once", () => {
    const units = [u("a", "english"), u("b", "english")];
    const card = subjectCards(units, none, ids({ a: ["s1", "s2", "own-a"], b: ["s1", "s2", "own-b"] }))[0];
    expect(card.toReview).toBe(4); // not 6
  });

  it("after one of two units is archived still counts the skills the other has", () => {
    const units = [u("a", "english"), u("b", "english")];
    const card = subjectCards(units, new Set(["a"]), ids({ a: ["s1", "s2", "own-a"], b: ["s1", "s2"] }))[0];
    expect(card.toReview).toBe(2);
  });

  it("gives zero when there is nothing to review or the review data is unknown", () => {
    const units = [u("a", "physics")];
    expect(subjectCards(units, none, ids({ a: [] }))[0].toReview).toBe(0);
    expect(subjectCards(units, none, noReviews)[0].toReview).toBe(0);
  });

  it("counts every unit when the archive list is unknown (empty set)", () => {
    const units = [u("a", "physics"), u("b", "physics")];
    expect(subjectCards(units, none, noReviews)[0].unitCount).toBe(2);
  });
});
