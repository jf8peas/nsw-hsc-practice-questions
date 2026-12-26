// The learning prompts behind "Chat with Claude" and "Learn with Claude" (spec 014 FR-022, FR-024; spec 015 FR-011 to FR-013a,
// contracts/chat-buttons.md). They NAME a result or a concept and nothing else about the student: a unit title, a date, a
// concept's name and the ids. Never an answer, marks, feedback, a name or an email. Pure, safe in the browser bundle.

/**
 * The connector's name in the student's Claude account. The prompts tell Claude to use the connector by this name, and
 * the install link fills it in, so the two always match. Change it only here.
 */
export const CONNECTOR_NAME = "NSW HSC Practice";

/**
 * The ceiling for a finished prompt, in characters. The fixed text and the ids come first; only the two NAMES are ever
 * shortened (never an id, never the instruction below), so a test checks every real concept fits, and the caps below are
 * lowered if one ever does not. The prefill link carries far more (Claude Desktop takes about 14,000 characters).
 */
export const MAX_PROMPT = 600;
const MAX_UNIT_TITLE = 60;
const MAX_CONCEPT_NAME = 70;

/**
 * Every prompt ends with this (FR-013a). It cannot live in the tutoring guidance, because Claude receives that only
 * THROUGH the connector: if the connector was removed or switched off, the prompt is the one thing Claude has.
 */
export const FALLBACK_INSTRUCTION = `If you cannot use the ${CONNECTOR_NAME} connector, say so, tell me to switch it on or add it again from the Account page of the NSW HSC Practice app, and do not guess.`;

const clip = (s: string, max: number) => (s.length > max ? `${s.slice(0, max - 1).trimEnd()}…` : s);

/** The prompt for a finished result: read it with the connector, teach the ideas that cost marks, then practise. */
export function buildChatPrompt(input: { unitTitle: string; dateLabel: string; attemptId: string }): string {
  const title = clip(input.unitTitle, MAX_UNIT_TITLE);
  return `Teach me from my NSW HSC Practice result "${title}" from ${input.dateLabel}. Use the ${CONNECTOR_NAME} connector (result_id ${input.attemptId}) to read it, teach the ideas that cost me marks, then give me practice questions. ${FALLBACK_INSTRUCTION}`;
}

/** The prompt for one concept to review: look it up with the connector (both ids), teach it, then practise. */
export function buildConceptPrompt(input: { conceptName: string; unitTitle: string; unitId: string; conceptId: string }): string {
  const name = clip(input.conceptName, MAX_CONCEPT_NAME);
  const title = clip(input.unitTitle, MAX_UNIT_TITLE);
  return `Teach me this idea from NSW HSC Practice, then give me practice questions: "${name}" in "${title}". Use the ${CONNECTOR_NAME} connector to look it up (unit_id ${input.unitId}, concept_id ${input.conceptId}). ${FALLBACK_INSTRUCTION}`;
}

/**
 * Opens Claude's "Add custom connector" box with the name and address filled in (documented by Claude:
 * https://claude.com/docs/connectors/building/directory-vs-custom). The student still reviews and adds it there.
 */
export function connectorInstallLink(address: string): string {
  return `https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=${encodeURIComponent(CONNECTOR_NAME)}&connectorUrl=${encodeURIComponent(address)}`;
}

/**
 * The two ways in (research R1, R2). `desktopHref` is documented to open a new chat in Claude Desktop with the prompt
 * filled in (not sent); it fails silently when no app handles it. `webHref` opens Claude in the browser and assumes NO
 * prefill: the prompt is always copied, so the student pastes it.
 */
export function chatLinks(prompt: string): { desktopHref: string; webHref: string } {
  return { desktopHref: `claude://claude.ai/new?q=${encodeURIComponent(prompt)}`, webHref: "https://claude.ai/new" };
}
