import "server-only";

import { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

import { UNITS, conceptsOf, getUnit } from "@/content";
import { unitConceptStates, type ConceptResult } from "@/lib/concepts/progress";
import { dbCall } from "@/lib/db/index.server";
import { firstNameOf, recentAttempts } from "@/lib/db/queries/connector.server";
import { HISTORY_TIMEOUT_MS } from "@/lib/db/queries/history.server";
import { listAllResultsForProgress } from "@/lib/db/queries/results.server";
import { formatDate } from "@/lib/format";
import { loadStudentAttempt } from "@/lib/student-view/attempt.server";
import { loadStudentConcept } from "@/lib/student-view/concepts.server";

import { withStudent, type ConnectorAuth } from "./guard.server";
import { renderAttempt, renderAttemptList, renderConcept, renderThingsToKnow } from "./format.server";
import {
  CONCEPT_NOT_ON_LIST_TEXT,
  GET_CONCEPT_DESCRIPTION,
  GET_RESULT_DESCRIPTION,
  LIST_DESCRIPTION,
  NOT_FOUND_TEXT,
  SERVER_INSTRUCTIONS,
  SERVER_NAME,
  THINGS_DESCRIPTION,
} from "./instructions";

// The connector's tools (spec 014, contracts/mcp-tools.md). Every one is read-only, takes only resource identifiers
// (never a user id, a mark or an answer), and is registered ONLY through withStudent, which checks the connection and
// the 18+ declaration on every call and passes the owner's id from the verified token.

const listInput = z.object({
  limit: z.number().int().min(1).max(50).optional(),
  unit_id: z.string().max(120).optional(),
  cursor: z.string().max(200).optional(),
});
const getInput = z.object({
  result_id: z.string().max(80),
  question_number: z.number().int().min(1).max(500).optional(),
});
const thingsInput = z.object({ unit_id: z.string().max(120).optional() });
const conceptInput = z.object({ unit_id: z.string().max(120), concept_id: z.string().max(120) });

export const listRecentResults = withStudent("list_recent_results", async ({ userId }, input: z.infer<typeof listInput>) => {
  const limit = input.limit ?? 20;
  const unitKnown = input.unit_id === undefined || getUnit(input.unit_id) !== undefined;
  const { rows, next, firstName } = await dbCall(async (db) => {
    const page = unitKnown ? await recentAttempts(db, userId, { limit, cursor: input.cursor, unitId: input.unit_id }) : { rows: [], next: null };
    return { ...page, firstName: await firstNameOf(db, userId) };
  }, HISTORY_TIMEOUT_MS);
  return { text: renderAttemptList(rows, { firstName, next, unitId: input.unit_id, unitKnown }) };
});

export const getResult = withStudent("get_result", async ({ userId }, input: z.infer<typeof getInput>) => {
  // the id is only ever looked up under THIS student: an unknown, malformed or someone else's id are the same reply
  const view = await dbCall((db) => loadStudentAttempt(db, userId, input.result_id), HISTORY_TIMEOUT_MS);
  if (!view) return { text: NOT_FOUND_TEXT, isError: true, outcome: "not_found" as const };
  return { text: renderAttempt(view, input.question_number) };
});

export const getThingsToKnow = withStudent("get_things_to_know", async ({ userId }, input: z.infer<typeof thingsInput>) => {
  if (input.unit_id !== undefined && getUnit(input.unit_id) === undefined) {
    return { text: "No unit with that unit_id was found. Call list_recent_results to see the student's units." };
  }
  const all = await dbCall((db) => listAllResultsForProgress(db, userId), HISTORY_TIMEOUT_MS);
  const perUnit = new Map<string, ConceptResult[]>();
  for (const r of all) perUnit.set(r.unitId, [...(perUnit.get(r.unitId) ?? []), r]);
  // the same rule the unit page uses (unitConceptStates), so the list, the lookup and the page cannot disagree
  const groups = UNITS.filter((u) => u.conceptsReady && (input.unit_id === undefined || u.id === input.unit_id)).map((unit) => ({
    unitId: unit.id,
    unitTitle: unit.title,
    states: unitConceptStates(unit, perUnit),
    concepts: conceptsOf(unit),
  }));
  return { text: renderThingsToKnow(groups, formatDate) };
});

export const getConcept = withStudent("get_concept", async ({ userId }, input: z.infer<typeof conceptInput>) => {
  // Read only. A cleared, never-listed, removed or unknown concept, an unknown unit and a unit with no concepts all get the
  // SAME reply, so it cannot show that the student once missed a concept (spec 015 FR-018). No generation, no model call.
  const concept = await dbCall((db) => loadStudentConcept(db, userId, input.unit_id, input.concept_id), HISTORY_TIMEOUT_MS);
  if (!concept) return { text: CONCEPT_NOT_ON_LIST_TEXT, outcome: "not_found" as const };
  return { text: renderConcept(concept, formatDate) };
});

const READ_ONLY = { readOnlyHint: true, destructiveHint: false, openWorldHint: false } as const;

/** Every tool, so a test can prove each one goes through withStudent. */
export const TOOLS = [
  { name: "list_recent_results", description: LIST_DESCRIPTION, inputSchema: listInput, run: listRecentResults },
  { name: "get_result", description: GET_RESULT_DESCRIPTION, inputSchema: getInput, run: getResult },
  { name: "get_things_to_know", description: THINGS_DESCRIPTION, inputSchema: thingsInput, run: getThingsToKnow },
  { name: "get_concept", description: GET_CONCEPT_DESCRIPTION, inputSchema: conceptInput, run: getConcept },
] as const;

/** A fresh server for ONE request, bound to the student the verified token names. */
export function buildServer(auth: ConnectorAuth): McpServer {
  const server = new McpServer({ name: SERVER_NAME, version: "1.0.0" }, { instructions: SERVER_INSTRUCTIONS });
  for (const tool of TOOLS) {
    server.registerTool(
      tool.name,
      { description: tool.description, inputSchema: tool.inputSchema, annotations: READ_ONLY },
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ((input: any) => (tool.run as any)(auth, input)) as never,
    );
  }
  return server;
}
