# Data Model: Subject menu

Nothing is stored and nothing in the database changes. There are two shapes: the subject definition (public, in code) and the card summary (derived per student on each request).

## Subject definition

Lives in `lib/subjects.ts`. Public; safe for the browser.

- **slug**: lower-case, letters only (`economics`, `english`, `physics`). It is the page address (`/subject/<slug>`) and the value a unit's `subject` holds. Unique. Never renamed once shipped, because it is in bookmarks.
- **name**: the display name (`Economics`, `English`, `Physics`), used for the card, the page heading and the all-archived note.
- **order**: the list is kept alphabetical by name; the menu shows it in that order.
- **drawing**: not part of the definition. `components/SubjectArt.tsx` holds a drawing per slug, typed by the list so a subject cannot exist without one.

The subject type is derived from the list (`SubjectSlug`). Lookup is by exact match over the list, so an address that is not a slug (wrong case, `constructor`, `__proto__`, anything else) finds nothing.

### On a unit

`UnitMeta.subject: SubjectSlug`, required, set in the unit's `meta.ts`. Exactly one per unit. It is never worked out from the id or title. Current assignment: Economics 8 (`y11-economics-*` 3, `y12-economics-*` 5), English 3 (`y12-english-*`), Physics 5 (`y11-physics-preliminary`, `y12-physics-*` 4), 16 in all.

**Validation** (content check, fails the build): the value is present and equals a slug in the list, exactly (so `"Physics"` fails). The rule is a pure function, `validateSubjectRule(unit)` in `lib/content-rules.ts`, returning a list of problems like the other content rules; `scripts/validate-content.ts` calls it for each unit.

**A subject appears on the menu** when at least one unit names it. A subject in the list with no units has no card, and its page is not found.

## Card summary (derived, per student, not stored)

One per subject that has at least one unit, in list order. Built by `subjectCards(units, archivedIds, reviewIds)` from:

- the units (all of them, archived or not),
- the student's archived unit ids (empty when unknown),
- the uncleared concept ids per unit (empty when unknown).

Fields:

- **subject**: the definition above.
- **unitCount**: how many of the subject's units are **not** archived.
- **yearLevels**: the years of those units, ascending by number, as a label: `Year 11 & 12` when both, `Year 12` or `Year 11` when one. Empty when unitCount is 0.
- **allArchived**: the subject has units and every one is archived.
- **toReview**: the number of **distinct** concept ids in the lists of the unarchived units. 0 when allArchived. A skill shared by two units is counted once.

Display rules (from the spec):
- meta line = `"{unitCount} unit"` (1) or `"{unitCount} units"` (other), ` · `, `yearLevels`; when allArchived the line is `All units archived`.
- the "to review" pill shows only when `toReview` is above 0.
- when the archive list could not be read, `archivedIds` is empty, so the card counts every unit; when the review data could not be read, `reviewIds` is empty, so there is no pill.

### Relationships

Unit → exactly one subject. Subject → zero or more units. The card summary for a subject is a function of that subject's units plus this student's archives and review ids; it is never shared between students and never cached.

## Subject page view (derived)

`subjectUnitsView(subjectUnits, archivedIds, showAll)`:

- **years**: Year 12 then Year 11, only years that have units; each with its rows (newest first), each row `{ unit, archived, canArchive, visible }`, and `hidden` (all rows archived while "Show all" is off).
- **allArchived**: "Show all" is off and every year is hidden.
- **showSwitch**: any unit is archived or old enough to archive (the 14-day rule, unchanged).

### State transitions

None new. Archiving and unarchiving are the existing route; the page re-renders after `router.refresh()`.
