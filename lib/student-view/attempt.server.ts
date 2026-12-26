import "server-only";

import { getQuestion, getUnit } from "@/content";
import type { Db } from "@/lib/db/index.server";
import { getEnglishEssayPhase } from "@/lib/db/queries/english-essay-phases.server";
import { getEssayPhase } from "@/lib/db/queries/essay-phases.server";
import { getRewriteDraft } from "@/lib/db/queries/rewrite-drafts.server";
import { attemptDetail, type AttemptItem } from "@/lib/db/queries/history.server";
import { isUuid } from "@/lib/db/queries/attempts.server";
import { englishFinishedResult } from "@/lib/english-essay/results.server";
import { ENGLISH_ESSAY_UNIT_ID, type EnglishEssayResultView, type EnglishEssayScaffold, type PublicEnglishEssay } from "@/lib/english-essay/types";
import { finishedResult } from "@/lib/essay/results.server";
import { ESSAY_UNIT_ID, type EssayResultView, type PublicEssay } from "@/lib/essay/types";
import type { EssayScaffold } from "@/lib/essay/scaffold";
import { englishEssayPublicView, essayPublicView, getOptionExplanation } from "@/lib/grading.server";
import { PARTS, partKeyOf } from "@/lib/paragraph/parts";
import { paperLabel } from "@/lib/unseen/source";
import type { Question, UnseenText } from "@/lib/types";

import type {
  EnglishEssayView,
  EssayView,
  QuestionState,
  StudentAttemptView,
  StudentQuestionView,
} from "./types";

// THE visibility rules for a student's own attempt (spec 014 FR-020, constitution Principle I). The attempt page
// and the Claude connector both read from here. Key material is reached only through the functions
// lib/grading.server.ts already exports; content/answers is never imported here.

/**
 * Why a wrong multiple-choice option is wrong, exactly as the attempt page shows it: only for an auto-marked
 * zero, and only when the unit's explanations are complete (getOptionExplanation decides that).
 */
export function mcWhyWrong(item: Pick<AttemptItem, "questionId" | "marks" | "gradedBy" | "answer">): string | undefined {
  const q = getQuestion(item.questionId)?.question;
  if (q?.type !== "mc" || item.marks !== 0 || item.gradedBy !== "auto" || !item.answer) return undefined;
  return getOptionExplanation(item.questionId, item.answer);
}

// ---- essay units ------------------------------------------------------------------------

export interface EconomicsEssayData {
  essay: PublicEssay;
  stage: "planning" | "writing" | "finished";
  plan: EssayScaffold;
  draft: string;
  /** Null until the essay is finished; then includes the model essay, as the page shows it. */
  result: EssayResultView | null;
}

export interface EnglishEssayData {
  essay: PublicEnglishEssay;
  stage: "planning" | "writing" | "finished";
  plan: EnglishEssayScaffold;
  draft: string;
  result: EnglishEssayResultView | null;
}

async function draftOf(db: Db, userId: string, attemptId: string, essayId: string): Promise<string> {
  // never fatal: a draft that cannot be read shows as empty, as the page always did
  try {
    return (await getRewriteDraft(db, userId, attemptId, essayId))?.phase1Draft ?? "";
  } catch {
    return "";
  }
}

/**
 * The student's own Economics essay attempt: the public question and plan, the draft only before it is finished,
 * and the finished result (with the model essay) only once finished. Null when the question is gone or nothing
 * has been started. Read through the owner's id, so another student's attempt is null.
 */
export async function economicsEssayData(db: Db, userId: string, attemptId: string, essayId: string): Promise<EconomicsEssayData | null> {
  const essay = essayPublicView(essayId);
  const row = essay ? await getEssayPhase(db, userId, attemptId, essayId) : null;
  if (!essay || !row) return null;
  const finished = row.status === "finished";
  return {
    essay,
    stage: row.status as EconomicsEssayData["stage"],
    plan: row.scaffold,
    draft: finished ? "" : await draftOf(db, userId, attemptId, essayId),
    result: finished ? finishedResult(row) : null,
  };
}

