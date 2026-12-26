---
description: "Task list for spec 015: Learn and Practise with Claude"
---

# Tasks: Learn and Practise with Claude

**Input**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [constitution-amendment.md](constitution-amendment.md) (approved), [contracts/mcp-tools.md](contracts/mcp-tools.md), [contracts/chat-buttons.md](contracts/chat-buttons.md), [quickstart.md](quickstart.md). Extends [spec 014](../014-claude-connector/tasks.md): its code is reused, not copied.

**Tests**: requested (spec FR-026, FR-027; plan "Tests"). Write each test first and see it fail. Anything touching the database uses PGlite through `tests/helpers/env.ts` and `tests/helpers/db.ts`; connector tests use `tests/helpers/connector.ts`; route handlers are called directly (`tests/api/adult-declaration.test.ts` and `tests/api/claude-connection.test.ts` are the models). Committed fixtures use **invented passages only** (spec 011): never paste, print or serve the text of *Away* or anything in `resources/`.

## Rules for whoever runs these

- Shell: Git Bash only (see `CLAUDE.md`). Scratch files go in `.cline/` as `tmp-<purpose>.<ext>` and are deleted afterwards. Never `rm -rf` anything git does not track without asking.
- **Never commit.** Leave all changes uncommitted.
- **No new table, migration, stored student value, environment variable or dependency.** If a task seems to need one, stop and tell the user (plan: "Constraints").
- **The working tree already holds uncommitted edits that are not part of this plan**: `lib/connector/prompt.ts` (adds `CONNECTOR_NAME` and `connectorInstallLink`), `components/ClaudeConnectionPanel.tsx` ("Add to Claude" in the ready state), and the tests `tests/client/claude-connection-panel.test.tsx` and `tests/connector/chat-prompt.test.ts`. Build on them. Do not revert them.
- **Never read key material from `content/answers` outside `lib/grading.server.ts`.** The connector and `lib/student-view/` call only functions that file already exports.
- **A concept lookup never starts generation**: use `loadApprovedContent` only. Never import the concept-generation code or call `/api/units/[unitId]/concepts/ensure`.
- **One connector name**: always `CONNECTOR_NAME` from `lib/connector/prompt.ts`. No other literal "NSW HSC Practice connector" string.
- **Ship together:** the consent and sign-in wording (T055) goes out in the same deploy as the rest of this feature, and the constitution (2.21.0) says so. Do T055 alongside Phase 3 so the code and the constitution agree from the first buildable story.
- **Decisions the user has confirmed** (plan "Spec points to confirm" 1 and 2): a new approval **replaces** the student's earlier connections (T052), and **only a not-connected button re-checks** on press and on return, while a connected button stays an instant link (T017, T018).
- Tasks marked **(MAINTAINER)** are the user's. An agent stops and asks, and does not tick them.

## Format: `[ID] [P?] [Story] Description`

**[P]** = different files and no dependency on an unfinished task in the same phase. Stories: **US1** finish screens, **US2** learn one concept, **US3** teach-check-practise guidance, **US4** not connected, re-check, add again.

---

## Phase 1: Setup

