# Contract: MCP server and tools

Server name `nsw-hsc-practice`, version from `package.json`. Stateless Streamable HTTP at `/api/mcp`. Every tool is read-only (`annotations.readOnlyHint: true`, `destructiveHint: false`, `openWorldHint: false`) and returns plain text. All times are Sydney time. No tool takes a user id, a mark or an answer.

## Server instructions (FR-021), sent with `initialize`

```text
You are connected to NSW HSC Practice, a practice-quiz app for NSW HSC students (2027 syllabus).
The student talking to you has connected their own account. You can read their own results with the tools below, and nothing else.

How to tutor:
- Explain why marks were lost, then ask guiding questions so the student finds the fix themselves. Past questions come back in retests, so do not just hand over answers.
- Never rewrite the student's essay, paragraph or sentence for them. You may point to where the problem is, name it, and ask what they could change.
- If a result includes a model answer or model essay, the app has already shown it to the student. Even so, prefer questions to reading it out.
- Stay within the 2027 NSW HSC syllabus and the unit the result belongs to. If a question goes outside it, say so.
- Use only what the tools return. Do not guess marks, feedback or questions you have not read. If a tool says nothing was found, or that access is not available, say so plainly and tell the student what to do.
- Only this student's results are available. Do not ask for anyone else's work.
- In voice mode keep turns short and ask one question at a time.
```

## Tool 1: `list_recent_results`

**Description** (what Claude sees): *Lists the student's recent NSW HSC Practice results, newest first: unit, what the question was about, date, mark out of the maximum, and a result_id. Finished and in-progress attempts are both listed. Use it first to find the result the student means (for example "my last Nepal essay"), then call get_result with its result_id.*

| Input | Type | Rules |
|---|---|---|
| `limit` | integer, optional | 1 to 50, default 20 |
| `unit_id` | string, optional | one of the unit ids named in the output; unknown id gives an empty list with a note |
| `cursor` | string, optional | the `next_cursor` from the previous reply |

**Output** (text):
```text
Recent results for Sam (newest first), 3 shown.

1. Economics essay writing · 14 Dec 2026, 3:42 pm · 15/20 · finished
   Question: "Assess the impact of … on Nepal's economy" (Nepal)
   result_id: 7c1f2e0a-…
2. Economics essay writing · 10 Dec 2026, 9:05 am · in progress (plan locked, essay not marked)
   Question: "Discuss …" (China)
   result_id: 3a90…
3. Topic quiz: Global economy · 8 Dec 2026, 6:30 pm · 7/10 · finished · 10 of 10 answered
   result_id: b44d…

More results are available: next_cursor: eyJ…
```
Empty: "No results yet." Mark text for an in-progress attempt shows only marks the app has already shown (never a total that includes an unseen model).

## Tool 2: `get_result`

**Description**: *Returns one result in full, exactly as the student saw it in the app: the question and its source, their complete answer (every try, or the plan and full essay), the marks, and all feedback the marker showed them (verdicts and reasons for each criterion or skill, the biggest gap, the go-further line, lift points, flagged figures, knowledge errors, quote checks). A model answer or model essay is included only if the app already shows it to the student for this result. Use this to explain why marks were lost.*

| Input | Type | Rules |
|---|---|---|
| `result_id` | string, required | the id from list_recent_results (a UUID) |
| `question_number` | integer, optional | 1-based; returns just that question of a multi-question attempt |

**Output**: a header (unit, date, mark, status), then one block per question in the shape of the unit type's row in research R8 (labelled sections: Question, Source, Your answer / Try 1 / Try 2 / Plan / Essay, Marks, Feedback, Criteria with verdict and reason, Biggest gap, To go further, Lift points, Flagged figures, Knowledge errors, Quote checks, Model answer). Sections the student has not been shown are **absent**, not blank. If the text would pass 40,000 characters, whole questions are dropped from the end and the reply ends: "Shortened: showing questions 1 to 6 of 20. Ask again with question_number for the others."

**Not found** (unknown id, malformed id, someone else's id, identical `isError: true` text): *No result was found with that result_id. Use list_recent_results to see the student's results.*

## Tool 3: `get_things_to_know`

**Description**: *Returns the student's current "Things I need to know" list: the concepts they have not yet cleared, with how many more correct answers each needs, and when they last got one wrong. This is also their concept progress. Optional unit_id limits it to one unit.*

| Input | Type | Rules |
|---|---|---|
| `unit_id` | string, optional | a unit id from list_recent_results |

**Output**: per unit with uncleared concepts: the unit title, then each concept's term or description (as the unit page shows it), "needs N more correct answers (1 to 3)", "last missed 12 Dec 2026". Nothing else: no question ids, no per-question tags, no summaries. Nothing uncleared: "Nothing to review: every concept is cleared."

## Errors every tool can return (`isError: true`, text only, no data)

| Situation | Text |
|---|---|
| Connection gone | The student's connection to NSW HSC Practice is no longer active. They can add it again from the connector's web address. |
| Not declared, withdrawn, cleared, or declaration unreadable | This connector is for students who are 18 or over. The student can confirm this on the Account page of NSW HSC Practice. No results can be shown. |
| Database unavailable | NSW HSC Practice cannot be reached right now. Please try again shortly. No results can be shown. |
| Rate limit (HTTP 429, not a tool result) | Too many requests; `Retry-After` seconds. |

## Guard (single place, tested)

`withStudent(toolName, handler)` is the only way a tool is registered. For each call: connection row for `cid` and `uid` exists → `hasDeclaredAdult(uid)` → run handler with the owner's id from the **token** (never from input) → log one line. A test registers the real tool list, replaces `hasDeclaredAdult` and the connection lookup, and proves each tool refuses in each failing state and returns nothing.
