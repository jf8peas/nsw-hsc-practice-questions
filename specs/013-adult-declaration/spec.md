# Feature Specification: 18+ Declaration

**Feature Branch**: `013-adult-declaration` (name only; no branch created)

**Created**: 2026-12-26

**Status**: Draft

**Input**: User description: "18+ declaration: a setting that lets a signed-in student declare that they are 18 or over, and remove that declaration." The full prompt is kept in `specify-prompt.md` beside this file.

## Why

A later feature, a Claude connector, will let students voice-chat with Claude about their quiz answers from their own Claude account. Claude accounts require users to be 18 or over. That feature needs a way to know which students have said they are 18 or over. This feature is only that declaration. It ships on its own, so a student who is 18 can set it now, before any feature uses it. Constitution v2.19.0 (Principle II) already allows it.

## Terms

- **Declaration**: a student's own statement, saved with the date they made it, that they are 18 or over. Self-declared and unverified.
- **Declared / not declared**: a student is declared while a declaration is saved and not declared otherwise.
- **Account page**: the page at `/account` where a signed-in student sees their details and sets or removes the declaration.
- **Declaration check**: the single server-side question "has this student declared they are 18 or over?", for later features to use.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Declare I am 18 or over (Priority: P1)

A signed-in student who has turned 18 taps their name in the header, reads what the setting is for on the account page, and taps "I confirm I am 18 or over". The page then shows the date they confirmed.

**Why this priority**: This is the feature. It alone gives later features something to rely on.

**Independent Test**: Sign in as an undeclared student, open the account page from the header, confirm, and check the page shows the Sydney date and the saved state survives a reload.

**Acceptance Scenarios**:

1. **Given** a signed-in student on any page with the header, **When** they tap their name, **Then** the account page opens showing their name, their email (read-only) and the "Features for students 18 and over" section.
2. **Given** a student who is not declared, **When** the account page shows, **Then** it says some planned optional features will be for students 18 or over, that there are none yet, that quizzes, marking and progress work the same either way, that they should confirm only if they have already turned 18, that the date of confirmation is saved and not their age or date of birth, and that they can remove it at any time; and it offers the button "I confirm I am 18 or over".
3. **Given** the student taps the button, **When** the save completes, **Then** the page reads "You confirmed you are 18 or over on <date>." with the date in Sydney time, and offers "Remove my confirmation".
4. **Given** the save is in progress, **When** the student looks at the button, **Then** it shows a pending state.
5. **Given** the save fails, **When** the page responds, **Then** it says the save failed and still shows the true saved state.
6. **Given** a student who is declared, **When** they tap "I confirm" again (for example from a second tab), **Then** the original date is kept.

---

### User Story 2 - Remove my declaration (Priority: P1)

A student who has declared taps "Remove my confirmation". It takes effect at once, with no extra confirmation step.

**Why this priority**: The student must always be able to take the statement back; later features depend on removal being immediate.

**Independent Test**: Declare, remove, and check the page shows not declared and the declaration check answers no on its very next call.

**Acceptance Scenarios**:

1. **Given** a declared student, **When** they tap "Remove my confirmation", **Then** the page shows the not-declared text and button with no second prompt.
2. **Given** a student who removed their declaration, **When** a later feature runs the declaration check, **Then** it answers no.
3. **Given** a removed declaration, **When** the student declares again, **Then** a new date (the time of the new confirmation) is saved.
4. **Given** a student who is not declared, **When** a remove request arrives, **Then** nothing changes and no error is shown.
5. **Given** the removal fails, **When** the page responds, **Then** it says so and still shows the true saved state.

---

### User Story 3 - Later features can rely on the declaration (Priority: P1)

A later feature asks the declaration check whether a student has declared. It answers yes only while a declaration is currently saved. Nothing calls it yet apart from its tests.

**Why this priority**: This is the reason the declaration exists, and the privacy rules around it (never trust a stale copy) are what make it safe to rely on.

**Independent Test**: Run the check for a never-declared, a declared, a removed and a database-unavailable case.

**Acceptance Scenarios**:

1. **Given** a student with no declaration, **When** the check runs, **Then** it answers no.
2. **Given** a currently declared student, **When** the check runs, **Then** it answers yes.
3. **Given** a student who declared and then removed it, **When** the check runs, **Then** it answers no, even if their sign-in session is still valid from before the removal.
4. **Given** the database cannot be reached, **When** the check runs, **Then** it answers no.

---

### User Story 4 - Everyone else sees almost no change (Priority: P2)

Students who are under 18, or who never open the account page, are not asked anything. The only visible change is that their name in the header is a link, and the sign-in notice says a little more.

