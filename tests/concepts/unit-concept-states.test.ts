// unitConceptStates (spec 015, research R6): the ONE rule for which replay a unit uses, shared by the unit page
// (loadConceptProgress) and the connector (get_things_to_know, get_concept), so their counts cannot drift.

import { describe, expect, it } from "vitest";

import { conceptProgress, sharedConceptProgress, unitConceptStates, type ConceptResult } from "@/lib/concepts/progress";
import type { Concept, Unit } from "@/lib/types";

const A = "unit-a";
const B = "unit-b";
const concept = (id: string): Concept => ({ id, title: id, description: id, clearAfter: 2 }) as unknown as Concept;
const unitA = { id: A, questions: [], concepts: [concept(`${A}.c-x`)], conceptsReady: true, sharesProgressWith: [B] } as unknown as Unit;
const unitB = { id: B, questions: [], concepts: [concept(`${A}.c-x`), concept(`${B}.c-own`)], conceptsReady: true, sharesProgressWith: [A] } as unknown as Unit;
const lone = { id: "lone", questions: [], concepts: [concept("lone.c-x")], conceptsReady: true } as unknown as Unit;

let n = 0;
const r = (minute: number, outcomes: Array<[string, boolean]>): ConceptResult => {
  n += 1;
  return {
    id: `r${String(n).padStart(3, "0")}`,
    questionId: "q",
    marks: 1,
    max: 3,
    answeredAt: new Date(Date.UTC(2026, 10, 20, 9, minute)),
    conceptOutcomes: outcomes.map(([conceptId, correct]) => ({ conceptId, correct })),
  };
};

describe("unitConceptStates", () => {
  it("a plain unit uses its own results, exactly as conceptProgress does", () => {
    const mine = [r(1, [["lone.c-x", false]])];
    const other = [r(2, [["lone.c-x", true]])]; // another unit's result must be ignored
    const got = unitConceptStates(lone, new Map([["lone", mine], ["elsewhere", other]]));
    expect(got).toEqual(conceptProgress(lone, mine));
  });

  it("a shared-progress unit replays its own and its partner's results together, as sharedConceptProgress does", () => {
    const inA = [r(1, [[`${A}.c-x`, false]])];
    const inB = [r(2, [[`${A}.c-x`, true]]), r(3, [[`${B}.c-own`, false]])];
    const byUnit = new Map([[A, inA], [B, inB]]);
    expect(unitConceptStates(unitA, byUnit)).toEqual(sharedConceptProgress(unitA, [...inA, ...inB]));
    expect(unitConceptStates(unitB, byUnit)).toEqual(sharedConceptProgress(unitB, [...inA, ...inB]));
    // the partner's own skill never shows in the first unit
    expect(unitConceptStates(unitA, byUnit).map((s) => s.conceptId)).not.toContain(`${B}.c-own`);
  });

  it("no results gives an empty list", () => {
    expect(unitConceptStates(lone, new Map())).toEqual([]);
    expect(unitConceptStates(unitA, new Map())).toEqual([]);
  });
});
