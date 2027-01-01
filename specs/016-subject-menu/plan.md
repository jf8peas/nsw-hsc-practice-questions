# Implementation Plan: Subject menu

**Branch**: `016-subject-menu` (name only; no branch created; work is on `main`, uncommitted) | **Date**: 2027-01-01 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/016-subject-menu/spec.md`. Design: [design/v002/README.md](../../design/v002/README.md) and its mockups.

## Summary

Home stops listing units and lists the three subjects as cards; each card opens `/subject/<name>`, a page with that subject's units, the existing unit cards, and a per-subject "Show all". Every unit gets a public `subject`. Unit back arrows go to their subject.

The approach reuses what exists and adds very little:

- **One subject list** (`lib/subjects.ts`: slug and name, alphabetical) and a `subject` on every unit's `meta.ts`. The drawings are React, so they sit in a component keyed by the same slug; the compiler fails if a subject has no drawing ([research R1](research.md)).
- **Review numbers**: one loader returns the uncleared concept **ids** per unit from the existing single query and the existing `unitConceptStates` rule. A unit pill is the length of its list; a subject card is the size of the union over its unarchived units, so a skill shared by both English units counts once ([R2](research.md)).
- **Pure grouping** in `lib/subject-menu.ts` (no React, no database): card summaries and a subject page's years. It replaces `lib/home-units.ts`; "coming soon", `isEmpty` and `unitsByYear` go ([R3](research.md)).
- **Two pages**: `app/page.tsx` becomes the menu; `app/subject/[subject]/page.tsx` is new. Both load archives and review data in parallel, and each read can fail alone ([R4](research.md)).
- **No change** to quizzes, marking, archive rules or route, the header, the connector, the database, `styles/tokens.css` or `package.json`.

## Technical Context

**Language/Version**: TypeScript (strict), React 19, Next.js 15.5 App Router, Node 24 locally, Vercel

**Primary Dependencies**: unchanged. **None added.** No env var, no API route, no state library.

**Storage**: Postgres (Neon). **No schema change, no migration.** Reads only: `results` (one query, as today) and `unit_archives` (as today). Nothing new stored about a student.

**Testing**: Vitest with PGlite and the existing page-test helpers (`tests/helpers/env.ts`, `concept-fixtures.ts`). Invented units only.

**Target Platform**: web app; checked at 360, 390, 600, 601 and 1280 px.

**Project Type**: web application (single Next.js project)

**Performance Goals**: no new query and no extra round trip: home and a subject page each do the two reads they do today, in parallel.

**Constraints**: a database outage or a failed read never blocks a page and shows no error; the whole card is one link; no sideways overflow at 360 px; `styles/tokens.css` and the existing unit card look unchanged.

**Scale/Scope**: 16 units, 3 subjects, 2 pages. About 5 new files (`lib/subjects.ts`, `lib/subject-menu.ts`, `components/SubjectCard.tsx`, `components/SubjectArt.tsx`, `app/subject/[subject]/page.tsx`), 16 `meta.ts` one-liners, about a dozen test fixtures gaining a subject, and the edits listed in [research R9](research.md).

## Constitution Check

*GATE: checked against `.specify/memory/constitution.md` (version 2.21.0, the spec 015 connector amendment, approved and applied; it concerns the Claude connector and changes nothing below). Re-checked against 2.21.0 and again after design.*

| Principle | Status | Notes |
|---|---|---|
| I. Answer key never reaches the browser | ✅ | A unit's subject is public metadata like `year` and `topic`; it holds no answer and no concept-to-question link. The review step returns only concept ids the unit page already shows a student; pages are server components, so nothing new is bundled for the browser except drawings and class names. |
| II. Signed-in students, minimal personal data | ✅ | Both pages need a session. Nothing is stored or logged. The menu derives numbers from data already held (`results`, `unit_archives`); no new field, no new table. |
| III. Content is code | ✅ | Unit ids, question ids, concept ids and titles do not change; the only content edit is one `subject` line per unit. Existing unit, quiz and attempt addresses are untouched. |
| IV. Validation gates the build | ✅ | `npm run validate` gains a check: every unit has a subject that is in the subject list. It fails the build otherwise. The rule is a pure function in `lib/content-rules.ts`, called by the validate script and unit-tested in `tests/content-rules.test.ts`, like the other content rules. |
| V. Syllabus fidelity, original content | n/a | No questions or source material added. The drawings are original. |
| VI. Grading fair, explainable, graceful | ✅ | No marking change. A database outage, or either read failing alone, leaves home and every subject page working with no error ([R4](research.md)). |
| VII. Cost and abuse controls | n/a | No model call, no paid path, no new route. |
| VIII. Simplicity | ✅ | No dependency. Mobile-first CSS with the existing tokens; the one colour with no token (`#FDE047`) stays inline in a drawing and `styles/tokens.css` is not edited. |
| IX. Teacher access server-side | ✅ | No teacher route. Every read uses the session user's id; other students' results and archives are never counted. |

