# Implementation Plan: Learn and Practise with Claude

**Branch**: `015-claude-learn-practise` (name only; no branch created; work is on `main`, uncommitted) | **Date**: 2026-12-27 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/015-claude-learn-practise/spec.md`. Extends [spec 014](../014-claude-connector/plan.md); every spec 014 rule still applies unless this plan says otherwise.

## Summary

Spec 014 lets a declared student's Claude read their results. This feature (a) puts the button where the student is: the finish screen of every unit type and each concept on the unit page; (b) lets Claude look up one concept exactly as the unit page shows it; and (c) tells Claude to teach, check, then practise.

The approach reuses the spec 014 code rather than building alongside it:

- **Buttons**: extend `ChatWithClaudeButton` and `lib/connector/prompt.ts`. The link becomes `claude://claude.ai/new?q=` (documented for Claude Desktop), always with a copy and an always-visible browser fallback. Client finish screens ask one new session-protected route, `POST /api/account/claude-chat`, whether to show the button, because declaration, connection and "saved as finished" are database facts a client component cannot know safely. Server-rendered places (attempt page, unit page) use one server helper. **A not-connected button re-checks the connection when pressed and when the student returns to the page** (same route, no attempt id), so a student who connects in another tab carries on without a reload; the Account link opens in a new tab so the finish screen is not lost.
- **Prompts** name the unit and date, carry the ids, tell Claude to use the connector **by name** (one shared `CONNECTOR_NAME`), and end with an instruction for when Claude **cannot** use it (say so, switch it on or add it from the Account page, do not guess). It is in the prompt, not the server instructions, because Claude only receives the instructions through the connector. Limit raised to 600 characters; ids and the instruction are never cut.
- **Account page** offers "Add to Claude" in the connected state too, beside "Disconnect Claude". Adding again works today but leaves a stale connection row; the plan makes **a new approval replace the student's earlier connections** (research R13).
- **Concept lookup**: one new read-only tool, `get_concept`, registered through `withStudent`. What it returns comes from a shared pure function (`conceptItems`) that the unit page's `ConceptPanel` also renders from, with the progress rule moved to one place, so the two cannot drift (SC-005). Summaries come only through `loadApprovedContent`; nothing starts generation.
- **Guidance**: `SERVER_INSTRUCTIONS` rewritten, now including FR-025a (work each practice question through; correct yourself openly) and FR-025b (no invented figures or quotations), at 442 words (exact text in [contracts/mcp-tools.md](contracts/mcp-tools.md)).
- **No new table, stored value, environment variable or dependency.**

**Stops here for your approval**: the constitution needs one amendment first ([constitution-amendment.md](constitution-amendment.md), updated for the connection check and for replacing connections on a new approval). No code until it is approved.

## Technical Context

**Language/Version**: TypeScript (strict), React 19, Next.js 15.5 App Router, Node 24 locally, deployed on Vercel (region `syd1`)

**Primary Dependencies**: unchanged: `next`, `react`, `drizzle-orm` on Neon Postgres, Auth.js, `@modelcontextprotocol/server` and `zod` (spec 014). **None added.**

**Storage**: Postgres (Neon). **No schema change, no migration.** Reads only: `results`, `concept_slots`, `concept_versions`, `essay_phases`, `users`, `attempts`, `connector_connections`.

**Testing**: Vitest with PGlite and React Testing Library (existing helpers in `tests/helpers/`). Invented passages only (spec 011).

**Target Platform**: web app on Vercel; the primary client is a PC browser plus Claude Desktop. Phones are not tested.

**Project Type**: web application (single Next.js project)

**Performance Goals**: the finish-screen route is a two-read database call; the concept lookup reads one student's results once, one summary row and (essay units) one gaps query. No target beyond spec 014's.

**Constraints**: read-only connector; a lookup starts no model call; the browser never receives key material or the question-to-concept link; a prompt is at most 600 characters, never cuts an id or its "cannot use the connector" instruction, and never contains an answer, mark, feedback, name or email; `claude://` fails silently when no app handles it, so the browser link and copy are always shown; a connected button's press stays an instant link (no check in front of it).

