// Every real unit sits in a year the subject pages list (Year 12 before Year 11), and each
// subject's units come out newest first within a year (lib/subject-menu.ts groupByYear).
// The pure ordering cases live in tests/subject-menu.test.ts; this checks the shipped content.

import { describe, expect, it } from "vitest";

import { UNITS, YEARS } from "@/content";
import { groupByYear } from "@/lib/subject-menu";
import { SUBJECTS } from "@/lib/subjects";

describe("the shipped units by year", () => {
  it("lists Year 12 before Year 11", () => {
    expect(YEARS).toEqual(["Year 12", "Year 11"]);
  });

  it("every unit has a year the pages list", () => {
    for (const unit of UNITS) expect(YEARS, unit.id).toContain(unit.year);
  });

  it("puts each subject's units in their own year, newest first", () => {
    for (const { slug } of SUBJECTS) {
      for (const group of groupByYear(UNITS.filter((u) => u.subject === slug))) {
        expect(group.units.every((unit) => unit.year === group.year)).toBe(true);
        const created = group.units.map((unit) => unit.created);
        expect([...created].sort().reverse()).toEqual(created);
      }
    }
  });
});
