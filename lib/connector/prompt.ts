// The "Chat with Claude" prompt (spec 014 FR-022, FR-024, contracts/account-and-chat.md). It NAMES the result only: the
// unit, the date and the result id. Never the answer, marks or feedback. Pure, safe in the browser bundle.

const MAX_PROMPT = 300;
const MAX_TITLE = 80;

export function buildChatPrompt(input: { unitTitle: string; dateLabel: string; attemptId: string }): string {
  const title = input.unitTitle.length > MAX_TITLE ? `${input.unitTitle.slice(0, MAX_TITLE - 1).trimEnd()}…` : input.unitTitle;
  const prompt = `Help me understand my NSW HSC Practice result "${title}" from ${input.dateLabel}. Use the NSW HSC Practice connector (result_id ${input.attemptId}) and ask me questions about where I lost marks.`;
  return prompt.length > MAX_PROMPT ? prompt.slice(0, MAX_PROMPT) : prompt;
}

/** Opens Claude (web, or the app where the platform hands the link to it) with the prompt filled in. */
export function chatLink(prompt: string): string {
  return `https://claude.ai/new?q=${encodeURIComponent(prompt)}`;
}
