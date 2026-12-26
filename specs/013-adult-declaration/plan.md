# Implementation Plan: 18+ Declaration

**Branch**: `013-adult-declaration` (name only; no branch created) | **Date**: 2026-12-26 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/013-adult-declaration/spec.md`

## Summary

A signed-in student can confirm they are 18 or over, and take that back, from a new `/account` page reached by tapping their name in the header. One nullable timestamp, `users.adult_declared_at`, holds the declaration. One route (`POST`/`DELETE /api/account/adult-declaration`) sets and clears it from the session user alone. One server-only check, `hasDeclaredAdult(userId)`, answers "yes" only from a fresh database read; nothing calls it yet. The sign-in notice and README are updated in the same deploy. Decisions are in [research.md](research.md); nothing here needs a new dependency, env var or setting framework.

## Technical Context

**Language/Version**: TypeScript, Next.js 15 (App Router, React 19)

**Primary Dependencies**: none new (Drizzle, Auth.js, Vitest, PGlite, Testing Library already in use)

**Storage**: Neon Postgres (Sydney); one nullable `timestamptz` column on `users`, no default

**Testing**: Vitest with PGlite for anything touching the database; jsdom for client components

**Target Platform**: Vercel; phones first (360px)

**Project Type**: web application (single Next.js project)

**Performance Goals**: none beyond the existing 1.5 s database timeout on request paths

**Constraints**: no new env var; the client sends nothing; an outage never blocks practice; `vercel-build` migrates before building, so the old code briefly runs on the new column (safe: nullable, no default, old code never selects `*` into the browser)

**Scale/Scope**: one column, one route, one page, one small client component, one header link, two notice edits, three README edits

## Constitution Check

*Constitution 2.19.0, which already covers this feature. No amendment needed.*

| Principle | Status | Notes |
|---|---|---|
| I. Answer key never reaches the browser | ✅ | The client sends nothing. The route reads no body; the student comes from the session and the time from the database. The browser receives only the student's own formatted date. No key material is involved. |
| II. Signed-in students, minimal personal data | ✅ | Exactly the field 2.19.0 lists (a timestamp, never an age or date of birth); set only by the student, cleared by the student or by the teacher in the database. Read from the database on every use, never from the session token; missing value or outage means not declared. Deleted with the student by the existing cascade and retention. Not counted as activity. Both routes and the page need a session. |
| III. Content is code | n/a | No content or question ids. |
| IV. Validation gates the build | ✅ | `npm run validate` unaffected. |
| V. Syllabus fidelity, original content | n/a | |
| VI. Grading fair, explainable, graceful | ✅ | No marking or practice path touches the field. `/account` opens in an outage and shows an unavailable state without claiming either state. |
| VII. Cost and abuse controls | ✅ | No paid path, no new secret. |
| VIII. Simplicity | ✅ | No dependency, no env var, no framework. Mobile-first: the header link adds no width at 360px. Existing design tokens only. |
| IX. Teacher access server-side | ✅ | The update is keyed on the session user's own id. No teacher screen is added; the teacher clears a declaration in the database console. |

**Quality gates**: build, lint and tests pass; no key leakage; the new route requires a session (the route-guard test finds it automatically); every query is scoped to the session user; no personal-data fields beyond Principle II's list; the 18+ check refuses a student who has not declared, has withdrawn, or cannot be checked because the database is down (test shipped).

*Re-checked after design (research.md, data-model.md, contracts/): still all ✅. `getUser` selects every column, so no code passes a whole user row to the browser; the new queries select the one column.*

## Project Structure

### Documentation (this feature)

```text
specs/013-adult-declaration/
├── spec.md
├── plan.md              # This file
├── research.md          # Seven decisions
├── data-model.md
├── quickstart.md
├── contracts/
│   └── adult-declaration.md
└── tasks.md             # /speckit-tasks (not created here)
```

### Source Code (repository root)

```text
lib/db/schema.ts                                 # users.adultDeclaredAt (nullable timestamptz)
drizzle/0011_adult_declaration.sql (+ meta)      # generated: ALTER TABLE users ADD COLUMN
lib/db/queries/adultDeclaration.server.ts        # declareAdult, withdrawAdult, adultDeclaredAt, loadAdultDeclaration
lib/adult-declaration.server.ts                  # hasDeclaredAdult(userId): the check for later features
app/api/account/adult-declaration/route.ts       # POST declare, DELETE remove
app/account/page.tsx                             # server page
components/AdultDeclarationButton.tsx            # one small client component
components/UserMenu.tsx                          # name becomes the /account link
app/globals.css                                  # .user-menu-id link rules, .account-* rules
lib/format.ts                                    # formatDate; ADULT_SETTING_UNAVAILABLE
app/signin/page.tsx                              # two notice lines
README.md                                        # teacher statement, consent paragraph, account line

tests/db/schema.test.ts                          # users columns gain adult_declared_at
tests/db/adult-declaration-migration.test.ts     # existing students are null after 0011
tests/db/adult-declaration.test.ts               # declare and remove queries, loader
tests/db/adult-declaration-check.test.ts         # hasDeclaredAdult
tests/db/adult-declaration-lifecycle.test.ts     # sign-in, not activity, deletion, retention
tests/db/adult-declaration-teacher.test.ts       # README clearing statement, teacher-queries.sql unchanged
tests/auth/signin-notice.test.tsx                # sign-in notice lines
tests/api/adult-declaration.test.ts              # route
tests/client/adult-declaration-button.test.tsx   # button
tests/client/account-page.test.tsx               # page states
tests/client/user-menu.test.tsx                  # link, accessible name, title
tests/helpers/db.ts                              # createTestDbThrough(tag): stop-at-a-migration helper
```

**Structure Decision**: the existing single Next.js project. New code follows the archive feature's pattern (a pure queries module taking `db`, a loader that never throws for an outage, a thin route, a small client button).

## Delivery order

1. **Schema and migration.** Add the column; generate the migration (`drizzle-kit generate --name adult_declaration`); update the exact-column test; add the migration test (research 6).
2. **Queries, check, route.** The four query functions, `hasDeclaredAdult`, the route, and their tests (FR-016 to FR-020, FR-028).
3. **Page, button, header link.** `/account`, the button, the header link and CSS, with tests. Keep the link and the page in one deploy.
4. **Notice and README.** Sign-in notice lines, the teacher statement (tested as written), the consent paragraph, the account line. **Ships in the same deploy as step 3, never after it.**
5. **Full chain** through Git Bash as CLAUDE.md describes: `npm run validate`, `npx tsc --noEmit`, `npm run lint`, `npm test`, `npm run build`. Changes left uncommitted.

## Test plan (Quality Gates)

Everything in FR-028, plus:

- two declare requests at once keep one date (the single `UPDATE ... WHERE adult_declared_at IS NULL` is atomic; PGlite serialises statements, so this proves the statement's behaviour, not Postgres row locking);
- a failed save shows the error and then the true state, including when the write had landed (button test: 503 stub, props then change to declared);
- a session issued before a removal still gets "no" from the check (the signed-in identity stays valid; the check ignores it);
- the README's clearing statement, extracted from the README and run as written, clears only that student and ignores letter case in the email;
- `docs/teacher-queries.sql` is unchanged (a test asserts it never mentions the column, and the final chain checks `git diff` on it is empty);
- deleting a student and signing in again starts undeclared; retention is unchanged.

## Complexity Tracking

No violations.
