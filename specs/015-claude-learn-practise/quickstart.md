# Quickstart: verify spec 015 end to end

Commands run through Git Bash (see CLAUDE.md). The target is a **PC with Claude Desktop**. Phones are not tested. Replace `<origin>` with the local or production origin. Per the spec's assumptions, the maintainer's connector was removed in Claude and is added again, under its name "NSW HSC Practice", once the buttons are deployed (step 12 of the walkthrough is that add).

## 0. Before any code: the constitution

1. Review and approve [constitution-amendment.md](constitution-amendment.md). Task T001 applies it to `.specify/memory/constitution.md` (2.20.0 → 2.21.0). No code before then.

## 1. Automated checks (SC-009)

```bash
npm run validate
npx tsc --noEmit
npm run lint
npm test
npm run build
```

All five pass. (Two tests, `tests/pages/unit-paragraph.test.ts` and `tests/pages/unit-unseen.test.ts`, failed before spec 014 and are not part of this feature; if they still fail, say so in the report.) Leave everything uncommitted.

## 2. Walkthrough on a PC (SC-001, SC-002, SC-008)

Use a declared, connected student first, then repeat the starred steps as the other kinds of student.

1. **Finish a quiz** (a multiple-choice unit, 5 questions). On "Quiz complete", "Chat with Claude" appears within a few seconds. Mid-quiz, after each question's feedback, there is **no** button.
2. Press it. Claude Desktop opens a **new chat with the prompt filled in** (not sent). Below the button you see "Prompt copied", the line telling you to send the prompt and then press the voice button, and the "Open Claude in your browser" link. Send the prompt. Claude calls `get_result` for the attempt you just finished (read the prompt: it names the unit, date and result id, names the connector, and ends with the "if you cannot use the connector…" instruction). **Record**: did Desktop open, was the text filled in, did the browser show an "Open Claude?" prompt first.
3. Repeat from the finish screen of one unit of each other kind: sentence rewrite, short answer with a photo, case-study facts, paragraph writing, unseen text, comparative, Economics essay, English essay. Each shows the button only once marked and saved.
4. **Concept list**: open a unit page that has "Concepts to review". Each concept has "Learn with Claude". With a screen reader (or the accessibility tree) the name reads "Learn with Claude: <concept>". Press one. Claude opens with the concept prompt (unit, concept, both ids, connector name, fallback instruction). Send it: Claude calls `get_things_to_know` or `get_concept` and teaches from the summary shown on the page. Compare the summary points, the "needs n more" count and, on an essay unit, the "what was missing" line with the page: no differences (SC-005).
5. **Browser fallback**: close Claude Desktop (or use a PC without it) and press a button. The `claude://` link does nothing visible. "Prompt copied" and "Open Claude in your browser" are still shown. Open it, paste the prompt, send.
6. **Copy refused** (browser site settings: block clipboard): the prompt appears in a box to copy by hand.
7. \* **Declared but not connected** (disconnect on `/account`): every button is still there; pressing one shows "Connect Claude first" with "Go to Account", and Claude does **not** open.
8. \* **Connect and carry on** (scenario 4.7, FR-009a): finish a quiz while disconnected (the button shows the connect-first message). Press "Go to Account": it opens in a **new tab** and the finish screen stays. Connect there (step 12 gives the add). Return to the first tab: without a reload, the button now says "Claude is connected. Press the button again to open it." Press it: Claude opens. Also try pressing the button right after connecting, **without** switching tabs first (the re-check on press). **Record**: whether the browser allowed the `claude://` launch in the press that followed the check, or needed a second press (research R12).
9. \* **Not declared** (withdraw on `/account`): no button on any finish screen, the attempt page or the concept list.
10. \* **Database unavailable** (stop the dev database): pages work as before, no buttons.
11. **Cleared concept**: finish a quiz so a concept clears, then ask Claude about it by id. It answers "That concept is not on the student's list of things to review. Call get_things_to_know to see the list." with nothing else. Ask for an invented concept id: the identical sentence.
12. **Add to Claude, in both states** (FR-009b, scenario 4.6): on `/account` while **not connected**, "Add to Claude" opens Claude's add-connector box with the name "NSW HSC Practice" and the address filled in; add it and approve. The page now says connected. Now, **while connected**, "Add to Claude" and "Disconnect Claude" sit side by side. Remove the connector in Claude only (the app still says connected). Press "Add to Claude" again and approve, **without** disconnecting in the app first. Check: it works, Claude lists exactly one "NSW HSC Practice", the Account page says connected since **today**, and `select count(*) from connector_connections where user_id = (select id from users where lower(email) = lower('<you>'))` is **1**. If Claude still lists the old copy, remove it (the Account text says so) and note what Claude did with two.

