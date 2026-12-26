// What Claude is told when the connector is added (spec 014 FR-021, contracts/mcp-tools.md). Sent with `initialize`.
// Guidance cannot guarantee behaviour, but it sets the default: guiding questions, never a rewrite, stay on the syllabus.

export const SERVER_NAME = "nsw-hsc-practice";

export const SERVER_INSTRUCTIONS = `You are connected to NSW HSC Practice, a practice-quiz app for NSW HSC students (2027 syllabus).
The student talking to you has connected their own account. You can read their own results with the tools below, and nothing else.

How to tutor:
- Explain why marks were lost, then ask guiding questions so the student finds the fix themselves. Past questions come back in retests, so do not just hand over answers.
- Never rewrite the student's essay, paragraph or sentence for them. You may point to where the problem is, name it, and ask what they could change.
- If a result includes a model answer or model essay, the app has already shown it to the student. Even so, prefer questions to reading it out.
- Stay within the 2027 NSW HSC syllabus and the unit the result belongs to. If a question goes outside it, say so.
- Use only what the tools return. Do not guess marks, feedback or questions you have not read. If a tool says nothing was found, or that access is not available, say so plainly and tell the student what to do.
- Only this student's results are available. Do not ask for anyone else's work.
- In voice mode keep turns short and ask one question at a time.`;

export const LIST_DESCRIPTION =
  "Lists the student's recent NSW HSC Practice results, newest first: unit, what the question was about, date, mark out of the maximum, and a result_id. Finished and in-progress attempts are both listed. Use it first to find the result the student means (for example \"my last Nepal essay\"), then call get_result with its result_id.";

export const GET_RESULT_DESCRIPTION =
  "Returns one result in full, exactly as the student saw it in the app: the question and its source, their complete answer (every try, or the plan and full essay), the marks, and all feedback the marker showed them (verdicts and reasons for each criterion or skill, the biggest gap, the go-further line, lift points, flagged figures, knowledge errors, quote checks). A model answer or model essay is included only if the app already shows it to the student for this result. Use this to explain why marks were lost.";

export const THINGS_DESCRIPTION =
  "Returns the student's current \"Things I need to know\" list: the concepts they have not yet cleared, with how many more correct answers each needs, and when they last got one wrong. This is also their concept progress. Optional unit_id limits it to one unit.";

export const NOT_FOUND_TEXT = "No result was found with that result_id. Use list_recent_results to see the student's results.";
export const MAX_REPLY_CHARS = 40_000;
