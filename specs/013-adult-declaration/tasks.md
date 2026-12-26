---
description: "Task list for spec 013: 18+ Declaration"
---

# Tasks: 18+ Declaration

**Input**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md),
[contracts/adult-declaration.md](contracts/adult-declaration.md), [quickstart.md](quickstart.md).

**Tests**: requested (spec FR-028, plan Test plan). Write each test first and see it fail. Anything touching the database uses PGlite through `tests/helpers/env.ts` / `tests/helpers/db.ts`.

## Rules for whoever runs these

- Shell: Git Bash only (see `CLAUDE.md`: full path `C:\Program Files\Git\bin\bash.exe`, single-quoted payloads, no inner double quotes). Scratch files go in `.cline/` as `tmp-<purpose>.<ext>` and are deleted afterwards.
- **Never commit.** Leave all changes uncommitted. No new dependency, no new env var.
- Do not use `getUser` to feed the page or the browser; the new code selects the one column (research, facts).
- Do not touch `docs/teacher-queries.sql`.
- **Ship together:** the account page (US1), the header link and the sign-in notice (US5) go out in the same deploy. Do not leave the notice for later.
- Tasks marked **(MAINTAINER)** are the user's: an agent stops and asks, and does not tick them.

## Format: `[ID] [P?] [Story] Description`

**[P]** = different files and no dependency on an unfinished task in the same phase.

---

## Phase 1: Setup

- [X] T001 Baseline: through Git Bash run `npm run validate`, `npx tsc --noEmit`, `npm run lint` and `npm test` and note any failure that already exists, so later failures are known to be new.

---

## Phase 2: Foundational (blocks every story)

**Purpose**: the column, its migration, the shared helper, and the query module.

- [X] T002 In `lib/db/schema.ts` add `adultDeclaredAt: ts("adult_declared_at")` to `users` (nullable, no default), after `lastAnswerAt`.
- [X] T003 Generate the migration with `npx drizzle-kit generate --name adult_declaration` (through Git Bash). Check `drizzle/0011_adult_declaration.sql` is exactly `ALTER TABLE "users" ADD COLUMN "adult_declared_at" timestamp with time zone;` with no default and no back-fill, and that `drizzle/meta/_journal.json` and `0011_snapshot.json` were added. Also confirm the `when` value of the new 0011 entry in `drizzle/meta/_journal.json` is greater than 0010's (`1795407101096`); Drizzle skips a migration that is not later than the last applied one. Do not edit earlier migrations. (depends on T002)
- [X] T004 [P] In `tests/helpers/db.ts` add `createTestDbThrough(lastTag: string)`: copy `drizzle/` to an OS temp folder keeping only the journal entries and SQL files up to `lastTag`, migrate a PGlite database with it, and return the `TestDb` plus `migrateRest()` that runs Drizzle's migrator on the real `drizzle/` folder (research 6). Delete the temp folder in `close()`.
- [X] T005 [P] In `tests/db/schema.test.ts` add `"adult_declared_at"` to the expected `users` column list, and nothing else (FR-028). (depends on T003)
- [X] T006 Add `tests/db/adult-declaration-migration.test.ts`: with `createTestDbThrough("0010_english_essay")` insert a student with raw SQL, run `migrateRest()`, assert the column exists, is nullable, has no default, and is null for the student that existed before (FR-003, SC-005). (depends on T003, T004)
- [X] T007 Create `lib/db/queries/adultDeclaration.server.ts` (`import "server-only"`): `declareAdult(db, userId)` (`update users set adult_declared_at = now() where id = userId and adult_declared_at is null`), `withdrawAdult(db, userId)` (set null where id), `adultDeclaredAt(db, userId): Promise<Date | null>` (selects only that column), and `loadAdultDeclaration(userId)` built on `load()` from `history.server.ts`, returning `Loaded<Date | null>`. Every function takes the session user's id, never a client value. Follow `unitArchives.server.ts`. (depends on T002)

**Checkpoint**: the column exists in test and migrated databases and the query functions compile.

---

## Phase 3: User Story 1 - Declare I am 18 or over (Priority: P1) 🎯 MVP

**Goal**: a student taps their name, opens `/account`, confirms, and sees the Sydney date.

**Independent Test**: sign in as an undeclared student, open `/account` from the header, confirm, reload; the date shows and survives.

### Tests for User Story 1

