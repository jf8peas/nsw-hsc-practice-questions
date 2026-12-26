# `/speckit-plan` prompt for spec 013

Paste everything inside the block below into your agent as one message.

```text
/speckit-plan

Plan specs/013-adult-declaration. spec.md is final. Read it with .specify/memory/constitution.md (2.19.0), CLAUDE.md and README.md before writing anything. This is a small feature: keep the plan short and in proportion, with no new dependency, no new env var and no settings framework.

Produce plan.md from the template, and research.md, data-model.md, contracts/ (the one route) and quickstart.md beside it. Update the current-plan pointer in CLAUDE.md.

Starting point (read the code, do not guess): lib/db/schema.ts (users); lib/db/queries/users.server.ts; app/api/units/[unitId]/archive/route.ts, components/ArchiveButton.tsx and lib/db/queries/unitArchives.server.ts as the pattern for a POST/DELETE pair, its button and its queries; lib/api-auth.server.ts; lib/auth.server.ts and lib/session.server.ts; load() in lib/db/queries/history.server.ts; components/UserMenu.tsx, components/Shell.tsx and the .user-menu rules in app/globals.css; app/progress/page.tsx as the pattern page; app/signin/page.tsx; lib/format.ts; lib/retention.server.ts; drizzle/ and scripts/migrate.ts; tests/helpers/; tests/db/schema.test.ts, tests/api/unit-archive.test.ts, tests/client/archive-button.test.tsx, tests/client/user-menu.test.tsx and tests/auth/route-guard.test.ts.

What I found in the code that the plan must take as given (check each):
- The latest migration is 0010. vercel-build runs migrations before the build, so the old code briefly runs against the new column. A nullable column with no default is safe for that.
- upsertUserOnSignIn sets only name, email and last_sign_in_at on a repeat sign-in, so it already leaves the new field alone. It needs a test, not a change.
- Retention uses last answer, last sign-in and created only, so it needs no change. Deletion removes the whole users row, so it needs none either.
- getUser selects every users column, so it will now return the declaration. Nothing in app/, lib/ or scripts/ calls it today; do not use it to pass a whole row to the browser.
- requirePageUser returns degraded: true when the database is down, and the header name comes from the session, so /account can still show the name and email in an outage.
- ArchiveButton does nothing visible when a request fails. The spec needs an error message, so copy its shape but not that gap.
- formatWhen gives a short month and a time. The spec needs a date only, such as "26 December 2026", in Sydney time.
- HISTORY_UNAVAILABLE talks about answers being marked, so its wording is wrong for this page.

Resolve these in research.md, each with the decision, the reason and the alternatives rejected:

1. Declaring. One atomic update that sets the time only where the field is null, so a second tab or a repeat keeps the original date with no read first. The time comes from the database. Decide what the route returns; I lean to { ok: true } as the archive route does, with the page re-reading the true state.
2. A save that times out. A database timeout answers 503, but the write may still have landed. After any failure the page must show the error and re-read the saved state, not assume the old one. If that read also fails, show the unavailable state. Decide how the error message survives the refresh and the change of button.
3. The declaration check. Name, file and signature (for example hasDeclaredAdult(userId) in a server-only module). It reads the database on every call, with no React cache() and no session claim. It returns false when the database is unavailable; decide what it does with any other error, given that it must never answer yes by accident. The account page needs three states (declared with a date, not declared, unavailable), so it needs a separate loader: the check must not be used to draw the page.
4. Header link. The name inside .user-menu-id becomes a link to /account. Settle the accessible name (it should include the visible name, for example "Ada Lovelace, account"), where the email hover title sits, the tap height on a phone, a visible focus style, and that the 72px name limit at 480px and below still fits at 360px, with and without the back button. My progress and Sign out do not change.
5. Account page and button. Server page plus one small client component. The exact wording comes from FR-008 and FR-009. Show pending state, prevent double taps, announce errors to screen readers, and decide where keyboard focus goes when one button replaces the other.
6. Migration test. How to prove that students who existed before the migration are not declared: apply migrations up to 0010, insert a student, apply the new one, and check for null. Decide the simplest way to do that with the PGlite helper, which currently applies every migration at once.
7. Sign-in notice. Exact wording for the declaration line (FR-024) and the photo line (FR-025), in the plain style of the existing list. Leave the "is not shared" line alone (FR-027).

Constitution check: no amendment is needed, because 2.19.0 already covers this. Confirm against Principle I (the client sends nothing), II (only the one listed field, read per request, a missing value or outage means not declared), VI (an outage never blocks practice), VIII (no new dependency, mobile-first) and IX (only the session user's own row).

Delivery order:
1. Schema, generated migration, and the column and migration tests.
2. Queries, the declaration check, the route and their tests.
3. Account page, button and header link, with tests.
4. Sign-in notice and README: the "For the teacher" clearing statement, the "Before launch" consent paragraph, and a short line on the account page in "Sign-in and saved results".
5. Full chain (validate, tsc, lint, test, build) through Git Bash as CLAUDE.md describes. Changes left uncommitted.
The sign-in notice must ship in the same deploy as the account page, never after it.

Testing (Quality Gates), with PGlite for anything that touches the database:
- everything FR-028 lists;
- two declare requests at once keep one date;
- a failed save shows the error and then the true state, including when the write had landed;
- a session issued before a removal still gets "no" from the check;
- the README's clearing statement, run as written against a test database, clears only that student and ignores letter case in the email;
- docs/teacher-queries.sql is unchanged.

quickstart.md: run locally with the dev login, at 360px wide and on a real phone. Open /account from the header on the home page and on a page with a back button; declare; reload; sign out and in; remove; declare again. Then clear the declaration with the README statement on the local or branch database and reload. Then stop the database and confirm that /account opens without claiming either state. Then read the sign-in notice, and run the full check chain through Git Bash.
```
