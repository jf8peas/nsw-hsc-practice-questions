# Feature Specification: Subject menu

**Feature Branch**: `016-subject-menu` (no branch created; work stays on the current branch, uncommitted)

**Created**: 2027-01-01

**Status**: Draft

**Input**: User description: "Subject menu: the home page shows the subjects (Economics, English, Physics) instead of one long list of units. Choosing a subject opens its own page with only that subject's units." Full settled description: `specs/016-subject-menu/specify-prompt.md`. Approved design: `design/v002/README.md` and `design/v002/mockups/`.

## Why

Home lists all 16 units from three subjects in one long list. A student has to scroll past other subjects to find theirs, and the list grows with every new unit. Home should show the subjects; each subject gets its own page of units.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Choose a subject, then a unit (Priority: P1)

A signed-in student opens home and sees a card for each subject. They choose one and see only that subject's units, then open a unit.

**Why this priority**: This is the whole feature. Without it, nothing changes for the student.

**Independent Test**: Sign in, open home, choose Physics, and check that only Physics units appear and that one more tap opens a unit.

**Acceptance Scenarios**:

1. **Given** a signed-in student, **When** they open home, **Then** they see the heading "Subjects", the line "Choose a subject to see its units.", and one card each for Economics, English and Physics, in that order, and no unit list.
2. **Given** home, **When** the student chooses a card (anywhere on it), **Then** they reach that subject's page at `/subject/economics`, `/subject/english` or `/subject/physics`.
3. **Given** a subject page, **When** it loads, **Then** it shows the subject's name, "Pick a unit to practise.", and only that subject's units, Year 12 first then Year 11, newest first, each as the existing unit card.
4. **Given** the subject page, **When** the student chooses a unit, **Then** the unit opens at its existing address.
5. **Given** a subject page for a subject whose units are all in one year (English: Year 12 only), **Then** the other year's heading is not shown and there is no "More units coming soon" box.
6. **Given** a unit that has one question per attempt, **Then** its card reads "1 question per attempt".
7. **Given** an address `/subject/<anything else>`, **Then** the not-found page is shown.
8. **Given** a signed-out visitor, **When** they open a subject page, **Then** they go to sign-in, as on every other page.

---

### User Story 2 - Subject cards tell the truth about what is inside (Priority: P1)

Each card shows the unit count with year levels and how many concepts are waiting for review, counting only units the student has not archived.

**Why this priority**: A card that disagrees with the list it opens is confusing; the numbers are the main reason to choose one card over another.

**Independent Test**: Archive a unit and check that the card's count, year levels and review number change to match the subject page.

**Acceptance Scenarios**:

1. **Given** a student who has archived nothing, **Then** the cards read "8 units · Year 11 & 12", "3 units · Year 12" and "5 units · Year 11 & 12" (for the current content), and "1 unit · Year 12" would be used for a single unit.
2. **Given** archived units, **Then** they are left out of the count, the year levels and the review number on every card.
3. **Given** uncleared concepts, **Then** "{n} to review" is the number of different uncleared concepts across that subject's unarchived units; a skill shared by the unseen-text and comparative-text units and uncleared in both counts once.
4. **Given** nothing to review, **Then** the card has no review pill.
5. **Given** every unit in a subject is archived, **Then** the card stays, still opens the subject page, reads "All units archived" in place of the count and year levels, and has no pill.
6. **Given** another student's results or archives, **Then** they never affect this student's numbers.
7. **Given** an old bookmark to `/?all=1`, **Then** the normal subject menu opens; home has no "Show all" switch.

---

### User Story 3 - Archive and "Show all" per subject (Priority: P2)

Archiving works as before, but "Show all" lives on each subject page and affects only that subject.

**Why this priority**: Existing behaviour that must survive the move; no student may lose an archived unit.

**Independent Test**: On the Physics page, archive a unit, turn on "Show all", see it muted with "Unarchive", and check that the English page is unaffected.

**Acceptance Scenarios**:

1. **Given** a subject with a unit that is archived or old enough to archive, **Then** the subject page shows the "Show all" switch; otherwise it does not.
2. **Given** a subject opened from home, **Then** "Show all" is off; turning it on is part of the page address, as now.
3. **Given** "Show all" on, **Then** archived units appear muted with "Unarchive"; the 14-day rule and the Archive / Unarchive behaviour are unchanged.
4. **Given** every unit in the subject archived and "Show all" off, **Then** the page reads "All Physics units archived. Turn on Show all to see them." with that subject's name.
5. **Given** a year whose units are all archived and "Show all" off, **Then** that year's heading is hidden.
6. **Given** units archived before this feature, **Then** they remain archived.

---

### User Story 4 - Getting back (Priority: P2)

