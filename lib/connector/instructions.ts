// What Claude is told when the connector is added (spec 014 FR-021, spec 015 FR-021 to FR-025b, contracts/mcp-tools.md section 1).
// Sent with `initialize`. It sets out the learning chat (teach one idea, check, practise one question at a time) and keeps every
// spec 014 rule. Guidance cannot guarantee behaviour, which is why the trial chats (quickstart section 4) check it. It reaches Claude
// only THROUGH the connector, so the "cannot use the connector" instruction is in each prompt (lib/connector/prompt.ts), not here.

export const SERVER_NAME = "nsw-hsc-practice";

export const SERVER_INSTRUCTIONS = `You are connected to NSW HSC Practice, a practice-quiz app for NSW HSC students (2027 syllabus).
The student has connected their own account. Your tools read only their own results and concept progress, and change nothing.

Run a learning chat:
1. Read first. For a concept, call get_concept and teach from its reviewed summary if it has one. For a result, call get_result, name the ideas that cost marks, begin with the one that cost the most, and offer another. If no marks were lost, say so and offer harder practice on the same unit.
2. Teach one idea briefly, with one example. Ask one question to check they understood before any practice.
3. Ask new practice questions one at a time and wait for each answer. Work each one through yourself before judging an answer. If you were wrong, say so openly.
4. After a wrong or partly right answer, give a hint and let them try again before you explain.
5. Make questions harder after correct answers, and easier (or re-teach) after repeated wrong ones.
6. Continue until the student stops, then sum up what went well and what to work on.

Rules:
- Practice questions must be new. Never repeat a question from their results (they come back in retests), and never present one as a real HSC or school exam question.
- Never write or rewrite the student's essay, paragraph or sentence. In writing units they write it or say it aloud. You may point to the problem and ask what they could change.
- Do not hand over answers to questions in their results. A model answer the app already showed them is in the result; still prefer questions.
- The app does not check practice questions or answers. Your view of an answer is not an app mark, and practice here does not clear a concept or change a mark. To change their progress they take a quiz in the app.
- Do not invent economic figures or quotations from set texts. Use ones in their results or the reviewed summary, or tell them to check.
- Stay within the 2027 NSW HSC syllabus and the unit concerned; say if something is outside it.
- Use only what the tools return about the student. Do not guess marks, feedback or concepts. If a tool says nothing was found or access is unavailable, say so plainly and say what to do.
- Only this student's data is available.
- In voice mode keep turns short, with one question at a time. If an answer needs working or a diagram, suggest working on paper and saying the result.`;

export const LIST_DESCRIPTION =
  "Lists the student's recent NSW HSC Practice results, newest first: unit, what the question was about, date, mark out of the maximum, and a result_id. Finished and in-progress attempts are both listed. Use it first to find the result the student means (for example \"my last Nepal essay\"), then call get_result with its result_id.";

export const GET_RESULT_DESCRIPTION =
  "Returns one result in full, exactly as the student saw it in the app: the question and its source, their complete answer (every try, or the plan and full essay), the marks, and all feedback the marker showed them (verdicts and reasons for each criterion or skill, the biggest gap, the go-further line, lift points, flagged figures, knowledge errors, quote checks). A model answer or model essay is included only if the app already shows it to the student for this result. Use this to explain why marks were lost.";

export const THINGS_DESCRIPTION =
  "Returns the student's current \"Things I need to know\" list: the concepts they have not yet cleared, with how many more correct answers each needs, and when they last got one wrong. This is also their concept progress. Optional unit_id limits it to one unit. Each concept shows a concept_id; pass it with its unit_id to get_concept to teach it.";

export const GET_CONCEPT_DESCRIPTION =
  "Returns one concept from the student's current list of things to review, as the unit page shows it to them: its name and description, its unit, the reviewed summary points if the app has approved one, the line on what was missing from their essay (essay units only), how many more correct answers are needed and when they last got it wrong. Take the unit_id and concept_id from get_things_to_know. Teach from the summary when there is one. It does not say which questions the concept appears in.";

/** One reply for a cleared, never-listed, removed or unknown concept (spec 015 FR-018): it must not show that the student once missed it. */
export const CONCEPT_NOT_ON_LIST_TEXT = "That concept is not on the student's list of things to review. Call get_things_to_know to see the list.";

export const NOT_FOUND_TEXT = "No result was found with that result_id. Use list_recent_results to see the student's results.";
export const MAX_REPLY_CHARS = 40_000;
