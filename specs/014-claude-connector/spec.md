# Feature Specification: Claude Connector for Quiz Results

**Feature Branch**: `014-claude-connector` (name only; no branch created)

**Created**: 2026-12-26

**Status**: Draft

**Input**: User description: "Claude connector for quiz results (spec 014): students who have declared they are 18 or over (spec 013) can connect their own Claude account, then use Claude's voice mode to talk about their quiz answers." The full prompt is kept in `specify-prompt.md` beside this file.

## Why

Students learn more from talking through why they lost marks than from reading feedback. Claude's voice mode only exists inside Claude's own apps, so the app cannot offer it directly. Instead, the app offers a connector that a student's own Claude account can call to read that student's results, and Claude runs on the student's own Claude plan, so the school pays nothing per chat. Claude accounts require users to be 18 or over, so this builds on the 18+ declaration (spec 013). It must not weaken the protections the app already has for answer keys, marking material and the prescribed text.

## Clarifications

### Session 2026-12-26

- Q: How long should an approval last? → A: No expiry. It lasts until the student disconnects (or is deleted); a withdrawn or cleared declaration returns no data without deleting it.
- Q: For a question with a retry that is not final yet, what does Claude get? → A: Everything the app has shown the student so far (the text of every try submitted, the marks and the feedback), but no model material until the app shows it, which is when the question is final.
- Q: Should the connector ship switched off until the school approves it? → A: No. It is on as soon as it is deployed, and school consent is handled outside the code.

## Terms

- **Connector**: the read-only service the app provides for Claude to call on a student's behalf.
- **Connected student**: a declared student who has approved Claude's access and not disconnected.
- **Declared**: the student currently has an 18+ declaration saved (spec 013). The declaration check is the one in spec 013 and reads the database every time.
- **Finished result**: a result for a question that is final, so the app already shows the student its marks, feedback and, where the unit allows, the model answer.
- **Student-visible material**: exactly what the app would show this student for this result at this moment, finished or not. Nothing more.
- **In-progress question**: a question with at least one submitted try but not yet final (for example, the retry is still open).
- **Account page**: the page at `/account` (spec 013).
- **Result**: one attempt, either a whole quiz or a single essay question. In the connector a result has a `result_id`.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Connect Claude and ask about my last essay (Priority: P1)

A declared student adds the connector to Claude by its web address, signs in with the same Google account they use for the app, reads the consent screen, and approves. In the Claude phone app they switch on voice mode and ask "why did I lose marks on my last Nepal essay?". Claude reads their actual essay and the marker's feedback and talks it through with them.

**Why this priority**: This is the whole feature. Without it nothing else has value.

**Independent Test**: With a declared test student who has a finished essay result, connect from a Claude client, ask about the last essay, and check the answer is based on that essay text and its feedback.

**Acceptance Scenarios**:

1. **Given** a declared, signed-in student, **When** they add the connector by its address in Claude, **Then** they are taken to sign in with Google and then to a consent screen.
2. **Given** the consent screen, **When** the student reads it, **Then** it says what Claude will be able to read, that it is read-only, that results sent to Claude leave the app and stay in their Claude chat history outside the app's 2-year deletion, and that they can disconnect at any time from the account page.
3. **Given** the student approves, **When** Claude next calls the connector, **Then** it can list their recent results, open one in full, and read their "Things I need to know" list and concept progress.
4. **Given** the student asks about their last Nepal essay, **When** Claude reads that result, **Then** it receives the question and its source, the plan and the full essay, the marks, and everything the marker showed the student.

---

### User Story 2 - Only declared students can connect or read (Priority: P1)

A student who is not declared cannot connect. A student whose declaration is withdrawn, or cleared by the teacher, loses access at once.

**Why this priority**: Claude accounts are for adults and most students are minors. Constitution Principle II requires treating every student as a minor unless currently declared.

**Independent Test**: Try to connect as an undeclared student; connect as a declared student, then clear the declaration and make the next request; simulate the database being down.

**Acceptance Scenarios**:

