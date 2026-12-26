/speckit-specify Claude connector for quiz results (spec 014)

Students who have declared they are 18 or over (spec 013) can connect their own Claude account to the NSW HSC Practice app, then open the Claude app (phone, desktop or web), switch on voice mode and talk with Claude about their quiz answers: why they lost marks, the concepts behind them, and how to do better. Claude's voice mode is only available in Claude's own apps, so the app provides a connector that Claude calls to read the student's results. Claude runs on the student's own Claude plan.

Who can use it
- Only a signed-in student with a current 18+ declaration can connect. A student without one is told the connector is for students who are 18 or over and is pointed to the account page.
- The declaration is checked on every request, not only when connecting. If a student withdraws it, or the teacher clears it, the connector stops returning data straight away. If the declaration can't be checked (e.g. database unavailable), treat it as not declared.
- Each student sees only their own results. There's no teacher or cross-student access through the connector.

Connecting
- A student adds the connector to Claude by its web address, signs in with the same Google account they use for the app, and approves access on a consent screen that says what Claude will be able to read.
- A student can disconnect at any time from the account page, which stops Claude's access.

What Claude can read (read-only; the connector never changes marks, answers or concept progress)
- The student's recent results across units: unit, question, date, mark out of max.
- One result in full: the question (with its source), the student's complete answer (every try for units with a retry, the plan and full essay for essay units), the marks, and everything the marker showed the student (feedback, per-criterion or per-skill verdicts and reasons, biggest gap, go-further line, lift points, flagged figures, knowledge errors, quote-check results).
- The model answer or model essay, only when the app would already show it to that student for that finished result.
- The student's current "Things I need to know" list and concept progress.

What Claude must never receive
- Anything from an unfinished attempt beyond what the student wrote.
- Marking notes, rubric text, the school's criteria, per-question concept tags, or model material before the app would show it.
- The prescribed text held for quote checking (Away); short quotes only, as already shown to the student.
- Other students' data, names or emails.

How Claude should tutor (given to Claude with the connector)
- Explain why marks were lost and ask guiding questions, rather than handing over answers, since past questions come back in retests.
- Never rewrite the student's essay or paragraph for them.
- Stay within the 2027 NSW HSC syllabus and the unit concerned.

Starting a chat from the app
- On each finished result, a declared student sees a "Chat with Claude" button that opens Claude with a short ready-made prompt naming that result. If the prompt can't be prefilled, the button copies it so the student can paste it. Undeclared students don't see the button.

Privacy and limits
- Results sent through the connector leave the app and stay in the student's Claude chat history, outside the app's 2-year deletion. The consent screen and the sign-in notice must say so.
- Connector requests are rate-limited per student. They don't count against the app's daily AI cap, because no app-paid model is called.
- Log only minimal metrics (hashed student id, tool, outcome, duration), like the existing grading metrics.

Success
- A declared student can connect from the Claude phone app, ask by voice "why did I lose marks on my last Nepal essay?", and get an answer based on their actual essay and the marker's feedback.
- An undeclared student, or a student whose declaration was cleared, gets no data.
- No answer-key material is ever returned earlier than the app itself would show it.
