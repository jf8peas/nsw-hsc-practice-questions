import "server-only";

import { getUnit } from "@/content";
import type { Db } from "@/lib/db/index.server";
import { loadApprovedContent } from "@/lib/db/queries/concepts.server";
import { latestEnglishGapDetails } from "@/lib/db/queries/english-essay-phases.server";
import { latestGapDetails } from "@/lib/db/queries/essay-phases.server";
import { loadConceptProgress } from "@/lib/db/queries/results.server";
import { conceptItems, type ConceptItem } from "@/lib/student-view/concepts";
import type { Unit } from "@/lib/types";

// Server-side loaders behind the student's concept view (spec 015, research R6). Reads only: nothing here writes, repairs
// or starts any generation, because the Claude connector calls it and a connector request must change nothing.

/**
 * The one-line "what was missing" for each concept, from the student's latest finished essay that listed it. Only the
 * Economics essay unit and the English essay unit have one; any other unit gets an empty map. The unit page's loaders
 * (`loadEssayUnitData`, `loadEnglishEssayUnitData`) and the connector's concept lookup both read it from here, so the
 * choice of query per unit lives in one place. Scoped to the given student.
 */
export async function gapDetailsFor(db: Db, userId: string, unit: Pick<Unit, "id" | "flow">): Promise<Map<string, string>> {
  if (unit.flow === "essay") return latestGapDetails(db, userId, unit.id);
  if (unit.flow === "englishEssay") return latestEnglishGapDetails(db, userId, unit.id);
  return new Map();
}

/** One concept as the unit page shows it to this student, with the unit it was looked up in. */
export interface StudentConcept extends ConceptItem {
  unitId: string;
  unitTitle: string;
}

/**
 * The concept view for the Claude connector's `get_concept` (spec 015 FR-014 to FR-018, FR-020, research R5 to R7).
 *
 * It returns what the unit page shows this student for the concept, built by the same rules: the progress comes from
 * `loadConceptProgress` (the page's own loader, which applies `unitConceptStates` and so the shared-progress rule), the
 * summary only from `loadApprovedContent` (a live, approved version; never pending, failed or replaced), and the
 * "what was missing" line from `gapDetailsFor`. It starts no generation and calls no model.
 *
 * `null` for EVERY case where the concept is not on this student's current list: cleared, never listed, removed from the
 * app, unknown, an unknown unit, or a unit with no concepts. The caller gives all of them one identical reply, so the
 * reply can never show that the student once missed a concept (FR-018). Never reveals which questions carry a concept.
 */
export async function loadStudentConcept(db: Db, userId: string, unitId: string, conceptId: string): Promise<StudentConcept | null> {
  const unit = getUnit(unitId);
  if (!unit || !unit.conceptsReady) return null;
  const states = await loadConceptProgress(db, userId, unit);
  const state = states.find((s) => s.conceptId === conceptId);
  if (!state) return null;
  const [content, details] = await Promise.all([loadApprovedContent(db, [conceptId]), gapDetailsFor(db, userId, unit)]);
  const [item] = conceptItems(unit, [state], content, details);
  return { ...item, unitId: unit.id, unitTitle: unit.title };
}
