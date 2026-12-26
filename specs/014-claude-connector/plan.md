# Implementation Plan: Claude Connector for Quiz Results

**Branch**: `014-claude-connector` (name only; no branch created) | **Date**: 2026-12-26 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/014-claude-connector/spec.md`.

## Summary

A declared student adds the app to their own Claude account by one web address, signs in with Google, approves on a consent screen, and then Claude (web, desktop or phone voice mode) can read their results through a read-only MCP server at `/api/mcp`. The app is its own small OAuth 2.1 server (metadata, signed stateless client ids, authorisation code with PKCE S256, rotating non-expiring refresh tokens stored as hashes). Every tool call re-checks the connection and the 18+ declaration against the database, failing closed. What Claude can read is decided in **one** new server-only module, `lib/student-view/`, which the attempt page now also uses, so the app and the connector cannot drift. Three plain-text tools, one account-page section, one "Chat with Claude" button, one rate limit, one log line. Decisions and sources are in [research.md](research.md).

**Constitution first**: the amendment is [constitution-amendment.md](constitution-amendment.md) (2.19.0 → 2.20.0). It is **proposed, not applied**: task T001 applies it, and nothing else may start until it is.

### Where this plan departs from your brief (please check each)

| # | Brief said | Plan does | Why |
|---|---|---|---|
| 1 | List "OAuth client registrations" as stored | **Signed stateless client ids; nothing stored** | The register route is public; storing rows invites abuse and needs pruning (R6). |
| 2 | Tools e.g. `get_things_to_know`, `get_concept_progress` | **One** tool, `get_things_to_know` | Concept progress *is* the uncleared list; two tools would return the same data (R10). |
| 3 | Link `claude://claude.ai/new?q=…` | **Copy, then open `https://claude.ai/new?q=…`** | `claude://` is documented for Claude Desktop only; unverified on phones and silent on failure (R12). |
| 4 | Recent results (unit, question, date, mark) | **One line per attempt**, in-progress ones included | A per-question list drowns a 10-question quiz; an essay is one question anyway (R9). |
| 5 | Model material "only when the app would show it" | For `rewrite` and `paragraph` the model sentences/part are **not** returned | The app's re-viewable result page does not show them (R8 judgement call 1). |
| 6 | Redirect URIs "restricted sensibly" | Exactly Claude's two callback addresses; **no loopback**, so Claude Code cannot connect | Smallest surface; students use web, desktop and phone (R6). |

## Technical Context

**Language/Version**: TypeScript, Next.js 15.5 (App Router, React 19), Node 20+ (local 24; Vercel `syd1`)

**Primary Dependencies**: **new:** `@modelcontextprotocol/server` ^2.6.0 and `zod` ^4.2.0. Existing: Auth.js 5 beta, Drizzle, Upstash. **Not added:** `mcp-handler`, any OAuth/identity library, Express, Hono, `jose`, Redis sessions.

**Storage**: Neon Postgres (Sydney): two new tables, `connector_connections` and `connector_codes` ([data-model.md](data-model.md)); nothing existing changes.

**Testing**: Vitest with PGlite for anything touching the database; route handlers called directly through `tests/helpers/routes.ts`; jsdom for the account section and the button. Committed fixtures use invented passages only (spec 011).

**Target Platform**: Vercel; students on phones first (360px) for the account section and button.

**Project Type**: web application (single Next.js project).

**Performance Goals**: a tool call (token check, connection lookup, declaration check, one history read) answers well inside Claude's tool time; history reads use the existing 2.5 s timeout. Discovery, registration and token routes answer in under Claude's 10 s limit (R3), in practice under 1 s.

**Constraints**: no new secret (HKDF labels off `AUTH_SECRET`); middleware stays edge-safe with no database; the declaration is read from the database on every tool call; the connector never writes marks, answers, drafts or `last_answer_at`; no call to any paid model; public routes on the reviewed allowlist.