**Amendment**: none needed. **Claude connector**: its output does not change. It reads concept states through `unitConceptStates` and names unit fields one by one (`lib/connector/tools.server.ts`), so the new `subject` field does not appear, and `unitConceptStates` is not touched.

**Quality gates**: build, lint and test pass; no answer-key leakage; both new and changed pages require a session; every read is scoped to the session user; no new personal-data field; no renumbered id.

**Post-design re-check (2027-01-01)**: the design adds no stored item, route, dependency or environment variable. ✅

## Project Structure

### Documentation

```text
specs/016-subject-menu/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── home.md
│   └── subject-page.md
├── spec.md
└── checklists/requirements.md
```

### Source (changes)

```text
lib/subjects.ts                 NEW   ordered subject list, SubjectSlug type, exact-match lookup
lib/subject-menu.ts             NEW   pure: groupByYear, subjectUnitsView, subjectCards (replaces lib/home-units.ts)
lib/home-units.ts               DELETE
lib/types.ts                    EDIT  UnitMeta.subject: SubjectSlug
lib/content-rules.ts            EDIT  validateSubjectRule(unit) (pure)
lib/concepts/progress.ts        EDIT  conceptReviewIds (new); conceptReviewCounts becomes a thin wrapper
lib/db/queries/concepts.server.ts EDIT loadHomeReviewCounts -> loadReviewConceptIds
content/units/*/meta.ts         EDIT  16 files, one `subject` line each
content/index.ts                EDIT  remove unitsByYear and YearGroup.isEmpty
scripts/validate-content.ts     EDIT  calls validateSubjectRule for each unit
components/SubjectCard.tsx      NEW
components/SubjectArt.tsx       NEW   three inline drawings, keyed by slug
components/UnitCard.tsx         EDIT  "1 question per attempt", one helper for both "{n} questions"
app/page.tsx                    EDIT  the subject menu
app/subject/[subject]/page.tsx  NEW
app/unit/[unitId]/page.tsx      EDIT  backHref -> the unit's subject page
app/not-found.tsx, app/progress/page.tsx  EDIT  wording only
app/globals.css                 EDIT  subject-card and .subject-year rules added; .coming-soon removed (no change to .eyebrow)
README.md, CLAUDE.md            EDIT
tests/                          see research R9
```

**Structure Decision**: single Next.js project; pure logic in `lib/` so it is tested without React or a database, as `lib/home-units.ts` was.

## Delivery order

1. **Subject definition**: `lib/subjects.ts`, `UnitMeta.subject`, a subject on all 16 units, the content rule (`validateSubjectRule` in `lib/content-rules.ts`, called from the validate script, with cases in `tests/content-rules.test.ts`), a subject on every test unit so `tsc` passes (tests are in `tsconfig.json`), and tests for the list and the lookup.
2. **Pure grouping and the review loader**, with tests: `lib/subject-menu.ts`, `conceptReviewIds`, `loadReviewConceptIds`. Nothing user-visible changes yet (home still lists units, using the loader's counts).
3. **Subject page**, per-subject "Show all", unit back links, the `UnitCard` wording fix and the `.subject-year` rule, with tests.
4. **Subject menu on home**, drawings and CSS, with tests. Home changes only now that subject pages work. Then remove `lib/home-units.ts`, `unitsByYear`, `isEmpty` and `.coming-soon`.
5. **Not-found and My progress wording**, and the README.
6. **Full chain** through Git Bash as CLAUDE.md describes: `npm run validate`, `npx tsc --noEmit`, `npm run lint`, `npm test`, `npm run build`. Changes are left uncommitted.

## Testing

Everything in FR-032 and FR-033, placed as in [research R9](research.md), plus: `/subject/Physics` (wrong case), `/subject/constructor`, `/subject/__proto__` and `/subject/toString` are not found; one English unit archived while the other still has shared skills to review (the card counts each shared skill once, from the unit that is left); and each of the four read outcomes from [R4](research.md) on both pages (each read is failed alone by replacing its loader in the test, because `failAfterCalls` cannot tell two parallel reads apart).

## Complexity Tracking

None. No principle is in tension.
