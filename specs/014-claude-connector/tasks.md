---
description: "Task list for spec 014: Claude connector for quiz results"
---

# Tasks: Claude Connector for Quiz Results

**Input**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [constitution-amendment.md](constitution-amendment.md), [contracts/oauth.md](contracts/oauth.md), [contracts/mcp-tools.md](contracts/mcp-tools.md), [contracts/account-and-chat.md](contracts/account-and-chat.md), [quickstart.md](quickstart.md).

**Tests**: requested (spec FR-030 to FR-032, plan Test plan). Write each test first and see it fail. Anything touching the database uses PGlite through `tests/helpers/env.ts` and `tests/helpers/db.ts`; route handlers are called directly (`tests/helpers/routes.ts`; `tests/api/adult-declaration.test.ts` is the model). Committed fixtures use **invented passages only** (spec 011): never paste, print or serve the text of *Away* or anything in `resources/`.

## Rules for whoever runs these

- Shell: Git Bash only (see `CLAUDE.md`). Scratch files go in `.cline/` as `tmp-<purpose>.<ext>` and are deleted afterwards.
- **Never commit.** Leave all changes uncommitted.
- The only new dependencies are `@modelcontextprotocol/server` and `zod` (T003). Add no other package.
- **Never read key material from `content/answers` outside `lib/grading.server.ts`.** The connector and `lib/student-view/` call only functions that file already exports.
- **Never trust a declared flag in a token.** Every tool call reads `hasDeclaredAdult()` (spec 013) from the database.
- Tasks marked **(MAINTAINER)** are the user's. An agent stops and asks, and does not tick them.
- **Ship together:** the sign-in notice wording (T069) goes out in the same deploy as the connector. Do not defer it.

## Format: `[ID] [P?] [Story] Description`

**[P]** = different files and no dependency on an unfinished task in the same phase.

---

## Phase 1: Setup and go/no-go

- [X] T001 **(MAINTAINER approves, agent applies)** Apply [constitution-amendment.md](constitution-amendment.md) to `.specify/memory/constitution.md`: bump to 2.20.0, prepend the Sync Impact Report, and edit Principles I, II, VII, VIII and the Quality Gates exactly as written there. Nothing else in this list may start until this is done (the constitution overrides the spec and plan).
- [X] T002 Baseline: through Git Bash run `npm run validate`, `npx tsc --noEmit`, `npm run lint` and `npm test`, and note any failure that already exists, so later failures are known to be new.
- [X] T003 Add the two dependencies: `npm i @modelcontextprotocol/server@^2.6.0 zod@^4.2.0`. Check `package.json` gains only those two entries (plus lockfile changes) and `npm ls zod` shows one zod version. If the Vercel project's Node is below 20, set `engines.node` to `>=20` in `package.json`.
- [X] T004 **Spike (go/no-go).** In a throwaway `app/api/mcp/route.ts` use `createMcpHandler` from `@modelcontextprotocol/server` with one fixed read-only tool, a hard-coded bearer check, and `export { handler as GET, handler as POST }`. Prove locally with `npm run dev` and plain `curl` JSON-RPC `initialize` and `tools/call` that: the handler works inside a Next route; the `authInfo` passed as the second argument to `handler.fetch` reaches the tool callback; `annotations.readOnlyHint` and server `instructions` are accepted by this SDK version (if not, record the real option names); `app/.well-known/oauth-authorization-server/route.ts` is served (if Next does not serve dot-folders, add a rewrite in `next.config.mjs`). Write the findings into [research.md](research.md) R1 and R7 under "Spike results". If the SDK does not fit a Next route, stop and tell the user (fallback: `mcp-handler` ^2). Then delete the throwaway route.
- [ ] T005 **(MAINTAINER)** Phone spike (quickstart §1): deploy the throwaway connector from T004 to a preview, add it as a custom connector on claude.ai web, then on a phone confirm it appears and that voice mode can call the tool. Record: the plan used; whether web-added connectors appear on the phone; the menu wording for adding a connector; and what `https://claude.ai/new?q=hello` and `claude://claude.ai/new?q=hello` do on each phone (opens app / opens web / prefills / nothing). Write the results into research R12 and R13. **If voice mode cannot use the connector, stop here and tell the user (SC-001 depends on it).**

**Checkpoint**: amendment applied, dependency chosen, phone voice mode proven or the project stopped.

---

## Phase 2: Foundational (blocks every story)

**Purpose**: tables, token kinds, config, rate limits, public paths, logging, the guard, and the shared student-view module that the page and the connector both use.

### Database