**Scale/Scope**: a school's declared students; at most a few requests a minute each (limit 60/min/student). Seven new routes, one page, two components, one module (`lib/student-view/`), one connector library folder, one migration.

## Constitution Check

*GATE: passes **after the amendment** in [constitution-amendment.md](constitution-amendment.md). Against 2.19.0 as written, rows I, II, VII and VIII are ⚠ and are resolved only by that amendment (task T001).*

| Principle | Status | Notes |
|---|---|---|
| I. Answer key never reaches the browser | ⚠→✅ (amendment) | The connector is a second exit for student-visible results. It returns only what `lib/student-view/` allows, which calls the existing exported functions of `lib/grading.server.ts` (`essayModelEssay`, `englishEssayModelEssay`, `unseenDiscussion`, `comparativeDiscussion`, `getOptionExplanation`, `essayPublicView`, `englishEssayPublicView`); `content/answers` is still imported only there. Model material is released exactly as the page releases it (R8 table). No marking notes, rubric, criteria, concept tags, reference text. Inputs are resource ids the server re-checks against the token's student; no user id, marks or answers. Tests plant markers and search every response. |
| II. Signed-in students, minimal personal data | ⚠→✅ (amendment) | Seven public-at-the-edge routes, each authenticating itself (bearer, or single-use code, or signed value); the approval page and consent route stay behind the Google session. Two new tables listed in the amendment; no raw token stored; client ids stateless. Declaration read from the database on every tool call, fail closed. Deleted with the student by cascade; not retention activity. Results go to Claude only after the declared student approves a consent screen that says so; the sign-in notice changes (the line "It is stored in Australia (Sydney) and is not shared" is reworded to say what leaves the app if a student connects Claude). Student data stays in Sydney; what goes to Claude is the student's own act. |
| III. Content is code | n/a | No content or question ids change. |
| IV. Validation gates the build | ✅ | `npm run validate` unaffected. |
| V. Syllabus fidelity, original content | ✅ | The tutoring instructions keep Claude to the 2027 syllabus and the unit. No new questions. |
| VI. Grading fair, explainable, graceful | ✅ | No marking path is touched. A database outage returns "try again" with no data and never blocks practice. |
| VII. Cost and abuse controls | ⚠→✅ (amendment) | No app-paid model call; not counted in `LLM_DAILY_CAP`. Per-student limit (`CONNECTOR_RATE_LIMIT`, default 60/min) and per-IP limit on the public OAuth routes (`OAUTH_IP_RATE_LIMIT`, default 30/min) via `lib/ratelimit.server.ts`. No new secret: signed values use HKDF labels off `AUTH_SECRET`. |
| VIII. Simplicity | ⚠→✅ (amendment) | Two dependencies, justified in Complexity Tracking. Mobile-first account section and button; tokens from `styles/tokens.css`. |
| IX. Teacher access server-side | ✅ | No teacher or cross-student access. Every read is scoped by the student id **from the verified token**, never from input. The teacher's only lever is the existing SQL to clear a declaration. |

**Quality gates**: build, lint and tests pass; no key leakage; every new non-public route requires a session; every public route is on the allowlist with its own authentication test; every results query is scoped to the token's student; no personal-data fields beyond the amended Principle II list; the connector refuses a student who has not declared, has withdrawn, was cleared, or cannot be checked (test shipped); no renumbered question ids; the connector never calls the LLM path.

## Project Structure

### Documentation (this feature)

```text
specs/014-claude-connector/
├── spec.md
├── plan.md                      # This file
├── constitution-amendment.md    # Proposed 2.20.0 text (apply first)
├── research.md                  # 15 decisions, verified vs assumed
├── data-model.md
├── quickstart.md                # includes the go/no-go spike
├── specify-prompt.md
├── checklists/requirements.md
└── contracts/
    ├── oauth.md
    ├── mcp-tools.md             # server instructions, tool descriptions, shapes
    └── account-and-chat.md
```

