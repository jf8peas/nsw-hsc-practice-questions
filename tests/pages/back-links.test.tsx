// Getting back (spec 016 US4): a unit's back arrow goes to its own subject page, a subject page's
// goes home, and My progress, Account and the not-found page still go home. Also the wording
// that changed with the subject menu: the not-found page and the empty My progress page.

import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { UNITS } from "@/content";
import { SUBJECTS } from "@/lib/subjects";

import { asSessionUser, setupTestEnv, type TestEnv } from "../helpers/env";
import { seedUser } from "../helpers/fixtures";
import { backHrefOf, findAll, named, textOf } from "../helpers/page-tree";

vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }),
}));

let env: TestEnv;
afterEach(async () => {
  await env?.close();
});

async function setup() {
  env = await setupTestEnv();
  const me = await seedUser(env.db);
  env.signedInAs(asSessionUser(me));
}

describe("back arrows", () => {
  it("every unit's back arrow goes to that unit's own subject page", async () => {
    await setup();
    env.databaseDown(); // the unit page still renders (degraded), which keeps this quick
    const Page = (await import("@/app/unit/[unitId]/page")).default;
    for (const unit of UNITS) {
      const tree = await Page({ params: Promise.resolve({ unitId: unit.id }) });
      expect(backHrefOf(tree), unit.id).toBe(`/subject/${unit.subject}`);
    }
  });

  it("a subject page's back arrow goes home", async () => {
    await setup();
    const Page = (await import("@/app/subject/[subject]/page")).default;
    for (const { slug } of SUBJECTS) {
      const tree = await Page({ params: Promise.resolve({ subject: slug }), searchParams: Promise.resolve({}) });
      expect(backHrefOf(tree), slug).toBe("/");
    }
  });

  it("My progress, Account and the not-found page still go home", async () => {
    await setup();
    env.databaseDown();
    const Progress = (await import("@/app/progress/page")).default;
    expect(backHrefOf(await Progress())).toBe("/");
    const Account = (await import("@/app/account/page")).default;
    expect(backHrefOf(await Account())).toBe("/");
    const NotFound = (await import("@/app/not-found")).default;
    expect(backHrefOf(NotFound())).toBe("/");
  });

  it("home has no back arrow", async () => {
    await setup();
    const Home = (await import("@/app/page")).default;
    expect(backHrefOf(await Home())).toBeUndefined();
  });
});

describe("wording that changed with the subject menu", () => {
  it("the not-found page says page, not unit, and offers Back to subjects", async () => {
    await setup();
    const NotFound = (await import("@/app/not-found")).default;
    const tree = NotFound();
    expect(textOf(tree)).toContain("That page doesn’t exist.");
    expect(textOf(tree)).not.toContain("unit");
    const [button] = findAll(tree, (el) => (el.props as { href?: string }).href === "/" && textOf(el) !== "");
    expect(textOf(button)).toBe("Back to subjects");
  });

  it("the empty My progress page points to choosing a subject", async () => {
    await setup();
    const Progress = (await import("@/app/progress/page")).default;
    const tree = await Progress();
    const text = textOf(tree);
    expect(text).toContain("Pick a subject and your results will show up here.");
    expect(text).toContain("Choose a subject");
    expect(text).not.toContain("Browse units");
    expect(text).not.toContain("Pick a unit");
    expect(findAll(tree, named("HistoryUnavailable"))).toHaveLength(0);
  });
});