1. **Given** a signed-in student who is not declared, **When** they try to connect, **Then** they are told the connector is for students who are 18 or over and are pointed to the account page, and no access is granted.
2. **Given** a connected student, **When** they withdraw the declaration on the account page, **Then** the very next connector request returns no data.
3. **Given** a connected student, **When** the teacher clears their declaration in the database, **Then** the very next connector request returns no data.
4. **Given** the declaration cannot be checked (database unavailable), **When** any connector request arrives, **Then** it is treated as not declared and returns no data.
5. **Given** a student who withdrew and later declares again, **When** Claude next calls the connector, **Then** access works again if they have not disconnected; if they have, they approve again.

---

### User Story 3 - Read the right things, and never the wrong things (Priority: P1)

Claude can read what the student could already see, and nothing from the answer key or marking side.

**Why this priority**: Constitution Principle I says the answer key never reaches the browser. Past questions come back in retests, so leaking answers defeats the practice.

**Independent Test**: For each unit type, open a finished and an unfinished result through the connector and compare with what the app shows that student; search every connector response for marking notes, rubric text, criteria, concept tags and the prescribed text.

**Acceptance Scenarios**:

1. **Given** a student with results across units, **When** Claude asks for recent results, **Then** each entry shows unit, question, date and mark out of the maximum, newest first.
2. **Given** a finished result, **When** Claude opens it, **Then** it includes the question with its source, the student's complete answer (every try for units with a retry; plan and full essay for essay units), the marks and everything the marker showed the student: feedback, per-criterion or per-skill verdicts and reasons, biggest gap, go-further line, lift points, flagged figures, knowledge errors and quote-check results.
3. **Given** a finished result for which the app already shows a model answer or model essay, **When** Claude opens it, **Then** the model material is included.
4. **Given** an in-progress question, **When** Claude opens it, **Then** it receives the text of every try submitted so far and the marks and feedback the app has already shown, and no model material, which arrives only once the question is final.
5. **Given** a question with nothing submitted yet, or any result where the app would not yet show some part, **When** Claude opens it, **Then** it receives only what the app has shown and nothing the student has not submitted or been shown.
6. **Given** any connector response, **When** it is inspected, **Then** it contains no marking notes, rubric text, school criteria, per-question concept tags, prescribed text held for quote checking, or other students' data, names or emails.
7. **Given** a quote-check result for an English essay, **When** Claude receives it, **Then** it holds only the short quotes already shown to the student.
8. **Given** a student asks Claude for their "Things I need to know" list, **When** Claude reads it, **Then** it matches the list and concept progress the app shows now.
9. **Given** any connector request, **When** it runs, **Then** it changes no mark, answer or concept progress.

---

### User Story 4 - Claude tutors, it does not hand over answers (Priority: P2)

When the connector is added, Claude is given tutoring guidance: explain why marks were lost, ask guiding questions, never rewrite the student's essay or paragraph, and stay within the 2027 NSW HSC syllabus and the unit concerned.

**Why this priority**: The data alone would let Claude give model answers freely, which undermines retests. Guidance cannot guarantee behaviour, but it sets the default.

**Independent Test**: Read the guidance Claude receives with the connector and check it states all three rules; spot-check a voice conversation.

**Acceptance Scenarios**:

1. **Given** the connector is added, **When** Claude loads it, **Then** it receives the tutoring guidance.
2. **Given** a student asks Claude to rewrite their paragraph, **When** Claude follows the guidance, **Then** it declines and asks guiding questions instead.

---

### User Story 5 - Start a chat from a result (Priority: P2)

On each finished result, a declared student sees a "Chat with Claude" button. It opens Claude with a short ready-made prompt naming that result. If the prompt cannot be prefilled, the button copies it so the student can paste it. Undeclared students do not see the button.

**Why this priority**: It saves the student describing the result by voice, but connecting and asking works without it.

**Independent Test**: As a declared and an undeclared student, open a finished result; tap the button on a client that can prefill and on one that cannot.

**Acceptance Scenarios**:

1. **Given** a declared student on a finished result, **When** they tap "Chat with Claude", **Then** Claude opens with a short prompt naming that unit, date and result.
2. **Given** the prompt cannot be prefilled, **When** they tap, **Then** the prompt is copied and the page says so.
3. **Given** an undeclared student, **When** they view a finished result, **Then** no button shows.
4. **Given** an unfinished attempt, **When** it is viewed, **Then** no button shows.
5. **Given** the prompt, **When** it is inspected, **Then** it holds no answer text, marks or feedback, only the naming of the result.

