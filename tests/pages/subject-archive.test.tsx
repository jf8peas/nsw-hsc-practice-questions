// Per-student unit archiving on the subject page (spec 016; ported from the old home-page tests):
// archived units are hidden by default, return muted with "Unarchive" under ?all=1, the "Show all"
// switch appears only when there is something to archive, every unit archived shows the note with
// the subject's name, archiving in one subject never touches another, and a database outage shows
// everything with no archive UI and no error.

import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { unitArchives } from "@/lib/db/schema";
import { sydneyDate } from "@/lib/sydney";
import type { Unit } from "@/lib/types";

import { fixtureContent } from "../helpers/concept-fixtures";
import { asSessionUser, setupTestEnv, type TestEnv } from "../helpers/env";
import { seedUser } from "../helpers/fixtures";
import { cardFor, findAll, fixtureUnit, renderUnitCards, switchEls, textOf, withClass } from "../helpers/page-tree";

vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  useRouter: () => ({ refresh: vi.fn() }),
}));

let env: TestEnv;
afterEach(async () => {
  await env?.close();
});

const daysAgo = (n: number) => sydneyDate(new Date(Date.now() - n * 86_400_000));

const OLD = "fx-old";
const FRESH = "fx-fresh";
const ENGLISH_OLD = "fx-english-old";

/** An old unit (archivable) and one too young to archive, both Physics Year 12. */
function physicsUnits(): Unit[] {
  return [
    fixtureUnit(OLD, { title: "Old fixture", created: daysAgo(30) }),
    fixtureUnit(FRESH, { title: "Fresh fixture", created: daysAgo(5), order: 1 }),
  ];
}

async function setup(units: Unit[]) {
  vi.resetModules();
  env = await setupTestEnv();
  fixtureContent(units);
  const me = await seedUser(env.db);
  env.signedInAs(asSessionUser(me));
  return { me };
}

async function renderSubject(slug: string, searchParams: Record<string, string> = {}) {
  const Page = (await import("@/app/subject/[subject]/page")).default;
  const tree = await Page({ params: Promise.resolve({ subject: slug }), searchParams: Promise.resolve(searchParams) });
  return { tree, cards: await renderUnitCards(tree) };
}

const yearHeadings = (tree: ReactNode) => findAll(tree, (el) => el.type === "h2").map((h) => textOf(h));

