# Contract: connector changes (spec 015)

Extends [spec 014's MCP contract](../../014-claude-connector/contracts/mcp-tools.md). Everything there still holds: stateless Streamable HTTP at `/api/mcp`, every tool read-only and text-only, all times Sydney time, no tool takes a user id, a mark or an answer, every tool registered only through `withStudent` (token, connection, 18+ declaration read from the database on every call, per-student rate limit, one hashed log line).

What changes: the server instructions are rewritten, one tool is added (`get_concept`), and `get_things_to_know` and its description change. `list_recent_results` and `get_result` are unchanged.

**What the instructions cannot do** (FR-013a): Claude receives them only through the connector. If the connector is removed or switched off, Claude never sees them. So the "what to do if you cannot use the connector" instruction lives in **each prompt** ([chat-buttons.md](chat-buttons.md) section 3), not here. This text covers what happens once the connector is reachable. The existing `withStudent` replies (`NO_CONNECTION_TEXT`, `NOT_DECLARED_TEXT`) cover the case where Claude reaches the connector but the app has no active connection or declaration.

## 1. Server instructions (FR-021 to FR-025b), sent with `initialize`

This is the exact text `SERVER_INSTRUCTIONS` will hold: **442 words, 2,412 characters** (spec 014's was about 190 words). It keeps every spec 014 rule (guiding questions, never rewrite the student's work, do not hand over answers to past questions, stay on the syllabus, use only tool data, own data only, short voice turns), adds the learning chat and the two checks from FR-025a and FR-025b, and was tightened to make room for them.

```text
You are connected to NSW HSC Practice, a practice-quiz app for NSW HSC students (2027 syllabus).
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
- In voice mode keep turns short, with one question at a time. If an answer needs working or a diagram, suggest working on paper and saying the result.
```

How each requirement is met:

| Requirement | Where |
|---|---|
| FR-021 teach one idea briefly with an example; check; practice one at a time; hint before explaining; adjust difficulty; continue until the student stops; short summary | steps 2 to 6 |
| FR-022 use the approved summary as the basis; stay in the syllabus and unit | step 1; the "Stay within" rule |
| FR-023 practice questions are new, never repeats, never presented as real exam questions | first rule |
| FR-024 Claude's view is not an app mark and does not clear a concept | fourth rule |
| FR-025 do not hand over answers; never write the student's work; short voice turns, one question at a time | second, third and last rules |
| **FR-025a** work through a practice question itself before judging; correct itself openly; the app does not check practice | step 3 (last two sentences); fourth rule (first sentence) |
| **FR-025b** do not invent economic figures or quotations from set texts; use ones in the results or the summary, or tell the student to check | fifth rule |
| Spec scenario 3.2 (name the ideas, start with the biggest, offer another) and the full-marks edge case | step 1 |
| Edge cases: "update my progress" and "working or a diagram" | fourth and last rules |
| Spec scenario 4.5 (cannot reach the connector) | **not here**: in each prompt (chat-buttons.md section 3), because this text is unreachable in that case |

## 2. New tool: `get_concept`

**Description** (what Claude sees): *Returns one concept from the student's current list of things to review, as the unit page shows it to them: its name and description, its unit, the reviewed summary points if the app has approved one, the line on what was missing from their essay (essay units only), how many more correct answers are needed and when they last got it wrong. Take the unit_id and concept_id from get_things_to_know. Teach from the summary when there is one. It does not say which questions the concept appears in.*

| Input | Type | Rules |
|---|---|---|
| `unit_id` | string | the unit named in `get_things_to_know`, at most 120 characters |
| `concept_id` | string | the concept id named in `get_things_to_know`, at most 120 characters |

No other input. Registered only through `withStudent` as `get_concept`; annotations `readOnlyHint: true`, `destructiveHint: false`, `openWorldHint: false`.

**Output, concept with an approved summary** (plain text):

```text
Concept: Banked tracks: a banked curve lets the normal force supply part of the centripetal force
Unit: Physics, Advanced Mechanics (unit_id: y12-physics-advanced-mechanics)
Progress: needs 2 more correct answers to clear · last missed 14 Dec 2026

Reviewed summary:
- <bullet 1>
- <bullet 2>
```

**Essay units** add one line after Progress, the same sentence the unit page shows:

```text
What was missing (from the student's latest essay that listed it): <detail>
```

**No approved summary** (none, pending, failed or replaced; all are the same to the student):

```text
Reviewed summary: none yet. Teach from the description above and the syllabus.
```

**The one "not on the list" reply**, identical for a cleared, never-listed, removed and unknown concept, an unknown unit, and a unit that has no concepts (spec FR-018 and scenario 2.5, [research R5](../research.md); no `isError`, since a cleared concept is a normal state, but logged as outcome `not_found`; `withStudent` already allows an `outcome` without `isError`):

```text
That concept is not on the student's list of things to review. Call get_things_to_know to see the list.
```

The second sentence is the same in every case and says nothing about the student.

**Never in the output**: a question, a question id, the questions a concept is tagged on, an answer, a mark, feedback, past misses of any other concept, an illustration, an unapproved summary, a review reason, a model name.

## 3. Changed tool: `get_things_to_know`

Input unchanged (`unit_id` optional). **Description** (changed sentence in bold):

*Returns the student's current "Things I need to know" list: the concepts they have not yet cleared, with how many more correct answers each needs, and when they last got one wrong. This is also their concept progress. Optional unit_id limits it to one unit. **Each concept shows a concept_id; pass it with its unit_id to get_concept to teach it.***

**Output** adds the unit id to each unit heading and a `concept_id` line to each concept:

```text
Physics, Advanced Mechanics (unit_id: y12-physics-advanced-mechanics)
- Banked tracks: a banked curve lets the normal force supply part of the centripetal force
  concept_id: <id>
  needs 2 more correct answers · last missed 14 Dec 2026
```

Empty case unchanged ("Nothing to review: every concept is cleared."). The list is built from the same `unitConceptStates` the unit page uses (R6), so its order and counts match the page.

## 4. Tests that pin this contract

`tests/connector/instructions.test.ts` (the text, each requirement's phrase including FR-025a and FR-025b, every spec 014 rule, and the word count staying at or under 450), `tests/connector/concept-tool.test.ts` (new: every output case above), `tests/connector/things-to-know.test.ts` (ids), `tests/connector/guard-coverage.test.ts` (`get_concept` goes through `withStudent`), `tests/connector/never-receive.test.ts`, `tests/connector/read-only.test.ts`, `tests/connector/declaration-gate.test.ts`, `tests/connector/isolation.test.ts`. Full map in [plan.md](../plan.md).