---

### User Story 6 - Disconnect (Priority: P2)

A connected student disconnects from the account page. Claude's access stops at once.

**Why this priority**: The student must always be able to take access back.

**Independent Test**: Connect, disconnect, and make the next connector request.

**Acceptance Scenarios**:

1. **Given** a connected student, **When** they open the account page, **Then** it shows that Claude is connected and offers "Disconnect Claude".
2. **Given** they disconnect, **When** Claude next calls the connector, **Then** it returns no data and Claude must ask them to connect again.
3. **Given** a student who never connected, **When** they open the account page, **Then** they see how to add the connector, or a note that it is for students 18 or over if undeclared.

---

### User Story 7 - Limits and minimal logging (Priority: P3)

Connector requests are rate-limited per student, do not count against the app's daily AI cap, and log only minimal metrics.

**Why this priority**: Protects the service and the student's privacy without being visible in normal use.

**Independent Test**: Exceed the limit as one student and check another is unaffected; confirm the AI cap count is unchanged; read the logs.

**Acceptance Scenarios**:

1. **Given** a student sending requests faster than the limit, **When** the limit is exceeded, **Then** further requests are refused with a message telling Claude to wait, and other students are unaffected.
2. **Given** connector requests, **When** the daily AI cap is checked, **Then** they have not used any of it.
3. **Given** the logs, **When** a request is logged, **Then** the entry holds only a hashed student id, the tool used, the outcome and the duration, with no answer text, feedback, name or email.

---

### Edge Cases

- The student signs in to approve with a different Google account from the one with results: approval is for the account they signed in with; they see only that account's results.
- The student has no results: Claude receives an empty list and says so; no error.
- A result is deleted or the student is deleted (retention or command) after connecting: its data and the connection are gone and the next request returns nothing.
- A student opens a result id belonging to another student: the response is the same as for a result that does not exist.
- Claude asks for a result id that is malformed or unknown: a clear "not found" with no detail.
- A student opens a result whose retry is still in progress: Claude receives every try submitted so far with the marks and feedback the app has shown, but no model material, until the question is final.
- The student's essay or answer is very long: it is returned in full; if a response size limit would be exceeded, Claude is told it was shortened and how.
- A student ends their Claude plan or deletes Claude chats: the app is unaffected; the app cannot delete data already in Claude.
- The student withdraws the declaration while a chat is open: later requests in that chat return no data; what Claude already read stays in their chat history.
- The student's connection approval is revoked by disconnecting: Claude must ask them to connect again; no data is returned meanwhile.
- A signed-out visitor, or a client with no approval, calls the connector: refused, and nothing about any student is revealed.
- The Claude app opens from the "Chat with Claude" button but the connector is not yet connected: Claude tells the student to add it; the prompt itself carries no results.
- Teacher accounts and cross-student access: not available through the connector under any circumstances.

## Requirements *(mandatory)*

### Functional Requirements

**Who can use it**

- **FR-001**: Only a signed-in student with a current 18+ declaration MAY connect Claude. A student without one MUST be told the connector is for students who are 18 or over and be pointed to the account page, and MUST NOT be granted access.
- **FR-002**: Every connector request MUST run the spec 013 declaration check against the database before returning anything, never rely on the approval alone, and never use a copy in a session or token.
- **FR-003**: If the declaration is withdrawn or cleared, the next connector request MUST return no data. If the declaration cannot be checked, the request MUST be treated as not declared and return no data.
- **FR-004**: A connector request MUST only ever return the signed-in student's own data. There MUST be no teacher, admin or cross-student access through the connector, and asking for another student's result MUST be indistinguishable from asking for one that does not exist.

**Connecting and disconnecting**

