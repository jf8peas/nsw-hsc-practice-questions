// The concept view the unit page and the connector share (spec 015, research R6). Invented text only (spec 011).

import { afterEach, describe, expect, it, vi } from "vitest";

import { conceptItems } from "@/lib/student-view/concepts";
import type { ConceptState } from "@/lib/concepts/progress";
import type { Unit } from "@/lib/types";

import { E1 as ECON_1, essayOfWords, gradeEssay, restoreEssayEnv, setupEssayEnv, startToWriting, type EssayEnv } from "../helpers/essay";
import { signedInStudent } from "../helpers/routes";

vi.mock("next/navigation", async (importOriginal) => ({ ...(await importOriginal<typeof import("next/navigation")>()), notFound: () => { throw new Error("NEXT_NOT_FOUND"); } }));

const unit = {
  concepts: [
    { id: "u.c-a", description: "Alpha idea", clearAfter: 3 },
    { id: "u.c-b", description: "Beta idea", term: "Beta", clearAfter: 2 },
    { id: "u.c-c", description: "Gamma idea" },
  ],
} as unknown as Pick<Unit, "concepts">;
const when = (d: number) => new Date(Date.UTC(2026, 11, d, 5));
const states: ConceptState[] = [
  { conceptId: "u.c-b", count: 2, lastMissedAt: when(9) },
  { conceptId: "u.c-a", count: 3, lastMissedAt: when(8) },
  { conceptId: "gone.c-z", count: 1, lastMissedAt: when(7) },
];

describe("conceptItems", () => {
  it("returns one item per state, in the order of the states, with the page's fields", () => {
    const items = conceptItems(unit, states, new Map(), undefined);
    expect(items.map((i) => i.conceptId)).toEqual(["u.c-b", "u.c-a", "gone.c-z"]);
    expect(items[0]).toMatchObject({ term: "Beta", description: "Beta idea", count: 2, clearAfter: 2, lastMissedAt: when(9) });
    expect(items[1]).toMatchObject({ description: "Alpha idea", count: 3, clearAfter: 3 });
    expect(items[1].term).toBeUndefined();
  });

  it("clearAfter defaults to 3, and a concept no longer in the unit shows its id as its description", () => {
    const items = conceptItems(unit, [{ conceptId: "u.c-c", count: 3, lastMissedAt: when(1) }, states[2]], new Map(), undefined);
    expect(items[0].clearAfter).toBe(3);
    expect(items[1]).toMatchObject({ conceptId: "gone.c-z", description: "gone.c-z" });
  });

  it("carries approved bullets and the what-was-missing line when there are some, and omits both when there are none", () => {
    const content = new Map([["u.c-a", { summary: { bullets: ["Point one", "Point two"] } }], ["u.c-b", { summary: null }]]);
    const items = conceptItems(unit, states, content, { "u.c-a": "Only named, never used" });
    expect(items[1].bullets).toEqual(["Point one", "Point two"]);
    expect(items[1].detail).toBe("Only named, never used");
    expect("bullets" in items[0]).toBe(false);
    expect("detail" in items[0]).toBe(false);
  });

  it("accepts the details as a Map too, and never carries a question id or tag", () => {
    const items = conceptItems(unit, states, new Map(), new Map([["u.c-b", "Missing the effect"]]));
    expect(items[0].detail).toBe("Missing the effect");
    expect(JSON.stringify(items)).not.toMatch(/question|tag/i);
  });
});

let env: EssayEnv | undefined;
afterEach(async () => {
  restoreEssayEnv();
  vi.restoreAllMocks();
  await env?.close();
  env = undefined;
});

describe("gapDetailsFor", () => {
  it("returns the Economics essay's what-was-missing lines, an empty map for any other unit, and writes nothing", async () => {
    env = await setupEssayEnv();
    const user = await signedInStudent(env);
    const a = await startToWriting(ECON_1);
    expect((await gradeEssay(a, ECON_1, essayOfWords(690, "[mark:15]"))).status).toBe(200);

    const { gapDetailsFor } = await import("@/lib/student-view/concepts.server");
    const { getUnit } = await import("@/content");
    const { attempts, results, essayPhases } = await import("@/lib/db/schema");
    const counts = async () => [(await env!.db.select().from(attempts)).length, (await env!.db.select().from(results)).length, (await env!.db.select().from(essayPhases)).length];
    const before = await counts();

    const econ = await gapDetailsFor(env.db, user.id, getUnit("y12-economics-essay-writing")!);
    expect([...econ.values()].some((v) => v.includes("MARKER-GAP-7710"))).toBe(true);
    const mc = await gapDetailsFor(env.db, user.id, getUnit("y11-physics-preliminary")!);
    expect(mc.size).toBe(0);
    const english = await gapDetailsFor(env.db, user.id, getUnit("y12-english-essay-writing")!);
    expect(english.size).toBe(0); // this student has no English essays

    expect(await counts()).toEqual(before);
  });

  it("is scoped to the student it is given", async () => {
    env = await setupEssayEnv();
    await signedInStudent(env);
    const a = await startToWriting(ECON_1);
    expect((await gradeEssay(a, ECON_1, essayOfWords(690, "[mark:15]"))).status).toBe(200);
    const { seedUser } = await import("../helpers/fixtures");
    const other = await seedUser(env.db);
    const { gapDetailsFor } = await import("@/lib/student-view/concepts.server");
    const { getUnit } = await import("@/content");
    expect((await gapDetailsFor(env.db, other.id, getUnit("y12-economics-essay-writing")!)).size).toBe(0);
  });
});
