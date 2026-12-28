import type { Concept, Unit, UnitMeta, Year } from "@/lib/types";

import { sydneyDate } from "@/lib/sydney";

import { tagQuestions } from "./concept-helpers";

import { meta as y11EconSupplyDemandMeta } from "./units/y11-economics-supply-demand/meta";
import { questions as y11EconSupplyDemandQuestions } from "./units/y11-economics-supply-demand/questions";
import { concepts as y11EconSupplyDemandConcepts, retired as y11EconSupplyDemandRetired } from "./units/y11-economics-supply-demand/concepts";
import { conceptOfQuestionId as y11EconSupplyDemandTags } from "./units/y11-economics-supply-demand/concept-tags";
import { meta as y11EconPreliminaryMeta } from "./units/y11-economics-preliminary/meta";
import { questions as y11EconPreliminaryQuestions } from "./units/y11-economics-preliminary/questions";
import { concepts as y11EconPreliminaryConcepts, retired as y11EconPreliminaryRetired } from "./units/y11-economics-preliminary/concepts";
import { conceptOfQuestionId as y11EconPreliminaryTags } from "./units/y11-economics-preliminary/concept-tags";
import { meta as y11PhysPreliminaryMeta } from "./units/y11-physics-preliminary/meta";
import { questions as y11PhysPreliminaryQuestions } from "./units/y11-physics-preliminary/questions";
import { concepts as y11PhysPreliminaryConcepts, retired as y11PhysPreliminaryRetired } from "./units/y11-physics-preliminary/concepts";
import { meta as y12PhysAdvMechMeta } from "./units/y12-physics-advanced-mechanics/meta";
import { questions as y12PhysAdvMechQuestions } from "./units/y12-physics-advanced-mechanics/questions";
import {
  concepts as y12PhysAdvMechConcepts,
  retired as y12PhysAdvMechRetired,
} from "./units/y12-physics-advanced-mechanics/concepts";
import { meta as y12PhysElectromagMeta } from "./units/y12-physics-electromagnetism/meta";
import { questions as y12PhysElectromagQuestions } from "./units/y12-physics-electromagnetism/questions";
import { concepts as y12PhysElectromagConcepts, retired as y12PhysElectromagRetired } from "./units/y12-physics-electromagnetism/concepts";
import { meta as y12PhysCircPracMeta } from "./units/y12-physics-circular-motion-practical/meta";
import { questions as y12PhysCircPracQuestions } from "./units/y12-physics-circular-motion-practical/questions";
import { concepts as y12PhysCircPracConcepts, retired as y12PhysCircPracRetired } from "./units/y12-physics-circular-motion-practical/concepts";
import { conceptOfQuestionId as y12PhysCircPracTags } from "./units/y12-physics-circular-motion-practical/concept-tags";
import { meta as y12PhysTask1Meta } from "./units/y12-physics-task1-exam-practice/meta";
import { questions as y12PhysTask1Questions } from "./units/y12-physics-task1-exam-practice/questions";
import { concepts as y12PhysTask1Concepts, retired as y12PhysTask1Retired } from "./units/y12-physics-task1-exam-practice/concepts";
import { conceptOfQuestionId as y12PhysTask1Tags } from "./units/y12-physics-task1-exam-practice/concept-tags";
import { meta as y11EconEssayMeta } from "./units/y11-economics-essay-scaffold/meta";
import { questions as y11EconEssayQuestions } from "./units/y11-economics-essay-scaffold/questions";
import { concepts as y11EconEssayConcepts, retired as y11EconEssayRetired } from "./units/y11-economics-essay-scaffold/concepts";
import { conceptOfQuestionId as y11EconEssayTags } from "./units/y11-economics-essay-scaffold/concept-tags";
import { meta as y12EconGlobalMeta } from "./units/y12-economics-global-economy/meta";
import { questions as y12EconGlobalQuestions } from "./units/y12-economics-global-economy/questions";
import { concepts as y12EconGlobalConcepts, retired as y12EconGlobalRetired } from "./units/y12-economics-global-economy/concepts";
import { conceptOfQuestionId as y12EconGlobalTags } from "./units/y12-economics-global-economy/concept-tags";
import { meta as y12EconCaseFactsMeta } from "./units/y12-economics-case-study-facts/meta";
import { questions as y12EconCaseFactsQuestions } from "./units/y12-economics-case-study-facts/questions";
import { concepts as y12EconCaseFactsConcepts, retired as y12EconCaseFactsRetired } from "./units/y12-economics-case-study-facts/concepts";
import { meta as y12EconSentenceMeta } from "./units/y12-economics-sentence-writing/meta";
import { questions as y12EconSentenceQuestions } from "./units/y12-economics-sentence-writing/questions";
import { concepts as y12EconSentenceConcepts, retired as y12EconSentenceRetired } from "./units/y12-economics-sentence-writing/concepts";
import { meta as y12EconParagraphMeta } from "./units/y12-economics-paragraph-writing/meta";
import { questions as y12EconParagraphQuestions } from "./units/y12-economics-paragraph-writing/questions";
import { concepts as y12EconParagraphConcepts, retired as y12EconParagraphRetired } from "./units/y12-economics-paragraph-writing/concepts";
import { meta as y12EnglishUnseenMeta } from "./units/y12-english-advanced-unseen-texts/meta";
import { questions as y12EnglishUnseenQuestions } from "./units/y12-english-advanced-unseen-texts/questions";
import { texts as y12EnglishUnseenTexts } from "./units/y12-english-advanced-unseen-texts/texts";
import { concepts as y12EnglishUnseenConcepts, retired as y12EnglishUnseenRetired } from "./units/y12-english-advanced-unseen-texts/concepts";
import { meta as y12EconEssayMeta } from "./units/y12-economics-essay-writing/meta";
import { questions as y12EconEssayQuestions } from "./units/y12-economics-essay-writing/questions";
import { concepts as y12EconEssayConcepts, retired as y12EconEssayRetired } from "./units/y12-economics-essay-writing/concepts";
import { meta as y12EnglishEssayMeta } from "./units/y12-english-essay-writing/meta";
import { questions as y12EnglishEssayQuestions } from "./units/y12-english-essay-writing/questions";
import { concepts as y12EnglishEssayConcepts, retired as y12EnglishEssayRetired } from "./units/y12-english-essay-writing/concepts";
import { meta as y12EnglishComparativeMeta } from "./units/y12-english-advanced-comparative-texts/meta";
import { questions as y12EnglishComparativeQuestions } from "./units/y12-english-advanced-comparative-texts/questions";
import { texts as y12EnglishComparativeTexts } from "./units/y12-english-advanced-comparative-texts/texts";
import { concepts as y12EnglishComparativeConcepts, retired as y12EnglishComparativeRetired } from "./units/y12-english-advanced-comparative-texts/concepts";