Back arrows go up one level: unit to its subject, subject to home. The logo goes home.

**Why this priority**: Without it a student lands on the wrong list after opening a unit.

**Independent Test**: Open each unit and check that its back arrow goes to its own subject's page.

**Acceptance Scenarios**:

1. **Given** any unit page, **When** the student uses the back arrow, **Then** they reach that unit's subject page.
2. **Given** a subject page, **Then** its back arrow goes to home; home has no back arrow.
3. **Given** My progress, the account page or the not-found page, **Then** back still goes to home.
4. **Given** the not-found page, **Then** its button reads "Back to subjects" and its message no longer says "unit".
5. **Given** the empty My progress page, **Then** its button reads "Choose a subject" and its text matches.
6. **Given** any existing unit, quiz or attempt address, **Then** it still works.

---

### User Story 5 - Database unavailable (Priority: P2)

Nothing breaks when the database cannot be read.

**Why this priority**: The constitution-level rule that the home experience must never break because of an outage, carried to the new page.

**Independent Test**: Simulate the outage (all, archive list only, review counts only) on both pages.

**Acceptance Scenarios**:

1. **Given** the database is unavailable, **Then** home shows every subject card counting all units, with no pills and no error.
2. **Given** the database is unavailable, **Then** a subject page lists all its units with no pills, Archive buttons, switch or error.
3. **Given** only the archive list or only the review counts fail, **Then** the page shows what it has, without an error.

---

### User Story 6 - Adding content later (Priority: P3)

A maintainer adds a unit by giving it a subject, or adds a subject in one place.

**Why this priority**: Keeps growth cheap, but no student sees it today.

**Independent Test**: Remove a unit's subject and confirm the content check fails.

**Acceptance Scenarios**:

1. **Given** a unit with no subject or an unknown one, **Then** the content check fails.
2. **Given** a new subject (one entry in the subject list and one drawing), **Then** its card appears once it has a unit; a subject with no units has no card. **Given** a subject with no drawing, **Then** type checking fails.
3. **Given** the README, **Then** it covers the home row, the subject page, "a new unit needs a subject", how to add a subject, and design/v002 beside design/v001.

### Edge Cases

- Every unit in every subject archived: all three cards read "All units archived" and still open.
- A subject whose units span both years shows "Year 11 & 12"; one year shows "Year 12" or "Year 11".
- A subject page opened with "Show all" on but nothing to show all of: the switch is hidden and the page lists units normally.
- A student with archived units and the database later unavailable: all units are shown (archives unreadable), with no error.
- Layout: over 600 px cards sit side by side with the drawing on top; at 600 px and under they stack with the drawing on the left. All three cards fit without scrolling at 390 × 844; nothing overflows sideways at 360 px.
- Unit ids, question ids, concept ids and unit titles do not change, so stored results stay attached.

## Requirements *(mandatory)*

### Functional Requirements

**Subject on each unit**

- **FR-001**: Every unit MUST have exactly one subject: Economics, English or Physics. It is public information set in the unit's own content, never derived from the unit id or title.
- **FR-002**: The content check MUST fail for a unit with no subject or an unknown subject.
- **FR-003**: Unit ids, question ids, concept ids and unit titles MUST NOT change.
- **FR-004**: Each subject MUST be defined by one entry in the subject list (its name and address) and one drawing, and a subject without a drawing MUST fail type checking. Its card appears once it has a unit, and a subject with no units has no card.

**Home**

- **FR-005**: Home MUST show "Subjects", then "Choose a subject to see its units.", then one card per subject in alphabetical order, and no unit list.
- **FR-006**: Each card MUST be a single link showing a decorative drawing, the subject's name, the unit count with year levels ("5 units · Year 11 & 12", "3 units · Year 12", "1 unit · Year 12"), and "{n} to review".
- **FR-007**: Count, year levels and review number MUST cover only units the student has not archived.
- **FR-008**: "{n} to review" MUST be the number of distinct uncleared concepts across those units (a shared skill counts once) and MUST be omitted when zero.
- **FR-009**: When every unit in a subject is archived, the card MUST remain, open the subject page, show "All units archived" instead of count and year levels, and show no pill.
- **FR-010**: Home MUST have no "Show all" switch; `/?all=1` MUST open the normal subject menu.

**Subject page**

- **FR-011**: `/subject/economics`, `/subject/english` and `/subject/physics` MUST exist; any other subject address MUST show the not-found page; sign-in MUST be required.
- **FR-012**: A subject page MUST show the subject's name, "Pick a unit to practise.", and that subject's units only, Year 12 then Year 11, newest first, using the existing unit card.
- **FR-013**: A year with no units in the subject MUST be left out with its heading, and the "More units coming soon" box MUST be removed.
- **FR-014**: Year labels MUST look as now but be real headings for screen readers.
- **FR-015**: A unit with one question per attempt MUST read "1 question per attempt".