- [X] T001 **(approved by the user; agent applies)** Apply [constitution-amendment.md](constitution-amendment.md) to `.specify/memory/constitution.md`: bump 2.20.0 → 2.21.0, prepend the Sync Impact Report, and edit exactly as written there: Principle I (replace the connector `[DECISION]` bullet; add the concept-lookup bullet and the learning-prompt and check-route bullet), Principle II (results **and concept progress**; the nothing-stored sentence; the `connector_connections` deletion clause "…and when the student approves access again…"), Principle VII (the connector bullet's no-generation sentence), and the Quality Gates connector line. Nothing else in this list may start until this is done (the constitution overrides the spec and plan).
- [X] T002 Baseline (validate and tsc clean, lint only existing warnings; the two known unit-page failures reproduce in tests/pages; the full-suite baseline run overlapped my first edits, so the final run in T059 is compared with that known list): through Git Bash run `npm run validate`, `npx tsc --noEmit`, `npm run lint` and `npm test` (the suite takes about 15 minutes: run it in the background). Note every failure that already exists (known: `tests/pages/unit-paragraph.test.ts` and `tests/pages/unit-unseen.test.ts`) so later failures are known to be new.

**Checkpoint**: amendment applied, baseline known.

---

## Phase 2: Foundational (blocks every story)

**Purpose**: the shared rules, the prompts, the check route and the button that US1, US2 and US4 all use.

### Tests first (write, run, see them fail)

- [X] T003 [P] `tests/concepts/unit-concept-states.test.ts` (new): `unitConceptStates(unit, resultsByUnit)` equals `conceptProgress` for a plain unit and `sharedConceptProgress` over the combined results for a `sharesProgressWith` unit (use the fixtures in `tests/concepts/shared-progress.test.ts`); a unit with no results gives `[]`.
- [X] T004 [P] `tests/connector/student-view-concepts.test.ts` (new): `conceptItems(unit, states, content, details)` returns one entry per listed concept in the unit page's order (count, then most recent miss, then id) with `term`, `description`, `count`, `clearAfter` (default 3), `lastMissedAt`, `detail` (or none) and `bullets` (or none); `gapDetailsFor(db, userId, unit)` returns the essay or English essay "what was missing" map for those two units and an empty map for any other, and **writes nothing**: seed an essay attempt whose phase row is finished but whose result row is missing and assert the row counts are unchanged afterwards.
- [X] T005 [P] `tests/connector/chat-prompt.test.ts` (extend the existing file): the result prompt names the unit and date, carries the result id, names the connector by `CONNECTOR_NAME`, says teach the ideas that cost marks then practise; the concept prompt names the unit and concept and carries **both** ids; **both end with the fallback instruction word for word** ("If you cannot use the NSW HSC Practice connector, say so, tell me to switch it on or add it again from the Account page of the NSW HSC Practice app, and do not guess."); names are shortened with an ellipsis but **an id and the instruction are never cut**; for **every concept in `content/` and every unit** both prompts are at most 600 characters; planted markers (an answer, a mark, a feedback sentence, a name, an email) never appear; `chatLinks(prompt)` gives `claude://claude.ai/new?q=<encoded>` and `https://claude.ai/new` with no `?q=`.
- [X] T006 [P] `tests/connector/chat-access.test.ts` (new): `loadChatAccess(userId)` is `hidden` for undeclared and for a database that cannot be read, `not_connected` for declared with no connection, `connected` for declared with a connection, and `hidden` again after the declaration is withdrawn; `chatReadiness(userId, attemptId)` is `hidden` for malformed, unknown and another student's attempt ids with **byte-identical** results, `pending` before `completedAt`, `not_connected` when finished and not connected, and `ready` with the prompt and both links when finished and connected.
- [X] T007 [P] `tests/api/claude-chat.test.ts` (new, call the route handler directly): 401 without a session; 400 for a body that is not a JSON object; with an `attemptId` the five states above; **without** an `attemptId` only `hidden`, `not_connected` or `connected` and no other field; `Cache-Control: no-store`; 503 when the database is down; no write (table snapshots equal) and no model call (the OpenRouter fake counts 0).
- [X] T008 [P] `tests/client/chat-with-claude-button.test.tsx` (extend): connected renders an `<a>` whose href is `claude://…` and a press copies the prompt and shows "Prompt copied.", the voice-button line (never "voice starts by itself") and the "Open Claude in your browser" link to `https://claude.ai/new` (`target="_blank"`, `rel="noopener noreferrer"`); copy refused shows the read-only prompt box; **not connected** renders a `<button>` with no `claude://` href, pressing it shows "Connect Claude first…" and a "Go to Account" link with `target="_blank"` and `rel="noopener noreferrer"` and **never opens Claude**; `accessibleName` becomes the accessible name; a connected press makes no network request.
- [X] T009 [P] `tests/client/chat-recheck.test.tsx` (new): a not-connected button, when pressed, re-checks through `fetch("/api/account/claude-chat")` with its `recheck` body: `connected` turns it into the connected link and opens Claude in that press (assert `window.location.assign` was called with the `claude://` link) and shows the panel, `not_connected` keeps the message and does not open, `hidden` removes the button, a failed fetch keeps the message; on `visibilitychange` (to visible) and window `focus` it checks again and, if connected, flips to the link with "Claude is connected. Press the button again to open it." and **no reload and no `router.refresh()`**; **five buttons on one page make one request** (single in-flight promise); a connected button makes no request on press, on focus or on return.
- [X] T010 [P] `tests/auth/route-guard.test.ts` (extend): the reviewed public allowlist is still exactly the six connector routes plus sign-in, auth and retention, and `/api/account/claude-chat` is **not** on it and is refused without a session (read the test first to see how it walks `app/api`; add the new route to whatever list it uses).

### Implementation

- [X] T011 Add `unitConceptStates(unit, resultsByUnit)` to `lib/concepts/progress.ts` (picks `sharedConceptProgress` over the unit's and its `sharesProgressWith` units' results, else `conceptProgress`). Change `loadConceptProgress` in `lib/db/queries/results.server.ts` to call it (unit page behaviour unchanged). T003 passes.
- [X] T012 [P] `lib/student-view/concepts.ts` (new, pure, no `server-only`, no I/O): types `ConceptItem` and `conceptItems(unit, states, content, details)` exactly as [data-model.md](data-model.md) "Concept view" and [research R6](research.md). No question ids or tags anywhere in the types. T004 (items part) passes.
- [X] T013 `lib/student-view/concepts.server.ts` (new, `server-only`): `gapDetailsFor(db, userId, unit)` calling only `latestGapDetails` (`unit.flow === "essay"`) or `latestEnglishGapDetails` (`unit.flow === "englishEssay"`), else an empty `Map`. Change `lib/essay/progress.server.ts` and `lib/english-essay/progress.server.ts` so their `gapDetails` come from `gapDetailsFor` (their repair-on-load behaviour stays; only the source of `gapDetails` moves). T004 passes.
- [X] T014 `lib/connector/prompt.ts`: keep `CONNECTOR_NAME` and `connectorInstallLink` exactly as they are. Rewrite `buildChatPrompt` and add `buildConceptPrompt` with the exact texts in [contracts/chat-buttons.md](contracts/chat-buttons.md) section 3 (name caps: concept 70, unit title 60, with an ellipsis; **never slice the finished string**; ceiling 600); add `chatLinks(prompt)` returning `{ desktopHref, webHref }`. Keep the old `chatLink` for now (T033 removes it with its last caller). T005 passes. The file stays pure and browser-safe.
- [X] T015 `lib/connector/chat.server.ts` (new, `server-only`): `loadChatAccess(userId)` (`hasDeclaredAdult` first, failing closed to `hidden`; then `connectionSince`; database errors give `hidden`) and `chatReadiness(userId, attemptId)` (precedence in [contracts/chat-buttons.md](contracts/chat-buttons.md) section 2; the attempt via `getAttemptForUser` under the session user; unit title via `getUnit`, date via `formatDate`; prompt and links via T014). Reads only. T006 passes.
- [X] T016 `app/api/account/claude-chat/route.ts` (new): `POST`, `export const runtime = "nodejs"`, `authenticate()` (model: `app/api/account/claude-connection/route.ts`), JSON object body with optional string `attemptId`; with it return `chatReadiness`, without it return `loadChatAccess` as `{ state }`; `Cache-Control: no-store`; `DbUnavailableError` gives 503 `{ "error": "temporarily_unavailable" }`. No write, no model call. T007 and T010 pass.
- [X] T017 [P] `components/useClaudeConnection.ts` (new, client): a hook that, for a not-connected button, re-checks on demand and on `visibilitychange` (visible) and `focus`, through **one module-level in-flight request shared by every button on the page**, posting the button's `recheck` body to `/api/account/claude-chat` and returning `connected` | `not_connected` | `hidden`. A connected button never subscribes. Cleans up its listeners. T009 (hook part) passes.
- [X] T018 `components/ChatWithClaudeButton.tsx`: extend per [contracts/chat-buttons.md](contracts/chat-buttons.md) section 5: props `label`, `accessibleName`, `prompt`, `desktopHref`, `webHref`, `connected`, `recheck`; connected = `<a href={desktopHref}>` that copies then shows the panel (exact texts in the contract); not connected = `<button>` that re-checks (T017) and shows "Connect Claude first…" with the **new-tab** "Go to Account" link; if the re-check says connected, call `window.location.assign(desktopHref)` after copying and show the panel at once; `hidden` renders nothing. Reuse existing classes; no new tokens. T008 and T009 pass. Update the one existing caller's props only as far as needed to compile (T033 does the real change).

**Checkpoint**: shared rules, prompts, route and button are built and tested. Nothing is visible to a student yet.

---

## Phase 3: User Story 1 - Go from a finished quiz straight to Claude (Priority: P1) 🎯 MVP

**Goal**: every unit type's finish screen shows "Chat with Claude" once the attempt has saved as finished, for a declared student.

**Independent Test**: as a declared, connected student finish a quiz, press the button on "Quiz complete", send the prompt, and check Claude reads the result just finished; mid-quiz there is no button (quickstart 2.1 to 2.3).

### Tests for User Story 1

- [X] T019 [P] [US1] `tests/client/finish-chat-button.test.tsx` (new, fake timers): `ready` renders the connected button; `not_connected` renders the connect-first button; `hidden`, a 503 and a network error before anything showed render nothing and stop; `pending` asks again at 1.5, 3, 6 and 12 seconds then stops and shows nothing; the `settled={false}` prop holds the first request until it becomes true; once a button shows, a later failure never removes it; connecting in another tab flips the button without remounting the screen (the parent's mounted marker is still in the document).
- [X] T020 [P] [US1] `tests/client/quiz.test.tsx` (extend): on "Quiz complete" for a multiple-choice, a short-answer, a case-study-facts and a photo-answer quiz the button appears once the outbox has nothing pending or lost; it is absent while `pending > 0` or `lost > 0`, absent after a question's feedback mid-quiz, and absent for the `hidden` reply; a **full-marks** quiz still shows it.
- [X] T021 [P] [US1] `tests/client/quiz-rewrite.test.tsx` (extend): the sentence-rewrite quiz's "Quiz complete" shows the button; no button beside phase 1 or phase 2 feedback.
- [X] T022 [P] [US1] `tests/client/quiz-paragraph.test.tsx` (extend): the paragraph result footer shows the button beside Finish only after the result stage; none while marking or in the writing stage.
- [X] T023 [P] [US1] `tests/client/quiz-unseen.test.tsx` and `tests/client/comparative-quiz.test.tsx` (extend): the discussion stage (the `Discussion` component in `components/unseen/Results.tsx`) shows the button beside Finish; none in the writing, marking or retry stages.
- [X] T024 [P] [US1] `tests/client/essay-ui.test.tsx` (extend): the Economics essay result shows the button; none in the scaffold, writing or marking stages.
- [X] T025 [P] [US1] `tests/client/english-essay-result.test.tsx` (extend): the English essay result shows the button; none before marking. Use invented passages only.
- [X] T026 [P] [US1] `tests/pages/attempt-chat-button.test.tsx` (extend): finished attempt page, declared and connected: the button with the new prompt and the `claude://` link; declared and not connected: the connect-first button; undeclared and `degraded`: no button and no declaration read when degraded; an unfinished attempt: no button.

### Implementation for User Story 1

- [X] T027 [US1] `components/FinishChatButton.tsx` (new, client): `{ attemptId, settled? }`; asks `POST /api/account/claude-chat` with the attempt id once when mounted (held until `settled !== false`), retries on `pending` at 1.5, 3, 6, 12 seconds then stops, renders nothing for `hidden`, 503 and network errors before a button has shown, and otherwise renders `ChatWithClaudeButton` (label "Chat with Claude", `recheck={{ attemptId }}`). T019 passes.
- [X] T028 [US1] `components/Quiz.tsx`: in the `phase === "results"` view render `<FinishChatButton attemptId={attemptId} settled={pending === 0 && lost === 0} />` above the "Back to unit / Retry quiz" row. This covers multiple choice, short answer, photo answers, case-study facts and sentence rewrite. T020 and T021 pass.
- [X] T029 [P] [US1] `components/essay/Result.tsx` and `components/essay/EssayPanel.tsx`: pass `attemptId` to the result and render `FinishChatButton` after the result, before "Back". T024 passes.
- [X] T030 [P] [US1] `components/english-essay/Result.tsx` and `components/english-essay/EssayPanel.tsx`: the same. T025 passes.
- [X] T031 [P] [US1] `components/unseen/Results.tsx` and `components/unseen/UnseenPanel.tsx`: the Finish button is in `Discussion` (`Results.tsx`, the `onFinish` button), which has no `attemptId`. Add an `attemptId` prop to `Discussion`, pass it from `UnseenPanel` (where it is already in scope, at the `<Discussion … onFinish={onFinish}>` call), and render `FinishChatButton` beside Finish, for both unseen and comparative questions. T023 passes.
- [X] T032 [P] [US1] `components/paragraph/ParagraphPanel.tsx`: render `FinishChatButton` in the result footer beside Finish. T022 passes.
- [X] T033 [US1] `app/attempts/[attemptId]/page.tsx`: replace the spec 014 button wiring with `loadChatAccess(user.id)` (skipped when `degraded`) and the new `buildChatPrompt` and `chatLinks`; render `ChatWithClaudeButton` (label "Chat with Claude", `connected` from the access, `recheck={{}}`) on finished attempts only, for `connected` and `not_connected`. Then delete `chatLink` from `lib/connector/prompt.ts` and fix any other caller (`grep -rn chatLink`). T026 passes.
- [X] T034 [US1] If a browser or preview tool is available to you (the `run` skill), look at the finish screens; otherwise leave the visual check to T060 and only confirm by reading the markup that the existing classes and tokens are used. Look at the finish screens in a browser at 390 px and on a PC (`npm run dev`): the button and the panel use existing classes and tokens (`styles/tokens.css`), have a 44 px tap target, and do not push "Back to unit" or "Retry quiz" off the screen. Add the smallest CSS to `app/globals.css` only if something is wrong.

**Checkpoint**: User Story 1 works on its own: all six finish screens and the attempt page.

---

## Phase 4: User Story 2 - Learn one concept to review (Priority: P1)

**Goal**: a "Learn with Claude" button beside each concept to review, and a `get_concept` tool that returns exactly what the unit page shows.

**Independent Test**: press the button beside one concept, send the prompt, and compare what Claude receives with the unit page (quickstart 2.4); the parity test shows 0 differences.

### Tests for User Story 2

- [X] T035 [P] [US2] `tests/connector/concept-tool.test.ts` (new): every output in [contracts/mcp-tools.md](contracts/mcp-tools.md) section 2: with an approved summary; with none, and with only a pending, a failed and a replaced version (the "none yet" line, and nothing unreviewed or mentioned); an Economics essay and an English essay show the "What was missing" line; a `sharesProgressWith` unit shows the shared count; and the **byte-identical "not on the list" reply** for a cleared, a never-listed, a removed and an unknown concept, an unknown unit and a unit with no concepts. Check `isError` is not set and the logged outcome is `not_found`. Also: a concept in an **archived** unit is looked up as normal.
- [X] T036 [P] [US2] `tests/connector/concept-parity.test.ts` (new, SC-005): seed a plain unit, a shared-progress unit and an essay unit; for every listed concept, the `get_concept` fields (name, description, count, last missed, bullets, gap line) equal the `conceptItems` row the unit page renders from, and the rendered `ConceptPanel` text contains the same count and bullets: 0 differences.
- [X] T037 [P] [US2] `tests/connector/things-to-know.test.ts` (extend): each unit heading shows `(unit_id: …)`, each concept a `concept_id: …` line; the order and counts equal `unitConceptStates` for the unit page; the empty case is unchanged.
- [X] T038 [P] [US2] `tests/connector/never-receive.test.ts` and `tests/connector/read-only.test.ts` (extend): planted question text and concept-tag markers never appear in `get_concept`, `get_things_to_know` or `get_result`; no reply lists a question under a concept or a concept under a question; no past miss of any **other** concept appears in a `get_concept` reply; `get_concept` between table snapshots changes nothing (including `concept_slots`, `concept_versions`, `daily_ai_usage`, `daily_concept_usage`); the OpenRouter fake records **0** calls; an import-graph assertion shows `lib/connector/tools.server.ts` and `lib/student-view/concepts.server.ts` do not import the concept-generation code.
- [X] T039 [P] [US2] `tests/connector/declaration-gate.test.ts`, `guard-coverage.test.ts`, `isolation.test.ts` and `limits-and-logs.test.ts` (extend): `get_concept` refuses an undeclared, a withdrawn, a teacher-cleared and an unreadable-database student; `TOOLS` lists `get_concept` and it is registered only through `withStudent`; another student's concept state never appears; the per-student rate limit and the one hashed `[connector] tool=get_concept …` log line apply, with no use of the daily AI cap.
- [X] T040 [P] [US2] `tests/pages/unit-concepts.test.ts` and `tests/client/essay-concept-panel.test.tsx` (extend): for a declared, connected student each listed concept has a "Learn with Claude" button whose accessible name is `Learn with Claude: <concept>` (two concepts are told apart); the not-connected variant shows the connect-first button; none for undeclared, `degraded` or an unavailable list; the `<details>` markup is unchanged and the button sits after it, not inside `<summary>`; an **archived** unit's page shows the buttons as normal (archiving only hides the unit from the home page); the existing assertions still pass.

### Implementation for User Story 2

- [X] T041 [US2] `lib/student-view/concepts.server.ts`: add `loadStudentConcept(db, userId, unitId, conceptId)`: returns `null` unless the unit exists, has concepts and the concept is in `unitConceptStates` for this student (uncleared); otherwise builds the item with `conceptItems` from the states, `loadApprovedContent(db, [conceptId])` and `gapDetailsFor`. Reads results once. No other content loader. T035 (data part) passes.
- [X] T042 [P] [US2] `lib/connector/format.server.ts`: add `renderConcept(item)` producing the exact text in the contract (Concept, Unit with `unit_id`, Progress, optional "What was missing…", then "Reviewed summary:" bullets or "none yet…"), and change `renderThingsToKnow` to print `(unit_id: …)` on each unit heading and a `concept_id:` line per concept. Never print a question or tag.
- [X] T043 [P] [US2] `lib/connector/instructions.ts`: add `GET_CONCEPT_DESCRIPTION` and `CONCEPT_NOT_ON_LIST_TEXT` and update `THINGS_DESCRIPTION` with the exact strings in [contracts/mcp-tools.md](contracts/mcp-tools.md) sections 2 and 3 (do not touch `SERVER_INSTRUCTIONS` here: T048).
- [X] T044 [US2] `lib/connector/tools.server.ts`: add `get_concept` (`z.object({ unit_id: z.string().max(120), concept_id: z.string().max(120) })`) through `withStudent`, returning the reply for a `null` from `loadStudentConcept` with `outcome: "not_found"` and no `isError`; add it to `TOOLS`; change `get_things_to_know` to group results by unit and call `unitConceptStates` (one all-results read, as now) instead of its own replay. T035 to T039 pass.
- [X] T045 [US2] `components/ConceptPanel.tsx`: render each row from `conceptItems(unit, states, content, details)` instead of building it inline. Markup, classes and text stay exactly as they are; the existing unit-page tests are the proof, so run `tests/pages/unit-concepts.test.ts`, `tests/client/essay-concept-panel.test.tsx` and `tests/pages/unit-page.test.ts` before moving on. T036 (page part) passes.
- [X] T046 [US2] `app/unit/[unitId]/page.tsx` and `components/ConceptPanel.tsx`: the page calls `loadChatAccess(user.id)` only when not `degraded` and there is at least one concept; passes `chat` (`connected` | `not_connected`, absent for `hidden`) to `ConceptPanel`; the panel builds each concept's prompt with `buildConceptPrompt` and `chatLinks` on the server and renders `ChatWithClaudeButton` (label "Learn with Claude", `accessibleName`, `recheck={{}}`) inside each `<li>` after the `<details>` block. T040 passes.

**Checkpoint**: User Story 2 works on its own: the tool, the list ids and the concept buttons.

---

## Phase 5: User Story 3 - Claude teaches, checks, then practises (Priority: P1)

**Goal**: the guidance Claude receives sets out the learning chat and the checks in FR-021 to FR-025b.

**Independent Test**: read the guidance against the requirement table in [contracts/mcp-tools.md](contracts/mcp-tools.md); then the quickstart trials (SC-003, SC-004, SC-010).

- [X] T047 [P] [US3] `tests/connector/instructions.test.ts` (extend): `SERVER_INSTRUCTIONS` contains a phrase for each of FR-021 (teach one idea briefly with one example; check understanding; one practice question at a time; hint before explaining; harder and easier; continue until the student stops; summary), FR-022 (reviewed summary; 2027 syllabus and the unit), FR-023 (new questions, never repeat, never a real HSC or school exam question), FR-024 (not an app mark; does not clear a concept), **FR-025a** (works each question through itself; says so if it was wrong; the app does not check practice) and **FR-025b** (no invented economic figures or quotations from set texts); every spec 014 rule still present (guiding questions, never rewrite the student's work, do not hand over answers, model answer already shown, use only tool data, only this student, short voice turns with one question); at most **450 words**; it does **not** carry the "cannot reach the connector" instruction (that is in the prompts, T005).
- [X] T048 [US3] `lib/connector/instructions.ts`: replace `SERVER_INSTRUCTIONS` with the **exact text** in [contracts/mcp-tools.md](contracts/mcp-tools.md) section 1 (442 words). Do not reword it; if the trial chats (T062) show it needs changing, that is a new edit with its own test. T047 passes and the existing spec 014 instruction tests still pass or are updated only where the old text moved.

**Checkpoint**: the guidance is in place. Whether Claude follows it is the maintainer trial (T062).

---

## Phase 6: User Story 4 - Know what to do if Claude does not open or cannot reach the results (Priority: P1)

**Goal**: a student who is not connected, has no desktop app, or whose connector was removed in Claude is told what to do, can add the connector again without disconnecting, and is not left with a stale connection.

**Independent Test**: press a button as a declared but unconnected student; with no desktop app; and after removing the connector in Claude only (quickstart 2.5 to 2.8, 2.12 and 4a). The foundational tests T008, T009 and T019 already cover the button states and the re-check.

### Tests for User Story 4

- [X] T049 [P] [US4] `tests/client/claude-connection-panel.test.tsx` (extend the file already modified in the working tree): the **connected** state shows "Add to Claude" **beside** "Disconnect Claude", the link's `connectorName` equals `CONNECTOR_NAME` and `connectorUrl` equals the address, the one-line "add it again here, no need to disconnect first, remove the old one in Claude first" text shows, and "Add to Claude" is still present after a failed disconnect; the ready state keeps "Add to Claude" and "Copy address"; the not-declared and unavailable states are unchanged. One assertion that the name in the link and in both prompts is the same `CONNECTOR_NAME` value.
- [X] T050 [P] [US4] `tests/client/account-page.test.tsx` (extend): for a connected student the page passes the connector address (`<origin>/api/mcp`) to the panel.
- [X] T051 [P] [US4] `tests/connector/queries.test.ts`, `tests/connector/oauth-flow.test.ts` and `tests/delete-student.test.ts` (extend): replace the "at most 5 connections" test: a second `createConnection` for the same student leaves **exactly one** row and another student's rows are untouched; two full authorise-and-token runs leave one row, the **first refresh token no longer works**, the first access token now gets the "no longer active" reply, and `loadConnectionSummary` shows the second run's date; "Disconnect Claude" and deleting the student still leave none.

### Implementation for User Story 4

- [X] T052 [US4] (decision confirmed by the user) `lib/db/queries/connector.server.ts`: change `createConnection` so a new connection **replaces all the student's earlier ones**: insert the new row, then `delete … where user_id = $1 and id <> $newId` (two statements; the Neon HTTP driver has no interactive transaction; a crash between them leaves an extra row that the next add or a disconnect removes). Remove `MAX_CONNECTIONS_PER_STUDENT` and its pruning SQL and fix its importers. `app/api/oauth/token/route.ts` needs no change (it already calls `createConnection`). Then run the **whole** `tests/connector`, `tests/api` and `tests/client` suites and fix any test that relied on several connections for one student (for example `tests/connector/queries.test.ts` lines that create two connections for one user, or `tests/helpers/connector.ts` called twice for the same student); change the test to use two students or to expect the replacement. T051 passes.
- [X] T053 [US4] `components/ClaudeConnectionPanel.tsx` and `app/account/page.tsx`: the connected state gains `address` (`{ kind: "connected"; since; declared; address }`), the page passes it, and the panel renders the `row-actions` with the existing `connectorInstallLink(address)` anchor ("Add to Claude", `target="_blank"`, `rel="noopener noreferrer"`) beside "Disconnect Claude", plus the one-line text in [contracts/chat-buttons.md](contracts/chat-buttons.md) section 8. T049 and T050 pass.
- [X] T054 [US4] Update the spec 014 text that the new rule changes (text only): `specs/014-claude-connector/data-model.md` ("At most 5 per student…" becomes "A new approval replaces the student's earlier connections"), `specs/014-claude-connector/contracts/oauth.md` ("oldest removed beyond 5" becomes the same), and `specs/014-claude-connector/contracts/account-and-chat.md` (the "Declared, connected" row gains "Add to Claude"). Add one line to `specs/014-claude-connector/research.md` pointing to spec 015 research R13.

**Checkpoint**: all four stories work. The connector can be added again at any time without a stale row.

---

## Phase 7: Polish and cross-cutting

- [X] T055 [P] Wording (amendment follow-up): change "the results you ask Claude about" to "the results **and concept progress** you ask Claude about" in `app/signin/page.tsx` and `components/ConnectorConsent.tsx`, and update their tests (`tests/auth/signin-notice.test.tsx`, `tests/connector/oauth-authorize-page.test.tsx`).
- [X] T056 [P] `README.md`: in the "Claude connector (spec 014)" section add the learning chats (spec 015): the buttons and where they show, the `claude://` link with the copy and browser fallback, the prompt's fallback instruction, `get_concept`, "a new approval replaces earlier connections", and that voice mode cannot be started by a link. In "Before launch" keep the school-consent item (spec 014 T073) and say it covers **results and concept progress**. No new environment variable.
- [X] T057 [P] SC-008: `tests/pages/` (extend `unit-page.test.ts` and `attempt-chat-button.test.tsx`) and `tests/client/quiz.test.tsx`: for an **undeclared** student the finish screen (the route replies `hidden`), the concept list and the attempt page render **exactly** what they did before this feature (compare against the unchanged markup), with no extra request beyond the one `hidden` check.
- [X] T058 Check the constraints: `git diff --stat` shows no change to `package.json`, `package-lock.json`, `drizzle/`, `lib/db/schema.ts` or `.env.example`; `grep -rn "process.env" lib/connector lib/student-view components/ChatWithClaudeButton.tsx components/FinishChatButton.tsx components/useClaudeConnection.ts` shows no new variable; no client file imports a `.server` module (the build would also fail). Report any exception to the user.
- [X] T059 Final gate through Git Bash: `npm run validate`, `npx tsc --noEmit`, `npm run lint` (warnings that already existed are fine; no new ones), `npm test` in the background (about 15 minutes), `npm run build`. Report the results against the T002 baseline, naming any failure that is new. Leave everything uncommitted.
- [ ] T060 **(MAINTAINER)** Quickstart section 2 on a PC with Claude Desktop (steps 1 to 12): the buttons on every finish screen, the concept list, the browser fallback, the connect-in-another-tab case, "Add to Claude" in both states with exactly one connection row afterwards. Record in research R12: whether Desktop opened with the text filled in; whether the browser showed an "Open Claude?" prompt; whether the `claude://` launch after the connection re-check was allowed or needed a second press; what Claude did with two connectors of the same name.
- [ ] T061 **(MAINTAINER)** Quickstart section 3: the no-AI check (your `daily_ai_usage` row and `concept_versions` count unchanged after lookups).
- [ ] T062 **(MAINTAINER)** Quickstart section 4: the **5 trial learning chats** on the PC (at least 2 by voice; a physics, an economics and an English unit): SC-003, SC-004 and SC-010 need 5 of 5, plus the FR-025a and FR-025b columns. If any fails, record it in `specs/015-claude-learn-practise/trial-log.md`, tighten the prompt or the instructions (with its test), and repeat that chat. Chats 1 and 2 are also the voice-mode check that spec 014 never recorded.
- [ ] T063 **(MAINTAINER)** Quickstart section 4a: the **2 connector-removed tries** (one from a result, one from a concept) with the app still showing "connected": SC-011 needs 2 of 2. If Claude teaches anyway, strengthen the fallback instruction in `lib/connector/prompt.ts` (one shared sentence) and repeat both.
- [ ] T064 **(MAINTAINER)** School consent (spec 014 T073) stays on the README's "Before launch" list. It does not hold this work up while the app is used only for testing; confirm it is done before students outside testing use the connector.

---

## Dependencies & Execution Order

### Phase dependencies

- **Phase 1** first. T001 (the amendment) blocks everything else.
- **Phase 2 (Foundational)** blocks every story. Inside it: tests T003 to T010 first (all [P]); then T011 → T012/T013 → T014 → T015 → T016; T017 [P] with T012 to T016; T018 after T014 and T017.
- **Phase 3 (US1)**, **Phase 4 (US2)**, **Phase 5 (US3)** and **Phase 6 (US4)** each depend only on Phase 2 and can run in parallel or in order. US2's T045/T046 touch `ConceptPanel.tsx` and the unit page, which no other story touches. US4's T053 touches the Account panel, which no other story touches.
- **Phase 7** after the stories, **except T055**, which depends only on T001 and should be done alongside Phase 3 (ship-together rule). T059 last (agent). T060 to T064 are the maintainer's and follow T059.

### Within a story

Tests first and failing; then pure and server code; then components; then the page that mounts them.

### Task dependencies worth noting

- T033 (attempt page) removes `chatLink`; it must be the last caller change (T014 keeps `chatLink` until then so the build stays green).
- T044 needs T041, T042, T043. T045 needs T012. T046 needs T045 and T018.
- T048 changes only `SERVER_INSTRUCTIONS`; T043 changes only the descriptions; both edit `lib/connector/instructions.ts`, so do them one after the other.
- T052 changes a spec 014 rule; T054 records it in the spec 014 text.

### Parallel opportunities

- All Phase 2 tests (T003 to T010) at once; T012 and T017 alongside the server work.
- In US1 the seven finish-screen test tasks T019 to T026 at once, and the four screens T029 to T032 at once after T027.
- In US2 the six test tasks T035 to T040 at once; T042 and T043 at once.
- US3 and US4 can be built while US1 and US2 are being reviewed.

### Parallel example: User Story 1

```bash
# Tests together (different files):
Task: "T019 tests/client/finish-chat-button.test.tsx"
Task: "T020 tests/client/quiz.test.tsx"
Task: "T024 tests/client/essay-ui.test.tsx"
# After T027 (FinishChatButton) the screens together:
Task: "T029 components/essay/Result.tsx + EssayPanel.tsx"
Task: "T030 components/english-essay/Result.tsx + EssayPanel.tsx"
Task: "T031 components/unseen/UnseenPanel.tsx"
Task: "T032 components/paragraph/ParagraphPanel.tsx"
```

---

## Implementation Strategy

### MVP first (User Story 1)

1. Phase 1 (amendment, baseline), then Phase 2 (foundation).
2. Phase 3: the finish-screen button, on a declared and connected account.
3. **Stop and validate**: quickstart 2.1 to 2.3 on a PC.

### Incremental delivery

1. Add US2 (concept lookup and buttons) and test (SC-002, SC-005).
2. Add US3 (guidance) and run the trial chats (SC-003, SC-004, SC-010).
3. Add US4 (Account "Add to Claude", replace on approve) and run the connector-removed tries (SC-011).
4. Polish: wording, README, gate. Leave everything uncommitted for the user.

### Traceability

| Requirement | Tasks |
|---|---|
| FR-001, FR-004, FR-005 | T006, T007, T015, T016, T019 to T025, T027 to T032, T057 |
| FR-002, FR-006 | T040, T046 |
| FR-003 | T026, T033 |
| FR-007, FR-008, FR-010 | T008, T018 |
| FR-009, FR-009a | T008, T009, T017, T018, T019 |
| FR-009b | T049, T050, T051, T052, T053 |
| FR-009c | T005, T049 |
| FR-011 to FR-013a | T005, T014 |
| FR-014 to FR-018, FR-020 | T035, T036, T038, T041, T042, T044 |
| FR-015 | T037, T042 |
| FR-019 | T039 |
| FR-021 to FR-025b | T047, T048 |
| FR-026, FR-027 | every test task; invented passages only |
| SC-005, SC-006 | T036, T038 |
| SC-007 | T038, T061 |
| SC-008 | T057 |
| SC-009 | T058, T059 |
| SC-001 to SC-004, SC-010, SC-011 | T060 to T063 (maintainer) |

---

## Notes

- Every task names its files. [P] means different files, not "safe to skip".
- Run a story's tests before moving on; stop at any checkpoint to validate.
- Never commit; never add a dependency, table or environment variable; report anything that seems to need one.
