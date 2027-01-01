---
description: "Task list for spec 016: Subject menu"
---

# Tasks: Subject menu

**Input**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/home.md](contracts/home.md), [contracts/subject-page.md](contracts/subject-page.md), [quickstart.md](quickstart.md), and the approved design in `design/v002/` (README and `mockups/`; `source/` is a prototype, not code to port).

**Tests**: requested (spec FR-032, FR-033). Write each test first and see it fail. Page tests follow `tests/pages/home-archive.test.tsx` (PGlite through `tests/helpers/env.ts`, `fixtureContent`, server components inspected as element trees). Fixtures use **invented units only**.

## Rules for whoever runs these

- Shell: Git Bash only (see `CLAUDE.md`). Scratch files go in `.cline/` as `tmp-<purpose>.<ext>` and are deleted afterwards. Never `rm -rf` anything git does not track without asking.
- **Never commit.** Leave all changes uncommitted.
- **No new dependency, environment variable, database change, API route or state library.** Do not edit `styles/tokens.css` or `package.json`. If a task seems to need one, stop and tell the user.
- **Unit ids, question ids, concept ids and unit titles do not change.** The only content edit is one `subject` line per `meta.ts`.
- **Home changes last.** `app/page.tsx` keeps listing units until Phase 4, when subject pages already work.
- The existing `.unit-card` CSS rules are not edited (unit cards must look the same) and `.eyebrow` is not edited (`app/signin/page.tsx` and `app/admin/concepts/page.tsx` use `h2.eyebrow`).
- Do not touch `lib/connector/`, `lib/concepts/progress.ts`'s `unitConceptStates`, the archive route or `lib/db/queries/unitArchives.server.ts`.
- Decisions are in [research.md](research.md) R1 to R9; follow them rather than re-deciding.

## Format: `[ID] [P?] [Story] Description`

**[P]** = different files and no dependency on an unfinished task in the same phase. Stories (from the spec): **US1** choose a subject then a unit, **US2** card numbers, **US3** archive and "Show all" per subject, **US4** getting back, **US5** database unavailable, **US6** adding content later.

---

## Phase 1: Subject definition (plan delivery step 1)

**Purpose**: a subject on every unit, checked at build time, with `tsc` green. Blocks everything.

- [x] T001 [P] [US6] Create `lib/subjects.ts` per research R1: `SUBJECTS` as a const list, alphabetical, `{ slug: "economics", name: "Economics" }`, `english`, `physics`; `type SubjectSlug` derived from it; `getSubject(slug: string)` using `SUBJECTS.find((s) => s.slug === slug)` (exact match, never object indexing). No React import.
- [x] T002 [US6] In `lib/types.ts` add required `subject: SubjectSlug` to `UnitMeta` (type-only import from `@/lib/subjects`), with a one-line comment that it is public and never derived from the id or title.
- [x] T003 [US6] In `lib/content-rules.ts` add the pure `validateSubjectRule(unit: Unit): string[]` (a problem for a missing subject and for one that is not exactly a slug in `SUBJECTS`, naming the unit id and the allowed slugs).
- [x] T004 [US6] Add `subject: "<slug>"` to all 16 `content/units/*/meta.ts`: `economics` for the 8 `*-economics-*` units; `english` for the 3 `y12-english-*` units; `physics` for `y11-physics-preliminary` and the 4 `y12-physics-*` units. Change nothing else in those files.
- [x] T005 [US6] In `scripts/validate-content.ts` call `validateSubjectRule(unit)` for every unit and add its problems with `err`, beside the other rules.
- [x] T006 [US6] Run `npx tsc --noEmit` through Git Bash and give every test unit literal a `subject` it reports (about twelve files: `tests/api/unit-archive.test.ts`, `case-facts/trace.test.ts`, `concepts/llm.test.ts`, `content-rules.test.ts`, `helpers/case-facts-fixtures.ts`, `helpers/concept-fixtures.ts` (two units), `home-units.test.ts`, `pages/home-archive.test.tsx` (two units), `paragraph/sequence.test.ts`, `rewrite/content-rules.test.ts`, `rewrite/progress.test.ts`, `unit-can-archive.test.ts`). Use `"physics"` unless a test needs another subject. Behaviour must not change.
- [x] T007 [P] [US6] Add `tests/subjects.test.ts`: the list is alphabetical by name with unique slugs; `getSubject` finds each slug and finds nothing for `"Physics"`, `"constructor"`, `"__proto__"`, `"toString"`, `""` and `"nope"`; every real unit has a subject in the list; every listed subject has at least one real unit.
- [x] T008 [P] [US6] In `tests/content-rules.test.ts` add `validateSubjectRule` cases: a missing subject fails, an unknown one fails, a wrong-case one (`"Physics"`) fails, a valid one passes.