describe("subject page unit archiving", () => {
  it("hides archived units by default and offers nothing on a too-young unit", async () => {
    const { me } = await setup(physicsUnits());
    await env.db.insert(unitArchives).values({ userId: me.id, unitId: OLD });

    const { tree, cards } = await renderSubject("physics");
    expect(cardFor(cards, OLD)).toBe("");
    expect(cardFor(cards, FRESH)).toContain("Fresh fixture");
    expect(cardFor(cards, FRESH)).not.toContain("Archive");
    expect(switchEls(tree)).toHaveLength(1);
  });

  it("?all=1 shows archived units muted, with Unarchive instead of Archive", async () => {
    const { me } = await setup(physicsUnits());
    await env.db.insert(unitArchives).values({ userId: me.id, unitId: OLD });

    const { tree, cards } = await renderSubject("physics", { all: "1" });
    const oldCard = cardFor(cards, OLD);
    expect(oldCard).toContain("Old fixture");
    expect(oldCard).toContain("unit-card archived");
    expect(oldCard).toContain("Unarchive");
    expect(oldCard).not.toContain(">Archive<");
    expect(cardFor(cards, FRESH)).not.toContain("Unarchive");

    const [sw] = switchEls(tree);
    expect(sw.props).toMatchObject({ role: "switch", "aria-checked": true });
    expect(String((sw.props as { className?: string }).className)).toContain(" on");
    expect((sw.props as { href: string }).href).toBe("/subject/physics");
    expect(textOf(sw)).toBe("Show all on");
  });

  it("the switch, when off, goes to ?all=1 on the same subject", async () => {
    const { me } = await setup(physicsUnits());
    await env.db.insert(unitArchives).values({ userId: me.id, unitId: OLD });
    const { tree } = await renderSubject("physics");
    const [sw] = switchEls(tree);
    expect((sw.props as { href: string }).href).toBe("/subject/physics?all=1");
    expect(sw.props).toMatchObject({ role: "switch", "aria-checked": false });
    expect(textOf(sw)).toBe("Show all");
  });

  it("a unit old enough to archive shows Archive while not archived", async () => {
    await setup(physicsUnits());
    const { tree, cards } = await renderSubject("physics");
    expect(cardFor(cards, OLD)).toContain(">Archive<");
    expect(cardFor(cards, FRESH)).not.toContain("Archive");
    expect(switchEls(tree)).toHaveLength(1);
  });

  it("hides the switch when nothing is archived and nothing is old enough", async () => {
    await setup([physicsUnits()[1]]);
    const { tree, cards } = await renderSubject("physics");
    expect(switchEls(tree)).toHaveLength(0);
    expect(cardFor(cards, FRESH)).not.toContain("Archive");
  });

  it("with every unit archived, shows the note with the subject's name, no year heading, and the switch", async () => {
    const { me } = await setup(physicsUnits());
    await env.db.insert(unitArchives).values([
      { userId: me.id, unitId: OLD },
      { userId: me.id, unitId: FRESH },
    ]);

    const { tree, cards } = await renderSubject("physics");
    expect(cards).toHaveLength(0);
    expect(yearHeadings(tree)).toEqual([]);
    expect(findAll(tree, withClass("div", "units-archived-note")).map((n) => textOf(n))).toEqual([
      "All Physics units archived. Turn on Show all to see them.",
    ]);
    expect(switchEls(tree)).toHaveLength(1);

    const all = await renderSubject("physics", { all: "1" });
    expect(cardFor(all.cards, OLD)).toContain("Unarchive");
    expect(cardFor(all.cards, FRESH)).toContain("Unarchive");
    expect(yearHeadings(all.tree)).toEqual(["Year 12"]);
    expect(textOf(all.tree)).not.toContain("units archived");
  });

  it("names the subject in the note (English)", async () => {
    const { me } = await setup([...physicsUnits(), fixtureUnit(ENGLISH_OLD, { subject: "english", created: daysAgo(30) })]);
    await env.db.insert(unitArchives).values({ userId: me.id, unitId: ENGLISH_OLD });
    const { tree } = await renderSubject("english");
    expect(textOf(tree)).toContain("All English units archived. Turn on Show all to see them.");
  });

  it("a partly archived year keeps its heading and the remaining units", async () => {
    const { me } = await setup(physicsUnits());
    await env.db.insert(unitArchives).values({ userId: me.id, unitId: OLD });
    const { tree, cards } = await renderSubject("physics");
    expect(yearHeadings(tree)).toEqual(["Year 12"]);
    expect(cardFor(cards, FRESH)).toContain("Fresh fixture");
    expect(textOf(tree)).not.toContain("units archived");
  });

  it("a year whose units are all archived is hidden while another year still shows", async () => {
    const units = [
      fixtureUnit("y12", { year: "Year 12", created: daysAgo(30) }),
      fixtureUnit("y11", { year: "Year 11", created: daysAgo(30) }),
    ];
    const { me } = await setup(units);
    await env.db.insert(unitArchives).values({ userId: me.id, unitId: "y12" });
    const { tree } = await renderSubject("physics");
    expect(yearHeadings(tree)).toEqual(["Year 11"]);
  });

  it("archiving in one subject does not change another subject's page", async () => {
    const units = [...physicsUnits(), fixtureUnit(ENGLISH_OLD, { subject: "english", created: daysAgo(30) })];
    const { me } = await setup(units);
    await env.db.insert(unitArchives).values({ userId: me.id, unitId: OLD });

    const english = await renderSubject("english");
    expect(cardFor(english.cards, ENGLISH_OLD)).toContain(">Archive<");
    expect(english.cards).toHaveLength(1);
    expect(textOf(english.tree)).not.toContain("units archived");
  });

  it("ignores other students' archives", async () => {
    await setup(physicsUnits());
    const bob = await seedUser(env.db);
    await env.db.insert(unitArchives).values({ userId: bob.id, unitId: OLD });
    const { tree, cards } = await renderSubject("physics");
    expect(cardFor(cards, OLD)).toContain(">Archive<");
    expect(switchEls(tree)).toHaveLength(1);
  });

  it("?all=1 with nothing to show all of hides the switch and lists normally", async () => {
    await setup([physicsUnits()[1]]);
    const { tree, cards } = await renderSubject("physics", { all: "1" });
    expect(switchEls(tree)).toHaveLength(0);
    expect(cards).toHaveLength(1);
  });

  it("a value other than 1 for all leaves Show all off", async () => {
    const { me } = await setup(physicsUnits());
    await env.db.insert(unitArchives).values({ userId: me.id, unitId: OLD });
    const { cards } = await renderSubject("physics", { all: "true" });
    expect(cardFor(cards, OLD)).toBe("");
  });
});