### Source code (repository root)

```text
app/
├── .well-known/
│   ├── oauth-protected-resource/[[...path]]/route.ts   # public
│   └── oauth-authorization-server/route.ts             # public
├── api/
│   ├── mcp/route.ts                                    # public at edge; bearer + rate limit; MCP handler
│   ├── oauth/
│   │   ├── register/route.ts                           # public; signed client id
│   │   ├── token/route.ts                              # public; code + refresh grants
│   │   ├── revoke/route.ts                             # public
│   │   └── consent/route.ts                            # SESSION; issues the code
│   └── account/claude-connection/route.ts              # SESSION; DELETE = Disconnect Claude
├── oauth/authorize/page.tsx                            # SESSION; 18+ gate + consent screen
├── account/page.tsx                                    # + Claude section
└── attempts/[attemptId]/page.tsx                       # now reads lib/student-view; + button
components/
├── ClaudeConnectionPanel.tsx                           # account section (copy address, Disconnect)
└── ChatWithClaudeButton.tsx                            # copy + open
lib/
├── student-view/                                       # THE visibility rules (server-only)
│   ├── attempt.server.ts       # loadStudentAttempt, mcWhyWrong, questionContext, essay branches
│   └── types.ts
├── connector/
│   ├── oauth.server.ts         # PKCE, pinned redirect URIs, client-id signing, origin helper
│   ├── auth.server.ts          # verify bearer → { uid, cid }
│   ├── guard.server.ts         # withStudent(): connection + hasDeclaredAdult + log
│   ├── tools.server.ts         # registers the three tools
│   ├── format.server.ts        # student view → plain text; the 40,000 char rule
│   ├── instructions.ts         # server instructions (FR-021)
│   ├── prompt.ts               # the chat prompt and link
│   └── log.server.ts           # hashed user, tool, outcome, duration
├── db/queries/connector.server.ts      # connections, codes, recent attempts list
├── tokens.server.ts            # + kinds connector-access, connector-client
├── ratelimit.server.ts         # + checkConnectorRateLimit, checkOauthIpRateLimit
├── config.server.ts            # + connectorRateLimit, oauthIpRateLimit
├── access.ts                   # + public paths
├── retention.server.ts         # + prune expired codes
├── db/schema.ts                # + two tables
drizzle/0012_claude_connector.sql
tests/connector/                # oauth, token, mcp, guard, student-view parity, leaks, tools, account, button
app/signin/page.tsx             # notice wording (FR-025)
README.md                       # env table, consent paragraph, teacher note
.env.example                    # CONNECTOR_RATE_LIMIT, OAUTH_IP_RATE_LIMIT
```

**Structure Decision**: single Next.js project, as now. Everything about the connector lives in `lib/connector/` and `app/api/oauth|mcp`; the only change to existing behaviour is the refactor of the attempt page onto `lib/student-view/` (page output unchanged, guarded by `tests/pages/*`).

## Phases and ordering

0. **T001 apply the amendment.** **T002 spike** (quickstart §1): proves the SDK in a Next route, `authInfo` into tools, `app/.well-known`, and, on a real phone, that voice mode can call a custom connector. **Stop and report if voice mode cannot.**
1. **Foundations**: migration and queries; token kinds; config and rate limits; `access.ts` and allowlist; log helper.
2. **Student view** (the shared module): extract the page's essay branches and the MC "why wrong" into `lib/student-view/`; point the page at it; existing page tests unchanged and green; add the parity test.
3. **OAuth**: metadata, register, authorise page and consent, token, revoke; account Disconnect route.
4. **MCP**: route, auth, guard, tools, formatter, instructions.
5. **UI**: account section, chat button, sign-in notice, README.
6. **Hardening**: leak tests, fail-closed tests, deletion and retention tests, the walkthrough in quickstart.

`/speckit-tasks` turns this into the task list.

## Test plan (maps to spec FR-030 to FR-032)