**Scale/Scope**: 1 new tool, 1 new route (two request forms), 6 finish-screen mount points, 1 concept-list change, 1 Account panel change, 1 instructions rewrite, 1 connection-rule change (replace on approve), about 22 changed files and 6 new files in `lib/`, `app/` and `components/`, plus tests.

## Constitution Check

*GATE: checked against the current constitution (2.20.0) and the proposed 2.21.0. Re-checked after design.*

| Principle | Status | Notes |
|---|---|---|
| I. Answer key never reaches the browser | ⚠ amendment needed | The connector's allowed identifiers (`attempt_id`, `question_number`, `unit_id`, cursor) need `concept_id`; the "per-question concept tags" ban needs wording that says exactly what stays forbidden; the check route (finish-screen readiness, and the connection check with no attempt id) is named. [constitution-amendment.md](constitution-amendment.md). After it: the prompts and links hold public content, the connector name and ids only; the lookup returns an approved summary only through `loadApprovedContent`; no reply says which questions carry a concept. |
| II. Signed-in students, minimal personal data | ✅ with the amendment wording | The new route requires a session and verifies attempt ownership. **Nothing is stored** (no prompt, concept view or practice answer). One deletion rule is added to the connection row: a new approval replaces the earlier rows (the amendment's Principle II list says so). The connector log keeps its four fields; the tool name is the only new value. The consent screen and sign-in notice say "results and concept progress" (follow-up, in the amendment). |
| III. Content is code | ✅ | No content id changes. Concept ids appear in prompts and replies as they are. |
| IV. Validation gates the build | ✅ | `npm run validate` unchanged and passing. |
| V. Syllabus fidelity, original content | ✅ | No content added. Practice questions are made by the student's own Claude, never stored, never shown as real exam questions (guidance, FR-023). |
| VI. Grading fair, explainable, graceful | ✅ | No marking change. Practice in a chat never clears a concept or changes a mark. A database outage hides the buttons and leaves every page working. |
| VII. Cost and abuse controls | ✅ with the amendment wording | No model call from the lookup or the route. Per-student connector rate limit applies to `get_concept` through `withStudent`. No new env var. |
| VIII. Simplicity | ✅ | No dependency; reuses `ChatWithClaudeButton`, `withStudent`, `loadApprovedContent`, `conceptProgress`. Buttons use existing tokens and classes. |
| IX. Teacher access server-side | ✅ | No teacher route. Every read is scoped to the session or token user. |

**Quality gates**: `build`, `lint`, `test` pass; no key leakage into client bundles (the new client files import only `prompt.ts`-built strings and a `fetch`); the new route requires a session and is not on the public allowlist; every query is scoped to the user; no new personal-data field; no renumbered id; the connector gate extended by the amendment (no concept-to-question link, no unapproved summary, no write, no model call).

**Post-design re-check (2026-12-27)**: the design in Phase 1 adds no stored item, no public route and no dependency. The only constitution change remains the amendment above. ✅

## Project Structure

### Documentation (this feature)

```text
specs/015-claude-learn-practise/
├── plan.md                        # This file
├── research.md                    # Decisions R1 to R12
├── data-model.md                  # No new tables; derived concept view, prompt, readiness reply
├── quickstart.md                  # Checks, PC walkthrough, the 5 trial learning chats
├── constitution-amendment.md      # Proposed 2.20.0 → 2.21.0 (awaiting approval)
├── contracts/
│   ├── mcp-tools.md               # Exact SERVER_INSTRUCTIONS, get_concept, get_things_to_know
│   └── chat-buttons.md            # The route, prompts, links, component, texts, placement
└── tasks.md                       # Phase 2 output (/speckit-tasks, not created here)
```

### Source code (what changes)

```text
lib/
├── db/queries/connector.server.ts             # createConnection replaces the student's earlier rows (the "oldest beyond 5" rule and MAX_CONNECTIONS_PER_STUDENT go)
├── concepts/progress.ts                       # + unitConceptStates(unit, resultsByUnit): the one shared/plain replay rule
├── db/queries/results.server.ts               # loadConceptProgress calls unitConceptStates
├── student-view/
│   ├── concepts.ts                            # NEW, pure: conceptItems(unit, states, content, details)
│   └── concepts.server.ts                     # NEW: loadStudentConcept(...), gapDetailsFor(db, userId, unit) (read-only)
├── essay/progress.server.ts                   # gapDetails via gapDetailsFor
├── english-essay/progress.server.ts           # gapDetails via gapDetailsFor
└── connector/
    ├── chat.server.ts                         # NEW: loadChatAccess(userId), chatReadiness(userId, attemptId)
    ├── prompt.ts                              # buildChatPrompt (new text + fallback instruction), buildConceptPrompt, chatLinks (replaces chatLink); keeps CONNECTOR_NAME and connectorInstallLink (already in the working tree, uncommitted, not part of this plan)
    ├── instructions.ts                        # SERVER_INSTRUCTIONS (rewritten), GET_CONCEPT_DESCRIPTION, THINGS_DESCRIPTION
    ├── format.server.ts                       # renderConcept; renderThingsToKnow adds unit_id and concept_id
    └── tools.server.ts                        # + get_concept; get_things_to_know uses unitConceptStates

app/
├── api/account/claude-chat/route.ts           # NEW: POST, session required, no write, no model call; with an attempt id: readiness; without: connection state
├── api/oauth/token/route.ts                   # authorization_code grant: the new connection replaces the student's earlier ones
├── account/page.tsx                           # passes the address to the connected state of the panel
├── unit/[unitId]/page.tsx                     # loadChatAccess; passes chat state to ConceptPanel
└── attempts/[attemptId]/page.tsx              # uses loadChatAccess and the new prompt and links

components/
├── ChatWithClaudeButton.tsx                   # extended: label, accessibleName, connected, recheck, two links, panel text, Account link in a new tab
├── useClaudeConnection.ts                     # NEW, client hook: re-check on press and on return (visibilitychange, focus), one shared in-flight request
├── ClaudeConnectionPanel.tsx                  # "Add to Claude" also in the connected state, beside "Disconnect Claude" (connected state gains `address`)
├── FinishChatButton.tsx                       # NEW, client: asks the route, retries on pending, renders the button
├── ConceptPanel.tsx                           # renders from conceptItems; "Learn with Claude" per concept (markup otherwise unchanged)
├── Quiz.tsx                                   # FinishChatButton on "Quiz complete" (MC, short, photo, case-study facts, rewrite)
├── essay/Result.tsx, english-essay/Result.tsx # FinishChatButton
├── unseen/UnseenPanel.tsx                     # FinishChatButton on the discussion stage (unseen and comparative)
└── paragraph/ParagraphPanel.tsx               # FinishChatButton in the result footer

app/signin/page.tsx, components/ConnectorConsent.tsx   # wording: "results and concept progress" (after the amendment)
README.md                                              # Claude connector section: learning chats; "Before launch" wording
```

**Structure Decision**: single Next.js project, as spec 014. Pure, browser-safe pieces (`prompt.ts`, `student-view/concepts.ts`) are separate from `.server.ts` files, so a client bundle can import a prompt builder but never a loader.

## Tests (FR-026, FR-027)

Extend what exists; invented passages only. Never the text of *Away*.

| FR-026 asks for | File | What it adds |
|---|---|---|
| A button on every unit type's finish screen; absent for undeclared, unfinished, unsaved, database-unavailable | `tests/client/finish-chat-button.test.tsx` (new): the component for `hidden`, `pending` (retries then stops), `not_connected`, `ready`, 503 and network error. Existing flow tests gain one case each: `quiz.test.tsx` (MC, short, case-study, photo), `quiz-rewrite.test.tsx`, `quiz-paragraph.test.tsx`, `quiz-unseen.test.tsx`, `comparative-quiz.test.tsx`, `essay-ui.test.tsx`, `english-essay-result.test.tsx`: the button shows on the finish screen and not mid-quiz | FR-001, FR-004 |
| The route's states and ownership | `tests/api/claude-chat.test.ts` (new): 401 without a session; `hidden` for undeclared, for a foreign attempt and for an unknown id (identical bodies); `pending` before `completedAt`; `not_connected`; `ready` with prompt and links; no write; no model call | FR-001, FR-005, FR-009 |
| Re-check without a reload (scenario 4.7, FR-009a) | `tests/client/chat-with-claude-button.test.tsx` and `tests/client/finish-chat-button.test.tsx` (extended): a not-connected button re-checks when pressed (connected: becomes the link and opens; still not: message, no open; `hidden`: gone; failure: message stays); on `visibilitychange` and `focus` it flips to connected with no reload; the Account link has `target="_blank"` and `rel="noopener noreferrer"`; a connected button makes **no** request on press; many buttons share one request; the finish screen is still mounted afterwards. `tests/api/claude-chat.test.ts`: the no-attempt form returns only `hidden`, `not_connected` or `connected`, and no student data | FR-009a, scenario 4.7 |
| The unconnected message; no opening of Claude | `tests/client/chat-with-claude-button.test.tsx` (extended): connected link is `claude://…`; not-connected renders a button, shows the message, has no `claude://` href; copy refused shows the box; the browser link is `https://claude.ai/new` without `?q=`; the text never says voice starts by itself | FR-007 to FR-010 |
| Prompt contents | `tests/connector/chat-prompt.test.ts` (extended): result and concept text; unit, date or concept named; **both ids present** in the concept prompt and the result id in the result prompt; the connector named by `CONNECTOR_NAME`; **the "if you cannot use the connector" instruction present word for word in both**; names capped, ids and instruction never cut; at most 600 characters for every concept and unit in `content/`; no answer, mark, feedback, name or email (planted markers) | FR-011 to FR-013a |
| One shared connector name; the Account page's add link in both states | `tests/client/claude-connection-panel.test.tsx` (extended): "Add to Claude" in the ready **and** connected states (connected: beside "Disconnect Claude", still working after a failed disconnect); the link's `connectorName` equals `CONNECTOR_NAME` and `connectorUrl` equals the address; `chat-prompt.test.ts` asserts both prompts contain the same `CONNECTOR_NAME` value; `tests/client/account-page.test.tsx`: the connected panel receives the address | FR-009b, FR-009c |
| Adding again leaves no stale connection | `tests/connector/queries.test.ts` (the "at most 5" test is replaced): a second `createConnection` for the same student leaves exactly one row, another student's rows untouched; `tests/connector/oauth-flow.test.ts`: two full authorise-and-token runs leave one row, the first refresh token no longer works and its access token gets the "no longer active" reply; `loadConnectionSummary` shows the second date; `delete-student.test.ts` and "Disconnect Claude" still leave none | FR-009b, scenario 4.6 |
| Concept buttons on the unit page | `tests/pages/unit-concepts.test.ts` (extended) and `tests/client/essay-concept-panel.test.tsx`: a button per listed concept with the accessible name; none for undeclared, `degraded` or an unavailable list; `<details>` markup unchanged; `tests/pages/attempt-chat-button.test.tsx` (extended): finished only, new prompt, connect-first state | FR-002, FR-003, FR-005, FR-006 |
| The lookup, with and without an approved summary; cleared, unknown, removed, never-listed | `tests/connector/concept-tool.test.ts` (new): every output in [contracts/mcp-tools.md](contracts/mcp-tools.md); pending, failed and replaced summaries never appear; essay and English essay show the gap line; a shared-progress unit shows the shared count; the four "not on the list" cases give byte-identical replies | FR-014 to FR-018 |
| Same as the unit page, 0 differences | `tests/connector/concept-parity.test.ts` (new): for every concept in a seeded set (plain, shared-progress, essay), `get_concept` equals the unit page's `conceptItems` row (name, count, last missed, bullets, gap line) | SC-005 |
| The list identifies concepts | `tests/connector/things-to-know.test.ts` (extended): `unit_id` and `concept_id` printed; order and counts equal the unit page | FR-015 |
| No question-to-concept link in any reply | `tests/connector/never-receive.test.ts` (extended): planted concept-tag markers and question text never appear in `get_concept`, `get_things_to_know` or `get_result` | FR-017, SC-006 |
| Refusal when undeclared or disconnected | `tests/connector/declaration-gate.test.ts`, `guard-coverage.test.ts` (`get_concept` registered only through `withStudent`), `isolation.test.ts`, `limits-and-logs.test.ts` (rate limit, one hashed log line, no daily-cap use) | FR-019 |
| No AI work, nothing changes | `tests/connector/read-only.test.ts` (extended): table snapshots equal after `get_concept`; the OpenRouter fake counts 0 calls; an import test shows `tools.server.ts` does not import the generation module | FR-020, SC-007 |
| The guidance | `tests/connector/instructions.test.ts` (extended): each requirement's phrase present, **including FR-025a (works the question through itself; corrects itself openly; the app does not check practice) and FR-025b (no invented figures or quotations)**; every spec 014 rule still present; at most 450 words | FR-021 to FR-025b |
| Route guard | `tests/auth/route-guard.test.ts`: the public allowlist is unchanged; the new route is not on it | Principle II |
| Undeclared students see no change | the existing page tests for undeclared students keep passing unchanged; plus one snapshot of the finish screen and concept list for an undeclared student | SC-008 |

## Spec points to confirm

None blocks the plan. Each is a place where the plan reads or extends the spec in a particular way. **Points 1 and 2 were confirmed by the user on 2026-12-27** ("apply all of them", after the analysis recommended confirming both). (The first plan's point about one reply for "cleared" and "not found" is gone: FR-018 and scenario 2.5 now say it.)

1. **A new approval replaces the student's earlier connections** (research R13). Spec 014 kept up to five; the spec 015 requirement (add again without disconnecting first, no stale connection) cannot be met with five, because the app cannot tell which one was removed in Claude. The cost is that a student who connects a **second Claude account** to the same app account disconnects the first. The alternative is to keep five and accept stale rows and an old "connected since" date. This changes spec 014's rule (a design rule, not in the constitution); the amendment gains only one deletion clause in Principle II.
2. **A connected button does not re-check on press** (research R14). Only a not-connected button does, so a connected press stays an instant link. A connector removed in Claude only is covered by the prompt's fallback instruction (SC-011), not by a check. If you want every press checked, the cost is a request before Claude opens, and a higher chance the browser blocks the `claude://` launch.
3. **A new route** (research R3). The spec does not name one. The plan adds `POST /api/account/claude-chat` because the finish screens cannot otherwise know declaration, connection and "saved as finished" safely, and the same route answers the connection re-check. It is session-protected, writes nothing, calls no model, and is named in the amendment (updated).
4. **Instructions length**. 442 words (2,412 characters) after adding FR-025a and FR-025b, against about 190 for spec 014. If you want it shorter for voice, steps 4 and 5 can be merged; the trial chats (SC-003, SC-010) are the test of whether it is followed.
5. **Finish screens for unseen, comparative and paragraph** are taken to be the discussion stage and the result footer (these units have one question per attempt and no "Quiz complete").
6. **Browser link without a prefill**. As instructed, the plan does not assume `https://claude.ai/new?q=` fills the box, so the fallback is plain `https://claude.ai/new` plus the copied prompt.

## Complexity Tracking

No constitution violations to justify. The one amendment is proposed, not assumed.

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| (none) | | |

## Phase 2 outline (for `/speckit-tasks`; not created here)

1. **T001**: apply the approved amendment (2.20.0 → 2.21.0) to `.specify/memory/constitution.md`. Stop for approval first.
2. **Foundation**: `unitConceptStates` and the `loadConceptProgress` change; `conceptItems`; `gapDetailsFor` and the two loaders; `loadChatAccess` and `chatReadiness`. Tests first.
3. **Connector**: `get_concept`, `get_things_to_know` ids, `SERVER_INSTRUCTIONS`, descriptions. Tests first.
4. **Buttons**: the prompts (with the fallback instruction) and links; `ChatWithClaudeButton` and `useClaudeConnection` (re-check); the route (both forms); `FinishChatButton`; six finish screens; the concept list; the attempt page.
4a. **Account and connections**: "Add to Claude" in the connected state; the connected state gains the address; `createConnection` replaces earlier rows; update spec 014's data-model and oauth contract text and its tests.
5. **Wording and docs**: sign-in notice, consent screen, README (learning chats; "Before launch" wording), `CLAUDE.md` plan pointer.
6. **Gate**: validate, tsc, lint, test, build; leave uncommitted.
7. **Maintainer tasks** (not buildable by Claude): the PC walkthrough, the 5 trial chats and the 2 connector-removed tries ([quickstart.md](quickstart.md) sections 2, 4 and 4a); school consent stays on the README list.