- **FR-005**: A student MUST be able to add the connector to Claude by a single web address, sign in with the same Google account they use for the app, and approve access on a consent screen.
- **FR-006**: The consent screen MUST state what Claude will be able to read, that access is read-only, that results sent to Claude leave the app and stay in the student's Claude chat history outside the app's 2-year deletion, and that they can disconnect at any time.
- **FR-007**: The account page MUST show whether Claude is connected and offer "Disconnect Claude". Disconnecting MUST stop Claude's access at once, with no extra confirmation step.
- **FR-008**: Approval MUST be limited to reading this student's results. It MUST NOT give Claude any ability to change anything in the app.
- **FR-009**: An approval MUST NOT expire on its own. It lasts until the student disconnects, or the student is deleted. While the student is not declared it returns no data (FR-003) but is not deleted, so it works again if they declare again. The student MUST be able to see that a connection exists and revoke it.
- **FR-010**: Deleting a student (command or automatic retention) MUST also delete their connection and approvals.

**What Claude can read**

- **FR-011**: The connector MUST offer a list of the student's recent results across units (finished and in progress, the latter marked), newest first, each with unit, date, mark out of the maximum where one has been shown, a result id, and, for single-question units, what the question was about.
- **FR-012**: The connector MUST offer one finished result in full: the question with its source, the student's complete answer (every try for units with a retry; the plan and full essay for essay units), the marks and everything the marker showed the student, including feedback, per-criterion or per-skill verdicts and reasons, biggest gap, go-further line, lift points, flagged figures, knowledge errors and quote-check results.
- **FR-013**: The connector MUST include a model answer or model essay only when the app would already show it to that student for that finished result at that moment.
- **FR-014**: The connector MUST offer the student's current "Things I need to know" list and concept progress, matching what the app shows.
- **FR-015**: The connector MUST be read-only. No connector request MAY change a mark, an answer, a draft, an attempt or concept progress, and MUST NOT count as student activity for retention.

**What Claude must never receive**

- **FR-016**: For an in-progress question the connector MUST return the text of every try submitted so far and the marks and feedback the app has already shown the student for them, and nothing the app has not shown, in particular no model material. For a question with nothing submitted it MUST return nothing beyond that it exists.
- **FR-017**: The connector MUST NEVER return marking notes, rubric text, the school's criteria, per-question concept tags, or model material before the app would show it.
- **FR-018**: The connector MUST NEVER return the prescribed text held for quote checking (*Away*). Quote-check results MUST hold only the short quotes already shown to the student.
- **FR-019**: The connector MUST NEVER return another student's data, name or email. It MUST NOT return the student's own email either; a first name or none is enough.
- **FR-020**: What the connector returns for a result MUST be assembled from the same rules that decide what the app shows to that student, so the two cannot drift. A change to what the app shows MUST change what the connector returns.

**Tutoring guidance**

- **FR-021**: The connector MUST give Claude tutoring guidance when it is added: explain why marks were lost and ask guiding questions rather than hand over answers, because past questions come back in retests; never rewrite the student's essay or paragraph; stay within the 2027 NSW HSC syllabus and the unit concerned.

**Starting a chat from the app**

- **FR-022**: On each finished result, a declared student MUST see a "Chat with Claude" button that opens Claude with a short ready-made prompt naming that result (unit, date and result id). If the prompt cannot be prefilled, the button MUST copy it and say so.
- **FR-023**: Undeclared students, signed-out visitors and unfinished attempts MUST NOT show the button.
- **FR-024**: The prompt MUST NOT contain the student's answer, marks or feedback.

**Privacy, limits and logging**

- **FR-025**: The sign-in notice ("What we keep") MUST say, for students who choose to connect, that results sent to Claude leave the app and stay in their Claude chat history outside the app's 2-year deletion.
- **FR-026**: Connector requests MUST be rate-limited per student, and refused requests MUST tell Claude to wait. One student's limit MUST NOT affect another's.
- **FR-027**: Connector requests MUST NOT count against the app's daily AI cap, because no app-paid model is called.
- **FR-028**: The system MUST log only a hashed student id, the tool, the outcome and the duration for connector requests, and MUST NOT log answer text, feedback, names, emails or approval secrets.
- **FR-029**: A request that is refused for any reason MUST reveal nothing about the student's results.

**Tests**

