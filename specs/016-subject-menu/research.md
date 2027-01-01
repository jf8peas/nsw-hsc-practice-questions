# Research: Subject menu

All nine questions are settled here. Each gives the decision, the reason and what was rejected. Facts below were read from the code on 2027-01-01.

## R1. Subject definition

**Decision.** One ordered list in `lib/subjects.ts`, alphabetical:

```
SUBJECTS = [{ slug: "economics", name: "Economics" }, { slug: "english", name: "English" }, { slug: "physics", name: "Physics" }] as const
type SubjectSlug = (typeof SUBJECTS)[number]["slug"]
getSubject(slug: string) = SUBJECTS.find((s) => s.slug === slug)
```

The address is `/subject/<slug>`. `UnitMeta.subject` is a `SubjectSlug`, written in each `meta.ts` as `subject: "physics"`. The drawings are React, so they live in `components/SubjectArt.tsx` as `Record<SubjectSlug, () => JSX.Element>`. Because the record is typed by the list, adding a subject without a drawing fails `tsc`. Adding a subject is therefore one line in the list plus one drawing, and the compiler enforces the second.

`getSubject` compares by exact string match over the list. It never indexes an object by the address, so `/subject/Physics`, `/subject/constructor`, `/subject/__proto__` and `/subject/toString` all find nothing and show the not-found page.

**Why.** A `meta.ts` only imports types from `lib/types.ts`; keeping React out of the list means `scripts/validate-content.ts` (run by `tsx`) and the content files never load a component. `as const` gives the type for free, so it is derived from the list rather than declared twice.

**A deviation from "one list holding name, address and drawing".** The drawing is not in the list. Putting it there would put React in a file that `lib/types.ts` (and so every content file) imports. The compile-time record gets the same guarantee.

**Rejected.** (a) Drawing inside the list: React in the content graph. (b) Deriving the subject from the unit id or title: the spec forbids it. (c) `Record<SubjectSlug, ...>` lookup by address: `constructor` and `__proto__` resolve on plain objects. (d) Storing the display name on each unit: one name in one place is the point. (e) Putting the list in `content/`: it is not unit content, and `content/index.ts` is already large.

**Content check.** A pure function `validateSubjectRule(unit): string[]` in `lib/content-rules.ts` (beside `validateConceptRules` and the others) returns a problem for a unit whose `subject` is missing or is not exactly a slug in `SUBJECTS` (the type cannot catch a bad value at runtime). `scripts/validate-content.ts` calls it for every unit and adds the problems to its error list, as it does for the other rules. Cases go in `tests/content-rules.test.ts`: a missing subject fails, an unknown one fails, a wrong-case one (`"Physics"`) fails, a valid one passes. A subject in the list with no units is allowed (it has no card and its page is not found, see R3).

## R2. Review numbers

**Decision.** One loader returns uncleared concept **ids** per unit.

- `lib/concepts/progress.ts` gains `conceptReviewIds(units, results): Map<unitId, string[]>`, built on the existing `unitConceptStates`. The rule for which units are counted (`conceptsReady` only; results for a unit no longer in content ignored) is the one `conceptReviewCounts` has now.
- `conceptReviewCounts` stays exported and becomes a thin wrapper (`length` of each list), so `tests/concepts/review-counts.test.ts`, `shared-progress.test.ts` and `tests/unseen/skills.test.ts` keep passing unchanged.
- `loadHomeReviewCounts` in `lib/db/queries/concepts.server.ts` becomes `loadReviewConceptIds(userId, units)`: the same single `listAllResultsForProgress` query, same `load()` wrapper (never throws; reports `unavailable`).
- A unit pill is `ids.length`. A subject card's number is the size of the union of the id lists of that subject's **unarchived** units.

