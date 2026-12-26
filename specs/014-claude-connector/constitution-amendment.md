# Proposed constitution amendment: 2.19.0 → 2.20.0 (MINOR)

**Status**: Proposed. `.specify/memory/constitution.md` is **not** edited by `/speckit-plan`. Task T001 applies this text, with the Sync Impact Report, before any code. The constitution overrides the spec and plan, so if you change the wording here, change the plan to match.

**Why it is needed**: three things in this feature are not allowed today.

1. A response channel other than the signed-in browser carries student results (Principle I).
2. Routes that are not protected by the Google session, and new per-student stored items (Principle II).
3. Student results leave the app, at the student's own request, to a third party (Principle II).

Nothing here weakens a protection. Every new rule only adds a limit.

## Principle I: The Answer Key Never Reaches the Browser

Add after the "Other routes MAY take from the client only resource identifiers…" bullet:

> - [DECISION] The Claude connector (spec 014) is a second way student results leave the server, to the student's own Claude account instead of their browser. It MUST return only what the same student-visible rules show that student in the app for that result at that moment, built by one server-only module that the attempt page also uses (`lib/student-view/`), and reading key material only through the functions `lib/grading.server.ts` already exports (`essayModelEssay`, `englishEssayModelEssay`, `unseenDiscussion`, `comparativeDiscussion`, `getOptionExplanation`, `essayPublicView`, `englishEssayPublicView`). It MUST NOT return marking notes, rubric text, the school's criteria, per-question concept tags, the prescribed text held for quote checking, the marker's prompts, or model material before the app would show it. Its tools take only resource identifiers the server re-checks against the student the access token belongs to (`attempt_id`, `question_number`, `unit_id`, a paging cursor); they MUST NOT take a user id, marks or an answer, and every tool is read-only.

## Principle II: Signed-In Students, Minimal Personal Data

1. Replace the first bullet's exception list:

> - Every page and API route, except the sign-in page, the auth callback, the scheduled retention endpoint **and the connector routes below**, MUST require a signed-in Google account…
>
> - [DECISION] The connector routes (spec 014) are `/api/mcp`, `/api/oauth/token`, `/api/oauth/register`, `/api/oauth/revoke` and `/.well-known/oauth-protected-resource` and `/.well-known/oauth-authorization-server`. They are public at the edge (middleware) and do their own checking. `/api/mcp` MUST require a valid, unexpired access token bound to a connection that still exists, and on **every tool call** MUST read the 18+ declaration from the database (`hasDeclaredAdult`), failing closed. The token, register and revoke routes MUST return no student data and issue nothing without a valid single-use code or refresh token. The approval page (`/oauth/authorize`) and its consent route (`/api/oauth/consent`) stay behind the Google session and are NOT public. A new route that is public MUST be added to the reviewed allowlist in `tests/auth/route-guard.test.ts` with its own authentication test.

2. Add to the "server MAY store only" list:

> - per Claude connection (spec 014, the `connector_connections` table): the student's id, an opaque client identifier, the SHA-256 hash of the current refresh token and of the one before it (for reuse detection), and the times created and last rotated; never a raw token. Deleted with the student, and by the student's "Disconnect Claude". It is not student activity for retention.
> - per pending authorisation (the `connector_codes` table): the SHA-256 hash of a single-use code, the student's id, the client identifier, the redirect address, the PKCE challenge and an expiry 60 seconds ahead. Deleted when used, when expired, and with the student.

   Client registrations are **not** stored: a registered client's identifier is a signed, self-describing value (see research R6), so nothing is written by an unauthenticated caller. Access tokens are signed and stateless. Connector rate-limit counters follow the existing rate-limit rule below.

3. Add a new bullet after the declaration rules:

> - [DECISION] Results reach Claude only when a student with a current 18+ declaration approves access on a consent screen that says what Claude can read, that results sent leave the app and stay in the student's Claude chat history outside the 2-year deletion, and that they can disconnect at any time. The student's own Claude plan runs the chat; no app-paid model is called. The sign-in page's "What we keep" notice MUST say so. Disconnecting, withdrawing the declaration, a teacher clearing it, or deleting the student each stop access at once. What Claude has already received cannot be deleted by the app.
> - Connector observability MAY log only a hashed student id, the tool name, the outcome and the duration. It MUST NOT log answer text, feedback, names, emails, token values or codes.

4. Update "Minimal observability metrics (hashed userId, questionId, outcome, duration_ms, model)" to add `tool`.

## Principle VII: Cost and Abuse Controls on Paid Paths

Add:

> - [DECISION] The connector (spec 014) calls no app-paid model, so it does not use `LLM_DAILY_CAP` or the concept cap. It MUST be rate-limited per student (`CONNECTOR_RATE_LIMIT`, per minute, default 60) through `lib/ratelimit.server.ts`, and its public OAuth routes per IP (`OAUTH_IP_RATE_LIMIT`, per minute, default 30). It reads no new secret: access tokens and client identifiers are signed with keys derived from `AUTH_SECRET` with their own HKDF labels, so a session or any other token cannot stand in for them.

## Principle VIII: Simplicity

Replace the runtime dependency list sentence with:

> Runtime dependencies are `next`, `react`, `react-dom`, `katex`, the two Upstash packages, Neon Postgres, Auth.js, `@resvg/resvg-js` (server-side only), and, for the Claude connector (spec 014), `@modelcontextprotocol/server` and `zod`. The MCP server package speaks the protocol the connector must speak; `zod` is its schema library (a required dependency of that package). No OAuth library, hosted identity provider, Express, Hono or Redis session is added.

## Quality Gates

Add: "Every connector tool request refuses a student who has not declared, has withdrawn, has been cleared by the teacher, or cannot be checked because the database is down; no connector response contains marking notes, rubric text, criteria, concept tags or the prescribed text; and the public connector routes are on the route-guard allowlist with a test that each authenticates itself."

## Sync Impact Report (to prepend)

- Version change: 2.19.0 → 2.20.0 (MINOR: new guidance and stored items for the Claude connector, spec 014; nothing removed or weakened).
- Modified principles: I (a second, token-protected way out for student-visible results), II (public-at-the-edge connector routes, two new stored tables, results sent to Claude on the student's approval, connector log fields), VII (connector rate limits, no paid model), VIII (two dependencies), Quality Gates.
- Templates: `.specify/templates/plan-template.md` Constitution Check rows need no change.
- Follow-up: README "Before launch" consent paragraph and sign-in notice (tasks).
