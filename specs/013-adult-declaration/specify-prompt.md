# Spec Kit prompts for spec 013

Run these two in order, each as its own message. The constitution comes first because Principle II
currently forbids the new field, so a plan made before the amendment would fail its Constitution Check.

## 1. `/speckit-constitution`

```text
/speckit-constitution Amend the constitution from 2.18.0 to 2.19.0 (MINOR) for spec 013, the 18+ declaration. Change only the following, and add a Sync Impact Report entry in the existing style.

Principle II:
- In "The server MAY store only", extend the per-student item with: when the student declared they are 18 or over, if they have (never their age or date of birth); it is set only by the student, and cleared by the student or by the teacher in the database.
- In the same list, add the units each student has archived off the home page, and when. This is already stored (the unit_archives table) but was never listed.
- Replace "No new per-student fields." with "No per-student fields beyond this list." Keep the rest of that bullet (the derived concept counts) unchanged.
- Replace "Students are minors." with: "Most students are minors, and every student MUST be treated as one unless they have a current 18+ declaration. A declaration only unlocks features marked 18+; it does not replace school approval / consent or reduce any other protection." Keep the sentence that requires school approval / consent before production launch.
- Add: the declaration is self-declared and unverified. Code that depends on it MUST read it from the database on each request, never from the session token, and MUST treat a missing value or an unavailable database as not declared.

Principle IX rationale: "the results table holds minors' data" becomes "the results table holds students' data, most of them minors".

Quality Gates, tests that must ship: add that the 18+ check refuses a student who has not declared, has withdrawn, or cannot be checked because the database is down.
```

## 2. `/speckit-specify`

The first line makes Spec Kit write `spec.md` into this folder instead of creating a new one.

```text
/speckit-specify SPECIFY_FEATURE_DIRECTORY=specs/013-adult-declaration

18+ declaration: a setting that lets a signed-in student declare that they are 18 or over, and remove that declaration. Why: a later feature, a Claude connector, will let students voice-chat with Claude about their quiz answers from their own Claude account, and Claude accounts require users to be 18 or over. This feature is only the declaration. It is visible to students as soon as it ships, before the connector exists, so students who are 18 can set it now.

Scope:
- In: the stored declaration, an account page to set and remove it, a link to that page from the header, a reusable server-side check for later features, the sign-in notice, the README, and tests.
- Out: the connector, a "Chat with Claude" button, connector tokens, age verification, collecting an age or date of birth, any teacher or admin screen, any script for teachers, and any change to quizzes, marking or progress.

Stored data:
- One nullable timestamp, users.adult_declared_at. Null means not declared.
- The migration adds it as null for every existing student: no backfill, no default, and nobody is assumed to be 18 or over.
- No history is kept. Removing the declaration sets the field back to null.
- It is deleted with the student, by both the delete-student command and automatic retention. A deleted student who signs in again starts undeclared.
- Declaring or removing it does not count as activity for retention.

Account page (/account):
- Requires sign-in. Shows the student's name and email (from their Google account, read-only) and the "Features for students 18 and over" section.
- The student's name in the header becomes the link to this page, on every page that has the header. Add no new header item: the header is already full at 360px. The link needs an accessible name that says it opens the account page, a tappable size on a phone, and must keep the email as its hover title.
- Not declared, the section reads:
  "Some optional features we are planning will be only for students who are 18 or over. There are none yet. Quizzes, marking and your progress work the same either way."
  "Only confirm this if you have already turned 18. We save the date you confirm, not your age or date of birth. You can remove it at any time."
  Button: "I confirm I am 18 or over"
- Declared, it reads: "You confirmed you are 18 or over on <date>." with the date in Sydney time. Button: "Remove my confirmation". Removing takes effect at once, with no extra confirmation step.
- Each button shows a pending state. If a save fails, the page says so and still shows the true state.
- If the database is unavailable, the page still opens and says the setting cannot be shown right now. It must not show the student as declared or not declared.

Existing students:
- Existing and new students are treated the same: they find the setting through the header link. No banner, pop-up, one-time prompt or email. Most students cannot truthfully say yes, so prompting everyone would invite false declarations.
- A prompt at the point of use ("Chat with Claude") belongs to the connector spec.

Server behaviour:
- One route: POST /api/account/adult-declaration declares and DELETE removes. Neither takes anything from the client. The student comes from the session and the time from the server; any body is ignored (Principle I).
- Both are safe to repeat. Declaring again keeps the original date. Declaring after a removal records a new date.
- Signed out returns 401; database unavailable returns 503, as on the other routes.
- Signing in never changes the field.
- One server-only check answers "has this student declared they are 18 or over?" for later features. It reads the database each time, never the session token (sessions last 30 days, so a copy there could outlive a removal). Null, removed or database unavailable all mean no. Nothing calls it yet apart from its tests.

Teacher access:
- Students set it themselves. A teacher cannot set it in the app, and no screen shows it to a teacher.
- If the teacher knows a declaration is false, they clear it directly in the Neon SQL Editor. Nothing is built for this. The README's "For the teacher" section gives the statement:
  update users set adult_declared_at = null where lower(email) = lower('student@example.com');
  It does not go in docs/teacher-queries.sql, which is read-only by design.
- The student can declare again after a teacher clears it. This is accepted; no blocking field is stored.

Notices and consent:
- The sign-in page's "What we keep" list gains: "If you choose to confirm you are 18 or over, the date you confirmed it."
- The same list currently leaves out answer photos. Add that a photo of an answer is sent to an AI provider to be read, that the provider may use it for training, that the app does not keep the photo, and that students should keep personal information out of photos.
- The README's "Before launch" school consent paragraph gains the declaration date.
- Sending answers to Claude is a new disclosure and is left to the connector spec, including the notice's "is not shared" wording.

Tests:
- The exact-column test for the users table (tests/db/schema.test.ts) gains adult_declared_at and nothing else.
- Students who exist before the migration are null after it.
- Declare, repeat, remove, repeat the removal, and declare again behave as above, and never change another student's row.
- A user id or date sent in the request body has no effect.
- 401 signed out; 503 with the database down.
- Signing in again leaves a declaration unchanged.
- The server check says no for null, removed and database unavailable, and yes only for a current declaration.
- The account page shows the right state for declared, not declared and database unavailable. The header name links to it.
- The existing suite passes unchanged apart from tests that describe the header, the sign-in notice or the users columns.

Success:
- A student who is 18 can find the setting from any page with the header and declare in two taps.
- After removal, the very next server check says no.
- A student who never opens the account page sees no difference in the app except that their name is a link.
- npm run validate, lint, test and build pass; changes are left uncommitted.

Every decision above is settled. Use /speckit-clarify only for something this prompt does not cover.
```
