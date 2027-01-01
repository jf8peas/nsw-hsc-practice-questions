// The home page as the subject menu (spec 016): one card per subject that has units, in
// alphabetical order, each one link to its page, with a count and year levels and a "to review"
// number that cover only the student's unarchived units and count a shared skill once.

import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { unitArchives } from "@/lib/db/schema";
import { sydneyDate } from "@/lib/sydney";
import type { Concept, Unit } from "@/lib/types";

import { fixtureContent } from "../helpers/concept-fixtures";
import { asSessionUser, setupTestEnv, type TestEnv } from "../helpers/env";
import { seedAttempt, seedUser } from "../helpers/fixtures";
import { seedResultAt } from "../helpers/concept-fixtures";
import { findAll, fixtureUnit, named, textOf, withClass } from "../helpers/page-tree";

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
const at = (minute: number) => new Date(Date.UTC(2026, 9, 1, 9, minute, 0));

const concept = (id: string): Concept => ({ id, title: id, description: id, clearAfter: 2 }) as unknown as Concept;

const ENG_A = "fx-eng-a";
const ENG_B = "fx-eng-b";
const shared = (n: string) => `${ENG_A}.c-${n}`; // the shared skills keep the first unit's ids
const ownB = `${ENG_B}.c-own`;

/** Two English units sharing two skills, as the real unseen and comparative units do. */
function englishPair(): Unit[] {
  const a = {
    ...fixtureUnit(ENG_A, { subject: "english", year: "Year 12", created: daysAgo(30) }),
    concepts: [concept(shared("x")), concept(shared("y"))],
    conceptsReady: true,
    sharesProgressWith: [ENG_B],
  } as Unit;
  const b = {
    ...fixtureUnit(ENG_B, { subject: "english", year: "Year 12", created: daysAgo(20) }),
    concepts: [concept(shared("x")), concept(shared("y")), concept(ownB)],
    conceptsReady: true,
    sharesProgressWith: [ENG_A],
  } as Unit;
  return [a, b];
}

const physics = () => [
  fixtureUnit("fx-p12", { year: "Year 12", created: daysAgo(30) }),
  fixtureUnit("fx-p11", { year: "Year 11", created: daysAgo(30) }),
];
const economics = () => [fixtureUnit("fx-e11", { subject: "economics", year: "Year 11", created: daysAgo(30) })];

async function setup(units: Unit[]) {
  vi.resetModules();
  env = await setupTestEnv();
  fixtureContent(units);
  const me = await seedUser(env.db);
  env.signedInAs(asSessionUser(me));
  return { me };
}

/** A miss on the skills in `ids`, recorded through one result of a unit (concept outcomes, as a comparative result does). */
async function miss(userId: string, unitId: string, ids: string[], minute: number) {
  const attempt = await seedAttempt(env.db, userId, { unitId });
  await seedResultAt(env.db, { attemptId: attempt.id, userId }, unitId, `${unitId}.q${minute}`, 0, 3, at(minute), {
    conceptOutcomes: ids.map((conceptId) => ({ conceptId, correct: false })),
  });
}

async function renderHome() {
  const Page = (await import("@/app/page")).default;
  const tree = await (Page as unknown as (p?: unknown) => Promise<ReactNode>)({ searchParams: Promise.resolve({ all: "1" }) });
  const { SubjectCard } = await import("@/components/SubjectCard");
  const cards = findAll(tree, named("SubjectCard")).map((el) => ({
    props: el.props as { card: { subject: { slug: string }; unitCount: number; toReview: number } },
    html: renderToStaticMarkup(createElement(SubjectCard, el.props as never)),
  }));
  return { tree, cards };
}

const cardOf = (cards: Awaited<ReturnType<typeof renderHome>>["cards"], slug: string) =>
  cards.find((c) => c.props.card.subject.slug === slug)!;

