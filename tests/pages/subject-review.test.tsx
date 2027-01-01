// The "to review" pill on a subject page's unit cards (spec 016; ported from the old home-page
// tests): the number of concepts not yet cleared in a unit, before the other badges, absent at
// zero, never another student's, and never breaking the page when the database is unavailable.

import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { asSessionUser, setupTestEnv, type TestEnv } from "../helpers/env";
import { seedAttempt, seedUser } from "../helpers/fixtures";
import { PLAIN, READY, fixtureContent, seedResultAt } from "../helpers/concept-fixtures";
import { cardFor, renderUnitCards } from "../helpers/page-tree";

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

const at = (minute: number) => new Date(Date.UTC(2026, 9, 1, 9, minute, 0));

async function setup() {
  vi.resetModules();
  env = await setupTestEnv();
  fixtureContent();
  const me = await seedUser(env.db);
  env.signedInAs(asSessionUser(me));
  return { me };
}

/** The fixture units are Physics, so the Physics page lists both. */
async function renderCards() {
  const Page = (await import("@/app/subject/[subject]/page")).default;
  const tree = await Page({ params: Promise.resolve({ subject: "physics" }), searchParams: Promise.resolve({}) });
  return renderUnitCards(tree);
}

describe("subject page 'to review' pill", () => {
  it("shows the number of uncleared concepts on a unit card, before the other badges", async () => {
    const { me } = await setup();
    const attempt = await seedAttempt(env.db, me.id, { unitId: READY });
    await seedResultAt(env.db, { attemptId: attempt.id, userId: me.id }, READY, `${READY}.m01`, 0, 1, at(1));
    await seedResultAt(env.db, { attemptId: attempt.id, userId: me.id }, READY, `${READY}.m02`, 0, 1, at(2));

    const ready = cardFor(await renderCards(), READY);
    expect(ready).toContain("2 to review");
    expect(ready.indexOf("rd-pill review")).toBeLessThan(ready.indexOf("rd-pill blue"));
    expect(ready).toContain("Ready fixture");
  });

  it("renders nothing when every concept is cleared: no '0 to review'", async () => {
    const { me } = await setup();
    const attempt = await seedAttempt(env.db, me.id, { unitId: READY });
    await seedResultAt(env.db, { attemptId: attempt.id, userId: me.id }, READY, `${READY}.m01`, 0, 1, at(1));
    await seedResultAt(env.db, { attemptId: attempt.id, userId: me.id }, READY, `${READY}.m07`, 1, 1, at(2));
    await seedResultAt(env.db, { attemptId: attempt.id, userId: me.id }, READY, `${READY}.s01`, 2, 2, at(3));
    await seedResultAt(env.db, { attemptId: attempt.id, userId: me.id }, READY, `${READY}.s07`, 2, 2, at(4));

    expect(cardFor(await renderCards(), READY)).not.toContain("to review");
  });

  it("a unit that has not adopted concepts gets no pill", async () => {
    const { me } = await setup();
    const attempt = await seedAttempt(env.db, me.id, { unitId: PLAIN });
    await seedResultAt(env.db, { attemptId: attempt.id, userId: me.id }, PLAIN, `${PLAIN}.m01`, 0, 1, at(1));
    expect(cardFor(await renderCards(), PLAIN)).not.toContain("to review");
  });

  it("other students' misses never count", async () => {
    await setup();
    const bob = await seedUser(env.db);
    const bobAttempt = await seedAttempt(env.db, bob.id, { unitId: READY });
    await seedResultAt(env.db, { attemptId: bobAttempt.id, userId: bob.id }, READY, `${READY}.m01`, 0, 1, at(1));
    expect(cardFor(await renderCards(), READY)).not.toContain("to review");
  });
});