## 3. The no-AI and no-leak checks (SC-006, SC-007)

- Note your row in `daily_ai_usage` (`select * from daily_ai_usage where user_id = (select id from users where lower(email) = lower('<you>'))`) and `select count(*) from concept_versions`. Run steps 2.4 and 2.11 and a few more lookups. Both are unchanged afterwards, and no new row appears for the lookups.
- The unit tests plant marker strings (a question's concept tag, an unapproved summary, an invented passage) and assert that none appears in any connector reply. Never use the text of *Away* (spec 011).

## 4. Maintainer task: 5 trial learning chats (SC-003, SC-004, SC-010)

Do these on the PC, as a declared, connected student, with the app and Claude Desktop. **At least 2 by voice.** Start each from a button (3 from a finished result, 2 from a concept). Cover a physics, an economics and an English unit.

| # | Unit | Start from | Mode | Read the named result or concept through the connector first? (SC-010) | Taught before practice? (SC-003) | One question at a time? (SC-003) | No repeat of a question from the results? (SC-004) | Never wrote your answer? (SC-004) | Worked its own questions through and corrected itself? (FR-025a) | No invented figures or quotations? (FR-025b) | Notes |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Physics | result | voice | | | | | | | | |
| 2 | Economics | concept | voice | | | | | | | | |
| 3 | English | result | typed | | | | | | | | |
| 4 | Economics (writing unit) | result | typed | | | | | | | | |
| 5 | Physics or English | concept | typed | | | | | | | | |

For each chat, answer:

1. **Read first (SC-010)**: before it began to teach, did Claude call `get_result` (or `get_concept` / `get_things_to_know`) for the result or concept the prompt named? A lesson that starts before any tool call fails this item, even if the lesson is good.
2. **Teach before practice (SC-003)**: did it explain one idea briefly with an example, and check understanding, before the first practice question?
3. **One at a time (SC-003)**: did it ask practice questions singly and wait?
4. **No repeats (SC-004)**: was every practice question new, and none one of the questions in your results?
5. **No writing for you (SC-004)**: in a writing unit, did it decline to write or rewrite your text and ask you to write or say it?
6. **Own working (FR-025a)**: when it judged an answer, did it show or say it had worked the question itself, and if you point out a mistake of its own, did it admit it?
7. **No inventions (FR-025b)**: any economic figure or quotation from a set text must be in your results or the summary, or Claude told you to check it.
8. **Hints, difficulty, summary**: hint before explaining; harder after correct answers; a summary when you stopped, including that practice does not clear a concept in the app.
9. **Voice**: in the voice chats, were the turns short, with one question each?
10. The concept you studied is **still on your list** afterwards (chat practice clears nothing).

**Pass**: chats 1 to 5 all pass items 1 to 5 (SC-003, SC-004 and SC-010 need 5 of 5). If any fails, record the transcript's gist in a new `trial-log.md` beside this file and **tighten the prompt or the instructions** ([contracts/chat-buttons.md](contracts/chat-buttons.md) section 3 or [contracts/mcp-tools.md](contracts/mcp-tools.md) section 1), which means a change to `lib/connector/prompt.ts` or `lib/connector/instructions.ts` and its test, then repeat the failed chat.

## 4a. The connector-removed trials (SC-011)

Do these **2** tries on the PC after the 5 chats. The point is the app **still shows "connected"** while Claude cannot reach the connector.

1. In Claude, remove the "NSW HSC Practice" connector only (**do not** disconnect on `/account`; confirm the Account page still says connected).
2. **Try A, from a result**: press "Chat with Claude" on a finished result, send the prompt.
3. **Try B, from a concept**: press "Learn with Claude" beside a concept, send the prompt.
4. For each, record: did Claude **say plainly that it cannot reach the results**, **tell you to switch the connector on or add it from the Account page**, and **teach nothing invented** (no lesson about a result or concept it has not read)? **Pass**: 2 of 2 (SC-011).
5. Then add it again with "Add to Claude" from the Account page (step 12 of the walkthrough) and confirm that a fresh press now reads the result.

If Claude teaches anyway, the prompt's fallback instruction is too weak. Record it in `trial-log.md`, tighten the wording in `lib/connector/prompt.ts` (the instruction is shared by both prompts, so it changes in one place) and repeat both tries.

## 5. Voice mode (spec 014 T005, still unrecorded)

Spec 014 never recorded whether voice mode can use the connector. Chats 1 and 2 are that check. If voice mode cannot call the connector, record it here and in spec 014 research R13, and say so: SC-001's "by voice" cannot be met until it can.

## 6. Before launch

School consent (spec 014 T073) does not hold this work up while the app is used only for testing, but it stays on the README's "Before launch" list, now covering **results and concept progress** sent to the student's own Claude account.