export async function englishEssayData(db: Db, userId: string, attemptId: string, essayId: string): Promise<EnglishEssayData | null> {
  const essay = englishEssayPublicView(essayId);
  const row = essay ? await getEnglishEssayPhase(db, userId, attemptId, essayId) : null;
  if (!essay || !row) return null;
  const finished = row.status === "finished";
  return {
    essay,
    stage: row.status as EnglishEssayData["stage"],
    plan: row.scaffold,
    draft: finished ? "" : await draftOf(db, userId, attemptId, essayId),
    result: finished ? englishFinishedResult(row) : null,
  };
}

// ---- question context ----------------------------------------------------------------------

function textBody(text: UnseenText): string {
  const b = text.body;
  let out: string;
  if (b.kind === "poem") out = b.stanzas.map((s) => s.join("\n")).join("\n\n");
  else if (b.kind === "prose") out = b.paragraphs.join("\n\n");
  else out = `[Image: ${b.alt}]`;
  if (text.footnotes && text.footnotes.length > 0) {
    out += `\n\n${text.footnotes.map((f) => `${f.mark} ${f.text}`).join("\n")}`;
  }
  return out;
}

/** What the question itself shows the student: prompt, formula, credit line, diagram description. */
export function questionContext(q: Question | undefined): {
  prompt: string | null;
  formula: string | null;
  source: string | null;
  diagramAlt: string | null;
  maxMarks: number | null;
} {
  if (!q) return { prompt: null, formula: null, source: null, diagramAlt: null, maxMarks: null };
  return {
    prompt: q.prompt,
    formula: q.formula ?? null,
    source: q.source ?? null,
    diagramAlt: q.diagramAlt ?? null,
    maxMarks: q.maxMarks,
  };
}

const IMPLICIT_FINISHED = (item: AttemptItem) => item.answered;

function quizQuestion(item: AttemptItem, number: number, attemptId: string): StudentQuestionView {
  void attemptId;
  const found = getQuestion(item.questionId);
  const q = found?.question;
  const base = { number, questionId: item.questionId, retired: item.retired, ...questionContext(q) };
  const stateOf = (progress: boolean): QuestionState => (IMPLICIT_FINISHED(item) ? "finished" : progress ? "in_progress" : "not_started");
  const marks = item.marks;
  const max = item.max;

  if (q?.type === "paragraph") {
    return {
      ...base,
      kind: "paragraph",
      state: stateOf(item.paragraph != null),
      label: `Essay ${q.essayNo} · ${PARTS[partKeyOf(q.part)].name}`,
      criterionNames: Object.fromEntries((["a", "b", "c", "d"] as const).map((k) => [k, PARTS[partKeyOf(q.part)].criteria[k].short])) as Record<"a" | "b" | "c" | "d", string>,
      detail: item.paragraph ?? null,
      marks,
      max,
    };
  }
  if (q?.type === "unseen" || q?.type === "comparative") {
    const unitTexts = found?.unit.texts ?? [];
    const ids = q.type === "unseen" ? [q.textId] : q.textIds;
    const texts = ids.flatMap((id) => {
      const t = unitTexts.find((x) => x.id === id);
      return t ? [{ id, heading: t.heading, body: textBody(t) }] : [];
    });
    return {
      ...base,
      kind: q.type,
      state: stateOf(item.unseen != null),
      label: q.type === "unseen" ? paperLabel(q.paper) : `${paperLabel(q.paper)} · Compare`,
      texts,
      detail: item.unseen ?? null,
      headings: Object.fromEntries(unitTexts.map((t) => [t.id, t.heading])),
      marks,
      max,
    };
  }
  if (q?.type === "rewrite") {
    return {
      ...base,
      kind: "rewrite",
      state: stateOf(Boolean(item.phase1Answer)),
      answer: item.answer,
      phase1Answer: item.phase1Answer ?? null,
      phase2Answer: item.phase2Answer ?? null,
      phase1Marks: item.phase1Marks ?? null,
      phase2Marks: item.phase2Marks ?? null,
      marks,
      max,
      feedback: item.feedback,
      hits: item.hits ?? [],
      misses: item.misses ?? [],
    };
  }
  if (q?.type === "mc") {
    return {
      ...base,
      kind: "mc",
      state: stateOf(false),
      answer: item.answer,
      marks,
      max,
      whyWrong: mcWhyWrong(item) ?? null,
    };
  }
  return {
    ...base,
    kind: "short",
    state: stateOf(false),
    answer: item.answer,
    marks,
    max,
    gradedBy: item.gradedBy,
    feedback: item.feedback,
    hits: item.hits ?? [],
    misses: item.misses ?? [],
  };
}