**Why this priority**: Most students cannot truthfully say yes, so prompting everyone would invite false declarations.

**Independent Test**: Sign in as a new and an existing student and check there is no banner, pop-up, prompt or email, and that quizzes, marking and progress are unchanged.

**Acceptance Scenarios**:

1. **Given** an existing or new student, **When** they sign in and use the app, **Then** they see no banner, pop-up, one-time prompt or email about the declaration.
2. **Given** a student who has not opened the account page, **When** they use quizzes, marking and progress, **Then** these behave exactly as before.
3. **Given** a student at 360px width, **When** the header shows, **Then** it has no extra item and their name is the link.

---

### User Story 5 - Clearer sign-in notice and teacher handling (Priority: P2)

The sign-in page's "What we keep" list says a student's confirmation date is kept if they choose to confirm, and now also says what happens to a photo of an answer. The README tells the teacher how to clear a false declaration and lists the declaration date in the school consent paragraph.

**Why this priority**: The notice must be true before students can declare, and the teacher needs a way to act on a false declaration.

**Independent Test**: Read the sign-in notice and README, and run the teacher's statement against a test database.

**Acceptance Scenarios**:

1. **Given** the sign-in page, **When** a student reads "What we keep", **Then** it includes "If you choose to confirm you are 18 or over, the date you confirmed it."
2. **Given** the same list, **When** a student reads it, **Then** it says a photo of an answer is sent to an AI provider to be read, that the provider may use it for training, that the app does not keep the photo, and that they should keep personal information out of photos.
3. **Given** a teacher who knows a declaration is false, **When** they run the README's statement for that student's email, **Then** the declaration is cleared and the student shows as not declared.
4. **Given** a cleared student, **When** they open the account page, **Then** they may declare again; this is accepted.

---

### Edge Cases

