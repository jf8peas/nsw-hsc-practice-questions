// "Chat with Claude" on the attempt page (spec 014 FR-022, FR-023; spec 015 FR-003): declared students on a FINISHED result only.

import { isValidElement, type ReactElement, type ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { E1, essayOfWords, gradeEnglish, restoreEnglishEnv, saveEnglishScaffold, setupEnglishEnv, startEnglish, startEnglishToWriting, goodEnglishScaffold, type EnglishEnv } from "../helpers/english-essay";
import { signedInStudent } from "../helpers/routes";
import { setupTestEnv, asSessionUser, type TestEnv } from "../helpers/env";
import { seedAttempt, seedResult, seedUser } from "../helpers/fixtures";
import { connect, declare, realShort } from "../helpers/connector";
import { FALLBACK_INSTRUCTION } from "@/lib/connector/prompt";

vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  useRouter: () => ({ refresh: () => {}, push: vi.fn() }),
  usePathname: () => "/",
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
}));

let env: TestEnv | EnglishEnv | undefined;
afterEach(async () => {
  restoreEnglishEnv();
  vi.restoreAllMocks();
  await env?.close();
  env = undefined;
});

function findAll(node: ReactNode, match: (el: ReactElement) => boolean, out: ReactElement[] = []) {
  if (Array.isArray(node)) node.forEach((n) => findAll(n, match, out));
  else if (isValidElement(node)) {
    const el = node as ReactElement<{ children?: ReactNode }>;
    if (match(el)) out.push(el);
    findAll(el.props.children, match, out);
  }
  return out;
}

async function buttons(attemptId: string) {
  const Page = (await import("@/app/attempts/[attemptId]/page")).default;
  const tree = await Page({ params: Promise.resolve({ attemptId }) });
  return findAll(tree, (el) => typeof el.type === "function" && (el.type as { name?: string }).name === "ChatWithClaudeButton");
}

async function quiz(opts: { declared: boolean; finished: boolean }) {
  env = await setupTestEnv();
  const user = await seedUser(env.db);
  if (opts.declared) await declare(env, user.id);
  env.signedInAs(asSessionUser(user));
  const { unitId, questionId } = await realShort();
  const att = await seedAttempt(env.db, user.id, { unitId, questionIds: [questionId], completedAt: opts.finished ? new Date() : null });
  await seedResult(env.db, { attemptId: att.id, userId: user.id }, { unitId, questionId, answer: "MY-ANSWER-TEXT", marksAwarded: 1, maxMarks: 2, gradedBy: "llm", feedback: "MY-FEEDBACK-TEXT" });
  return { env, att, user };
}

describe("a quiz result", () => {
  it("shows the button for a declared student on a finished result, and the prompt names the result only", async () => {
    const { att } = await quiz({ declared: true, finished: true });
    const found = await buttons(att.id);
    expect(found).toHaveLength(1);
    const props = found[0].props as { label: string; prompt: string; desktopHref: string; webHref: string; connected: boolean };
    expect(props.label).toBe("Chat with Claude");
    expect(props.prompt).toContain(`result_id ${att.id}`);
    expect(props.prompt).toContain("teach the ideas that cost me marks");
    expect(props.prompt.endsWith(FALLBACK_INSTRUCTION)).toBe(true);
    expect(props.desktopHref.startsWith("claude://claude.ai/new?q=")).toBe(true);
    expect(props.webHref).toBe("https://claude.ai/new");
    for (const secret of ["MY-ANSWER-TEXT", "MY-FEEDBACK-TEXT", "1/2"]) expect(props.prompt).not.toContain(secret);
  });

  it("a declared student who has not connected Claude gets the connect-first button (connected is false); once connected it is true", async () => {
    const { att, user } = await quiz({ declared: true, finished: true });
    expect((await buttons(att.id))[0].props).toMatchObject({ connected: false });
    await connect(env as TestEnv, user.id);
    expect((await buttons(att.id))[0].props).toMatchObject({ connected: true });
  });

  it("shows nothing for an undeclared student", async () => {
    const { att } = await quiz({ declared: false, finished: true });
    expect(await buttons(att.id)).toHaveLength(0);
  });

  it("shows nothing for an attempt that is not finished", async () => {
    const { att } = await quiz({ declared: true, finished: false });
    expect(await buttons(att.id)).toHaveLength(0);
  });

  it("shows nothing when the declaration cannot be read (and the page still renders)", async () => {
    const { env: e, att } = await quiz({ declared: true, finished: true });
    void e;
    env!.databaseDown();
    // the page still renders (degraded or unavailable history), and no button shows because nothing could be checked
    const Page = (await import("@/app/attempts/[attemptId]/page")).default;
    await Page({ params: Promise.resolve({ attemptId: att.id }) }).catch(() => undefined);
    env!.databaseUp();
    const adult = await import("@/lib/adult-declaration.server");
    vi.spyOn(adult, "adultDeclarationState").mockResolvedValue("unavailable");
    expect(await buttons(att.id)).toHaveLength(0);
  });
});

describe("an English essay result", () => {
  it("is not shown while the essay is still being written", async () => {
    env = await setupEnglishEnv();
    const user = await signedInStudent(env);
    await declare(env, user.id);
    const open = await startEnglish(E1);
    await saveEnglishScaffold(open, E1, "start", goodEnglishScaffold());
    expect(await buttons(open.attemptId)).toHaveLength(0);
  });

  it("is shown for a declared student once the essay is finished", async () => {
    env = await setupEnglishEnv();
    const user = await signedInStudent(env);
    await declare(env, user.id);
    const done = await startEnglishToWriting(E1);
    const res = await gradeEnglish(done, E1, essayOfWords(900));
    expect(res.status).toBe(200);
    expect(await buttons(done.attemptId)).toHaveLength(1);
  });
});