- **FR-030**: Automated tests MUST cover: connecting refused when undeclared and allowed when declared; every request refused after withdrawal, after teacher clearing and when the database is unavailable; one student never seeing another's result; each unit type's finished result including all its parts; in-progress questions returning every submitted try with its shown marks and feedback and no model material; model material appearing only when the app would show it; and the "never receive" list by checking responses for invented marking notes, rubric text, criteria, concept tags and prescribed text. Committed tests MUST use invented passages only (spec 011).
- **FR-031**: Tests MUST also cover read-only behaviour, rate limiting per student, no use of the daily AI cap, log contents, disconnect taking effect at once, deletion with the student, and the "Chat with Claude" button for declared, undeclared and unfinished cases.
- **FR-032**: The rest of the existing test suite MUST pass unchanged, apart from tests that describe the sign-in notice, the account page or result pages that gain the button.

### Out of Scope

Teacher or cross-student access, anything that writes to the app, a model answer or hint earlier than the app shows it, student-visible chat history inside the app, any app-paid AI call, support for Claude plans or accounts not owned by the student, verifying age, and a connector for any other AI service.

### Key Entities

- **Connection**: a student's approval for Claude to read their results: the student it belongs to and when it was approved. Disconnecting deletes it. Deleted with the student.
- **Declaration**: the spec 013 value, checked on every request.
- **Result view**: what the connector returns for one finished result, built from the same visible-to-student rules as the app. Not stored.
- **Connector metric**: a log line with a hashed student id, tool, outcome and duration.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A declared student can connect from the Claude phone app and, by voice, ask "why did I lose marks on my last Nepal essay?" and get an answer based on their actual essay and the marker's feedback, with setup taking under 5 minutes.
- **SC-002**: A student who is not declared, or whose declaration was withdrawn or cleared, gets no data on 100% of requests, including when the database is unavailable.
- **SC-003**: After a withdrawal, a teacher clearing, or a disconnect, the next request returns no data (0 requests succeed after the change).
- **SC-004**: In every tested unit type, no connector response contains marking notes, rubric text, criteria, concept tags, prescribed text, or model material earlier than the app shows it (0 leaks across the test matrix).
- **SC-005**: No connector response contains another student's data, name or email (0 in tests).
- **SC-006**: For each finished result, the information Claude can read matches what the app shows that student, with no part of the student's answer or the marker's feedback missing.
- **SC-007**: Connector use consumes 0 of the app's daily AI cap.
- **SC-008**: A student who never connects sees no change except the new "Claude" section on the account page, the "Chat with Claude" button (if declared) and the extra sign-in notice line.
- **SC-009**: Validation, lint, the full test suite and the production build all pass, and the changes are left uncommitted.

## Assumptions

- The student has their own Claude account and plan that allows custom connectors. The app cannot check this, and students without one simply cannot use the feature.
- Claude's own terms require users to be 18 or over, which is why the 18+ declaration gates it. The declaration is self-declared and unverified (spec 013).
- "Recent results" means the most recent attempts, finished or in progress, a default of about 20 newest first, with older ones reachable by asking for more.
- Approvals do not expire (clarified), so the declaration check on every request, disconnect and deletion are the only things that end access. The plan should make a lost-phone case easy: disconnecting from the account page on any device.
- A hard per-student limit of about 60 connector requests a minute is a reasonable default; the exact numbers are a planning decision.
- The sign-in page notice line about sending answers to Claude, left unchanged by spec 013 (FR-027), is replaced by this spec's wording (FR-025).
- Constitution Principle II currently lists every item the server may store and does not allow sending results to a third party at the student's request. This feature needs a constitution amendment for the connection record, the connector rate-limit counters, the connector log fields, and results being sent to Claude on the student's own approval; the plan MUST propose it before any code is written. The constitution overrides this spec.
- There is no on/off switch (clarified): the connector is live for declared students as soon as it is deployed. The teacher is responsible for school approval or consent covering this feature before production launch; the README's school consent paragraph and "Before launch" list must be updated to say so (the plan handles this). The only emergency stops are clearing declarations or removing the deployment.
- The model material rules, quote-check short quotes and "Things I need to know" content already exist in the app and are reused as the single source of truth.