// ---- the whole attempt ------------------------------------------------------------------------

/**
 * One of the student's own attempts as plain data, or null for a missing id, a malformed id and ANOTHER
 * student's id, indistinguishably. Reads only through the owner's id.
 */
export async function loadStudentAttempt(db: Db, userId: string, attemptId: string): Promise<StudentAttemptView | null> {
  if (!isUuid(attemptId)) return null;
  const detail = await attemptDetail(db, userId, attemptId);
  if (!detail) return null;
  const { attempt, items } = detail;
  const unitTitle = getUnit(attempt.unitId)?.title ?? attempt.unitId;
  const common = { attemptId: attempt.id, unitId: attempt.unitId, unitTitle, startedAt: attempt.startedAt, completedAt: attempt.completedAt };

  if (attempt.unitId === ESSAY_UNIT_ID || attempt.unitId === ENGLISH_ESSAY_UNIT_ID) {
    const essayId = items[0]?.questionId ?? "";
    const english = attempt.unitId === ENGLISH_ESSAY_UNIT_ID;
    const ctx = questionContext(getQuestion(essayId)?.question);
    const base = { number: 1, questionId: essayId, retired: items[0]?.retired ?? false, ...ctx };
    let question: EssayView | EnglishEssayView;
    let finished = false;
    let mark: number | null = null;
    if (english) {
      const d = await englishEssayData(db, userId, attemptId, essayId);
      finished = d?.stage === "finished" && d.result !== null;
      mark = d?.result?.finalMark ?? null;
      question = {
        ...base,
        kind: "englishEssay",
        state: !d ? "not_started" : finished ? "finished" : "in_progress",
        essay: d?.essay ?? null,
        stage: d?.stage ?? null,
        plan: d?.plan ?? null,
        draft: d?.draft ?? "",
        result: d?.result ?? null,
      };
    } else {
      const d = await economicsEssayData(db, userId, attemptId, essayId);
      finished = d?.stage === "finished" && d.result !== null;
      mark = d?.result?.finalMark ?? null;
      question = {
        ...base,
        kind: "essay",
        state: !d ? "not_started" : finished ? "finished" : "in_progress",
        essay: d?.essay ?? null,
        stage: d?.stage ?? null,
        plan: d?.plan ?? null,
        draft: d?.draft ?? "",
        result: d?.result ?? null,
      };
    }
    return {
      ...common,
      state: finished ? "finished" : "in_progress",
      marks: finished ? (mark ?? 0) : 0,
      max: finished ? 20 : 0,
      answered: finished ? 1 : 0,
      total: 1,
      questions: [question],
    };
  }

  return {
    ...common,
    state: attempt.completedAt !== null ? "finished" : "in_progress",
    marks: attempt.marks,
    max: attempt.max,
    answered: attempt.answered,
    total: attempt.total,
    questions: items.map((item, i) => quizQuestion(item, i + 1, attemptId)),
  };
}
