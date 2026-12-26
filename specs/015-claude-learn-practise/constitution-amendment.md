# Proposed constitution amendment: 2.20.0 → 2.21.0 (MINOR)

**Status**: Proposed, **awaiting approval**. `.specify/memory/constitution.md` is **not** edited by `/speckit-plan`. Task T001 applies this text, with the Sync Impact Report, before any code. The constitution overrides the spec and plan, so if you change the wording here, change the plan to match.

**Why it is needed**: three things in this feature are not allowed, or not clearly allowed, today.

1. The connector's tools may take only `attempt_id`, `question_number`, `unit_id` and a paging cursor (Principle I). The new concept lookup needs a `concept_id`.
2. The connector may return "per-question concept tags" never (Principle I), and the Quality Gates say "concept tags". The concept lookup and the "Things I need to know" list return **concepts** (a name, a description, an approved summary). The wording must say plainly that this is allowed and that the link between a question and a concept stays forbidden.
3. A new session-protected browser route (`POST /api/account/claude-chat`) takes an optional attempt id. With one (from a finish screen) it returns the learning prompt and links; without one (the connection re-check the buttons make) it returns only whether Claude is connected. It is not a connector route and returns no answer-key material, but it is a new way a browser asks about an attempt, so the amendment names it.
4. A student's new approval now **replaces** their earlier connections (so adding the connector again leaves no stale connection). The stored-items bullet says when a connection is deleted, so that list needs one clause.

Nothing here weakens a protection. Every change either adds an allowed identifier with its limits, or tightens a rule.

I read Principles I to IX and the Quality Gates for wording this feature changes, and again after the spec changed (prompts that tell Claude what to do without the connector, the connection re-check, "Add to Claude" when already connected, a new approval replacing earlier connections). Those changes needed only the two clauses marked above. Principles III, IV, V, VI and IX need no change (no content ids change, no new content, no change to marking, no teacher route). Principle II's stored-items list gains no new item because **nothing new is stored**; only the connection bullet's deletion clause changes (item 4 under Principle II).

## Principle I: The Answer Key Never Reaches the Browser

Replace the Claude connector `[DECISION]` bullet (added in 2.20.0) with the version below. Added or changed text is in **bold**.

> - [DECISION] The Claude connector (spec 014, extended by spec 015) is a second way student results leave the server, to the student's own Claude account instead of their browser. It MUST return only what the same student-visible rules show that student in the app for that result or concept at that moment, built by one server-only module that the attempt page and the unit page also use (`lib/student-view/`), and reading key material only through the functions `lib/grading.server.ts` already exports (`essayModelEssay`, `englishEssayModelEssay`, `unseenDiscussion`, `comparativeDiscussion`, `getOptionExplanation`, `essayPublicView`, `englishEssayPublicView`). It MUST NOT return marking notes, rubric text, the school's criteria, **which questions carry which concept (the per-question concept tags, in any form: a question listed under a concept, a concept listed under a question, or the student's past misses grouped by concept)**, the prescribed text held for quote checking, the marker's prompts, or model material before the app would show it. Its tools take only resource identifiers the server re-checks against the student the access token belongs to (`attempt_id`, `question_number`, `unit_id`, **`concept_id`**, a paging cursor); they MUST NOT take a user id, marks or an answer, and every tool is read-only.
> - **[DECISION] The connector's concept lookup (spec 015) MAY return, for a concept on the student's current list to review: its name and description, its unit, the approved summary bullets, the line the unit page shows on what was missing, the correct answers still needed and the date last missed. A summary MUST come only through `loadApprovedContent` (a live, approved version; never pending, failed or replaced). A concept that is cleared, never listed, removed or unknown MUST all get one identical reply, so the reply cannot show that the student once missed it. The lookup MUST NOT start the preparation of a summary or picture, and MUST NOT call any model.**
> - **[DECISION] The "Chat with Claude" and "Learn with Claude" buttons (spec 014, extended by spec 015) build a short learning prompt from public content only (a unit title, a date, a concept's name, and the ids `result_id`, `unit_id`, `concept_id`). The prompt MUST NOT contain an answer, mark, feedback, name or email. The check route (`POST /api/account/claude-chat`) takes only an optional `attemptId`, MUST require a signed-in session, MUST verify that the attempt belongs to the session user (a malformed, unknown and foreign id get the same reply), and MUST return nothing but a readiness or connection state, the prompt and the links. A prompt MUST name the connector by one shared constant and MUST tell Claude what to do if it cannot use the connector (say so, tell the student to switch it on or add it from the Account page, and not guess).**

## Principle II: Signed-In Students, Minimal Personal Data

1. In the bullet on results reaching Claude (added in 2.20.0), change the first sentence:

> - [DECISION] Results **and concept progress** reach Claude only when a student with a current 18+ declaration approves access on a consent screen that says what Claude can read…

   and add at the end of that bullet: "**Learning chats (spec 015) store nothing in the app: the learning prompt, a concept view and a practice question are built or made on the fly and are never saved, and nothing said in a Claude chat clears a concept or changes a mark.**"

2. The sign-in page's "What we keep" notice and the consent screen currently say "the results you ask Claude about". Change both to "the results **and concept progress** you ask Claude about" (a follow-up task, not a constitution edit).

3. No new row is added to the stored-items list. The connector log fields (hashed student id, `tool`, outcome, duration) are unchanged; the new tool is logged by name only.

4. In the `connector_connections` stored-items bullet, change "Deleted with the student, and by the student's \"Disconnect Claude\"." to: "Deleted with the student, by the student's \"Disconnect Claude\", and **when the student approves access again (the new connection replaces their earlier ones, so a connector removed in Claude leaves no stale row)**." The earlier "up to five" cap was a spec 014 design rule, not in the constitution, so nothing else changes there.

## Principle VII: Cost and Abuse Controls on Paid Paths

Extend the connector `[DECISION]` bullet (added in 2.20.0):

> … It reads no new secret: access tokens and client identifiers are signed with keys derived from `AUTH_SECRET` with their own HKDF labels, so a session or any other token cannot stand in for them. **A connector request, including a concept lookup, MUST NOT start concept-content generation or any other paid model call. The finish-screen route is a plain database read with no model call, and is not counted against any AI cap.**

## Principle VIII: Simplicity

No change. No dependency, environment variable or table is added.

## Quality Gates

Replace the connector line (added in 2.20.0) with the following. Changes are in **bold**.

> - every connector tool request refuses a student who has not declared, has withdrawn, has been cleared by the teacher, or cannot be checked because the database is down; no connector response contains marking notes, rubric text, criteria, **which questions carry which concept, the student's past misses grouped by concept, an unapproved concept summary** or the prescribed text; **a concept lookup starts no model call and writes nothing**; and the public connector routes are on the route-guard allowlist with a test that each authenticates itself;

## Sync Impact Report (to prepend)

- Version change: 2.20.0 → 2.21.0 (MINOR: one more allowed connector identifier, `concept_id`, with a concept-lookup rule; the question-to-concept ban stated precisely; a named finish-screen route; nothing removed or weakened).
- Modified principles: I (connector bullet: `concept_id`, precise concept-tag ban; concept lookup bullet; learning-prompt and check-route bullet, including the shared connector name and the fallback instruction), II (results **and concept progress**; nothing stored for learning chats; a new approval replaces earlier connections), VII (no generation or paid call from a connector request), Quality Gates (connector gate).
- Templates: `.specify/templates/plan-template.md` Constitution Check rows need no change.
- Follow-up: the sign-in "What we keep" notice and the consent screen wording ("results and concept progress"); the README connector section.