/**
 * The unit registry. This is the ONLY file that imports every unit.
 * To add a unit: create content/units/<id>/{meta,questions,answers}.ts,
 * then add one entry here and one in content/answers/index.ts.
 *
 * PUBLIC — safe to import from client components. No answer keys.
 */
export const UNITS: Unit[] = [
  {
    ...y12PhysTask1Meta,
    questions: tagQuestions(y12PhysTask1Questions, y12PhysTask1Tags),
    concepts: y12PhysTask1Concepts,
    retired: y12PhysTask1Retired,
  },
  {
    ...y12PhysCircPracMeta,
    questions: tagQuestions(y12PhysCircPracQuestions, y12PhysCircPracTags),
    concepts: y12PhysCircPracConcepts,
    retired: y12PhysCircPracRetired,
  },
  {
    ...y12PhysAdvMechMeta,
    questions: y12PhysAdvMechQuestions,
    concepts: y12PhysAdvMechConcepts,
    retired: y12PhysAdvMechRetired,
  },
  {
    ...y12PhysElectromagMeta,
    questions: y12PhysElectromagQuestions,
    concepts: y12PhysElectromagConcepts,
    retired: y12PhysElectromagRetired,
  },
  {
    ...y11EconSupplyDemandMeta,
    questions: tagQuestions(y11EconSupplyDemandQuestions, y11EconSupplyDemandTags),
    concepts: y11EconSupplyDemandConcepts,
    retired: y11EconSupplyDemandRetired,
  },
  {
    ...y11EconPreliminaryMeta,
    questions: tagQuestions(y11EconPreliminaryQuestions, y11EconPreliminaryTags),
    concepts: y11EconPreliminaryConcepts,
    retired: y11EconPreliminaryRetired,
  },
  {
    ...y11PhysPreliminaryMeta,
    questions: y11PhysPreliminaryQuestions,
    concepts: y11PhysPreliminaryConcepts,
    retired: y11PhysPreliminaryRetired,
  },
  {
    ...y11EconEssayMeta,
    questions: tagQuestions(y11EconEssayQuestions, y11EconEssayTags),
    concepts: y11EconEssayConcepts,
    retired: y11EconEssayRetired,
  },
  {
    ...y12EconGlobalMeta,
    questions: y12EconGlobalQuestions,
    concepts: y12EconGlobalConcepts,
    retired: y12EconGlobalRetired,
  },
  {
    ...y12EconCaseFactsMeta,
    questions: y12EconCaseFactsQuestions,
    concepts: y12EconCaseFactsConcepts,
    retired: y12EconCaseFactsRetired,
  },
  {
    ...y12EconSentenceMeta,
    questions: y12EconSentenceQuestions,
    concepts: y12EconSentenceConcepts,
    retired: y12EconSentenceRetired,
  },
  {
    ...y12EconParagraphMeta,
    questions: y12EconParagraphQuestions,
    concepts: y12EconParagraphConcepts,
    retired: y12EconParagraphRetired,
  },
  {
    ...y12EnglishUnseenMeta,
    questions: y12EnglishUnseenQuestions,
    texts: y12EnglishUnseenTexts,
    concepts: y12EnglishUnseenConcepts,
    retired: y12EnglishUnseenRetired,
  },
  // The essay unit (spec 010) is registered only once an essay is live: until the marker check has passed and an
  // essay has been reviewed it does not exist for the home page, the unit route or any API (research R2, plan).
  ...(y12EconEssayQuestions.some((q) => q.type === "essay" && q.live)
    ? [
        {
          ...y12EconEssayMeta,
          questions: y12EconEssayQuestions,
          concepts: y12EconEssayConcepts,
          retired: y12EconEssayRetired,
        } as Unit,
      ]
    : []),
  // The English essay unit (spec 011) is registered only once an essay is live: until the marker gate has passed and an
  // essay has been reviewed it does not exist for the home page, the unit route or any API (research R2, plan).
  ...(y12EnglishEssayQuestions.some((q) => q.type === "englishEssay" && q.live)
    ? [
        {
          ...y12EnglishEssayMeta,
          questions: y12EnglishEssayQuestions,
          concepts: y12EnglishEssayConcepts,
          retired: y12EnglishEssayRetired,
        } as Unit,
      ]
    : []),
  // The comparative unit (spec 009) is registered only once it has questions: until the marker check has passed
  // and the bank is released it does not exist for the home page, the unit route or any API (research R7, R9).
  ...(y12EnglishComparativeQuestions.length > 0
    ? [
        {
          ...y12EnglishComparativeMeta,
          questions: y12EnglishComparativeQuestions,
          texts: y12EnglishComparativeTexts,
          concepts: y12EnglishComparativeConcepts,
          retired: y12EnglishComparativeRetired,
        } as Unit,
      ]
    : []),
];