- [X] T006 In `lib/db/schema.ts` add `connectorConnections` and `connectorCodes` exactly as in [data-model.md](data-model.md) (both with `user_id` FK `onDelete: "cascade"`; `refresh_hash` unique; index on `(user_id)` and on `(expires_at)`).
- [X] T007 Generate the migration with `npx drizzle-kit generate --name claude_connector` (through Git Bash). Check `drizzle/0012_claude_connector.sql` creates only the two tables and their indexes, changes nothing else, and that the new `when` in `drizzle/meta/_journal.json` is greater than 0011's (Drizzle skips a migration that is not later than the last applied one). Do not edit earlier migrations. (depends on T006)
- [X] T008 [P] In `tests/db/schema.test.ts` add the exact column lists of the two new tables and nothing else. (depends on T007)
- [X] T009 Create `lib/db/queries/connector.server.ts` (`import "server-only"`; every function takes `db` and an owner id, never a client value): `insertCode`, `consumeCode(db, codeHash)` (one `delete … returning`, so a code works once), `pruneExpiredCodes`, `createConnection` (deletes the student's oldest rows beyond 5), `getConnection(db, connectionId, userId)`, `rotateRefresh(db, oldHash, newHash)` (one conditional `update … where refresh_hash = $old returning`), `deleteConnectionByPreviousHash`, `deleteConnectionByRefreshHash`, `deleteConnection(db, connectionId, userId)`, `deleteAllForUser(db, userId)` (connections and codes), `loadConnectionSummary(userId)` via `load()` from `history.server.ts` returning `Loaded<{ since: Date } | null>`, and `recentAttempts(db, userId, { limit, cursor, unitId })` (attempts newest first **including attempts with no saved result**, with marks, max, answered and total, first question id, and a stable `(startedAt, id)` cursor). (depends on T006)
- [X] T010 [P] Add `tests/connector/queries.test.ts` (PGlite): a code is consumed once (two concurrent `consumeCode` calls, one wins); a sixth connection removes the oldest; `rotateRefresh` succeeds once and a second call with the old hash returns nothing; `deleteAllForUser` touches only that student; `recentAttempts` includes an attempt with no results, orders newest first, pages with the cursor without repeating or skipping a row, and never returns another student's attempt. (depends on T009)

### Signed values and config

- [X] T011 In `lib/tokens.server.ts` add `"connector-access"` and `"connector-client"` to `Kind`, and: `signConnectorAccessToken({ cid, uid, aud }, nowMs)` (1 hour) and `verifyConnectorAccessToken(token, { aud }, nowMs)`; `signConnectorClientId(redirectUris, nowMs)` and `verifyConnectorClientId(clientId)` returning the redirect URIs. Same HMAC layout as the existing tokens; client ids carry the `c1.` prefix. No new secret.
- [X] T012 [P] Extend `tests/tokens.test.ts`: each new kind round-trips; a session token, a receipt, or the other new kind never verifies as either new kind; a wrong `aud` is rejected; an expired access token is rejected; a tampered client id is rejected. (depends on T011)
- [X] T013 [P] In `lib/config.server.ts` add `connectorRateLimit` (`CONNECTOR_RATE_LIMIT`, default 60, min 1) and `oauthIpRateLimit` (`OAUTH_IP_RATE_LIMIT`, default 30, min 1) following `intOr`. Extend `tests/config.test.ts` for both defaults and an invalid value.
- [X] T014 In `lib/ratelimit.server.ts` add `checkConnectorRateLimit(userId)` (prefix `connector`) and `checkOauthIpRateLimit(ip)` (prefix `oauth-ip`). Extend `tests/ratelimit.test.ts`: one student's limit does not affect another's; neither touches the grading or attempt namespaces. (depends on T013)

### Edge access

- [X] T015 In `lib/access.ts` make these public: exact `/api/mcp`, `/api/oauth/token`, `/api/oauth/register`, `/api/oauth/revoke`, and the prefix `/.well-known/oauth-`. Do **not** add `/oauth/authorize` or `/api/oauth/consent`. String matching only, no database.
- [X] T016 [P] Extend `tests/auth/middleware.test.ts`: the new paths pass signed out; `/oauth/authorize` and `/api/oauth/consent` redirect or 401 signed out; look-alikes are not public (`/api/mcpx`, `/api/mcp/x`, `/api/oauth/tokenx`, `/.well-known/other`). (depends on T015)
- [X] T017 In `tests/auth/route-guard.test.ts` add the public connector routes to `PUBLIC_ALLOWLIST` (`app/api/mcp/route.ts`, `app/api/oauth/token/route.ts`, `app/api/oauth/register/route.ts`, `app/api/oauth/revoke/route.ts`, both `.well-known` route files) with a comment that each authenticates itself and is covered by `tests/connector/*`. `app/oauth/authorize/page.tsx`, `app/api/oauth/consent/route.ts` and `app/api/account/claude-connection/route.ts` stay **guarded** (the test finds them through `authenticate()` or `requirePageUser`). (depends on T015)

### Logging and guard

- [X] T018 [P] Create `lib/connector/log.server.ts`, following `lib/essay/log.server.ts`: `logConnector({ tool, outcome, userId, durationMs })` writes one `console.info` line `[connector] tool=… outcome=… user=<sha256 hex> duration_ms=…`. Outcomes: `ok`, `not_found`, `not_declared`, `no_connection`, `rate_limited`, `db_unavailable`, `error`. Nothing else is ever logged (no result id, name, email, answer, token or code).
- [X] T019 Create `lib/connector/guard.server.ts`: `withStudent(toolName, handler)` is the only way a tool is registered. Per call: read `uid` and `cid` from the verified `authInfo`; `getConnection(db, cid, uid)` (missing → the "connection no longer active" `isError` reply, outcome `no_connection`); then `hasDeclaredAdult(uid)` from `lib/adult-declaration.server.ts` (false → the "18 or over" reply, `not_declared`); a `DbUnavailableError` anywhere → the "cannot be reached" reply (`db_unavailable`); then run the handler with the owner's id from the token (never from input); time it; log once. All three failure replies are `isError: true`, text only, wording from [contracts/mcp-tools.md](contracts/mcp-tools.md). (depends on T009, T018)

### The shared student-view module (FR-020)

- [X] T020 Create `lib/student-view/types.ts`: `StudentAttemptView` (attempt summary plus one `StudentQuestionView` per question) as a discriminated union on the question type, with `state: "finished" | "in_progress" | "not_started"` and exactly the fields in the research R8 table (finished and in progress) for `mc`, `short`, `rewrite`, `paragraph`, `unseen`, `comparative`, `essay`, `englishEssay`. No field exists for marking notes, rubric text, criteria, concept tags or reference text.
- [X] T021 Create `lib/student-view/attempt.server.ts` (`import "server-only"`): `loadStudentAttempt(db, userId, attemptId): Promise<StudentAttemptView | null>` (null for a missing id, a malformed id, and another student's id, identically). It wraps `attemptDetail` from `lib/db/queries/history.server.ts` and **moves the two essay branches out of `app/attempts/[attemptId]/page.tsx`** (the `ENGLISH_ESSAY_UNIT_ID` and `ESSAY_UNIT_ID` blocks: `englishEssayPublicView`/`essayPublicView`, the phase row, `englishFinishedResult`/`finishedResult` only when `status === "finished"`, the draft only when not finished). Also export `mcWhyWrong(item)` (the page's inline `getOptionExplanation` block) and `questionContext(questionId)` (prompt, formula text, source, paper label, and for unseen and comparative the public texts the student sees). Import key material only through functions `lib/grading.server.ts` already exports. (depends on T020)
- [X] T022 Change `app/attempts/[attemptId]/page.tsx` to get its data from `lib/student-view/attempt.server.ts` (essay branches, `mcWhyWrong`) **without changing its markup**. Run the existing page tests unchanged: `tests/pages/attempt-*.test.ts(x)`, `tests/pages/history.test.ts`, `tests/essay/*`, `tests/english-essay/*`, `tests/explanation-helpers.test.ts`, `tests/no-key-leak.test.ts`. All must pass with no edit to them. (depends on T021)
- [X] T023 [P] Add `tests/connector/student-view.test.ts`: for each unit type (use the existing helpers `tests/helpers/essay.ts`, `english-essay.ts`, `unseen.ts`, `comparative.ts`, `paragraph.ts`, `case-facts-fixtures.ts`, `fixtures.ts`) the module's view has the fields in the R8 table and **only** those; an unseen or comparative question in `try1` or after a retry has no model answer or pairing until `final`; an essay `planning` or `writing` row has no result fields and no model essay; a finished essay has the model essay; a wrong MC option shows its explanation only when the unit's explanations are complete and the answer was auto-marked wrong; another student's attempt id and a malformed id both give `null`. (depends on T021)

**Checkpoint**: tables migrate, tokens and limits exist, public paths are set, the guard exists, the page runs on the shared module and its tests are unchanged.

---

## Phase 3: User Story 1 - Connect Claude and ask about my last essay (Priority: P1) 🎯 MVP

**Goal**: a declared student adds the connector, signs in, approves, and Claude reads their last essay and the marker's feedback.

**Independent Test**: with a declared test student who has a finished Economics essay, run the whole flow in a test (register → authorize → consent → token → `tools/list` → `list_recent_results` → `get_result`) and check the essay text and the marker's reasons are in the answer.

### Tests for User Story 1

- [X] T024 [P] [US1] Add `tests/connector/oauth-metadata.test.ts`: both `.well-known` documents match [contracts/oauth.md](contracts/oauth.md) exactly (S256 only, `none` auth method, no `client_id_metadata_document_supported`, `resource` ends in `/api/mcp`); the path-suffixed protected-resource URL gives the same body; `publicOrigin` uses forwarded headers only when `VERCEL` is set and otherwise `req.url`.
- [X] T025 [P] [US1] Add `tests/connector/oauth-register.test.ts`: both Claude callback addresses succeed; any other redirect, a loopback address, a wildcard, three URIs, a body over 4 KB, and an auth method other than `none` each give `invalid_redirect_uri` or `invalid_client_metadata`; nothing is written to the database (row counts unchanged); the per-IP limit returns 429.
- [X] T026 [P] [US1] Add `tests/connector/oauth-flow.test.ts`: the full flow with PKCE `S256` ends with a working access token; a wrong verifier, a `plain` challenge, a wrong redirect URI, a different client id, a reused code and an expired code (use `nowMs`) each give `invalid_grant`; **a refresh rotates and the old refresh token then deletes the connection** (reuse detection) and the next access-token call is refused; revoke deletes the connection and always answers 200; a forged or other-kind token is rejected; an access token for another origin is rejected; the token route answers `503` (not 400) when the database is down.
- [X] T027 [P] [US1] Add `tests/connector/mcp-route.test.ts`: no bearer, a bad bearer and an expired bearer get 401 with `WWW-Authenticate: Bearer resource_metadata="…"`; a valid bearer reaches `tools/list` (every tool has `readOnlyHint`); GET and DELETE give 405; the per-student limit gives 429 with `Retry-After`; the route is not callable with a Google session cookie alone.
- [X] T028 [P] [US1] Add `tests/connector/tools-essay.test.ts`: for a declared student with a finished Economics essay (and one English essay with a near and a not-found quote), `list_recent_results` names the unit, date, `15/20` and a result_id, and shows the question's first words; `get_result` returns the plan, the full essay text, the mark, band, the criterion verdicts with reasons, lift points, flagged figures, knowledge errors and quote flags, and the model essay; a **not-finished** essay returns the question, plan and draft only. Use invented essay text.

- [X] T028a [P] [US1] Add `tests/connector/oauth-authorize.test.ts`: `/oauth/authorize` with a forged or unsigned `client_id`, a `redirect_uri` not in the client id's list, a redirect not on the pinned list, a missing or `plain` challenge, or a `resource` other than `<origin>/api/mcp` renders the error page and **never redirects**; `state` over 512 characters is refused. `/api/oauth/consent` re-validates every field from scratch (a hidden field changed between the two pages is refused), refuses a wrong or missing `Origin`, is 401/redirect signed out, answers `deny` with a `303` to `redirect_uri?error=access_denied&state=…`, answers `allow` with a `303` carrying a code, and is rate limited per IP and per student. Signing in from `/oauth/authorize?…` returns to the same URL with the whole query intact. (depends on T032, T033)

### Implementation for User Story 1

- [X] T029 [US1] Create `lib/connector/oauth.server.ts`: `PINNED_REDIRECT_URIS`, `publicOrigin(req)`, `validateRedirect(clientRedirects, redirectUri)`, `verifyPkce(verifier, challenge)` (S256 only, 43 to 128 chars), `hashSecret(value)` (SHA-256 hex), `newSecret()` (32 random bytes base64url), and the authorize-parameter validator shared by the page and the consent route (client id signature, exact redirect match, S256 challenge present, `state` ≤ 512 chars, `resource` equal to `<origin>/api/mcp` when given). It returns a typed error, never a redirect target, for anything invalid. (depends on T011)
- [X] T030 [P] [US1] Create `app/.well-known/oauth-protected-resource/[[...path]]/route.ts` and `app/.well-known/oauth-authorization-server/route.ts` (public GET, `Cache-Control: public, max-age=300`, bodies as in [contracts/oauth.md](contracts/oauth.md), built with `publicOrigin`). (depends on T029)
- [X] T031 [P] [US1] Create `app/api/oauth/register/route.ts` (public, JSON): per-IP `checkOauthIpRateLimit`, validates as in the contract, returns a signed client id, **writes nothing**. IP extraction as in `lib/grade-common.server.ts`. (depends on T014, T029)
- [X] T032 [US1] Create `app/oauth/authorize/page.tsx` (server component, behind the Google session through `requirePageUser`): validate with the T029 validator (an error renders an error page and **never redirects**); render the consent page with the fixed wording from [contracts/oauth.md](contracts/oauth.md) and a form posting the parameters to `/api/oauth/consent`. Add `export const metadata`. New `components/ConnectorConsent.tsx` is plain server markup with Allow and Cancel buttons, tokens from `styles/tokens.css`, works at 360px. Includes the declaration gate: `hasDeclaredAdult(user.id)` false or `DbUnavailableError` renders `components/ConnectorNotAdult.tsx` ("18 or over" or "try again shortly", link to `/account`) and no form. (depends on T029)
- [X] T033 [US1] Create `app/api/oauth/consent/route.ts` (behind the session via `authenticate()`): re-validate every parameter from scratch, require `Origin` equal to the app origin, per-IP and per-student rate limits, `deny` → `303` to the redirect with `error=access_denied&state=…`, `allow` → `insertCode` (60 s, hashed), `pruneExpiredCodes`, `303` to the redirect with `code` and `state`. Any validation failure renders the error page and never redirects to an unvalidated address. Calls `hasDeclaredAdult` before `insertCode`, with the same two failure pages; no code is ever issued without it. (depends on T009, T014, T029)
- [X] T034 [US1] Create `app/api/oauth/token/route.ts` (public, form-encoded, `no-store`): per-IP limit; `authorization_code` grant consumes the code **first**, then checks client, redirect and PKCE, then `createConnection`; `refresh_token` grant uses `rotateRefresh` and, on a miss, `deleteConnectionByPreviousHash` (reuse) before answering `invalid_grant`; always `invalid_grant` for a refresh failure; `503` when the database is down; response shape as in the contract with `expires_in: 3600`. (depends on T009, T011, T029)
- [X] T035 [P] [US1] Create `app/api/oauth/revoke/route.ts` (public, form): refresh token → delete its connection; access token → delete the connection it names; always `200`. (depends on T009, T011)
- [X] T036 [US1] Create `lib/connector/auth.server.ts`: `verifyBearer(req)` returns `{ uid, cid }` or null (signature, expiry, `aud` equal to `<origin>/api/mcp`); no database access. (depends on T011, T029)
- [X] T037 [US1] Create `lib/connector/instructions.ts` (the exact server instructions from [contracts/mcp-tools.md](contracts/mcp-tools.md)) and `lib/connector/format.server.ts`: `renderAttemptList(view, firstName)` and `renderAttempt(view)` for the **essay** unit types first (Economics and English essay, finished and in progress), labelled sections, sections the student has not been shown are absent, Sydney times via `lib/format.ts` and `lib/sydney.ts`. First name only, never the email. (depends on T021)
- [X] T038 [US1] Create `lib/connector/tools.server.ts` registering `list_recent_results` and `get_result` through `withStudent` with the descriptions, `zod` input schemas and `readOnlyHint` from [contracts/mcp-tools.md](contracts/mcp-tools.md); the not-found reply is one identical `isError` text for an unknown, malformed or someone else's id. `get_result` inputs: `result_id` (UUID) and optional `question_number`. (depends on T019, T021, T037)
- [X] T039 [US1] Create `app/api/mcp/route.ts`: `verifyBearer` (else 401 with `WWW-Authenticate: Bearer resource_metadata="<origin>/.well-known/oauth-protected-resource", error="invalid_token"`), `checkConnectorRateLimit(uid)` (else 429 with `Retry-After`), then `createMcpHandler` with the tools, the instructions and `authInfo`; `GET` and `DELETE` return 405. `no-store`. Never touches `touchLastAnswer` or `usage.server.ts`. (depends on T036, T038)

**Checkpoint**: a declared student with a finished essay can connect and Claude reads it. This is the MVP slice. The 18+ gate is built into the authorize page and consent route (T032, T033), but release only after US2's tests (T040 to T042) pass.

---

## Phase 4: User Story 2 - Only declared students can connect or read (Priority: P1)

**Goal**: no declaration, no data, at the door and on every call, failing closed.

**Independent Test**: try to connect undeclared; connect declared then withdraw, then have the teacher clear it, then take the database down; every tool call returns no data.

### Tests for User Story 2

- [X] T040 [P] [US2] Add `tests/connector/declaration-gate.test.ts`: `/oauth/authorize` for an undeclared student shows "for students who are 18 or over" with a link to `/account` and no consent form; `/api/oauth/consent` with `allow` for an undeclared student issues **no code** (assert the code table is empty) and shows the same page; database down on either shows "try again shortly" and issues nothing; a connected student who withdraws, a student the teacher clears with the README SQL, and `hasDeclaredAdult` returning false each get the "18 or over" `isError` on **every** tool and no data; the very next call after the change is refused; re-declaring works again without reconnecting; the database going down mid-session gives the "cannot be reached" reply and no data.
- [X] T041 [P] [US2] Add `tests/connector/guard-coverage.test.ts`: import the registered tool list and assert every tool was registered through `withStudent` (so a future tool that bypasses the guard fails here); stub the connection lookup and `hasDeclaredAdult` per failing state and prove each tool refuses in each state.
- [X] T042 [P] [US2] Add `tests/connector/isolation.test.ts`: student A's token never returns student B's attempt (unknown id, B's id and a malformed id give **byte-identical** reply text); `list_recent_results` and `get_things_to_know` read only the token's student; a result id from another student's list is not found; no reply contains another student's name or email, or the student's own email.

### Implementation for User Story 2

- [X] T043 [US2] Confirm the declaration gate built into `app/oauth/authorize/page.tsx` (T032) passes the authorize cases in T040; fix any gap. (depends on T032, T040)
- [X] T044 [US2] Confirm the declaration check built into `app/api/oauth/consent/route.ts` (T033) passes the consent cases in T040 and issues no code; fix any gap. (depends on T033, T040)
- [X] T045 [US2] Confirm `lib/connector/guard.server.ts` returns the three failure replies for every tool and that `initialize` and `tools/list` (no student data) are still allowed; fix any gap the T040 to T042 tests find. (depends on T040, T041, T042, T043, T044)

**Checkpoint**: an undeclared, withdrawn, cleared or unreadable declaration yields no data and no code. US1 plus US2 is the smallest releasable slice.

---

## Phase 5: User Story 3 - Read the right things, and never the wrong things (Priority: P1)

**Goal**: every unit type's finished and in-progress result is returned exactly as the student-visible rules allow, and the never-receive list holds.

**Independent Test**: for each unit type open a finished and an in-progress result through the connector and compare with the shared module; search every response for the planted markers.

### Tests for User Story 3

- [X] T046 [P] [US3] Add `tests/connector/tools-units.test.ts`: `get_result` text for `mc` (chosen option, mark, "why this is wrong" only when the page shows it, never the correct option), `short` (answer, mark/max, marked-by, feedback, hits and misses; no model answer), `rewrite` (both sentences and marks; **no** model sentences or terms), `paragraph` (both texts, four verdicts with reasons, feedback, ending, flagged; **no** model part or commentary), `unseen` and `comparative` (both tries, per-skill verdicts, biggest gap, go-further, ending, pick; model answer and pairing **only** when final).
- [X] T047 [P] [US3] Add `tests/connector/in-progress.test.ts`: an unseen question with try 1 marked and the retry open returns both tries so far with verdicts and feedback and **no model answer**; after it is final the model answer appears; an in-progress rewrite or paragraph question returns the phase 1 text, mark and feedback; an Economics or English essay in planning or writing returns question, plan and draft and no marks; `list_recent_results` lists such attempts as `in progress`; an attempt with nothing submitted returns nothing beyond that it exists.
- [X] T048 [P] [US3] Add `tests/connector/never-receive.test.ts`: seed answers whose key fields contain planted markers (`MARKINGNOTE-xyz`, `RUBRIC-xyz`, `SCHOOLCRITERIA-xyz`, a concept tag id such as `tag-secret-xyz`, an **invented** reference sentence `INVENTED-PLAY-xyz`, another student's name and email); run every tool on every unit type, finished and in progress; assert none of the markers appears and that the English essay's quote flags carry only the near match's short quote the page already shows.
- [X] T049 [P] [US3] Add `tests/connector/read-only.test.ts`: before and after every tool call, row counts in `results`, every phase table, `rewrite_drafts`, `daily_ai_usage` and `users.last_answer_at` are unchanged; the OpenRouter client is never called (stub it and assert zero calls); `LLM_DAILY_CAP` usage is unchanged.
- [X] T050 [P] [US3] Add `tests/connector/things-to-know.test.ts`: `get_things_to_know` matches what `loadConceptProgress` gives the unit page for the same results (concept term or description, "needs N more correct answers", last missed date in Sydney time), `unit_id` filters, nothing uncleared says so, and the reply contains no question id and no concept tag.
- [X] T051 [P] [US3] Add `tests/connector/length.test.ts`: a result over 40,000 characters drops whole questions from the end and says which were left out and to ask with `question_number`; a single long essay (invented, 1,500 words) is **never** cut mid-text; `question_number` returns just that question; `list_recent_results` paging with `limit` and `next_cursor` returns every attempt once.

### Implementation for User Story 3

- [X] T052 [US3] Extend `lib/connector/format.server.ts` to render `mc`, `short`, `rewrite`, `paragraph`, `unseen` and `comparative` (finished and in progress) from the `StudentAttemptView` per the research R8 table; add `renderThingsToKnow`; implement the 40,000-character rule at question granularity and the "Shortened…" note. Fix any `lib/student-view/attempt.server.ts` gap the tests find (an in-progress rewrite or paragraph row's phase 1 data is already on the history item; expose it in the view, not in the page). (depends on T046, T047, T051)
- [X] T053 [US3] Register `get_things_to_know` in `lib/connector/tools.server.ts` (`unit_id` optional) using `listAllResultsForProgress` and `loadConceptProgress` from `lib/db/queries/results.server.ts` and `conceptsOf` from `content`, through `withStudent`. (depends on T052, T050)
- [X] T054 [US3] Finish `list_recent_results`: use `recentAttempts`, add the question hint for single-question units and "answered of total" for quizzes, the `in progress` wording, `limit` 1 to 50 (default 20), the `unit_id` filter, and `next_cursor`. (depends on T009, T052)

**Checkpoint**: every unit type behaves as the table says and the leak tests pass.

---

## Phase 6: User Story 4 - Claude tutors, it does not hand over answers (Priority: P2)

**Goal**: the guidance and tool descriptions carry the tutoring rules.

**Independent Test**: read what `initialize` and `tools/list` return and check every rule is stated.

- [X] T055 [P] [US4] Add `tests/connector/instructions.test.ts`: `initialize` returns the instructions text; it states each of (a) explain why marks were lost and ask guiding questions, (b) past questions come back in retests, (c) never rewrite the student's essay, paragraph or sentence, (d) stay within the 2027 NSW HSC syllabus and the unit, (e) use only what tools return; each tool description matches [contracts/mcp-tools.md](contracts/mcp-tools.md); the instructions contain no student data.
- [X] T056 [US4] If T055 finds a gap, fix `lib/connector/instructions.ts` and the tool descriptions in `lib/connector/tools.server.ts`; otherwise record "no change" in the test's header comment. (depends on T055, T038)
- [ ] T057 **(MAINTAINER)** [US4] Quickstart steps 3 to 5 in Claude voice mode: confirm Claude asks guiding questions and declines to rewrite a paragraph. A test cannot prove this behaviour; note what you saw in [research.md](research.md) R10.

**Checkpoint**: the guidance is delivered; behaviour is spot-checked by a person.

---

## Phase 7: User Story 5 - Start a chat from a result (Priority: P2)

**Goal**: a declared student sees "Chat with Claude" on a finished result.

**Independent Test**: as declared and undeclared students open finished and in-progress results; tap the button with the clipboard allowed and refused.

- [X] T058 [P] [US5] Add `tests/connector/chat-prompt.test.ts`: `buildChatPrompt({ unitTitle, startedAt, attemptId })` is ≤ 300 characters, names the unit, the Sydney date and the result id, and contains no answer text, marks or feedback (pass a result carrying these and assert they are absent); `chatLink(prompt)` is `https://claude.ai/new?q=` plus the encoded prompt.
- [X] T059 [P] [US5] Add `tests/client/chat-with-claude-button.test.tsx` (jsdom): the anchor has the https link and opens in a new tab with `rel="noopener noreferrer"`; a click copies the prompt then shows "Prompt copied. If it does not appear in Claude, paste it."; a refused clipboard shows the prompt in a read-only box with the same message; the target is at least 44 px tall.
- [X] T060 [P] [US5] Add `tests/pages/attempt-chat-button.test.tsx`: the button renders for a **declared** student on a finished result (quiz and both essays); not for an undeclared student; not for an in-progress attempt; not when the declaration cannot be read (database down for the declaration read only); the page's other markup is unchanged.
- [X] T061 [US5] Create `lib/connector/prompt.ts` (`buildChatPrompt`, `chatLink`; text from [contracts/account-and-chat.md](contracts/account-and-chat.md)) and `components/ChatWithClaudeButton.tsx` (an `<a>` that works without JavaScript; the copy is progressive enhancement). (depends on T058, T059)
- [X] T062 [US5] In `app/attempts/[attemptId]/page.tsx` call `hasDeclaredAdult(user.id)` once (skip when `degraded`) and render the button on a finished result only: attempt `completedAt !== null` for quizzes, and `status === "finished"` for essays. Do not change any other markup. (depends on T061, T022, T060)

**Checkpoint**: the button shows in the right places; the device check is T072.

---

## Phase 8: User Story 6 - Disconnect (Priority: P2)

**Goal**: a student sees their connection on the account page and disconnects at once.

**Independent Test**: connect, open `/account`, disconnect, and make the next tool call.

- [X] T063 [P] [US6] Add `tests/api/claude-connection.test.ts` (model: `tests/api/adult-declaration.test.ts`): `DELETE /api/account/claude-connection` is 401 signed out; deletes **all** the student's connections and pending codes and no one else's; idempotent; 503 with the database down; the next tool call with the old token returns the "connection no longer active" reply; a body naming another student has no effect.
- [X] T064 [P] [US6] Add `tests/client/claude-connection-panel.test.tsx` and extend `tests/client/account-page.test.tsx`: not declared shows the "for students 18 or over" note and no address or button; declared and not connected shows the address (`<origin>/api/mcp`), a Copy button and the steps; connected shows "Claude is connected (since <date>)" and "Disconnect Claude" (a click sends `DELETE` with no body, shows a pending state, and on error shows an alert and calls `router.refresh()`, as `AdultDeclarationButton` does); database unavailable shows the unavailable notice and claims no state.
- [X] T065 [US6] Create `app/api/account/claude-connection/route.ts` (`DELETE`, `authenticate()`, `deleteAllForUser`, `no-store`; 503 when the database is down). (depends on T009)
- [X] T066 [US6] Create `components/ClaudeConnectionPanel.tsx` (client component, modelled on `components/AdultDeclarationButton.tsx`) and add the section to `app/account/page.tsx` (read `loadConnectionSummary`, the declaration state the page already loads, and `publicOrigin` from request headers). Wording from [contracts/account-and-chat.md](contracts/account-and-chat.md); the menu names in the steps come from the T005 findings. (depends on T064, T065)

**Checkpoint**: connect, disconnect and the account section work.

---

## Phase 9: User Story 7 - Limits and minimal logging (Priority: P3)

**Goal**: per-student limits, no AI-cap use, and a log line with nothing personal.

**Independent Test**: exceed the limit as one student and check another is unaffected; check the cap and the log.

- [X] T067 [P] [US7] Add `tests/connector/limits-and-logs.test.ts`: `CONNECTOR_RATE_LIMIT=2` gives the third request 429 for that student while another student's request succeeds; the OAuth routes limit per IP; `daily_ai_usage` and the daily cap are unchanged after many tool calls; the log line from each outcome matches `^\[connector\] tool=\S+ outcome=\S+ user=[0-9a-f]{64} duration_ms=\d+$` and a capture of **all** console output during the whole flow contains no student name, email, answer text, feedback, token, code, verifier or result id.
- [X] T068 [US7] Fix any gap T067 finds in `lib/connector/log.server.ts`, `app/api/mcp/route.ts` or the OAuth routes (no logging of values; limits applied before work). (depends on T067)

**Checkpoint**: limits and logs verified.

---

## Phase 10: Polish and cross-cutting

- [X] T069 Sign-in notice (FR-025): in `app/signin/page.tsx` replace the line "It is stored in Australia (Sydney) and is not shared." with wording that says it is stored in Australia (Sydney) and not shared, **except that if you choose to connect Claude, results you ask Claude about go to your own Claude account and stay in your Claude chat history outside the app's 2-year deletion**; extend `tests/auth/signin-notice.test.tsx` to check the new text and that the other lines are unchanged.
- [X] T070 [P] Deletion and retention: extend `tests/delete-student.test.ts` and `tests/retention.test.ts` so deleting a student (command and 2-year job) removes their connections and codes; extend `runRetention` in `lib/retention.server.ts` to prune expired codes (and its result type and test); confirm connecting, refreshing and tool calls do not change `last_answer_at` or the retention clock.
- [X] T071 [P] README and env: add `CONNECTOR_RATE_LIMIT` and `OAUTH_IP_RATE_LIMIT` to the README env table and `.env.example`; add a "Claude connector" section (what it is, the address, that `npm run delete-student` removes a student's connections, that a teacher clears a false declaration with the existing SQL and the connector then returns nothing); update the "Before launch" school consent paragraph to say that results a student asks Claude about are sent to their own Claude account and stay in their Claude chat history outside the 2-year deletion, and that students must be 18 or over. Do not add anything to `docs/teacher-queries.sql`. Leave `.clinerules/shell.md` and `CLAUDE.md` unchanged.
- [ ] T072 **(MAINTAINER)** Real-device check (quickstart step 9 and research R12): tap "Chat with Claude" on an iPhone, an Android phone and Claude Desktop and record what happens; write the result into research R12 and, if a platform opens the app with a prefill from `claude://`, raise a follow-up rather than changing this spec's link.
- [ ] T073 **(MAINTAINER)** School approval or consent covers sending results to a student's own Claude account (README "Before launch"). The code ships with no on/off switch (clarified in the spec), so do not deploy to production before this is confirmed.
- [X] T074 Final gate: through Git Bash run `npm run validate`, `npx tsc --noEmit`, `npm run lint`, `npm test`, `npm run build`; confirm the **no-key-leak** and **route-guard** tests pass; `git status --short` shows only intended changes and nothing is committed; run quickstart §3 and §4 and record the outcome. (depends on all tasks above)

---

## Dependencies & Execution Order

### Phase dependencies

- **Phase 1** (T001 to T005): T001 first (the constitution overrides everything). T003 then T004 then T005. **T005 is a go/no-go.**
- **Phase 2** (T006 to T023) needs Phase 1. Inside it: T006 → T007 → T008; T009 → T010; T011 → T012; T013 → T014; T015 → T016, T017; T018 → T019; T020 → T021 → T022, T023.
- **US1** needs Phase 2. **US2** needs US1's authorize page, consent route and the guard (T032, T033, T019). **US3** needs US1's formatter, tools and the student-view module. **US4** needs US1's tools. **US5** needs T022 and nothing from the OAuth work. **US6** needs T009 and the account page. **US7** needs US1's routes.
- **Polish** needs the stories it touches; T074 last.

### Story independence

- US5 (button) and US6 (disconnect) can be built before or alongside US1 once Phase 2 is done; they do not need a working OAuth flow to test.
- US2, US3 and US4 harden US1's endpoints and tools; each is verified by its own tests.

### Parallel opportunities

- Phase 2: T008, T010, T012, T013, T016, T017, T018, T023 run in parallel once their dependencies finish.
- US1 tests T024 to T028a are all `[P]`; T030, T031, T035 are `[P]` once T029 is done.
- US2 tests T040 to T042, US3 tests T046 to T051, US5 tests T058 to T060, US6 tests T063 and T064, and US7's T067 are all `[P]` within their phase.

### Parallel example: User Story 1 tests

```text
Task: "tests/connector/oauth-metadata.test.ts"
Task: "tests/connector/oauth-register.test.ts"
Task: "tests/connector/oauth-flow.test.ts"
Task: "tests/connector/mcp-route.test.ts"
Task: "tests/connector/tools-essay.test.ts"
Task: "tests/connector/oauth-authorize.test.ts"
```

---

## Implementation Strategy

### MVP first (User Story 1)

1. Phase 1 (T001 to T005), stopping if voice mode fails.
2. Phase 2 foundations, finishing with the page running on `lib/student-view/` and its tests green.
3. Phase 3 (US1): the essay flow end to end.
4. **Stop and validate** with quickstart §3 steps 1 to 4 on a preview. Do not release: US2 (the 18+ gate on the approval page and on every call) is also P1, and the feature must not be live without it.

### Incremental delivery

1. US1 + US2 together are the smallest releasable slice (connect, declared only).
2. Add US3 (all unit types) → US4 (guidance check) → US5 (button) → US6 (disconnect) → US7 (limits and logs), each tested on its own.
3. Polish (sign-in notice, README, consent confirmation) goes out in the **same deploy** as the first release.

---

## Notes

- Never commit. The user commits.
- The amendment (T001) and the device and consent checks (T005, T057, T072, T073) need the user; every other task an agent can do.
- If a test shows the shared module and the page disagree, change the module, not the test.
