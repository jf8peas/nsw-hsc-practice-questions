# Feature Specification: Learn and Practise with Claude

**Feature Branch**: `015-claude-learn-practise` (name only; no branch created)

**Created**: 2026-12-27

**Status**: Draft

**Input**: User description: "Add a 'Chat with Claude' button which fires up the Claude app, provides context by way of linking the correct database items, and tells Claude to present the learning and then request more questions by way of voice chat." Follow-up decisions: phone use is not a concern because students can use a PC; the app is only used for testing at the moment, so school consent does not hold this up.

## Why

Spec 014 lets a declared student's own Claude account read their results, and puts a "Chat with Claude" button on a finished attempt's page. Three things are missing. The student has to find the attempt in their history before they see the button. There is no way to start from a single concept to review. And Claude is told to discuss lost marks, not to teach an idea and then give practice on it. This feature closes those gaps.

This spec extends spec 014. Everything in spec 014 still applies unless this spec says otherwise.

## Terms

- **Declared**, **connected student**, **connector**, **finished result**: as in spec 014.
- **Finish screen**: what the student sees when an attempt ends: "Quiz complete" for multi-question quizzes, or the final result state for units with one question per attempt.
- **Concept to review**: a concept, skill or writing tip on the student's uncleared list on a unit page ("Concepts to review" or "Things I need to know").
- **Approved summary**: the reviewed bullet points the app already shows when a student opens a concept to review.
- **Learning chat**: a Claude chat started from one of the app's buttons.
- **Practice question**: a new question Claude makes up in a learning chat. It is not from the app's question bank and is not marked by the app.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Go from a finished quiz straight to Claude (Priority: P1)

A declared student finishes a quiz on a PC. The finish screen has a "Chat with Claude" button. They press it, Claude opens with a prompt naming that result, they send it and switch on voice. Claude reads the result, picks the idea that cost the most marks, teaches it, and then asks practice questions.

**Why this priority**: The end of a quiz is when the mistakes are fresh, and today the button is not there.

**Independent Test**: As a declared, connected student, finish a quiz, press the button on the finish screen, send the prompt, and check Claude opens the right result.

**Acceptance Scenarios**:

1. **Given** a declared student on the finish screen of a saved, finished attempt, **When** the screen shows, **Then** it has a "Chat with Claude" button.
2. **Given** they press it on a PC with the Claude desktop app, **When** Claude opens, **Then** a new chat has the prompt filled in, ready to send.
3. **Given** the prompt is sent, **When** Claude reads the result, **Then** it is the attempt the student just finished. Claude reads it through the connector, using the identifier in the prompt; the student does not have to describe or find it.
4. **Given** any unit type, including those with one question per attempt, **When** the attempt is finished, **Then** its finish screen has the button.
5. **Given** a question part-way through an unfinished quiz, **When** its marks and feedback show, **Then** there is no button.

---

### User Story 2 - Learn one concept to review (Priority: P1)

On a unit page, a declared student sees "Learn with Claude" beside each concept to review. They press it beside "Banked tracks". Claude opens with a prompt naming that concept, reads the app's approved summary of it, teaches it and then gives practice.

**Why this priority**: This is the "present the learning" half of the request, and the concept list is where the app already says what to learn next.

**Independent Test**: Press the button beside one concept, send the prompt, and compare what Claude receives with what the unit page shows for that concept.

**Acceptance Scenarios**:

1. **Given** a declared student with concepts to review, **When** they open the unit page, **Then** each listed concept has a "Learn with Claude" button.
2. **Given** a concept with an approved summary, **When** Claude looks it up, **Then** it receives the concept's name and description, its unit, the approved bullet points, how many correct answers are still needed and when it was last missed.
3. **Given** a concept with no approved summary, **When** Claude looks it up, **Then** it receives the rest and is told there is no summary; nothing unreviewed is sent.
4. **Given** an essay unit that shows the student a line on what was missing for a concept, **When** Claude looks up that concept, **Then** the same line is included.
5. **Given** a concept the student has since cleared, **When** Claude looks it up, **Then** it is told only that the concept is not on the student's list, in the same words as for any other concept that is not on it.
6. **Given** any concept lookup, **When** the reply is inspected, **Then** it does not say which questions are tagged with that concept.

---

