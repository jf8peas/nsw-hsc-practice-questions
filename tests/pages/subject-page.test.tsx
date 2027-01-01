// The subject page /subject/<slug> (spec 016): only that subject's units, Year 12 then Year 11
// newest first, a year with no units left out, the year labels as real headings, addresses that
// are not a listed subject not found, sign-in required, and the three pages together listing
// every real unit exactly once.

import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { UNITS } from "@/content";
import { SUBJECTS } from "@/lib/subjects";

import { fixtureContent } from "../helpers/concept-fixtures";
import { asSessionUser, setupTestEnv, type TestEnv } from "../helpers/env";
import { seedUser } from "../helpers/fixtures";
import { findAll, fixtureUnit, named, renderUnitCards, textOf, withClass } from "../helpers/page-tree";

// UnitCard renders next/link and ArchiveButton reads next/navigation. redirect and notFound stay real.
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

async function setup(units = UNITS) {
  vi.doUnmock("@/content"); // an earlier test's fixture content must not leak into this one
  vi.doUnmock("@/content/answers");
  vi.resetModules();
  env = await setupTestEnv();
  if (units !== UNITS) fixtureContent(units);
  const me = await seedUser(env.db);
  env.signedInAs(asSessionUser(me));
  return { me };
}

async function renderSubject(slug: string, searchParams: Record<string, string> = {}) {
  const Page = (await import("@/app/subject/[subject]/page")).default;
  return Page({ params: Promise.resolve({ subject: slug }), searchParams: Promise.resolve(searchParams) });
}

const notFoundDigest = { digest: expect.stringContaining("404") };

describe("subject page contents", () => {
  const units = [
    fixtureUnit("p-12-old", { year: "Year 12", created: "2026-01-01", title: "P12 old" }),
    fixtureUnit("p-12-new", { year: "Year 12", created: "2026-03-01", title: "P12 new" }),
    fixtureUnit("p-11", { year: "Year 11", created: "2026-02-01", title: "P11" }),
    fixtureUnit("e-12", { subject: "english", year: "Year 12", created: "2026-02-01", title: "E12" }),
    fixtureUnit("x-11", { subject: "economics", year: "Year 11", created: "2026-02-01", title: "X11" }),
  ];

  it("shows the subject's name, the line under it, and only that subject's units, Year 12 first then newest first", async () => {
    await setup(units);
    const tree = await renderSubject("physics");
    expect(findAll(tree, (el) => el.type === "h1").map((h) => textOf(h))).toEqual(["Physics"]);
    expect(textOf(tree)).toContain("Pick a unit to practise.");

    const cards = await renderUnitCards(tree);
    const order = cards.map((c) => /\/unit\/([\w-]+)/.exec(c)![1]);
    expect(order).toEqual(["p-12-new", "p-12-old", "p-11"]);
  });

  it("leaves out a year with no units, with its heading, and has no coming-soon box", async () => {
    await setup(units);
    const tree = await renderSubject("english"); // Year 12 only
    const headings = findAll(tree, (el) => el.type === "h2").map((h) => textOf(h));
    expect(headings).toEqual(["Year 12"]);
    expect(textOf(tree)).not.toContain("coming soon");
    expect(findAll(tree, withClass("div", "coming-soon"))).toHaveLength(0);
  });

  it("the year labels are h2 headings with the eyebrow and subject-year classes", async () => {
    await setup(units);
    const tree = await renderSubject("physics");
    const headings = findAll(tree, (el) => el.type === "h2");
    expect(headings.map((h) => textOf(h))).toEqual(["Year 12", "Year 11"]);
    for (const h of headings) {
      expect(String((h.props as { className?: string }).className).split(" ")).toEqual(["eyebrow", "subject-year"]);
    }
  });

  it("uses the subject's back arrow to home", async () => {
    await setup(units);
    const tree = await renderSubject("physics");
    const [shell] = findAll(tree, named("Shell"));
    expect((shell.props as { backHref?: string }).backHref).toBe("/");
  });

  it("a unit with one question per attempt reads '1 question per attempt'", async () => {
    const one = { ...fixtureUnit("one-q"), quiz: { short: 0, mc: 1, passMark: 1 } };
    await setup([one]);
    const cards = await renderUnitCards(await renderSubject("physics"));
    expect(cards[0]).toContain("1 question per attempt");
    expect(cards[0]).not.toContain("1 questions");
  });

  it("other sizes read 'n questions per attempt', and no quiz size keeps 'n questions'", async () => {
    const some = { ...fixtureUnit("some-q"), quiz: { short: 2, mc: 3, passMark: 3 } };
    await setup([some, fixtureUnit("no-quiz", { created: "2025-01-01" })]);
    const cards = await renderUnitCards(await renderSubject("physics"));
    expect(cards.join("")).toContain("5 questions per attempt");
    expect(cards.join("")).toContain("0 questions");
  });
});

describe("addresses that are not a listed subject", () => {
  it.each(["Physics", "ENGLISH", "constructor", "__proto__", "toString", "nope", "physics "])("%j is not found", async (slug) => {
    await setup();
    await expect(renderSubject(slug)).rejects.toMatchObject(notFoundDigest);
  });

  it("an empty address is not found", async () => {
    await setup();
    await expect(renderSubject("")).rejects.toMatchObject(notFoundDigest);
  });

  it("a listed subject with no units is not found", async () => {
    await setup([fixtureUnit("only-physics")]);
    await expect(renderSubject("english")).rejects.toMatchObject(notFoundDigest);
    await expect(renderSubject("physics")).resolves.toBeDefined();
  });
});

describe("sign-in", () => {
  it("sends a signed-out visitor to sign-in, whatever the address", async () => {
    await setup();
    env.signedOut();
    await expect(renderSubject("physics")).rejects.toMatchObject({ digest: expect.stringContaining("/signin") });
    await expect(renderSubject("nope")).rejects.toMatchObject({ digest: expect.stringContaining("/signin") });
  });
});

describe("the three subject pages together", () => {
  it("list every real unit exactly once", async () => {
    await setup();
    const seen: string[] = [];
    for (const { slug } of SUBJECTS) {
      const cards = await renderUnitCards(await renderSubject(slug, { all: "1" }));
      for (const c of cards) seen.push(/\/unit\/([\w-]+)/.exec(c)![1]);
    }
    expect([...seen].sort()).toEqual(UNITS.map((u) => u.id).sort());
  });
});