/** The order the home page lists them in: the HSC year first, then the preliminary year. */
export const YEARS: Year[] = ["Year 12", "Year 11"];

export function getUnit(id: string): Unit | undefined {
  return UNITS.find((u) => u.id === id);
}

export function getQuestion(questionId: string) {
  for (const unit of UNITS) {
    const q = unit.questions.find((question) => question.id === questionId);
    if (q) return { unit, question: q };
  }
  return undefined;
}

/** The concepts a unit has adopted (empty for a unit that has not). */
export function conceptsOf(unit: Unit): Concept[] {
  return unit.concepts ?? [];
}

/** A concept by id, with the unit that owns it. */
export function getConcept(conceptId: string): { unit: Unit; concept: Concept } | undefined {
  for (const unit of UNITS) {
    const concept = unit.concepts?.find((c) => c.id === conceptId);
    if (concept) return { unit, concept };
  }
  return undefined;
}

/**
 * The concept a question counts toward: its own tag, or, for a question that has been
 * removed, the concept recorded in the unit's `retired` map. A question with no tag, a
 * removed question recorded as having none (`null`), and an unknown id all give `undefined`.
 */
export function conceptOfQuestion(unit: Unit, questionId: string): string | undefined {
  const question = unit.questions.find((q) => q.id === questionId);
  if (question) return question.concept;
  const retired = unit.retired?.[questionId];
  if (retired === undefined || retired === null || Array.isArray(retired)) return undefined;
  return retired;
}

