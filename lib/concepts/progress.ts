// Concept progress (spec 002 FR-004 to FR-008, constitution Principle II).
//
// A student's progress is never stored: it is replayed from their saved results, in the order
// the answers were given, using each question's CURRENT concept tag. A plain module with no I/O,
// no secrets and no answer key, so it is cheap to test and safe anywhere.
//
//   a wrong answer sets the concept's count to its clear-after number (3, or 2 for a concept
//   that declares `clearAfter: 2`, spec 007)
//   a correct answer (full marks) takes 1 away, never below 0
//   a concept at 0 is cleared and is not listed

import type { Unit } from "@/lib/types";

/** One saved result, reduced to what progress needs. */
export interface ConceptResult {
  id: string;
  questionId: string;
  marks: number;
  max: number;
  /** When the answer was given (results.created_at, which a late save keeps; see research R2). */
  answeredAt: Date;
  /**
   * `rewrite` only (spec 005): the per-term outcomes from phase 1. When present, progress
   * replays each term in order instead of using the question's current tag.
   */
  conceptOutcomes?: Array<{ conceptId: string; correct: boolean }> | null;
}

/** An uncleared concept. */
export interface ConceptState {
  conceptId: string;
  count: 1 | 2 | 3;
  /** When the student last got a question on this concept wrong. */
  lastMissedAt: Date;
}

const MAX_COUNT = 3;

/**
 * The student's uncleared concepts for one unit, highest count first, then most recently
 * missed, then concept id. A concept the student has never missed is never listed.
 *
 * The concept of a result is its question's `concept`; for a question that has since been
 * removed, the concept recorded for it in the unit's `retired` map. A question with no tag,
 * a removed question recorded as having none (`null`), and an unknown id count toward nothing.
 */
export function conceptProgress(unit: Unit, results: readonly ConceptResult[]): ConceptState[] {
  const tags = new Map(
    unit.questions.map(
      (q) => [q.id, q.concepts ?? (q.concept ? [q.concept] : [])] as const,
    ),
  );
  const conceptsOf = (questionId: string): string[] => {
    if (tags.has(questionId)) return tags.get(questionId)!;
    const retired = unit.retired?.[questionId];
    if (retired === undefined || retired === null) return [];
    return Array.isArray(retired) ? retired : [retired];
  };

  const ordered = [...results].sort(
    (a, b) => a.answeredAt.getTime() - b.answeredAt.getTime() || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
  );

  const startOf = new Map((unit.concepts ?? []).map((c) => [c.id, c.clearAfter ?? MAX_COUNT] as const));
  const state = new Map<string, { count: number; lastMissedAt: Date | null; raisedBy: string | null }>();
  // spec 010: a correct use in the same question that last set a concept does not clear it
  const otherQuestionsOnly = unit.conceptsClearOnOtherQuestions === true;
  const apply = (concept: string, correct: boolean, at: Date, questionId: string) => {
    const current = state.get(concept) ?? { count: 0, lastMissedAt: null, raisedBy: null };
    if (correct) {
      if (!(otherQuestionsOnly && current.raisedBy === questionId)) current.count = Math.max(0, current.count - 1);
    } else {
      current.count = startOf.get(concept) ?? MAX_COUNT;
      current.lastMissedAt = at;
      current.raisedBy = questionId;
    }
    state.set(concept, current);
  };
  for (const r of ordered) {
    if (r.conceptOutcomes && r.conceptOutcomes.length > 0) {
      // rewrite result (spec 005): per-term outcomes from phase 1, applied in order
      for (const o of r.conceptOutcomes) apply(o.conceptId, o.correct, r.answeredAt, r.questionId);
      continue;
    }
    for (const c of conceptsOf(r.questionId)) apply(c, r.marks >= r.max, r.answeredAt, r.questionId);
  }

  const out: ConceptState[] = [];
  for (const [conceptId, s] of state) {
    if (s.count > 0 && s.lastMissedAt) {
      out.push({ conceptId, count: s.count as 1 | 2 | 3, lastMissedAt: s.lastMissedAt });
    }
  }
  return out.sort(
    (a, b) =>
      b.count - a.count ||
      b.lastMissedAt.getTime() - a.lastMissedAt.getTime() ||
      (a.conceptId < b.conceptId ? -1 : a.conceptId > b.conceptId ? 1 : 0),
  );
}