**Facts checked.** `conceptReviewCounts` returns only a number per unit, so summing would count the seven English skills twice. Both English units tag the same concept ids (`sharedConceptProgress` returns only a unit's own concepts, and the shared ones have the same ids in both), so a set union counts each once. The connector reads `unitConceptStates` directly (`lib/connector/tools.server.ts`), not the counts, so it is unaffected.

**Why.** It gives exactly the spec's definition (distinct uncleared concepts) without a second query or a second copy of the rule.

**Rejected.** (a) Summing unit counts: double counts. (b) A second query per subject: more reads for no gain. (c) A loader that takes a subject: home needs every subject in one read. (d) Changing `unitConceptStates`: the connector and unit page depend on it.

## R3. Grouping

**Decision.** Pure functions in `lib/subject-menu.ts`; no React, no database. Like `lib/home-units.ts` today, it imports `unitCanArchive` (and `YEARS`) from `@/content`. It takes the units as an argument and never reads `UNITS` itself.

- `groupByYear(units)`: years in `YEARS` order (Year 12, Year 11), each list newest first, **years with no units omitted**.
- `subjectUnitsView(units, archivedIds, showAll, now?)`: what `homeUnitsView` does today, for one subject. Rows carry `archived`, `canArchive`, `visible`; a year is `hidden` when "Show all" is off and all its units are archived; `allArchived` when "Show all" is off and every year is hidden; `showSwitch` when any unit is archived or old enough to archive. `isComingSoon` is gone.
- `subjectCards(units, archivedIds, reviewIds)`: one summary per subject that has at least one unit (see the data model).

Pages pass `UNITS` filtered by subject, not `unitsByYear()`.

**Why `unitsByYear` goes.** `fixtureContent` replaces `UNITS` and `unitsByYear` but keeps every other real `@/content` export (`tests/helpers/concept-fixtures.ts:155-176`). A new helper in `@/content` that read `UNITS` internally would use the real 16 units in tests; pure functions that take the units as an argument cannot. With the home page no longer calling it, `unitsByYear` and `YearGroup.isEmpty` have no user, so both are removed, along with the fixture's `unitsByYear` line. `isComingSoon`/`isEmpty` are used only by `app/page.tsx`, `lib/home-units.ts` and tests; `.coming-soon` only by `app/page.tsx`, so it is deleted too.

**A listed subject with no units.** Its card does not appear (spec) and its page shows not-found (assumption: "no units" means "not a subject yet", and it keeps one rule: a page exists when a card would).

**Rejected.** Keeping `lib/home-units.ts` and adding filters to it (its name and its year-group-of-everything shape no longer fit); keeping the coming-soon state "just in case" (the spec removes it).

## R4. Partial failure

The archive list and the review data load in parallel with `Promise.all`, each through `load()`, so each fails alone. `degraded` comes from `requirePageUser()` (the session could not be checked against the database); when true neither read is attempted.

| Archive list | Review data | Home cards | Subject page |
|---|---|---|---|
| ok | ok | Counts and year levels over unarchived units; pill when union > 0; all-archived card when none left | Archived units hidden (shown with "Show all"); pills; Archive/Unarchive; switch when worth showing |
| ok | fails | As above but **no pills** | As above but no pills |
| fails | ok | Counts over **all** units; pills over all units | All units shown; pills; **no** Archive/Unarchive and **no** switch |
| fails | fails | Counts over all units, no pills | All units, no pills, buttons or switch |

`degraded` behaves as the last row. No row shows an error. The "All {Subject} units archived" note and the "All units archived" card need a known archive list, so they never appear when the archive read failed. `?all=1` with a failed archive read changes nothing (everything is already shown, there is no switch).

**Why.** It is today's behaviour (`app/page.tsx`: pills if reviews ok, buttons only if archives ok), carried over rather than redesigned.

**Rejected.** Hiding pills whenever the archive read fails: the review numbers are still true for all units and the student is better served.

## R5. Fresh numbers after archiving

**Question.** After archiving a unit on a subject page, do the card numbers on home update when the student goes back by the back arrow, the logo, or the browser's Back button?

**Findings (Next 15.5.24, read from `node_modules/next`).**
- `staleTimes` defaults are `dynamic: 0, static: 300` (`config-shared.js`). Home is dynamic (it reads the session), so a `Link` click (back arrow, logo) fetches it from the server, never from the client cache.
- `router.refresh()`, which `ArchiveButton` already calls, builds a fresh cache node and, in the reducer, drops the whole prefetch cache ("`router.refresh()` has to invalidate the entire cache", `refresh-reducer.js`). Back/forward then runs `restoreReducer`, which reuses `state.cache`, the cache that the refresh just rebuilt for the current page only, so a home entry is not there and is fetched again.

**A second path.** The "Show all" switch is a plain `<a>`, not a `Link`, so it loads a whole new document. Going Back across it can restore an older document from the browser (its back/forward cache or HTTP cache), which the reading above does not cover. Archive and unarchive happen on the subject page, so a stale subject page or stale home card is possible there too.

**Decision.** No code change. Acceptance is the manual checks in [quickstart.md](quickstart.md) step 7 (the three routes home) and step 7b (Back across the "Show all" switch, checking both the subject page and the home card). **Contingency only if a check shows stale numbers**: a small client component, used by **both** pages, that calls `router.refresh()` when the page is shown from the history (`pageshow` with `persisted`, or on `popstate`). It is not planned, because the code reading says it is not needed for the first path, and it would be the wrong fix if the cause were something else.

**Rejected.** Adding `export const dynamic = "force-dynamic"` or a `staleTimes` setting now (no effect on the back/forward path, and a global change); calling `router.refresh()` on every home mount (an extra request on every visit).

## R6. Drawings

**Decision.** Inline SVG components in `components/SubjectArt.tsx`, copied from `design/v002/subject-art/*.svg`, with `aria-hidden="true"` and `focusable="false"`, `viewBox="0 0 260 132"`, `preserveAspectRatio="xMidYMid slice"`, width and height 100% of the panel. Colours reference the tokens: `var(--rd-forest-mute)`, `var(--rd-blue-300)`, `var(--rd-highlight-bg)`, `var(--rd-white)`; the panel behind is `var(--rd-forest-900)`. `#FDE047` (the yellow in `.rd-pill.new-pill`, no token) stays as a literal in the Economics drawing with a comment saying where it comes from. `styles/tokens.css` is not touched (there is a tokens test).

**Why.** Tokens only work in inline SVG, not in an `<img>`; no extra request; the files are small. Whether `var()` in an SVG presentation attribute renders must be confirmed in the quickstart; if not, the same values go in a `style` prop.

**Rejected.** `<img src>` or `next/image` of the files (no tokens, a request per drawing, the files would have to move under `public/`); a new token (forbidden); one shared SVG with the subject as a prop (three unrelated drawings).

## R7. Card markup and CSS

**Decision.**

```
<ul class="subject-grid">  (each <li> holds one link)
  <a class="subject-card" href="/subject/physics">
    <span class="subject-card-art" aria-hidden="true"><svg…/></span>
    <span class="subject-card-body">
      <span class="subject-card-head"><span class="subject-card-name">Physics</span><svg class="subject-card-chev" aria-hidden…/></span>
      <span class="subject-card-meta">5 units · Year 11 &amp; 12</span>
      <span class="rd-pill review">9 to review</span>   (omitted at zero and when all archived)
    </span>
  </a>
```

- **One link**: the whole card is the `<a>`; it contains only phrasing content (spans, inline SVG), and every part is `display: block`/`flex` so the accessible name reads "Physics 5 units · Year 11 & 12 9 to review" without an `aria-label` (visible text is the name).
- **Frame**: a new `.subject-card` rule repeats the unit card's four frame declarations with the same tokens (`--rd-white`, `--rd-border-100`, `--rd-r-lg`, `--rd-shadow-1`; `--rd-surface-50` on hover). The existing `.unit-card` rules are not edited, so unit cards cannot change.
- **Hover colour**: `a:hover` (0,1,1) outranks a lone class, so the card sets `.subject-card, .subject-card:hover { color: var(--rd-ink-900); }` (0,2,0 for the hover form) and its parts set their own ink colours (`--rd-ink-900` name, `--rd-ink-700` meta). Text never turns blue.
- **Focus**: `.subject-card:focus-visible { outline: 2px solid var(--rd-blue-500); outline-offset: 2px; }`. The card has `overflow: hidden` (to clip the drawing to the rounded corners); an element's own outline is not clipped by its own `overflow`, so the ring stays visible.
- **Layout**: `.subject-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 16px }`, cards as a column with the art 132 px high. At `max-width: 600px`: one column, 12 px gap, cards as a row, art 112 px wide and the full card height. (The prototype uses `auto-fit`; `auto-fill` keeps the three cards the same width if two wrap onto one row. Compare at 601 px in the quickstart.) `min-width: 0` on the body so long names cannot overflow at 360 px.
- **Year headings**: the subject page's "Year 12" label becomes `<h2 class="eyebrow subject-year">`. `.eyebrow` sets only a bottom margin and no weight, so the browser's top margin and bold would show. There is **no** global `h2.eyebrow` rule: `app/signin/page.tsx` ("What we keep") and `app/admin/concepts/page.tsx` already use `h2` with `eyebrow` and must not change. Instead a new `.subject-year { margin-top: 0; font-weight: 400; }` applies to the subject page's headings only. `.eyebrow` itself is not edited.
- **List reset**: `.subject-grid { list-style: none; margin: 0; padding: 0; }` in addition to the grid rules, so the `<ul>` shows no bullets or browser indent.
- **Reused as is**: `.eyebrow`, `.page-h1`, `.page-sub`, `.units-head`, `.show-all-switch`, `.units-archived-note`.

**Rejected.** Sharing the `.unit-card` class or grouping its selector (touches a rule the spec says must not change look); a nested button/"card + link" pattern (spec: one link); `aria-label` on the link (would replace the visible text).

## R8. Back from a unit opened with "Show all" on

**Decision.** The unit page's back arrow goes to the plain `/subject/<slug>` (so "Show all" is off), as the spec says ("off when a subject is opened from home"; back is a new navigation to the subject).

**Why.** The unit page has no idea how the student got there and its address must not change; carrying `?all=1` would need a referrer or a new parameter on every unit link.

**Rejected.** A `from` parameter on unit links; `router.back()` (history-dependent, breaks on a fresh bookmark and a new tab).

## R9. Test moves

`tsconfig.json` includes the tests, so making `subject` required breaks `tsc` until every test unit has one. About twelve files build a full unit literal (`tests/api/unit-archive.test.ts`, `case-facts/trace.test.ts`, `concepts/llm.test.ts`, `content-rules.test.ts`, `helpers/case-facts-fixtures.ts`, `helpers/concept-fixtures.ts` (2 units), `home-units.test.ts`, `pages/home-archive.test.tsx` (2 units), `paragraph/sequence.test.ts`, `rewrite/content-rules.test.ts`, `rewrite/progress.test.ts`, `unit-can-archive.test.ts`); each gains a `subject`, in delivery step 1 (`tsc` tells us the exact list).

| Today | Goes to | Behaviour it still protects |
|---|---|---|
| `tests/home-units.test.ts` (`homeUnitsView`) | `tests/subject-menu.test.ts` (`subjectUnitsView`) | Archived hidden by default; "Show all" shows them; an all-archived year is hidden and its heading gone; `allArchived` only when every year with units is hidden; switch only if something is archived or archivable; empty archive set shows everything with no switch or note. **Dropped with the feature**: the three coming-soon cases (FR-013 removes that state). **Replaced by**: "a year with no units is omitted and does not stop `allArchived`", and "a subject with no units yields no rows". |
| `tests/content-order.test.ts` (`unitsByYear`) | `tests/subject-menu.test.ts` (`groupByYear`), plus a new content test | Year 12 before Year 11; each list newest first; every unit sits in its own year. The `isEmpty` line is dropped with `isEmpty`. |
| `tests/pages/home-archive.test.tsx` | Rewritten as `tests/pages/subject-archive.test.tsx` against `/subject/<slug>` | Hide/show, muted with Unarchive, Archive on old units, switch visibility, all-archived note (now with the subject's name), other students' archives ignored, database down, archive read failing alone. The page renders per subject; "Show all" comes from the subject page's `all` parameter. |
| `tests/pages/home-review.test.tsx` | Split: pill cases to `tests/pages/subject-review.test.tsx` (unit cards); card cases to `tests/pages/home-menu.test.tsx` | Pill = uncleared concepts; none at zero; units without concepts none; other students never counted; outage and failed review read give no pill and no error. Card cases add the union rule. |
| `tests/pages/pages-outage.test.ts` | Gains the home and subject pages | Outage never throws; each read failing alone. |
| `tests/concepts/review-counts.test.ts` | Stays; gains `conceptReviewIds` cases | Unchanged counts (wrapper). |
| `tests/content-rules.test.ts` | Stays; gains four `validateSubjectRule` cases | Missing, unknown and wrong-case subjects fail; a valid one passes. |
| New | `tests/subjects.test.ts`, `tests/pages/home-menu.test.tsx`, `tests/pages/subject-page.test.tsx`, `tests/pages/back-links.test.tsx`, a content test | Every unit has a valid subject, and the three subject pages together list every unit once; wrong-case and `constructor` addresses; signed out goes to sign-in; card wording (unit/units, year labels, all-archived card, alphabetical order, no card for an empty subject); the shared-skill union; one English unit archived while the other still has shared skills to review; each unit's back arrow; the four read outcomes on both pages. |

No protected behaviour is dropped: the only removed cases are those for the coming-soon state, which the spec deletes.

`fixtureContent` needs no new override: the new pure functions receive `UNITS` from the page, and the page reads `UNITS` (already replaced). Its `unitsByYear` line is deleted with the export.