describe("the subject menu", () => {
  it("shows the heading, the line under it and no unit list", async () => {
    await setup([...physics(), ...economics()]);
    const { tree } = await renderHome();
    expect(findAll(tree, (el) => el.type === "h1").map((h) => textOf(h))).toEqual(["Subjects"]);
    expect(textOf(tree)).toContain("Choose a subject to see its units.");
    expect(findAll(tree, named("UnitCard"))).toHaveLength(0);
    expect(switchCount(tree)).toBe(0);
    expect(findAll(tree, withClass("div", "coming-soon"))).toHaveLength(0);
  });

  it("has no back arrow on home", async () => {
    await setup(physics());
    const { tree } = await renderHome();
    const [shell] = findAll(tree, named("Shell"));
    expect((shell.props as { backHref?: string }).backHref).toBeUndefined();
  });

  it("lists the subjects alphabetically, each card one link to its subject page", async () => {
    await setup([...physics(), ...englishPair(), ...economics()]);
    const { cards } = await renderHome();
    expect(cards.map((c) => c.props.card.subject.slug)).toEqual(["economics", "english", "physics"]);
    for (const c of cards) {
      const links = c.html.match(/<a /g) ?? [];
      expect(links).toHaveLength(1);
      expect(c.html).toContain(`href="/subject/${c.props.card.subject.slug}"`);
    }
  });

  it("gives no card to a subject with no units", async () => {
    await setup(physics());
    const { cards } = await renderHome();
    expect(cards.map((c) => c.props.card.subject.slug)).toEqual(["physics"]);
  });

  it("reads 'n units' with the year levels, and '1 unit' for one", async () => {
    await setup([...physics(), ...economics(), ...englishPair().slice(0, 1)]);
    const { cards } = await renderHome();
    expect(cardOf(cards, "physics").html).toContain("2 units · Year 11 &amp; 12");
    expect(cardOf(cards, "economics").html).toContain("1 unit · Year 11");
    expect(cardOf(cards, "english").html).toContain("1 unit · Year 12");
  });

  it("marks the drawing aria-hidden and gives the link no aria-label", async () => {
    await setup(physics());
    const { cards } = await renderHome();
    const html = cards[0].html;
    expect(html).toContain('class="subject-card-art" aria-hidden="true"');
    expect(html).not.toContain("aria-label");
  });

  it("?all=1 shows the same menu with no Show all switch", async () => {
    const { me } = await setup(physics());
    await env.db.insert(unitArchives).values({ userId: me.id, unitId: "fx-p12" });
    const { tree, cards } = await renderHome(); // renderHome passes all=1
    expect(switchCount(tree)).toBe(0);
    expect(cardOf(cards, "physics").html).toContain("1 unit · Year 11"); // still counts only unarchived units
  });
});

describe("what the numbers count", () => {
  it("leaves archived units out of the count, the year levels and the pill", async () => {
    const { me } = await setup(physics());
    await env.db.insert(unitArchives).values({ userId: me.id, unitId: "fx-p11" });
    const { cards } = await renderHome();
    expect(cardOf(cards, "physics").html).toContain("1 unit · Year 12");
    expect(cardOf(cards, "physics").html).not.toContain("Year 11");
  });

  it("keeps an all-archived card: 'All units archived', no pill, still a link", async () => {
    const { me } = await setup([...physics(), ...economics()]);
    await env.db.insert(unitArchives).values([
      { userId: me.id, unitId: "fx-p12" },
      { userId: me.id, unitId: "fx-p11" },
    ]);
    const { cards } = await renderHome();
    const card = cardOf(cards, "physics");
    expect(card.html).toContain("All units archived");
    expect(card.html).not.toContain("to review");
    expect(card.html).not.toContain("unit ·");
    expect(card.html).toContain('href="/subject/physics"');
    expect(cardOf(cards, "economics").html).toContain("1 unit");
  });

  it("counts a skill both English units share once, so the card is lower than the two unit pills added", async () => {
    const { me } = await setup(englishPair());
    // one miss on both shared skills and the second unit's own skill
    await miss(me.id, ENG_B, [shared("x"), shared("y"), ownB], 1);
    const { cards } = await renderHome();
    // unit pills: A lists x, y (2); B lists x, y, own (3): 5 added. Distinct skills: 3.
    expect(cardOf(cards, "english").props.card.toReview).toBe(3);
    expect(cardOf(cards, "english").html).toContain("3 to review");
  });

  it("with one English unit archived, still counts each shared skill once from the unit that is left", async () => {
    const { me } = await setup(englishPair());
    await miss(me.id, ENG_A, [shared("x"), shared("y")], 1);
    await env.db.insert(unitArchives).values({ userId: me.id, unitId: ENG_A });
    const { cards } = await renderHome();
    expect(cardOf(cards, "english").props.card.unitCount).toBe(1);
    // B still has x and y to review (shared progress); its own skill was never missed
    expect(cardOf(cards, "english").props.card.toReview).toBe(2);
  });

  it("shows no pill at zero", async () => {
    await setup(englishPair());
    const { cards } = await renderHome();
    expect(cardOf(cards, "english").html).not.toContain("to review");
    expect(cardOf(cards, "english").html).not.toContain("rd-pill");
  });

  it("never counts another student's results or archives", async () => {
    await setup(englishPair());
    const bob = await seedUser(env.db);
    await miss(bob.id, ENG_A, [shared("x")], 1);
    await env.db.insert(unitArchives).values({ userId: bob.id, unitId: ENG_A });
    const { cards } = await renderHome();
    expect(cardOf(cards, "english").props.card.unitCount).toBe(2);
    expect(cardOf(cards, "english").props.card.toReview).toBe(0);
  });
});

function switchCount(tree: ReactNode) {
  return findAll(tree, withClass("a", "show-all-switch")).length;
}