/**
 * The uncleared concepts of a unit that shares skill progress with other units (spec 009 FR-022): the results of
 * this unit AND of every unit it shares with are replayed together in answer order, so one count covers a skill
 * that both units tag (a miss in either unit sets it to 2; each later first try, in either, that shows it takes 1
 * off). Only this unit's own concepts are returned, so a skill only the other unit knows never appears here, and
 * the comparison skills, whose outcomes exist only in the comparative unit's results, are tracked only from it.
 */
export function sharedConceptProgress(unit: Unit, results: readonly ConceptResult[]): ConceptState[] {
  const own = new Set((unit.concepts ?? []).map((c) => c.id));
  return conceptProgress(unit, results).filter((s) => own.has(s.conceptId));
}

/**
 * THE rule for which replay a unit uses (spec 015, research R6): a unit that shares skill progress replays its own and its
 * partners' results together (`sharedConceptProgress`); any other unit replays only its own (`conceptProgress`). The unit
 * page, the home page's counts and the Claude connector all call this, so they cannot disagree. `resultsByUnit` holds the
 * student's results grouped by unit id; a unit with none gives an empty list.
 */
export function unitConceptStates(unit: Unit, resultsByUnit: ReadonlyMap<string, readonly ConceptResult[]>): ConceptState[] {
  const shared = unit.sharesProgressWith ?? [];
  if (shared.length === 0) return conceptProgress(unit, resultsByUnit.get(unit.id) ?? []);
  const combined = [unit.id, ...shared].flatMap((id) => resultsByUnit.get(id) ?? []);
  return sharedConceptProgress(unit, combined);
}

/** One saved result from any unit (the home page's "to review" counts). */
export interface ConceptResultWithUnit extends ConceptResult {
  unitId: string;
}

/**
 * The ids of the concepts not yet cleared, per unit, for the units listed (spec 016): the home
 * page's and the subject page's "to review" numbers come from these lists, so a subject card can
 * count distinct concepts (a skill two units share has the same id in both). Only units in
 * `units` are counted, so a result for a unit id that is no longer in content is ignored; a
 * unit with nothing to review is absent from the map. A unit that is not `conceptsReady` never
 * appears, even if its questions are already tagged (spec 012): its unit page has no list to
 * review. Built on `unitConceptStates`, the one rule the unit page and the connector use.
 */
export function conceptReviewIds(
  units: readonly Unit[],
  results: readonly ConceptResultWithUnit[],
): Map<string, string[]> {
  const perUnit = new Map<string, ConceptResult[]>();
  for (const r of results) {
    const list = perUnit.get(r.unitId);
    if (list) list.push(r);
    else perUnit.set(r.unitId, [r]);
  }
  const out = new Map<string, string[]>();
  for (const unit of units) {
    if (!unit.conceptsReady) continue;
    const ids = unitConceptStates(unit, perUnit).map((s) => s.conceptId);
    if (ids.length > 0) out.set(unit.id, ids);
  }
  return out;
}

/**
 * How many concepts are not yet cleared, per unit: the length of each list from
 * `conceptReviewIds` (a unit with nothing to review is absent).
 */
export function conceptReviewCounts(
  units: readonly Unit[],
  results: readonly ConceptResultWithUnit[],
): Map<string, number> {
  const out = new Map<string, number>();
  for (const [unitId, ids] of conceptReviewIds(units, results)) out.set(unitId, ids.length);
  return out;
}
