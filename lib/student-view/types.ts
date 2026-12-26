// What a student may see of one of their attempts, as plain data (spec 014 FR-020). The attempt page and
// the Claude connector both read this, so what the app shows and what Claude receives cannot drift.
//
// There is deliberately NO field for marking notes, rubric text, school criteria, per-question concept
// tags, the prescribed text held for quote checking or another student's data (constitution Principle I).
// A model answer / model essay appears only inside a result the app already shows it for.

import type { EssayScaffold } from "@/lib/essay/scaffold";
import type { EssayResultView, PublicEssay } from "@/lib/essay/types";
import type { EnglishEssayResultView, EnglishEssayScaffold, PublicEnglishEssay } from "@/lib/english-essay/types";
import type { ParagraphAttemptDetail, UnseenAttemptDetail } from "@/lib/db/queries/history.server";

/** finished: the app shows the marks (and where the unit allows, the model); in_progress: something submitted, not final; not_started: nothing submitted. */
export type QuestionState = "finished" | "in_progress" | "not_started";

interface QuestionBase {
  /** 1-based position in the attempt. */
  number: number;
  questionId: string;
  /** The question no longer exists in the unit. */
  retired: boolean;
  state: QuestionState;
  prompt: string | null;
  /** A formula shown with the question, as plain text. */
  formula: string | null;
  /** Credit line for a school-paper question (school, year, paper, question number). */
  source: string | null;
  /** The alt text of a diagram the question shows. */
  diagramAlt: string | null;
  maxMarks: number | null;
}

export interface McView extends QuestionBase {
  kind: "mc";
  answer: string | null;
  marks: number | null;
  max: number | null;
  /** Why the chosen option is wrong, only when the page shows it. */
  whyWrong: string | null;
}

export interface ShortView extends QuestionBase {
  kind: "short";
  answer: string | null;
  marks: number | null;
  max: number | null;
  gradedBy: string | null;
  feedback: string | null;
  hits: string[];
  misses: string[];
}

export interface RewriteView extends QuestionBase {
  kind: "rewrite";
  /** The recorded answer text, once the question is final. */
  answer: string | null;
  phase1Answer: string | null;
  phase2Answer: string | null;
  phase1Marks: number | null;
  phase2Marks: number | null;
  marks: number | null;
  max: number | null;
  feedback: string | null;
  hits: string[];
  misses: string[];
}

export interface ParagraphView extends QuestionBase {
  kind: "paragraph";
  /** "Essay 2 · Mechanism". */
  label: string;
  /** The four criterion names shown on the result ("Ties every number to what it shows"). */
  criterionNames: Record<"a" | "b" | "c" | "d", string>;
  detail: ParagraphAttemptDetail | null;
  marks: number | null;
  max: number | null;
}

export interface UnseenView extends QuestionBase {
  kind: "unseen" | "comparative";
  /** "Fort St 2025 · Q1" (plus " · Compare"). */
  label: string;
  /** The stimulus text(s) the student read: heading and body as plain text. */
  texts: Array<{ id: string; heading: string; body: string }>;
  detail: UnseenAttemptDetail | null;
  /** Headings for the text ids in `detail.pick` / `detail.pairing`. */
  headings: Record<string, string>;
  marks: number | null;
  max: number | null;
}

export interface EssayView extends QuestionBase {
  kind: "essay";
  /** Null when the question no longer exists. */
  essay: PublicEssay | null;
  /** planning | writing | finished; null when nothing was started. */
  stage: "planning" | "writing" | "finished" | null;
  plan: EssayScaffold | null;
  draft: string;
  /** Present only for a finished essay. Includes the model essay, as the page shows it. */
  result: EssayResultView | null;
}

export interface EnglishEssayView extends QuestionBase {
  kind: "englishEssay";
  essay: PublicEnglishEssay | null;
  stage: "planning" | "writing" | "finished" | null;
  plan: EnglishEssayScaffold | null;
  draft: string;
  result: EnglishEssayResultView | null;
}

export type StudentQuestionView = McView | ShortView | RewriteView | ParagraphView | UnseenView | EssayView | EnglishEssayView;

export interface StudentAttemptView {
  attemptId: string;
  unitId: string;
  unitTitle: string;
  startedAt: Date;
  completedAt: Date | null;
  /** finished once the attempt is complete (or the essay is marked); otherwise in_progress. */
  state: "finished" | "in_progress";
  marks: number;
  max: number;
  answered: number;
  total: number;
  questions: StudentQuestionView[];
}
