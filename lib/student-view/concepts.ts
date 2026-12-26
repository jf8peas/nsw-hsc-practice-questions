// What the unit page shows a student for each concept to review, as plain data (spec 015, research R6, data-model.md
// "Concept view"). The unit page's ConceptPanel renders from this and the Claude connector's get_concept returns one
// entry of it, so what Claude receives and what the page shows cannot drift (SC-005).
//
// Pure and browser-safe: no I/O, no secrets. Student-visible material only: a concept's own text, the student's count and
// date, the approved summary bullets and the "what was missing" line. Never a question id, a question's concept tag,
// an answer, a mark or feedback.

import type { ConceptState } from "@/lib/concepts/progress";
import type { Unit } from "@/lib/types";

/** Correct answers in a row that clear a concept when the concept does not say otherwise (see ConceptPanel). */
export const DEFAULT_CLEAR_AFTER = 3;

/** The slice of a concept's approved content the view needs (a live, approved version only; see loadApprovedContent). */
export interface ApprovedSummaryLike {
  summary: { bullets: string[] } | null;
}

export interface ConceptItem {
  conceptId: string;
  /** The concept's term, when it has one (writing and skill units); the page leads its line with it in bold. */
  term?: string;
  description: string;
  /** Correct answers still needed (1 to 3). */
  count: number;
  /** The count a miss sets the concept back to. */
  clearAfter: number;
  lastMissedAt: Date;
  /** The one-line "what was missing" from the latest essay that listed this concept (essay units only). */
  detail?: string;
  /** The approved summary bullets; absent when there is no approved summary. */
  bullets?: string[];
}

/**
 * One item per listed concept, in the order of `states` (highest count first, then most recently missed, then id; the
 * order `unitConceptStates` gives and the page shows). A state whose concept is no longer in the unit shows its id as its
 * description, as the page does.
 */
export function conceptItems(
  unit: Pick<Unit, "concepts">,
  states: readonly ConceptState[],
  content: ReadonlyMap<string, ApprovedSummaryLike>,
  details?: Readonly<Record<string, string>> | ReadonlyMap<string, string>,
): ConceptItem[] {
  const concepts = new Map((unit.concepts ?? []).map((c) => [c.id, c] as const));
  const detailOf = (id: string): string | undefined => (details instanceof Map ? details.get(id) : (details as Record<string, string> | undefined)?.[id]);
  return states.map((state) => {
    const concept = concepts.get(state.conceptId);
    const bullets = content.get(state.conceptId)?.summary?.bullets;
    const detail = detailOf(state.conceptId);
    return {
      conceptId: state.conceptId,
      ...(concept?.term ? { term: concept.term } : {}),
      description: concept ? concept.description : state.conceptId,
      count: state.count,
      clearAfter: concept?.clearAfter ?? DEFAULT_CLEAR_AFTER,
      lastMissedAt: state.lastMissedAt,
      ...(detail ? { detail } : {}),
      ...(bullets && bullets.length > 0 ? { bullets: [...bullets] } : {}),
    };
  });
}
