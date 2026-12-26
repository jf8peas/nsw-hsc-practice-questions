# Research: Learn and Practise with Claude (spec 015)

Everything below was decided by reading the repository as it stands after spec 014 (commit `cfa373d`). Nothing is left as NEEDS CLARIFICATION. Items that only a person on a PC can confirm are listed in R12 and become maintainer tasks in [quickstart.md](quickstart.md).

## R1. Opening Claude on a PC: `claude://` first (replaces spec 014 R12 for PCs)

**Decision**: the button is a plain link to `claude://claude.ai/new?q=<url-encoded prompt>`. Every press also copies the prompt. The web fallback is a second, always-visible link.

**Source**: [Open Claude Desktop with a link](https://support.claude.com/en/articles/14729294-open-claude-desktop-with-a-link), recorded in spec 014 research R12. The documented behaviour is that the link opens a **new chat in Claude Desktop with the prompt filled in but not sent**, and truncates `q` at about 14,000 characters. Our prompts are under 600 characters.

**Why this replaces R12 for PCs**: R12 chose `https://claude.ai/new?q=` because a custom scheme fails silently on a phone with no app. The user's target is now a PC with Claude Desktop, where the scheme is documented. The silent-failure risk stays, so R2 keeps a visible fallback and the copy.

**Alternatives rejected**: `https://claude.ai/new?q=` as the main link (the prefill on that address is reported to have stopped working and is not documented); a "universal" link that tries one and then the other with a timer (the browser gives no reliable signal that a custom scheme was handled, so a timer would guess).

## R2. The fallback: "open in browser" plus copy, and no prefill assumed

**Decision**: after any press the panel shows (a) "Prompt copied", (b) a link "Open Claude in your browser" to plain `https://claude.ai/new` (no `?q=`), and (c) the instruction to paste and send the prompt, then press Claude's voice button. If the clipboard is refused, the prompt is shown in a read-only box to copy by hand (as spec 014 does).

**Why plain `https://claude.ai/new`**: we are told not to assume the prefill works. If it did work, a pre-filled box plus a paste would double the text. The copied prompt is the reliable path.

**Why always show it, not only on failure**: a custom-scheme link gives the page no error when no app handles it. The page cannot tell "opened" from "nothing happened", so the fallback is always visible after a press.

**Voice**: no documented link starts voice mode, so the copy says "send the prompt, then press the voice button". It never says voice starts by itself (FR-010).

## R3. How a finish screen learns "declared, connected, saved as finished"

**Problem**: the finish screens are client components. The three facts live in the database. The quiz page loads once, before the student answers, so a flag passed down as a prop could be stale (the declaration can be withdrawn mid-quiz) and cannot know the last answer has now saved.

**Options**:

| Option | Verdict |
|---|---|
| A. Pass `declared` and `connected` as page props, and thread the existing `attemptCompleted` flag from each save response into each flow | Rejected. Seven flows (quiz results, essay, English essay, unseen, comparative, paragraph, rewrite) each handle their own save path and outbox; the MC outbox does not go through `attemptCompleted` at all. Flags would still be page-load-old. |
| B. A server action | Rejected. The repo has only two inline `"use server"` actions (sign-in and sign-out). Every other client-to-server call is a `fetch` to an `app/api` route with the test pattern already in place. |
| C. **One session-protected route, `POST /api/account/claude-chat` with `{ attemptId }`** | **Chosen.** One server decision for all three facts, checked at the moment the screen shows. |

**What the route does** (contract in [contracts/chat-buttons.md](contracts/chat-buttons.md)): requires a session; reads `hasDeclaredAdult` (fails closed); looks the attempt up under the session user; checks `completedAt`; reads whether a connection exists; and returns one of `hidden`, `pending`, `not_connected`, `ready` (with the prompt and the two links). **With no attempt id** the same route is the connection check the other buttons use (R14): it returns only `hidden`, `not_connected` or `connected`. One route serves both, so there is one place that decides who may see a button.

- `hidden` is the reply for undeclared, database unavailable, an unknown attempt and another student's attempt, so it cannot be used to probe attempt ids (the same rule the connector uses).
- `pending` means the attempt has not saved as finished yet. The client asks again a few times, then gives up and shows nothing. This covers FR "the last answer has not saved yet".

**Polling**: `FinishChatButton` asks once when mounted. On `pending` it retries at 1.5 s, 3 s, 6 s and 12 s, then stops. `Quiz` also holds the request until its outbox has nothing pending or lost, so a result that is still queued does not cause four wasted asks. It is a plain indexed read. No rate limit beyond what other session routes have is needed (it calls no model, and every other session page read is likewise unlimited); a test proves it makes no model call.

**Not trusted for security**: the route decides whether to *show* a button. The connector still checks the declaration and the connection on every tool call (spec 014), so a stale button is harmless (spec Edge Cases).

## R4. Every finish screen, and where the button goes

All finish screens already have `attemptId` in scope. None needs new data from its server page.

| Unit type | Finish screen (file) | Mounts `FinishChatButton` |
|---|---|---|
| Multiple choice and short answer, including photo answers and the case-study facts unit | "Quiz complete", `components/Quiz.tsx` (`phase === "results"`) | above the "Back to unit / Retry quiz" row |
| Sentence rewrite | the same "Quiz complete" screen (rewrite questions run inside `Quiz`) | same |
| Economics essay | `components/essay/Result.tsx`, rendered by `EssayPanel` | after the result, before "Back" |
| English essay | `components/english-essay/Result.tsx`, rendered by `EnglishEssayPanel` | same |
| Unseen text and comparative | the discussion stage in `components/unseen/UnseenPanel.tsx` (`Discussion`) | beside the Finish button |
| Paragraph writing | the result footer in `components/paragraph/ParagraphPanel.tsx` | beside the Finish button |

Two more places use the same `ChatWithClaudeButton` but are server-rendered, so they take the state as props: the **attempt page** (spec 014, kept) and the **unit page's concept list**.

A question part-way through an unfinished quiz never reaches any of these screens (per-question feedback is a different view), so FR-004 holds by construction. A test for each flow asserts it.

## R5. One concept-lookup tool, `get_concept`

**Decision**: add one tool, `get_concept`, taking `unit_id` and `concept_id`. Change `get_things_to_know` to print a `concept_id` and the `unit_id` for each concept.

**Why two ids, not one**: a skill-sharing unit (`sharesProgressWith`, spec 009) shows the same count in two units, and the spec says the lookup is for the unit where the button was pressed (Edge Cases). Concept ids are unique across units today (`skillConceptId` and `comparativeSkillConceptId` differ), but the pair stops a future clash from changing what the unit page shows.

**The reply for "not on the list"**: spec scenario 5 says a cleared concept gets "no longer on the student's list", and FR-018 says an unknown, removed and never-listed concept get the same "not found". The progress rules can tell "cleared" from "never listed" (a cleared concept had a miss). A reply that differed would tell Claude, concept by concept, which ones the student once missed. That is the "past misses by concept" listing FR-017 forbids, one probe at a time.

**Decision**: all four cases (cleared, never listed, removed, unknown, and also a unit that has no concepts) get **one identical reply**: "That concept is not on the student's list of things to review. Call get_things_to_know to see the list." **The spec now says this too** (FR-018 and scenario 2.5 were reworded after the first plan: a cleared concept is "told only that the concept is not on the student's list, in the same words as for any other concept that is not on it"), so it is no longer a point to confirm. The second sentence is the same in every case and says nothing about the student.

## R6. One source of truth: what the unit page decides, in `lib/student-view/`

The spec requires what Claude receives to match the unit page with **0 differences** (SC-005). Today the unit page and the connector each replay progress their own way (`loadConceptProgress` per unit, versus the connector's all-results replay inside `get_things_to_know`). That is the drift to remove.

**Decisions**:

1. **Progress**: add `unitConceptStates(unit, resultsByUnit)` to `lib/concepts/progress.ts` (it already holds `conceptProgress` and `sharedConceptProgress`). It picks the shared or plain replay. `loadConceptProgress` (unit page) and the connector both call it, so the shared-progress rule exists once.
2. **Items**: add `conceptItems(unit, states, content, details)` to `lib/student-view/concepts.ts` (pure). It returns one object per listed concept: name, description, count, clearAfter, last missed, the approved bullets (or none) and the "what was missing" line (or none), in the page's order. `ConceptPanel` renders from it (markup unchanged); `get_concept` picks one entry. A drift test compares the two for every concept in the test set.
3. **What was missing**: the unit page gets it from `loadEssayUnitData` and `loadEnglishEssayUnitData`. Those loaders also **repair unfinished attempts** (they write), which a connector read must never do ("changes nothing"). So add `gapDetailsFor(db, userId, unit)` in `lib/student-view/concepts.server.ts`. It calls only the two read queries (`latestGapDetails`, `latestEnglishGapDetails`) and returns an empty map for any other unit. The two loaders switch to it for their `gapDetails`, so the choice of query per unit lives in one place.
4. **Summaries**: only `loadApprovedContent` (see R7).

**Alternative rejected**: call the unit page's loaders from the connector (writes, and pulls in drafts, tokens and essay lists the connector must not touch).

## R7. A lookup must start no AI work

Generation starts from exactly one route, `POST /api/units/[unitId]/concepts/ensure`, which only the client component `ConceptLive` calls. The status route is a read. `loadApprovedContent` is a read of live, approved versions only. `get_concept` imports `loadApprovedContent` and nothing from the generation code. It reads no lease, so it does not even need the page's `pending` flag.

**Tests** (FR-026): a lookup with the OpenRouter fake counting calls shows 0 calls; the concept tables and `daily_ai_usage` are identical before and after (`tests/connector/read-only.test.ts` already snapshots `concept_slots`, `concept_versions`, `daily_ai_usage` and `daily_concept_usage`, and its new test runs `get_concept` between the snapshots); and an import-graph test proves `tools.server.ts` does not import the generation module.

## R8. The learning prompts

Names only; built from public content (a unit title, a date, a concept's name) and ids. Never an answer, mark, feedback, name or email (FR-013). Exact text in [contracts/chat-buttons.md](contracts/chat-buttons.md).

- **Result prompt** changes from "ask me questions about where I lost marks" (spec 014) to: name the unit and date, carry the result id, tell Claude to read it with the connector **by name**, then "teach the ideas that cost me marks, then give me practice questions" (FR-011).
- **Concept prompt** names the unit and the concept, carries **both** ids, tells Claude to look it up with the connector by name, and asks to teach it and then practise (FR-012).
- **Both end with the fallback instruction** (FR-013a): "If you cannot use the <connector> connector, say so, tell me to switch it on or add it again from the Account page of the NSW HSC Practice app, and do not guess." It has to be in the prompt because Claude only receives `SERVER_INSTRUCTIONS` **through** the connector: if the connector was removed or switched off, those instructions never arrive, and a prompt that only said "teach me" would invite Claude to invent a lesson. The prompt is the one thing Claude is guaranteed to have.
- **One name** (FR-009c): the connector's name comes from the `CONNECTOR_NAME` constant already in `lib/connector/prompt.ts` ("NSW HSC Practice"), which also fills the Account page's "Add to Claude" link. The prompt text and the link use the one value.

**Length**: spec 014 cut any prompt at 300 characters from the tail, which can cut an id (or now the fallback instruction) off. The fallback instruction is 167 characters and the fixed text about 340, so with long names and ids the concept prompt reaches about 570 (concept ids are `<unit id>.c-<slug>`). The ceiling rises from 450 to **600 characters**. The builder caps only the two **names** (concept 70, unit title 60 characters, with an ellipsis) and **never cuts an id or the instruction**; it does not slice the finished string. A test builds both prompts for every concept in `content/` and every unit and asserts: both ids present, the instruction present word for word, length at most 600. If a real prompt ever went over, the test fails and the name caps are lowered, rather than anything being cut at run time. The link has room: Claude Desktop takes about 14,000 characters.

## R9. Tutoring guidance (FR-021 to FR-025b)

`SERVER_INSTRUCTIONS` is rewritten as: *the six steps of a learning chat* (start from the tools, teach one idea with one example, check, practise one at a time, hint then explain, adjust difficulty, stop with a summary) and *the rules* (new questions only, never real exam questions, never write the student's work, not an app mark, stay on the syllabus, use only tool data, own data only, short voice turns). It keeps every spec 014 rule. **FR-025a** (work each practice question through yourself before judging an answer; correct yourself openly; the app does not check practice) and **FR-025b** (do not invent economic figures or quotations from set texts; use ones in the results or the summary, or tell the student to check) are added as one sentence in step 3, one in the "not an app mark" rule and one new rule. To pay for them the text was tightened elsewhere, so it is **442 words (2,412 characters)**, down from the first plan's 450 even with the two additions, against about 190 for spec 014. It is numbered and short-lined so Claude can follow it in voice mode, and it is the first thing to trim if the trial chats show it being skipped (SC-003). What it deliberately does **not** hold is the "cannot reach the connector" instruction (R8). The exact text is in [contracts/mcp-tools.md](contracts/mcp-tools.md) for review.

Two spec edge cases are covered by the text: "the student asks Claude to update their progress" (Claude says to retake a quiz in the app) and "a practice answer needs working or a diagram" (work on paper and say the result).

## R10. Who sees a button: one server helper

`lib/connector/chat.server.ts` gives `loadChatAccess(userId)` returning `hidden` (undeclared, unavailable), `not_connected` or `connected`, from two small reads (`hasDeclaredAdult`, `connectionSince`). The attempt page, the unit page and the finish-screen route all use it, so FR-005 (undeclared see nothing; unavailable shows nothing) is one rule. When the page is `degraded` (no database), no read is made and no button shows.

A connected student with the declaration later withdrawn is `hidden` (the declaration is checked first).

## R11. What the button does when not connected (FR-009)

A connected student gets a link. A declared but unconnected student gets a **button** (not a link) that opens a short message: "Connect Claude first…" with a "Go to Account" link. It never opens Claude while the connection is missing. The page decides which to render on the server, so no JavaScript is needed for the connected path.

**The Account link opens in a new tab** (`target="_blank"`, `rel="noopener noreferrer"`), so the student does not lose the finish screen (or an unsaved quiz state) by following it (FR-009a). **Scenario 4.7** (connect in another tab, come back, press again, no reload) is R14.

## R12. Not verified (needs a person on a PC)

- That `claude://claude.ai/new?q=` opens a new chat with the text filled in **on the maintainer's Claude Desktop version** (documented, not yet seen here). Quickstart step 2.
- What the browser shows before handing a `claude://` link to the app (many show an "Open Claude?" prompt). The note under the button does not depend on it.
- That `location.assign(desktopHref)` after the connection re-check (R14) is allowed by the browser. A custom-scheme launch needs a recent user gesture, and an `await` sits between the press and the launch. The page shows the browser link and "Prompt copied" at once so a blocked launch costs one more press. Quickstart step 8.
- That Claude, after "Add to Claude" while a dead copy is still listed, copes with two connectors named "NSW HSC Practice" (the Account text asks the student to remove the old one first). Quickstart step 12.
- That Claude, with the connector removed, **follows the prompt's fallback instruction** (SC-011). Guidance cannot guarantee it, so it is a trial, not a test.
- That voice mode can use the connector at all. Spec 014 T005 never recorded it; the assumptions say the connector returned results in a chat on 27 December 2026. SC-003 covers it (at least 2 of the 5 trial chats by voice).
- That Claude follows the guidance. Guidance cannot guarantee behaviour; SC-003 and SC-004 are checked by trial.
- Phones: not tested (out of scope). They get the copy and the browser link.

## R13. Adding again when a connection already exists (FR-009b, scenario 4.6)

**Question**: the app cannot tell that a student removed the connector in Claude. If the Account page offers "Add to Claude" while the app still shows "connected", does adding again work, and does it leave a stale connection?

**Finding (read the code)**:

- **It works.** `/oauth/authorize`, `/api/oauth/consent` and `/api/oauth/token` never read existing connections. Each add is a fresh client registration, a fresh code and a fresh connection.
- **It leaves a stale row.** `createConnection` inserts the new row and only deletes the student's oldest rows **beyond five** (spec 014 data-model, "at most 5 per student"). The row from the connector removed in Claude stays, with a refresh token nothing will ever use, until the student disconnects or adds five more. Worse for the student: `connectionSince` returns the **oldest** row, so the Account page keeps saying "connected since" the first add.

**Decision**: a new approval **replaces all the student's earlier connections**. `createConnection` gains a replace step: after the insert it deletes every other `connector_connections` row of that student (the "oldest beyond 5" rule goes). The Account page's "since" becomes the date of the latest add, and "Disconnect Claude" (already deletes all rows) leaves none. It is two statements (the Neon HTTP driver has no interactive transaction), so a crash between them leaves an extra row, which the next add or a disconnect removes; it never grants more access than the student approved.

**Cost**: a student who connects a **second Claude account** to the same app account will disconnect the first (its next call gets the existing "connection is no longer active" reply, and they add it again). Spec 014 allowed up to five so that case would not happen; it is rare (the connector syncs across a student's own Claude devices), and a stale row on every re-add is the more common cost. **A point for you to confirm** ([plan.md](plan.md)).

**Alternatives rejected**: matching the old row by client id (a new registration gives a new client id, so nothing matches); expiring a connection that has not refreshed (a student who does not chat for a week looks the same as one who removed it); keeping five and showing the newest date (the dead rows would still linger).

**No constitution change**: the stored-items bullet describes what a connection row holds, not how many exist. The amendment's Principle II list gets one clause about when a row is deleted ([constitution-amendment.md](constitution-amendment.md), Principle II item 4).

**Spec 014 text that changes** (done in tasks, not now): its data-model "at most 5 per student", its oauth contract "oldest removed beyond 5", the `MAX_CONNECTIONS_PER_STUDENT` constant and the pruning test in `tests/connector/queries.test.ts`.

## R14. Re-checking the connection (FR-009a, scenario 4.7)

**Problem**: a student told to "connect first" opens the Account page, connects, and comes back. The button was rendered as not connected, and a page reload would lose a quiz finish screen.

**Decision**: the button checks again, through the same `POST /api/account/claude-chat` route (with no attempt id it returns only `hidden`, `not_connected` or `connected`):

- **on press**, when it is in the not-connected state: if the route now says connected, the button becomes the connected link and Claude opens in that press; otherwise it shows the connect-first message;
- **on return to the page** (`visibilitychange` to visible, or window `focus`), while in the not-connected state: if the route says connected, the button turns into the connected link, with a line "Claude is connected. Press the button again to open it.";
- many buttons on one page (a long concept list) share **one** in-flight request, by a module-level promise in the client file (the repo's `singleFlight` is server-only).

**A connected button does not check on press or on return.** The press must stay an instant, JavaScript-free link, and the one thing a connected-state check cannot see, a connector removed in Claude only, is handled by the prompt's own fallback instruction (R8). A student who disconnects in another tab while a page still shows connected gets the existing "connection is no longer active" reply from the connector.

**Alternatives rejected**: polling on a timer (wasteful, and the return event covers the real case); a full `router.refresh()` (reloads the finish screen's server data and risks the in-memory quiz state); asking the student to reload.