- **Access**: connect refused undeclared (no code issued); every tool call refused after withdrawal, after the teacher's SQL, with `hasDeclaredAdult` false, and with the database down (no data in any case); re-declare works without reconnecting; disconnect works on the next call.
- **OAuth**: PKCE S256 only; exact redirect match; pinned allowlist; code single use and 60 s expiry; refresh rotation; **reuse detection deletes the connection**; revoke; forged or other-kind tokens rejected; wrong audience rejected; `/oauth/authorize` and `/api/oauth/consent` not public.
- **Visibility**: for each unit type, finished and in progress, the connector text equals the module's data; the page's output is unchanged; a retry still open returns both tries and no model answer; `final` adds it; MC "why wrong" only when the page shows it; rewrite/paragraph model material absent.
- **Never-receive**: fixtures with planted markers for marking notes, rubric, school criteria, concept tag ids, the invented reference sentence, other students' names and emails; no connector output contains any.
- **Isolation**: another student's id and a malformed id give byte-identical not-found text; list and `get_things_to_know` read only the token's student.
- **Read-only and cost**: row counts and `last_answer_at` unchanged by every tool; `daily_ai_usage` and the daily cap unchanged; no call to the model client.
- **Limits and logs**: per-student limit independent between students; log line has exactly hashed user, tool, outcome, duration and none of: name, email, answer, token, code, result id.
- **Deletion**: `delete-student` and retention remove connections and codes; expired codes pruned.
- **UI**: account section in four states; button for declared/undeclared/in-progress/finished and clipboard-refused; the prompt contains no answer, marks or feedback.
- **Guards**: `tests/auth/route-guard.test.ts` allowlist extended; `tests/auth/middleware.test.ts` public/look-alike paths; a test enumerates registered tools and fails if one bypasses `withStudent`.

## Risks (also in research)

| ID | Risk | Mitigation |
|---|---|---|
| A | Phone voice mode may not use custom connectors, or may need a paid plan (**unverified**, R13) | Go/no-go spike first; the spec already assumes a suitable plan |
| B | SDK v2 handler shape in a Next route and `authInfo` into tools are unverified (R1) | Spike; fall back to `mcp-handler` 2.x |
| C | Claude may move from DCR to CIMD (R6) | Additive CIMD endpoint later, same pinned redirects |
| D | Strict refresh reuse detection can force a reconnect after a lost response (R5) | Accepted; add a grace window only if it happens |
| E | In-progress `rewrite`/`paragraph` and withheld model sentences are judgement calls (R8) | Flagged for the user; rules live in one module |
| F | No on/off switch (clarified); a bad release cannot be switched off | Deploy rollback; teacher can clear declarations; Disconnect |
| G | Origin comes from request headers (R14) | Vercel sets them; pinned in a test |
| H | Chat link behaviour on phones unverified (R12) | Copy-first design; device check in quickstart |

## Complexity Tracking

| Item | Why it is needed | Simpler alternative rejected because |
|---|---|---|
| `@modelcontextprotocol/server` | The protocol (JSON-RPC, tool listing, protocol eras, Streamable HTTP) is what Claude speaks; the official package is the maintained implementation. Node ≥ 20; deps `zod`, `@opentelemetry/api` (API only), `@modelcontextprotocol/core`. | Hand-written JSON-RPC: more code, and protocol revisions are exactly what an SDK absorbs. |
| `zod` ^4.2 | Required by the SDK for tool input schemas (it is its own dependency and we import it for our schemas). | None: the SDK needs it either way. |
| Hand-written OAuth routes | Five small endpoints reusing Auth.js sign-in, our consent text and our declaration check. | A library or hosted provider (R3, R4): more code or a second, off-region consent and revocation surface. |
| Two tables | Connections must be revocable at once; codes must be single use. | Stateless refresh tokens: cannot be revoked at once, which FR-007 and FR-003 need. |
