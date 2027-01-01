// The subject list and its lookup (spec 016, research R1).

import { describe, expect, it } from "vitest";

import { UNITS } from "@/content";
import { SUBJECTS, getSubject } from "@/lib/subjects";

describe("SUBJECTS", () => {
  it("is alphabetical by name with unique slugs", () => {
    const names = SUBJECTS.map((s) => s.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
    expect(new Set(SUBJECTS.map((s) => s.slug)).size).toBe(SUBJECTS.length);
  });

  it("uses lower-case letters only for every slug", () => {
    for (const s of SUBJECTS) expect(s.slug).toMatch(/^[a-z]+$/);
  });
});

describe("getSubject", () => {
  it("finds each listed slug", () => {
    for (const s of SUBJECTS) expect(getSubject(s.slug)).toBe(s);
  });

  it.each(["Physics", "constructor", "__proto__", "toString", "", "nope"])("finds nothing for %j", (slug) => {
    expect(getSubject(slug)).toBeUndefined();
  });
});

describe("the real units", () => {
  it("every unit has a subject in the list", () => {
    for (const u of UNITS) expect(getSubject(u.subject), u.id).toBeDefined();
  });

  it("every listed subject has at least one unit", () => {
    for (const s of SUBJECTS) expect(UNITS.some((u) => u.subject === s.slug), s.slug).toBe(true);
  });
});