### User Story 3 - Claude teaches, checks, then practises (Priority: P1)

In a learning chat Claude explains one idea briefly, checks the student has understood, then asks new practice questions one at a time. It says how each answer went and why, and keeps going until the student wants to stop.

**Why this priority**: Without this the buttons only lead to a discussion of lost marks.

**Independent Test**: Read the guidance Claude receives and check it sets out each step; then run one learning chat by voice from a result and one from a concept.

**Acceptance Scenarios**:

1. **Given** a chat started from a concept, **When** Claude begins, **Then** it teaches that concept in a short explanation with one example, and asks a question to check understanding before any practice.
2. **Given** a chat started from a result, **When** Claude begins, **Then** it names the ideas that cost marks, starts with the one that cost the most, and offers the student the choice of another.
3. **Given** the student shows they understand, **When** practice starts, **Then** Claude asks one new practice question at a time and waits for the answer.
4. **Given** a wrong or partial answer, **When** Claude responds, **Then** it gives a hint and lets the student try again before explaining.
5. **Given** correct answers, **When** practice continues, **Then** the questions get harder; after repeated wrong answers they get easier or Claude re-teaches the idea.
6. **Given** a practice question, **When** Claude asks it, **Then** it is new and does not repeat a question from the student's results, because those return in retests.
7. **Given** a writing unit, **When** Claude gives practice, **Then** the student does the writing or says the sentence aloud, and Claude never writes or rewrites it for them.
8. **Given** the student says they want to stop, **When** Claude ends, **Then** it sums up what went well and what to work on, and says that practice in the chat does not clear concepts in the app.

---

### User Story 4 - Know what to do if Claude does not open or cannot reach the results (Priority: P1)

A student who has not connected Claude, or does not have the desktop app, is told what to do and is not left with a button that does nothing. The same goes for a student whose app says Claude is connected when the connector has been removed or switched off in Claude.

**Why this priority**: A dead button looks like a broken app. And if Claude cannot reach the connector, it could make up a lesson that has nothing to do with the student's results.

**Independent Test**: Press a button as a declared but unconnected student, on a PC without the Claude desktop app, and after removing the connector in Claude only.

**Acceptance Scenarios**:

1. **Given** a declared student who has not connected Claude, **When** they press a button, **Then** the app tells them to connect first and links to the account page, and Claude is not opened.
2. **Given** a PC without the desktop app, **When** the button is pressed, **Then** the page still shows a way to open Claude in the browser, and that the prompt has been copied.
3. **Given** the prompt cannot be copied, **When** the button is pressed, **Then** the prompt is shown so the student can copy it by hand.
4. **Given** Claude has opened, **When** the student looks back at the app, **Then** a short note tells them to send the prompt and then press the voice button to talk.
5. **Given** the app shows Claude as connected but the connector has been removed or switched off in Claude, **When** the student sends the prompt, **Then** Claude says it cannot reach their results and tells them to switch the connector on, or add it again from the app's account page. It does not teach from guesses.
6. **Given** the same student opens the account page, **When** they look at the Claude section, **Then** they can add the connector to Claude again without disconnecting first.
7. **Given** a student was told to connect first, **When** they connect in another tab, come back and press the button again, **Then** it opens Claude without reloading the page or repeating the quiz.

---

### Edge Cases

- **The last answer has not saved yet**: the finish screen does not show the button until the attempt is saved as finished, so Claude never opens a result that is missing answers.
- **The database is unavailable**: declaration and connection cannot be checked, so no button shows. The rest of the page works as now.
- **Full marks**: the button still shows. Claude says nothing was lost and offers harder practice on the same unit.
- **The declaration is withdrawn with the page still open**: the button may still be visible, but the connector returns no data (spec 014).
- **The same skill is listed in two units**: the lookup is for the unit the button was pressed in, with the shared count the app shows there.
- **The concept has been removed from the app**: the lookup replies that it was not found, in the same words as for an unknown concept.
- **The student has archived the unit**: archiving only takes a unit off the home page, so its buttons and lookups work as normal.
- **Claude is asked about a concept without a button press**: Claude can find it from the "Things I need to know" list and look it up in the same way.
- **The student asks Claude to update their progress**: Claude cannot; it says to take the quiz again in the app.
- **A practice answer needs working or a diagram**: Claude suggests working on paper and saying the result, or typing it.
- **A long concept list**: each button names its concept for screen reader users, so the buttons can be told apart.