- [X] T008 [P] [US1] Add `tests/db/adult-declaration.test.ts` (declare half): `declareAdult` sets the time on a null row; a second call keeps the original date; two calls at once (`Promise.all`) leave one date; another student's row is never changed; `adultDeclaredAt` and `loadAdultDeclaration` return the date or null, and `loadAdultDeclaration` reports `unavailable` when the database is down (use `env.databaseDown()`).
- [X] T009 [P] [US1] Add `tests/api/adult-declaration.test.ts` (POST half), modelled on `tests/api/unit-archive.test.ts`: 401 signed out; 200 `{ ok: true }` and the row set; repeat keeps the date; a user id, date or other data in the request body has no effect (send a body naming another student and a past date); 503 with the database down; another student's row untouched.
- [X] T010 [P] [US1] Add `tests/client/adult-declaration-button.test.tsx` (jsdom, modelled on `archive-button.test.tsx`): not-declared state shows the FR-008 text and "I confirm I am 18 or over"; click sends `POST` with no body then calls `router.refresh()`; pending shows "Saving…" and a second click sends no second request; a 503 or a thrown fetch shows an alert, still calls `router.refresh()`, and the alert stays when the props then change to declared (the write had landed) and the label becomes "Remove my confirmation"; the next click clears the message.
- [X] T011 [P] [US1] Add `tests/client/account-page.test.tsx`: the page renders name and email read-only and the section heading "Features for students 18 and over"; not declared shows the FR-008 text; declared shows "You confirmed you are 18 or over on 26 December 2026." for a known timestamp (Sydney date, including a time near midnight UTC that falls on the next Sydney day); database unavailable and a degraded session both show the unavailable notice with no button and neither state text.
- [X] T012 [P] [US1] Extend `tests/client/user-menu.test.tsx`: the name is inside a link to `/account` (`.user-menu-id` is the anchor), its accessible name is `"<name>, account"` (`"<email>, account"` when the name is empty), it keeps the email as `title`, the progress link and Sign out are unchanged, and no extra header item was added.

### Implementation for User Story 1

- [X] T013 [P] [US1] In `lib/format.ts` add `formatDate(date)` (en-AU, `Australia/Sydney`, day numeric, month long, year numeric, e.g. "26 December 2026") and `ADULT_SETTING_UNAVAILABLE = "This setting cannot be shown right now. Please try again in a few minutes."`. Do not reuse or edit `HISTORY_UNAVAILABLE`.
- [X] T014 [US1] Create `app/api/account/adult-declaration/route.ts` (`runtime = "nodejs"`) with `POST`: `authenticate()`, then `dbCall((db) => declareAdult(db, auth.user.id))`, return `{ ok: true }`, map `DbUnavailableError` to the 503 `temporarily_unavailable` response, rethrow anything else. Never read the request body or query. (depends on T007; makes T009 pass)
- [X] T015 [US1] Create `components/AdultDeclarationButton.tsx` (client) per research 2 and 5: props `declaredOn: string | null`; renders the FR-008 or FR-009 text in a `role="status"` region and one `<button>` in a stable position; `useTransition`, `fetch` with `POST` (not declared) or `DELETE` (declared) and no body; pending label "Saving…" or "Removing…" with `aria-busy`, `aria-disabled` and a ref guard against double taps; on any failure set an error message (`role="alert"`, "Sorry, that did not save. Please try again.") and still call `router.refresh()`; clear the message on the next click. (makes T010 pass)
- [X] T016 [US1] Create `app/account/page.tsx`: `requirePageUser()`, `Shell backHref="/"`, `h1` "Account", the student's name and email, the section "Features for students 18 and over"; skip the database read when `degraded`; otherwise `loadAdultDeclaration(user.id)`; `unavailable` or degraded renders `ADULT_SETTING_UNAVAILABLE` in `div.notice role="status"` with no button; `ok` renders `AdultDeclarationButton` with `declaredOn` formatted on the server by `formatDate` (null when not declared). Never pass a `Date` or a user row to the client. Add the small `.account-*` CSS it needs to `app/globals.css`, using existing tokens. (depends on T007, T013, T015; makes T011 pass)
- [X] T017 [US1] In `components/UserMenu.tsx` change `span.user-menu-id` into `<Link href="/account" className="user-menu-id" title={email} aria-label={`${name || email}, account`}>` keeping `span.user-menu-name` inside. In `app/globals.css` give `.user-menu-id` `min-height: 30px`, centred content, no horizontal padding, white text, no underline, an underline on hover, and `:focus-visible { outline: 2px solid #fff; outline-offset: 2px; border-radius: var(--rd-r-md); }`. Leave the 72px name limit and every other header rule alone. (makes T012 pass)

**Checkpoint**: a student can declare from the header link and see the Sydney date; US1 works on its own.

---

## Phase 4: User Story 2 - Remove my declaration (Priority: P1)

**Goal**: removal is immediate, idempotent and always available.