/**
 * The concepts a question counts toward (spec 005): its own `concepts` array (rewrite
 * questions), else its single `concept`, else, for a removed question, the concept(s)
 * recorded in the unit's `retired` map (a string or an array). A question with no tag, a
 * removed question recorded as having none (`null`), and an unknown id all give an empty
 * array.
 */
export function conceptsOfQuestion(unit: Unit, questionId: string): string[] {
  const question = unit.questions.find((q) => q.id === questionId);
  if (question) {
    if (question.concepts && question.concepts.length > 0) return question.concepts;
    if (question.concept) return [question.concept];
    return [];
  }
  const retired = unit.retired?.[questionId];
  if (retired === undefined || retired === null) return [];
  return Array.isArray(retired) ? retired : [retired];
}

export interface YearGroup {
  year: Year;
  isEmpty: boolean;
  units: Unit[];
}

/** newest first */
const byCreatedDesc = (a: Unit, b: Unit) => b.created.localeCompare(a.created);

/** Units grouped by year in `YEARS` order (Year 12, then Year 11), each list newest first. */
export function unitsByYear(): YearGroup[] {
  return YEARS.map((year) => {
    const units = UNITS.filter((u) => u.year === year).sort(byCreatedDesc);
    return { year, isEmpty: units.length === 0, units };
  });
}

/** True if the unit was created within the last `days` days (default 3). */
export function unitIsNew(unit: Unit, days = 3, now: Date = new Date()): boolean {
  const created = new Date(unit.created + "T00:00:00").getTime();
  const today = new Date(now.toISOString().slice(0, 10) + "T00:00:00").getTime();
  return Math.round((today - created) / 86_400_000) < days;
}

/** The calendar day of an ISO `YYYY-MM-DD` date as a UTC-midnight timestamp. */
const dayMs = (isoDate: string): number => {
  const [y, m, d] = isoDate.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
};

/**
 * True if the unit is old enough to archive: `days` (default 14) or more Sydney
 * calendar days since `unit.created`. Like `unitIsNew` it counts calendar-date
 * boundaries, but against the Sydney calendar (lib/sydney.ts) rather than UTC,
 * so a unit archived just before Australian midnight stays archived all evening.
 */
export function unitCanArchive(unit: Unit, now: Date = new Date(), days = 14): boolean {
  return Math.round((dayMs(sydneyDate(now)) - dayMs(unit.created)) / 86_400_000) >= days;
}

export type { Unit, UnitMeta };