**Archiving**

- **FR-016**: Archive, Unarchive, the 14-day rule and the muted look of archived units MUST stay as they are.
- **FR-017**: "Show all" MUST be on the subject page, apply only to that subject, be part of the page address, and be off when a subject is opened from home.
- **FR-018**: The switch MUST show only if the subject has a unit that is archived or old enough to archive.
- **FR-019**: With every unit archived and "Show all" off, the page MUST read "All {Subject} units archived. Turn on Show all to see them."
- **FR-020**: Units already archived MUST stay archived.

**Navigation**

- **FR-021**: A unit page's back arrow MUST go to that unit's subject page; a subject page's back arrow MUST go to home; the logo MUST go to home; home has no back arrow.
- **FR-022**: My progress, the account page and the not-found page MUST still go back to home.
- **FR-023**: The not-found button MUST read "Back to subjects" and its message MUST not say "unit".
- **FR-024**: The empty My progress button MUST read "Choose a subject" and its text MUST match.
- **FR-025**: Unit, quiz and attempt addresses MUST NOT change.

**Database unavailable**

- **FR-026**: With the database unavailable, home MUST show every card counting all units, with no pills and no error; a subject page MUST list all its units with no pills, Archive buttons, switch or error.
- **FR-027**: If only the archive list or only the review counts cannot be read, each page MUST show what it has.

**Look and accessibility**

- **FR-028**: Over 600 px cards MUST sit side by side with the drawing on top; at 600 px and under, stacked with the drawing on the left. All three cards MUST fit without scrolling at 390 × 844, and nothing MUST overflow sideways at 360 px.
- **FR-029**: The feature MUST use the existing design tokens and card styles and MUST NOT edit `styles/tokens.css`; the drawings come from `design/v002/subject-art/`.
- **FR-030**: Drawings MUST be hidden from screen readers; cards MUST have a visible keyboard focus outline.

**Documentation and tests**

- **FR-031**: The README MUST be updated as in User Story 6.
- **FR-032**: Tests MUST cover: every unit has a valid subject and the three subject pages together list every unit exactly once; home ordering, no card for an empty subject, "unit"/"units", one- and two-year labels, archived units excluded from every number, the all-archived card, a shared skill counted once, no pill at zero, other students' data never counted; subject page contents, order, empty years, "Show all", switch and all-archived note per subject, unknown subject not found, signed-out redirect; back links per unit; database unavailable and each read failing alone on both pages.
- **FR-033**: The existing home tests (home-units, home-archive, home-review, content-order) MUST move to the new pages and keep the behaviour they protect. The rest of the suite MUST pass unchanged, apart from test units gaining a subject and tests describing the back link or the changed wording.

### Out of Scope

Changes to quizzes, marking, concept progress, the archive rules or archive route; any header change; a new unit card design; search, filters or sorting; remembering the last subject; a subject filter on My progress; a NEW marker on subject cards; any Claude connector change; any database change; any new dependency. No constitution amendment is needed: nothing new is stored about a student, no AI model is called, and no dependency is added.

### Key Entities

- **Subject**: one of Economics, English, Physics; has a name and an address (one entry in the subject list) and a drawing (kept beside the other drawings and checked against the list); owns the units that name it.
- **Unit**: gains exactly one subject (public content); everything else unchanged.
- **Subject card summary (derived per student)**: unarchived unit count, year levels, distinct uncleared concept count, all-archived flag.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: From home, a student reaches any unarchived unit in two taps and never sees another subject's units on the way.
- **SC-002**: On a 390 × 844 phone, all three subjects can be chosen without scrolling.
- **SC-003**: No student loses an archived unit, a result or a bookmark to a unit.
- **SC-004**: Every subject card's count and year levels equal what the subject page shows with "Show all" off. The card's review number equals the number of distinct uncleared concepts across those units, so it can be lower than the sum of the unit pills when units share skills.
- **SC-005**: With the database unavailable, home and every subject page still let a student reach every unit, with no error shown.
- **SC-006**: The project's validate, lint, test and build checks pass, and the changes are left uncommitted.

## Assumptions

- Home's "YEAR 11 & 12" header subtitle and the rest of the header are unchanged; the phone mockups omit the student's name only for space.
- Subject pages are listed at the addresses above using each subject's lower-case name; the address is part of the one-place subject definition.
- The existing "Show all" address parameter (`all=1`) is reused on subject pages.
- A subject page with nothing visible because the database could not report archives shows all units (archives unreadable means none archived).
- The mockups' "to review" numbers and student name are sample data and are not requirements.
- Sentence case and British spelling ("practise") as written in the settled wording.