## Requirements *(mandatory)*

### Functional Requirements

**Buttons**

- **FR-001**: The finish screen of every unit type MUST show a "Chat with Claude" button to a declared student once the attempt is saved as finished.
- **FR-002**: Each concept to review on a unit page MUST show a "Learn with Claude" button to a declared student.
- **FR-003**: The existing button on a finished attempt's page (spec 014) MUST remain and behave the same way as the new ones.
- **FR-004**: No button may show during an unfinished attempt, including beside per-question feedback.
- **FR-005**: Undeclared students MUST NOT see any button. If the declaration cannot be checked, no button shows.
- **FR-006**: Each concept button MUST have an accessible name that includes its concept.

**Opening Claude**

- **FR-007**: On a PC, a button MUST open a new chat in the Claude desktop app with the prompt filled in. Where that is not possible, the student MUST have a visible way to open Claude in the browser.
- **FR-008**: Every press MUST also copy the prompt, or show it for copying by hand if copying is refused.
- **FR-009**: If the student has not connected Claude, pressing a button MUST tell them to connect first and link to the account page, and MUST NOT open Claude.
- **FR-009a**: The button MUST check the connection again when it is pressed or when the student returns to the page, so a student who has just connected can carry on. The link to the account page MUST NOT lose the finish screen.
- **FR-009b**: The account page MUST offer a way to add the connector to Claude with its name and address filled in, both when Claude is not connected and when the app believes it is, because the app cannot tell that a student has removed it in Claude.
- **FR-009c**: The connector's name in the account page's add link and in every prompt MUST come from one shared value, "NSW HSC Practice".
- **FR-010**: After a press, the page MUST tell the student to send the prompt and then press Claude's voice button. The app MUST NOT say that voice starts by itself.

**Prompts**

- **FR-011**: A result prompt MUST name the unit and date, carry the result's identifier, tell Claude to read it with the connector (by name), and ask Claude to teach the ideas that cost marks and then give practice questions.
- **FR-012**: A concept prompt MUST name the unit and the concept, carry both identifiers, tell Claude to look the concept up with the connector (by name), and ask Claude to teach it and then give practice questions.
- **FR-013**: No prompt may contain the student's answers, marks, feedback, name or email.
- **FR-013a**: Every prompt MUST itself tell Claude what to do if it cannot use the connector: say so, tell the student to switch it on or add it from the account page, and not guess. This cannot be left to the tutoring guidance, because Claude only receives that through the connector.

**Concept lookup**

- **FR-014**: The connector MUST let Claude look up one concept to review and receive exactly what the unit page shows this student for it: name, description, unit, approved summary, what was missing (where the unit shows it), correct answers still needed and date last missed.
- **FR-015**: The "Things I need to know" list Claude receives MUST identify each concept so that Claude can look it up.
- **FR-016**: Only approved summaries may be sent. Pending, failed or replaced summaries MUST NOT be sent or mentioned.
- **FR-017**: The lookup MUST NOT reveal which questions are tagged with a concept, and MUST NOT list the student's past misses by concept.
- **FR-018**: A cleared concept, an unknown one, a removed one, and one that has never been on this student's list MUST all get the same "not on the list" reply, so the reply cannot show that the student once missed it.
- **FR-019**: The lookup MUST follow every spec 014 rule: own data only, declaration and connection checked on every request, read-only, the shared per-student rate limit, minimal logging and no use of the daily AI cap.
- **FR-020**: Looking up a concept MUST NOT start the preparation of a summary or any other app-paid AI work.

**Tutoring guidance**

