# Spec Kit prompt for spec 016

No constitution amendment is needed: nothing new is stored about a student, no AI model is called, and no dependency is
added. The first line makes Spec Kit write `spec.md` into this folder instead of creating a new one.

```text
/speckit-specify SPECIFY_FEATURE_DIRECTORY=specs/016-subject-menu

Subject menu: the home page shows the subjects (Economics, English, Physics), and choosing one opens a page with that subject's units. Why: home lists all 16 units from three subjects in one long list, so a student has to scroll past other subjects to find theirs, and the list grows with every new unit.

The design is approved. Read design/v002/README.md and look at design/v002/mockups/ before writing the spec. They are the reference for layout, wording and states. The files in design/v002/source/ are a prototype for reference, not code to port.

Scope:
- In: the subject menu on home, a page per subject, a subject on every unit, archiving and "Show all" per subject, back links, the content check, the README, and tests.
- Out: any change to quizzes, marking, concept progress, the archive rules or the archive route; any change to the header; a new unit card design; search, filters or sorting; remembering the last subject; a subject filter on My progress; a NEW marker on subject cards; any change to the Claude connector; any database change; any new dependency.

Subject on each unit:
- Every unit has exactly one subject: Economics, English or Physics. Today the subject appears only inside the unit id and some titles.
- It is public information set in the unit's own content file. It is never worked out from the id or title.
- The content check fails if a unit has no subject or an unknown one.
- Unit ids, question ids, concept ids and unit titles do not change.
- Adding a subject later means adding its name, its address and its drawing in one place. Its card appears once it has a unit. A subject with no units has no card.

Home:
- Heading "Subjects", then "Choose a subject to see its units.", then one card per subject in alphabetical order. The unit list is no longer on home.
- The whole card is one link. It shows a decorative drawing, the subject's name, the unit count with year levels ("5 units · Year 11 & 12", "3 units · Year 12", "1 unit · Year 12"), and "{n} to review".
- The count, year levels and review number cover only units the student has not archived, so a card matches the list it opens.
- "{n} to review" is the number of different uncleared concepts across those units. The unseen-text and comparative-text units share skill progress, so a skill uncleared in both counts once. With nothing to review there is no pill.
- If every unit in a subject is archived, the card stays and still opens the subject page. It reads "All units archived" in place of the count and year levels, and has no pill.
- Home has no "Show all" switch. An old /?all=1 bookmark opens the normal subject menu.

Subject page:
- Addresses: /subject/economics, /subject/english, /subject/physics. Any other subject address shows the not-found page. Sign-in is required, as on every page.
- It shows the subject's name, "Pick a unit to practise.", and that subject's units only: Year 12 then Year 11, newest first, with the existing unit card.
- A year with no units in this subject is left out, heading included. The "More units coming soon" box is removed.
- Year labels look the same as now but are real headings for screen readers.
- A unit with one question per attempt reads "1 question per attempt", not "1 questions per attempt".

Archiving, per subject:
- Archive, Unarchive, the 14-day rule and the muted look of archived units stay as they are.
- "Show all" is on the subject page and applies only to that subject. It is part of the page address, as now, and is off when a subject is opened from home.
- The switch shows only if that subject has a unit that is archived or old enough to archive.
- If every unit in the subject is archived and "Show all" is off, the page reads "All Physics units archived. Turn on Show all to see them." with that subject's name.
- Units a student has already archived stay archived.

Getting back:
- A unit page's back arrow goes to that unit's subject page. A subject page's back arrow goes to home. The logo goes to home.
- My progress, the account page and the not-found page still go back to home. The not-found button reads "Back to subjects" and its message no longer says "unit", because a subject can also be missing. The empty My progress page's button reads "Choose a subject" and its text matches.
- Unit, quiz and attempt addresses do not change, so existing bookmarks still work.

Database unavailable:
- Home still shows every subject card, counting all units, with no pills and no error.
- A subject page still lists all its units, with no pills, Archive buttons, switch or error.
- If only the archive list or only the review counts cannot be read, the page shows what it has.

Look and accessibility:
- Over 600 px the cards sit side by side with the drawing on top. At 600 px and under they are stacked with the drawing on the left. All three cards fit without scrolling at 390 x 844, and nothing overflows sideways at 360 px.
- Use the existing design tokens and card styles. Do not edit styles/tokens.css. The drawings are in design/v002/subject-art/.
- The drawings are hidden from screen readers. Cards have a visible keyboard focus outline.

README:
- Update the home page row, add the subject page, say that a new unit needs a subject and how to add a new subject, and mention design/v002 beside design/v001.

Tests:
- Every unit has a valid subject, and the three subject pages together list every unit exactly once.
- Home: alphabetical order; no card for a subject with no units; "unit" and "units"; one-year and two-year labels; archived units left out of every number; the all-archived card; a shared skill uncleared in both English units counted once; no pill at zero; another student's results and archives never counted.
- Subject page: only its own units, in the right order; empty years left out; "Show all", the switch and the all-archived note per subject; an unknown subject is not found; signed out goes to sign-in.
- Back links: each unit goes to its own subject.
- Database unavailable, and each of the two reads failing alone, on both pages.
- The existing home page tests (home-units, home-archive, home-review, content-order) move to the new pages and keep the behaviour they protect. The rest of the suite passes unchanged, apart from test units gaining a subject and tests that describe the back link or the changed wording.

Success:
- From home, a student reaches any unit in two taps, and never sees another subject's units on the way.
- On a 390 x 844 phone, every subject can be chosen without scrolling.
- No student loses an archived unit, a result or a bookmark to a unit.
- npm run validate, lint, test and build pass; changes are left uncommitted.

Every decision above is settled. Use /speckit-clarify only for something this prompt does not cover.
```