**Checkpoint**: `npm run validate`, `npx tsc --noEmit` and the two new test files pass.

---

## Phase 2: Pure grouping and the review loader (plan delivery step 2)

**Purpose**: the logic both pages need, tested without React or a database. Nothing user-visible changes.

- [x] T009 [P] [US1] Write `tests/subject-menu.test.ts` first, for `lib/subject-menu.ts`:
  - `groupByYear`: Year 12 before Year 11, newest first, a year with no units omitted (replaces `tests/content-order.test.ts`'s ordering cases; do not delete that file yet).
  - `subjectUnitsView` (port the cases of `tests/home-units.test.ts`, except the three coming-soon cases): archived hidden by default and kept flags; "Show all" shows them; an all-archived year hidden and its heading gone; `allArchived` only when every year with units is hidden; `showSwitch` when something is archived or old enough; an empty archive set shows everything with no switch and no note; a year with no units is omitted and does not stop `allArchived`; no units gives no rows.
  - `subjectCards`: alphabetical order; no card for a subject with no units; `1 unit` versus `n units`; year labels `Year 11 & 12`, `Year 12`, `Year 11` (computed from unarchived units only); archived units left out of every number; the all-archived card (`allArchived`, no `toReview`); `toReview` is the size of the union of id lists, so a skill shared by two units counts once; zero gives `toReview` 0; an empty `reviewIds` gives 0; an empty `archivedIds` counts everything.
- [x] T010 [US1] Create `lib/subject-menu.ts` per research R3 and the data model: `groupByYear(units)`, `subjectUnitsView(units, archivedIds, showAll, now?)` (the old `homeUnitsView` logic for one subject, without `isComingSoon`), `subjectCards(units, archivedIds, reviewIds)`. Pure: imports `unitCanArchive` and `YEARS` from `@/content` and types, takes the units as an argument, never reads `UNITS`. Leave `lib/home-units.ts` in place for now.
- [x] T011 [P] [US2] In `tests/concepts/review-counts.test.ts` (and `tests/concepts/shared-progress.test.ts` where it fits) add `conceptReviewIds` cases: ids per unit; a unit without `conceptsReady` absent; a result for a unit no longer in content ignored; shared-progress units return the same ids; `conceptReviewCounts` still returns the lengths (existing cases unchanged and passing).
- [x] T012 [US2] In `lib/concepts/progress.ts` add `conceptReviewIds(units, results): Map<string, string[]>` built on `unitConceptStates` with the same counting rules as today, and make `conceptReviewCounts` a thin wrapper returning each list's length. Do not change `unitConceptStates`.
- [x] T013 [US2] In `lib/db/queries/concepts.server.ts` replace `loadHomeReviewCounts` with `loadReviewConceptIds(userId, units): Promise<Loaded<Map<string, string[]>>>`: the same single `listAllResultsForProgress` query and `load()` wrapper. Update `app/page.tsx` (still the unit list) to call it and use each list's length for its pill, so the build stays green.

**Checkpoint**: `tests/subject-menu.test.ts`, `tests/concepts/*`, `tests/pages/home-review.test.tsx` and `tests/pages/home-archive.test.tsx` pass; home looks and behaves as before.

---

## Phase 3: Subject page, "Show all" per subject, back links (plan delivery step 3)

**Goal**: `/subject/<slug>` works end to end and every unit goes back to its subject. Home is untouched.

**Independent test**: open `/subject/physics` by address; only Physics units show, in order; archive, "Show all" and the all-archived note work for that subject; a Physics unit's back arrow returns to the page.

### Tests (write first)

- [x] T014 [P] [US1] `tests/pages/subject-page.test.tsx`: only the subject's own units, Year 12 then Year 11 newest first; a year with no units left out with its heading and no "More units coming soon"; year headings are `h2` with classes `eyebrow subject-year`; heading, "Pick a unit to practise."; `/subject/Physics`, `/subject/constructor`, `/subject/__proto__` and an unlisted slug call `notFound`; signed out goes to sign-in (as in the unit page tests); the three subject pages together list every real unit exactly once.
- [x] T015 [P] [US3] `tests/pages/subject-archive.test.tsx` (port of `tests/pages/home-archive.test.tsx`, against the subject page and its `all` parameter): hide by default and nothing offered on a too-young unit; `all=1` shows archived units muted with Unarchive and the switch `aria-checked`; Archive on an old unit; switch hidden when nothing is archived or archivable; all-archived note "All Physics units archived. Turn on Show all to see them." with that subject's name and the switch still shown; a partly archived year keeps its heading; other students' archives ignored; archiving in one subject does not affect another subject's page; the switch link goes to `/subject/<slug>` or `/subject/<slug>?all=1`.
- [x] T016 [P] [US2] `tests/pages/subject-review.test.tsx` (the unit-card cases of `tests/pages/home-review.test.tsx`): pill before the other badges; nothing at zero; no pill for a unit without concepts; other students' misses never count.
- [x] T017 [P] [US4] `tests/pages/back-links.test.tsx`: for every real unit, the unit page's `Shell` `backHref` is `/subject/<its slug>`; the subject page's `backHref` is `/`; My progress, Account and not-found keep `/`.

### Implementation

- [x] T018 [P] [US1] `components/UnitCard.tsx`: one helper builds "{n} questions" and "{n} questions per attempt" so both places share it, with the singular "1 question per attempt" (and "1 question" where a unit has no quiz size and one question).
- [x] T019 [P] [US1] `app/globals.css`: add `.subject-year { margin-top: 0; font-weight: 400; }`. Do not touch `.eyebrow`.
- [x] T020 [US1] Create `app/subject/[subject]/page.tsx` per [contracts/subject-page.md](contracts/subject-page.md): `requirePageUser()` first, then `getSubject` (not found if missing or the subject has no units), filter `UNITS` by subject, read `all` from `searchParams`, load `loadArchivedUnitIds` and `loadReviewConceptIds` in parallel (each failing alone, `degraded` skips both; research R4), `subjectUnitsView`, `Shell backHref="/"`, the heading row with the existing `.units-head` and `.show-all-switch` link, the all-archived note, `h2.eyebrow.subject-year` headings and `UnitCard`s with `toReview` from each unit's id list length. Keep the literal `requirePageUser()` call: `tests/auth/route-guard.test.ts` fails any `page.tsx` without it.
- [x] T021 [US4] `app/unit/[unitId]/page.tsx`: `Shell backHref={`/subject/${unit.subject}`}`. Change nothing else there.
- [x] T022 Run the Phase 3 tests plus `tests/pages/unit-page.test.ts`; fix until green.

**Checkpoint**: subject pages work and are reachable by address; home still lists units.

---

## Phase 4: Subject menu on home (plan delivery step 4)

**Goal**: home shows the subjects; old home code is removed.

**Independent test**: open `/`: "Subjects", three cards, no unit list; each card opens its subject page.

### Tests (write first)

- [x] T023 [P] [US1] [US2] `tests/pages/home-menu.test.tsx`: heading and sub line; cards alphabetical, each one link to `/subject/<slug>`; no card for a subject with no units; "unit"/"units" and one-year and two-year labels; archived units left out of count, years and pill; the all-archived card ("All units archived", no pill, still links); a shared skill uncleared in both English units counts once (card number lower than the two unit pills added); one English unit archived while the other still has shared skills to review (card counts each shared skill once); no pill at zero; another student's results and archives never counted; `?all=1` renders the normal menu with no switch; the drawing is `aria-hidden`.
- [x] T024 [P] [US5] Extend `tests/pages/pages-outage.test.ts` for home and a subject page: database down (every card counting all units, or every unit, with no pills, buttons, switch or error); and the four read outcomes of research R4 on both pages, failing each read alone by replacing its loader in the test (`vi.doMock` of `@/lib/db/queries/unitArchives.server` or `concepts.server` returning `{ status: "unavailable" }`), because `failAfterCalls` cannot tell the two parallel reads apart.

### Implementation

- [x] T025 [P] [US1] Create `components/SubjectArt.tsx` per research R6: three inline SVG drawings copied from `design/v002/subject-art/*.svg`, exported as a record typed by `SubjectSlug`, `aria-hidden="true"`, `focusable="false"`, token colours through `var(--rd-…)` (`#FDE047` stays literal with a comment; no token added).
- [x] T026 [P] [US1] Create `components/SubjectCard.tsx` per research R7 and [contracts/home.md](contracts/home.md): one `<a>` (Next `Link`) to `/subject/<slug>` holding the drawing, name, chevron, meta line and the optional `.rd-pill.review`; no `aria-label`.
- [x] T027 [US1] `app/globals.css`: add `.subject-grid` (list reset `list-style: none; margin: 0; padding: 0`, `repeat(auto-fill, minmax(220px, 1fr))`, 16 px gap), `.subject-card` and its parts (frame tokens repeated, `overflow: hidden`, `.subject-card, .subject-card:hover` ink colour, `--rd-surface-50` hover, `:focus-visible` outline, art 132 px high on `--rd-forest-900`), and the `max-width: 600px` rules (one column, 12 px gap, row, art 112 px wide). Remove `.coming-soon`. Leave every `.unit-card` rule as it is.
- [x] T028 [US1] Rewrite `app/page.tsx` per [contracts/home.md](contracts/home.md): `requirePageUser()`, load archives and review ids in parallel (each failing alone; `degraded` skips both), `subjectCards(UNITS, archivedIds, reviewIds)`, heading "Subjects" and "Choose a subject to see its units.", the list of `SubjectCard`s. Ignore all search parameters. No "Show all", no back arrow. Keep the literal `requirePageUser()` call (route-guard test).
- [x] T029 [US2] Remove what nothing uses now: delete `lib/home-units.ts`, `tests/home-units.test.ts`, `tests/pages/home-archive.test.tsx` and `tests/pages/home-review.test.tsx` (their behaviour now lives in `subject-menu`, `subject-archive`, `subject-review`, `home-menu` and the outage tests; check each protected case is there first); remove `unitsByYear` and `YearGroup.isEmpty` from `content/index.ts` (keep a `YearGroup` type only if `lib/subject-menu.ts` needs it) and the `unitsByYear` line from `fixtureContent` in `tests/helpers/concept-fixtures.ts`; turn `tests/content-order.test.ts` into a check that every unit sits in a listed year or delete it if `tests/subject-menu.test.ts` covers ordering. Grep for `homeUnitsView`, `unitsByYear`, `isComingSoon` and `coming-soon`: none may remain.
- [x] T030 Run the Phase 4 tests and the whole `npm test`; fix until green.

**Checkpoint**: home shows subjects; every subject page works; nothing references the removed code.

---

## Phase 5: Wording and README (plan delivery step 5)

- [x] T031 [P] [US4] Add tests for both wordings (in `tests/pages/back-links.test.tsx` or a small new file), and see them fail: the not-found text and button, and the empty My progress text and button; the existing history tests still pass.
- [x] T032 [P] [US4] `app/not-found.tsx`: message "That page doesn’t exist.", button "Back to subjects" to `/`, `backHref="/"` unchanged.
- [x] T033 [P] [US4] `app/progress/page.tsx`: empty-state text "You haven't attempted anything yet. Pick a subject and your results will show up here." and button "Choose a subject" to `/`.
- [x] T034 [US6] `README.md`: update the `app/page.tsx` row (home is the subject menu); add `app/subject/[subject]/page.tsx`; in "Adding a unit" say a new unit needs a `subject` in its `meta.ts` and that validate fails without one; add how to add a subject (one entry in `lib/subjects.ts`, one drawing in `components/SubjectArt.tsx`, a unit that names it); mention `design/v002/` beside `design/v001/` in the notes.

---

## Phase 6: Polish and final checks (plan delivery step 6)

- [ ] T035 Walk through [quickstart.md](quickstart.md) checks 1 to 13 in a browser at 360, 390, 600, 601 and 1280 px, including step 7 and 7b (fresh numbers after archiving; use the `pageshow` contingency in research R5 only if a check shows stale numbers, and then on both pages, with a test). The visual comparisons need a person; an agent reports anything it could not check.
- [x] T036 Run the full chain through Git Bash, each must pass: `npm run validate`, `npx tsc --noEmit`, `npm run lint`, `npm test`, `npm run build`.
- [x] T037 Confirm `git status` shows no commit was made, and that `git diff --stat styles/tokens.css package.json package-lock.json` is empty. Leave all changes uncommitted.

---

## Dependencies & Execution Order

- **Phase 1** first; T002 needs T001; T003 needs T001 (it imports `SUBJECTS`); T004 needs T002; T005 needs T003; T006 needs T002; T007 and T008 need T001/T003/T004.
- **Phase 2** needs Phase 1. T010 needs T009; T012 needs T011; T013 needs T012.
- **Phase 3** needs Phase 2. Tests T014 to T017 first (parallel); T018 and T019 parallel; T020 needs T010, T013, T018, T019; T021 needs T002.
- **Phase 4** needs Phase 3 complete ("home changes only once subject pages work"). T025 and T026 parallel; T027 with them; T028 needs T025 to T027; T029 needs T028 and must come after the ported tests pass.
- **Phase 5** needs Phase 4 (wording points to the new menu); T031 first; T032 and T033 parallel after it.
- **Phase 6** last.

### Parallel example (Phase 3 tests)

```text
Task: tests/pages/subject-page.test.tsx      (T014)
Task: tests/pages/subject-archive.test.tsx   (T015)
Task: tests/pages/subject-review.test.tsx    (T016)
Task: tests/pages/back-links.test.tsx        (T017)
```

## Implementation Strategy

- **MVP**: Phases 1 to 3 give working subject pages and back links with home unchanged; it is releasable, but the student sees no change until Phase 4.
- **Full feature**: add Phase 4, then 5 and 6. Stop at each checkpoint and run the tests before moving on.
- Every phase leaves `npm run validate`, `tsc` and the tests green.

## Notes

- Spec coverage: FR-001 to FR-004 (Phase 1); FR-005 to FR-010 (Phase 4); FR-011 to FR-015 (Phase 3); FR-016 to FR-020 (Phase 3, T015); FR-021 to FR-025 (T017, T021, T031 to T033); FR-026, FR-027 (T024); FR-028 to FR-030 (T025 to T027, T035); FR-031 (T034); FR-032, FR-033 (tests throughout, T029).
- The static pass/fail of layout, hover colour, focus outline and the `var()` colours in the drawings is checked by eye in T035, not by unit tests.
