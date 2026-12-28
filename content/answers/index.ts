import "server-only";

import type { Answer, AnswerSet } from "@/lib/types";

import { answers as y11EconSupplyDemandAnswers } from "../units/y11-economics-supply-demand/answers";
import { answers as y11EconPreliminaryAnswers } from "../units/y11-economics-preliminary/answers";
import { answers as y11PhysPreliminaryAnswers } from "../units/y11-physics-preliminary/answers";
import { answers as y12PhysAdvMechAnswers } from "../units/y12-physics-advanced-mechanics/answers";
import { answers as y12PhysElectromagAnswers } from "../units/y12-physics-electromagnetism/answers";
import { answers as y12PhysCircPracAnswers } from "../units/y12-physics-circular-motion-practical/answers";
import { answers as y12PhysTask1Answers } from "../units/y12-physics-task1-exam-practice/answers";
import { answers as y11EconEssayAnswers } from "../units/y11-economics-essay-scaffold/answers";
import { answers as y12EconGlobalAnswers } from "../units/y12-economics-global-economy/answers";
import { answers as y12EconCaseFactsAnswers } from "../units/y12-economics-case-study-facts/answers";
import { answers as y12EconSentenceAnswers } from "../units/y12-economics-sentence-writing/answers";
import { answers as y12EconParagraphAnswers } from "../units/y12-economics-paragraph-writing/answers";
import { answers as y12EnglishUnseenAnswers } from "../units/y12-english-advanced-unseen-texts/answers";
import { answers as y12EconEssayAnswers } from "../units/y12-economics-essay-writing/answers";
import { answers as y12EnglishEssayAnswers } from "../units/y12-english-essay-writing/answers";
import { answers as y12EnglishComparativeAnswers } from "../units/y12-english-advanced-comparative-texts/answers";

/**
 * The answer-key registry. SERVER ONLY — the "server-only" import above makes
 * the build fail if this module is ever pulled into a client bundle.
 *
 * To add a unit: add its answer set here, keyed the same way as its questions.
 */
const ALL_ANSWERS: AnswerSet = {
  ...y11EconSupplyDemandAnswers,
  ...y11EconPreliminaryAnswers,
  ...y11PhysPreliminaryAnswers,
  ...y11EconEssayAnswers,
  ...y12PhysAdvMechAnswers,
  ...y12PhysElectromagAnswers,
  ...y12PhysCircPracAnswers,
  ...y12PhysTask1Answers,
  ...y12EconGlobalAnswers,
  ...y12EconCaseFactsAnswers,
  ...y12EconSentenceAnswers,
  ...y12EconParagraphAnswers,
  ...y12EnglishUnseenAnswers,
  ...y12EconEssayAnswers,
  ...y12EnglishComparativeAnswers,
  ...y12EnglishEssayAnswers,
};

export function getAnswer(questionId: string): Answer | undefined {
  return ALL_ANSWERS[questionId];
}