**Independent Test**: declare, remove, and see the not-declared state and a "no" from the next check.

### Tests for User Story 2

- [X] T018 [P] [US2] Extend `tests/db/adult-declaration.test.ts` (remove half): `withdrawAdult` sets the field back to null; removing when null changes nothing; declare after removal records a new, later date; another student's row is untouched.
- [X] T019 [P] [US2] Extend `tests/api/adult-declaration.test.ts` (DELETE half): 401 signed out; 200 and the row null; repeat removal 200 with nothing changed; declare, remove, declare again (new date); body ignored; 503 with the database down; another student's row untouched.
- [X] T020 [P] [US2] Extend `tests/client/adult-declaration-button.test.tsx`: declared state shows "You confirmed you are 18 or over on <date>." and "Remove my confirmation"; click sends `DELETE` with no body and no confirmation step; pending reads "Removing…"; a failed removal shows the alert and refreshes.

### Implementation for User Story 2

- [X] T021 [US2] Add `DELETE` to `app/api/account/adult-declaration/route.ts` (same guard, 503 mapping and rethrow, calling `withdrawAdult`). (depends on T014; makes T019 pass)
- [X] T022 [US2] Run `tests/client/adult-declaration-button.test.tsx` (T020's removal cases) and fix any failure in `components/AdultDeclarationButton.tsx` (the component already holds both states from T015). Keep one `<button>` element in the same position for both states so keyboard focus stays on it.

**Checkpoint**: declare and remove both work, repeatedly, from the page and the route.

---

## Phase 5: User Story 3 - Later features can rely on the declaration (Priority: P1)

**Goal**: one server-only check that says yes only for a current declaration, read fresh every time.

**Independent Test**: run the check for never declared, declared, removed and database down.

### Tests for User Story 3

- [X] T023 [P] [US3] Add `tests/db/adult-declaration-check.test.ts` for `hasDeclaredAdult`: false for a student with no declaration; true for a current declaration; false after removal; false when the database is down (`env.databaseDown()`); false for an unknown user id and for an invalid id; false for a non-outage error (`env.state.genericError = true`) with a `console.error` that contains no student data; the **session-before-removal case**: keep `env.signedInAs(...)` valid, declare, remove through the route, and the check still returns false; after a re-declare it returns true again (every call reads the database; no caching).

### Implementation for User Story 3

- [X] T024 [US3] Create `lib/adult-declaration.server.ts` (`import "server-only"`) exporting `hasDeclaredAdult(userId: string): Promise<boolean>` per research 3: `dbCall` with the standard timeout, `adultDeclaredAt`, return `value !== null`; return false on `DbUnavailableError`; return false on any other error after `console.error` of the error name and message only. No `cache()`, no session claim, no module-level memo. Add a doc comment that nothing calls it yet and that later features MUST call it on each request. (depends on T007; makes T023 pass)

**Checkpoint**: the check is safe by construction and covered.

---

## Phase 6: User Story 4 - Everyone else sees almost no change (Priority: P2)

**Goal**: nothing else in the app changes; the field survives sign-in, is not activity, and goes with the student.

**Independent Test**: sign in again, delete a student, run retention; none of it behaves differently.

### Tests for User Story 4

- [X] T025 [US4] In `tests/db/adult-declaration-lifecycle.test.ts` (the file T026 creates; do the two together, one file so no `[P]`) add: signing in again with `upsertUserOnSignIn` leaves a declared student's `adult_declared_at` unchanged, and a never-declared student stays null (FR-006).
- [X] T026 [US4] Create `tests/db/adult-declaration-lifecycle.test.ts`: declaring and removing change none of `created_at`, `last_sign_in_at` or `last_answer_at` (FR-005); `runRetention` still deletes a student 2 years and a second inactive whether declared or not, and keeps one that is not yet due even though they declared recently; `deleteUsersByEmail` removes a declared student and a later `upsertUserOnSignIn` with the same Google subject creates a fresh row that is null (FR-004).
- [X] T027 [US4] Confirm no banner, pop-up, prompt or email exists: grep `app/` and `components/` to confirm the only new pieces are the account page, the button, the route and the header link, and that `Shell`, `app/page.tsx` and the quiz pages are unchanged. No code change is expected. Report the result in the T033 summary.

**Checkpoint**: students who never open `/account` notice only a link.

---

## Phase 7: User Story 5 - Clearer sign-in notice and teacher handling (Priority: P2)

**Goal**: the notice is true before students can declare; the teacher can clear a false declaration.

**Independent Test**: read the sign-in page and README, and run the README statement against a test database.

### Tests for User Story 5

- [X] T028 [P] [US5] Add `tests/auth/signin-notice.test.tsx` (or extend an existing sign-in test): the "What we keep" list contains the FR-024 line verbatim and the FR-025 photo line, and still contains "It is stored in Australia (Sydney) and is not shared." unchanged. If the page cannot render under jsdom without mocks, assert on the page source text instead.
- [X] T029 [P] [US5] Add `tests/db/adult-declaration-teacher.test.ts`: extract the `update users set adult_declared_at = null where lower(email) = lower('student@example.com');` statement from the README's "For the teacher" section (regex on the fenced or inline code), run it as written against PGlite with three declared students (the target in mixed letter case, another with a different email, and one whose email only partly matches), and assert only the target is cleared; the cleared student can declare again. Also assert `docs/teacher-queries.sql` does not mention `adult_declared_at`.

### Implementation for User Story 5

- [X] T030 [US5] In `app/signin/page.tsx` add to the "What we keep" list (research 7): after the quiz-results line, `If you choose to confirm you are 18 or over, the date you confirmed it.`; after the AI-marking line, `A photo of an answer is sent to an AI provider to be read. The provider may use it for training. We do not keep the photo, so keep personal information out of your photos.` Leave every existing line, including "is not shared", unchanged. (makes T028 pass)
- [X] T031 [US5] In `README.md`: add to "For the teacher" a bullet that clears a student's 18+ confirmation with the exact statement from FR-022 in a code block, noting the student can declare again and that it is deliberately not in `docs/teacher-queries.sql`; add the declaration date to the "Before launch" school consent paragraph; add a short item on the account page and the declaration to "Sign-in and saved results". (makes T029 pass)

**Checkpoint**: notice, README and teacher path are done, and can ship with T016 and T017.

---

## Phase 8: Polish & Cross-Cutting Concerns

- [X] T032 Constitution and gate checks by reading the diff: only the session user's own row is written; no code reads the declaration from the session token; no code passes `getUser` output to the browser; no new dependency, env var or personal-data field; the new route is found by `tests/auth/route-guard.test.ts` and guarded.
- [X] T033 Through Git Bash run the full chain: `npm run validate`, `npx tsc --noEmit`, `npm run lint`, `npm test`, `npm run build`. Fix anything new compared with T001. Then `git diff --stat docs/teacher-queries.sql` must print nothing, and `git status --short` shows the changes uncommitted.
- [ ] T034 Work through `quickstart.md` locally with the dev login at 360px, on the home page and on a page with a back button: header fit with no horizontal scroll, declare in two taps, reload, sign out and in, remove, declare again, teacher statement, database stopped, failed save, sign-in notice. If the header overflows at 360px, drop `.user-menu-name` `max-width` to 64px at 480px and below and re-check.
- [ ] T035 **(MAINTAINER)** Repeat the header and declare/remove steps of `quickstart.md` on a real phone, then ship the page, the header link and the notice in one deploy and commit.

---

## Dependencies & Execution Order

- **Phase 1** → **Phase 2** (blocks everything). Inside Phase 2: T002 → T003 → (T005, T006); T004 is independent of the column; T007 needs T002.
- **US1 (P1, MVP)**, **US2 (P1)** and **US3 (P1)** all depend on Phase 2. US2's T021 depends on US1's T014 (same route file); US2's T022 depends on T015. US3 is independent of US1 and US2 apart from T007, except that T023's removal-through-the-route step needs T014 and T021.
- **US4** tests need only Phase 2 and can run any time after it.
- **US5** is independent of the other stories in code, but ships with US1.
- **Polish** last.

### Parallel opportunities

- After T002/T003: T004, T005 and T007 in parallel.
- US1 tests T008–T012 in parallel (different files); then T013 alongside T014 and T015; T016 after T013 and T015; T017 alone.
- US2 tests T018–T020 in parallel (they extend files US1 created, so run after T008–T010).
- T023, T025 and T026 (one file, done together), T028 and T029 touch separate files and run in parallel with each other.

## Implementation Strategy

**MVP**: Phase 2 plus US1 (and US2's DELETE, because a student must be able to remove what they set). Do not release it without US5's notice (T030) and the README teacher statement (T031).

**Incremental**: Phase 2 → US1 → US2 → US3 → US4 → US5 → Polish, running the story's tests after each, then the full chain once at the end. Stop at any checkpoint to validate that story on its own.

## Notes

- Changes are left uncommitted (user does commits).
- `getUser` is not used for the page; `adultDeclaredAt` selects one column.
- The "two requests at once" test proves the single atomic statement; PGlite runs one statement at a time and does not exercise Postgres row locking.
- The 360px fit is checked by hand (T034); no browser test tool is added.