- The database is unavailable when the account page opens: the page still opens, says the setting cannot be shown right now, and does not show the student as declared or not declared, and offers no button that implies a state.
- The database is unavailable when a button is tapped: the page says the save failed and does not claim a new state.
- A request carries a user id, date or any other data in its body: it is ignored; the student comes from their session and the time from the server.
- A signed-out visitor opens the account page or calls the declaration request: the page requires sign-in; the request is refused as unauthorised.
- A student's declaration is cleared by the teacher while they are signed in: the next page load or check shows not declared.
- A student is deleted (by the teacher's command or automatic retention) and signs in again: they start not declared.
- A student signs in again after declaring: the declaration is unchanged.
- A student declares or removes: this does not count as activity for the 2-year retention clock.
- One student declaring or removing never changes another student's record.
- Students who existed before this feature shipped are all not declared; nobody is assumed to be 18 or over.

## Requirements *(mandatory)*

### Functional Requirements

**Stored data**

- **FR-001**: The system MUST save, per student, at most one value for the declaration: the date and time they confirmed. No value means not declared.
- **FR-002**: The system MUST NOT store the student's age or date of birth, or any history of past declarations or removals. Removing a declaration clears the saved value.
- **FR-003**: Every student who existed before this feature ships MUST be not declared afterwards. No back-fill, no default and no assumption that anyone is 18 or over.
- **FR-004**: The declaration MUST be deleted with the student by both the delete-student command and automatic retention, and a deleted student who signs in again MUST start not declared.
- **FR-005**: Declaring or removing MUST NOT count as student activity for retention.
- **FR-006**: Signing in MUST NOT change the declaration.

**Account page**

- **FR-007**: The account page MUST require sign-in, and MUST show the student's name and email from their Google account, read-only, and a section titled "Features for students 18 and over".
- **FR-008**: When the student is not declared, the section MUST read: "Some optional features we are planning will be only for students who are 18 or over. There are none yet. Quizzes, marking and your progress work the same either way." and "Only confirm this if you have already turned 18. We save the date you confirm, not your age or date of birth. You can remove it at any time." with the button "I confirm I am 18 or over".
- **FR-009**: When the student is declared, the section MUST read "You confirmed you are 18 or over on <date>." with the date in Sydney time, with the button "Remove my confirmation". Removal MUST take effect at once with no extra confirmation step.
- **FR-010**: Each button MUST show a pending state while its request is in progress. If a request fails, the page MUST say so and show the true saved state.
- **FR-011**: If the database is unavailable, the page MUST still open and say the setting cannot be shown right now. It MUST NOT show the student as declared or not declared.

**Header link**

- **FR-012**: The student's name in the header MUST link to the account page on every page that has the header, with no new header item.
- **FR-013**: The link MUST have an accessible name that says it opens the account page, MUST be a tappable size on a phone, and MUST keep the student's email as its hover title.
- **FR-014**: The header MUST still fit at 360px width.

**Existing students**

- **FR-015**: Existing and new students MUST be treated the same. The system MUST NOT show a banner, pop-up, one-time prompt or email about the declaration. A prompt at the point of use belongs to the later connector spec.

**Server behaviour**

- **FR-016**: The system MUST provide one route for the declaration: a declare request and a remove request. Neither takes anything from the client: the student comes from the session, the time from the server, and any request body is ignored.
- **FR-017**: Both requests MUST be safe to repeat. Declaring again MUST keep the original date; declaring after a removal MUST record a new date; removing when not declared MUST change nothing.
- **FR-018**: A signed-out request MUST be refused as unauthorised. A request made while the database is unavailable MUST be refused as service unavailable.
- **FR-019**: Each request MUST change only the signed-in student's own record.
- **FR-020**: The system MUST provide one server-only declaration check, for later features, that answers whether a student has declared. It MUST read the database on every call, never a copy in the sign-in session. No saved value, a removed declaration, and an unavailable database MUST all answer no; only a currently saved declaration answers yes. Nothing in the app calls it yet apart from its tests.

**Teacher access**

- **FR-021**: Only the student MAY set the declaration in the app. The app MUST NOT show the declaration to a teacher or provide any teacher or admin screen or script for it.
- **FR-022**: The README's "For the teacher" section MUST give this statement for clearing a declaration directly in the database: `update users set adult_declared_at = null where lower(email) = lower('student@example.com');`. It MUST NOT be added to `docs/teacher-queries.sql`, which stays read-only.
- **FR-023**: A student MAY declare again after a teacher clears it. The system MUST NOT store a blocking value.

**Notices and consent**

- **FR-024**: The sign-in page's "What we keep" list MUST add: "If you choose to confirm you are 18 or over, the date you confirmed it."
- **FR-025**: The same list MUST add that a photo of an answer is sent to an AI provider to be read, that the provider may use it for training, that the app does not keep the photo, and that students should keep personal information out of photos.
- **FR-026**: The README's "Before launch" school consent paragraph MUST include the declaration date among the data the school consents to.
- **FR-027**: The notice's wording about sending answers to Claude, including the "is not shared" line, MUST be left unchanged and is for the connector spec.

**Tests**

- **FR-028**: Automated tests MUST cover: the users table's exact column list gaining the declaration and nothing else; students existing before the migration being not declared; declare, repeat, remove, repeat removal and declare again, never changing another student's record; a user id or date in the request body having no effect; unauthorised when signed out and unavailable when the database is down; signing in again leaving a declaration unchanged; the declaration check answering no for no value, removed and database-unavailable and yes only for a current declaration; the account page in the declared, not-declared and database-unavailable states; and the header name linking to the account page. This also satisfies Constitution Quality Gates: the 18+ check refuses a student who has not declared, has withdrawn or cannot be checked because the database is down.
- **FR-029**: The rest of the existing test suite MUST pass unchanged, apart from tests that describe the header, the sign-in notice or the users columns.

### Out of Scope

The connector, a "Chat with Claude" button, connector tokens, age verification, collecting an age or date of birth, any teacher or admin screen or script, and any change to quizzes, marking or progress.

### Key Entities

- **Student**: gains one optional attribute, the time they declared they are 18 or over. Not declared when empty. Deleted with the student.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A student who is 18 can reach the setting from any page with the header and declare in two taps (name, then confirm).
- **SC-002**: After a removal, the very next declaration check answers no, including while the student's sign-in session is still valid.
- **SC-003**: A student who never opens the account page sees no difference in the app except that their name is a link and the sign-in notice reads differently.
- **SC-004**: On a database outage, the account page never shows a student as declared or not declared, and the declaration check never answers yes.
- **SC-005**: No students are declared immediately after the migration (0 of all existing students).
- **SC-006**: Validation, lint, the full test suite and the production build all pass, and the changes are left uncommitted.

## Assumptions

- The header already shows the signed-in student's name and email; the name becomes the link and nothing else is added.
- The 2-year retention clock and the delete-student command already remove everything stored per student; the new value is covered once it is part of the student's record.
- "Sydney time" means the Australia/Sydney zone, matching other dates in the app.
- The date shown is a calendar date (for example "26 December 2026"); the saved value keeps the full time.
- The self-declaration is unverified and cannot be proved either way; the school's consent and the teacher's database edit are the only checks.
- A student who is declared under a stale tab sees the true state after the next request; no live syncing is needed.
- Constitution v2.19.0 already permits this stored value and requires the declaration check to read the database each time and treat an unavailable database as not declared.