- **FR-021**: The guidance given to Claude MUST set out the learning chat: teach one idea briefly with an example; check understanding; ask new practice questions one at a time; hint before explaining; adjust difficulty; continue until the student stops; finish with a short summary.
- **FR-022**: The guidance MUST tell Claude to use the approved summary as the basis for teaching when there is one, and to stay within the 2027 NSW HSC syllabus and the unit.
- **FR-023**: The guidance MUST tell Claude that practice questions are new ones, never repeats of questions in the student's results, and never presented as real HSC or school exam questions.
- **FR-024**: The guidance MUST tell Claude to make clear that its view of a practice answer is not an app mark and does not clear a concept.
- **FR-025**: The spec 014 rules MUST remain in the guidance: do not hand over answers to past questions, never write or rewrite the student's work, and keep voice turns short with one question at a time.
- **FR-025a**: The guidance MUST tell Claude to work through a practice question itself before judging the answer, and to correct itself openly if it was wrong. The app does not check practice questions or answers.
- **FR-025b**: The guidance MUST tell Claude not to invent economic figures or quotations from set texts. It uses ones already in the student's results or the approved summary, or tells the student to check them.

**Tests**

- **FR-026**: Automated tests MUST cover: each button's presence for every unit type and its absence for undeclared, unfinished, unsaved and database-unavailable cases; the unconnected message; connecting and pressing again without a reload; the account page's add link in both states; one shared connector name; prompt contents, including both identifiers and the instruction for when the connector cannot be used; the lookup with and without an approved summary, for a cleared, unknown, removed and never-listed concept; no question-to-concept link in any reply; refusal when undeclared or disconnected; and that a lookup starts no AI work and changes nothing.
- **FR-027**: Committed tests MUST use invented passages only (spec 011).

### Out of Scope

Starting Claude's voice mode automatically; phone-specific behaviour beyond the copy and browser fallback; saving chats, practice questions or practice answers in the app; letting practice clear a concept or change a mark; a button during a quiz; giving Claude questions from the question bank; sending concept illustrations; a chat inside the app; teacher access.

### Key Entities

- **Concept view**: what Claude receives for one concept to review, built from the same rules as the unit page. Not stored.
- **Learning prompt**: the short text that opens a learning chat. It names a result or a concept and nothing else about the student. Not stored.

No new information about students is stored.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: From the finish screen, a connected student on a PC reaches a Claude chat about that result in 2 actions: press the button, send the prompt.
- **SC-002**: From a unit page, a connected student reaches a Claude chat about a chosen concept in the same 2 actions.
- **SC-003**: In 5 trial learning chats (at least 2 by voice, covering a physics, an economics and an English unit), Claude teaches before it asks practice questions and asks them one at a time in all 5.
- **SC-004**: In the same 5 chats, Claude repeats no question from the student's results and never writes the student's answer for them.
- **SC-005**: For every concept to review in the test set, what Claude receives matches what the unit page shows, with 0 differences.
- **SC-006**: 0 connector replies link a question to a concept or include an unapproved summary.
- **SC-007**: Learning chats use 0 of the app's daily AI cap.
- **SC-008**: Undeclared students see no change anywhere in the app.
- **SC-009**: Validation, lint, the full test suite and the production build all pass, and the changes are left uncommitted.
- **SC-010**: In all 5 trial learning chats, Claude reads the named result or concept through the connector before it starts teaching.
- **SC-011**: With the connector removed in Claude but still shown as connected in the app, Claude says it cannot reach the results, and teaches nothing invented, in 2 out of 2 tries (one from a result, one from a concept).

## Assumptions

- The PC is the main way students use this. Phones get the copied prompt and the browser link, but are not tested as part of this feature.
- The connector already works from Claude: on 27 December 2026 it returned the maintainer's own results list and "Things I need to know" list in a Claude chat. It has since been removed in Claude, to be added again under its new name once the buttons are deployed. Voice mode with the connector has not been recorded as tested; SC-003 covers it.
- Claude has no documented way for a link to start voice mode, so the student presses the voice button.
- A link cannot switch the connector on or approve its use. Claude decides to use it from the prompt, and may ask the student to allow it the first time.
- The app is only used for testing at the moment, so school consent (spec 014, T073) does not hold up this feature. It is still needed before students outside testing use it.
- Guidance sets Claude's default behaviour but cannot guarantee it, which is why SC-003 and SC-004 are checked by trial.
- Past misses are not listed by concept (FR-017) because that would show which questions carry which concept tag, and the constitution (Principle I) forbids sending per-question concept tags. Claude can still read a whole result and work out for itself what went wrong.
- The constitution limits what the connector's requests may identify to a result, a question number, a unit and a paging position. Looking up a concept needs a concept identifier added to that list, so the plan MUST propose a constitution amendment before any code is written.
