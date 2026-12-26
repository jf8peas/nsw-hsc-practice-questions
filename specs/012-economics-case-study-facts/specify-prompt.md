# `/speckit-specify` prompt for spec 012

Paste everything inside the block below into your agent as one message. The first line makes Spec Kit
write `spec.md` into this folder instead of creating a new one.

```text
/speckit-specify SPECIFY_FEATURE_DIRECTORY=specs/012-economics-case-study-facts

Economics Case Study Facts: a new topic-quiz unit (unit id y12-economics-case-study-facts, title "Case Study Facts: China and Nepal", Year 12, Topic 1: The Global Economy) that drills the facts and data a student needs to memorise for the Global Economy case study. Each attempt draws 2 multiple-choice and 3 short-answer questions, all built from one fact file. Why: Peyton sits Year 12 Economics Assessment Task 1 on Tue 1 Dec 2026 (an in-class, unseen extended response on the case study). In his first handwritten practice essay his weakest criterion was data: no indicator with a year, three figures he could not support, and two wrong headline facts (he called the Belt and Road Initiative a rural program and dated Made in China 2025 to 2025). The unit also serves the 2027 HSC (Section IV extended response). We are shipping as soon as possible, before Tuesday.

This is a content unit on the existing quiz engine: reuse the topic-quiz unit pattern of y12-economics-global-economy (content/units/y12-economics-global-economy/: meta.ts with quiz groups, questions.ts via build.ts mc/sa helpers, server-only answers.ts, concepts.ts and concept-tags.ts, MC explanations) rather than building anything new. If the spec finds that something below needs new code, say so as a requirement; otherwise no new screens, routes or env vars.

Source material: docs/y12-economics-case-study-facts-research.md. It holds 57 facts with stable IDs (China C01–C31, Nepal N01–N26), each with a ★ priority flag, the date or year, the practice exams it serves, and a numbered source; plus a China–Nepal comparison table, definitions, theory and a list of common errors. The same facts are in the printed fact sheet and the six handwritten practice exams (resources/topic011/handwritten-exams/). The essay unit's verified figures file is resources/topic011/figures.md.

Terms: a fact is one row of the fact file, identified by its ID. A fact group is one lettered section of the file (China A–F, Nepal A–E). A question pool is the set of questions one quiz group draws from.

Scope:
- In: the unit's meta, questions, server-only answer keys and marking notes, MC explanations, concepts and concept tags, the research doc (already written), the README units table, validation.
- Out: essays and paragraph writing (specs 007 and 010 cover those); new question types; diagrams; timers; Australia; any fact not in the fact file.

Attempt shape (2 MC + 3 SA):
- Quiz groups: MC China (1), MC Nepal (1), SA China (1), SA Nepal (1), SA both (1): a short answer that compares the two economies or applies a fact to an essay argument. So every attempt touches both economies.
- Pools large enough for at least 8 attempts without repeating a question: at least 8 questions in each MC pool and at least 8 in each SA pool (about 40 questions in all).
- Coverage: every ★ fact (36 of them) is tested by at least one question; every fact group has at least one question; no fact is tested by more than 3 questions.

Question rules:
- All questions are original (constitution Principle V); none is copied from a trial or HSC paper. Each question records, in its server-only key, the fact IDs it tests, and its public source line reads "Original question — case study facts (checked Nov 2026)".
- Every figure, date and name in a question, an option, a model answer or an explanation comes from the fact file and is quoted as written there (rounding is fine); nothing is invented. A question that needs a fact the file lacks is dropped, not filled in.
- Multiple choice: four options, one correct. Distractors come from real confusions: the common-errors list (BRI described as a rural program; Made in China 2025 dated 2025; China's NBS Gini compared with the World Bank Gini; Nepal's LDC graduation given as 2026; the 4,120 MW called all hydro), China's and Nepal's figures swapped, the right figure with the wrong year, or the right event with the wrong direction (inequality rose in China and fell in Nepal). Every MC has an explanation that names the fact and its source number.
- Short answer: 2 or 3 marks, asking the student to recall a fact with its figure and year AND say what it shows for growth, development, inequality or the environment (e.g. "State how China's World Bank Gini coefficient changed between 1990 and 2022, and explain what this shows about the impact of globalisation (3 marks)"). The SA-both pool asks for a comparison or for the sentence the fact would support in an essay. Mark scheme in the key: 1 mark for the figure or date, 1 for the year or period, 1 for the significance (2-mark questions combine the first two).
- Marking tolerance, stated in each SA's marking notes: accept a rounded figure ("about 32%", "about a third") and the correct year or financial year; accept "over 9%" for the growth average; a figure from the wrong country or the wrong direction of change earns no mark for that part; never award the significance mark for a bare restatement of the figure. Grading uses the app's existing short-answer grader and its LLM failure handling (Principle VI); photo answers behave as for any short answer.

"Things I need to know":
- Concepts are the fact groups (11 concepts: china-opening-up, china-growth, china-development, china-targeted-poverty-alleviation, china-inequality, china-environment, nepal-strategies, nepal-growth-trade, nepal-flows, nepal-development, nepal-tourism-electricity); every question is tagged with one. A missed question adds its concept with a one-line note naming the fact and the correct figure and year; the concept clears by the app's existing rule.

Unit page and copy:
- Description in the style of the other units, stating: what it drills, that each attempt draws 2 MC and 3 SA covering both economies, that all questions are original and built from facts checked in November 2026, and that figures should be revised before the 2027 HSC.
- A short guide (as y12-physics-task1-exam-practice's meta guide) with three rules: always give the year with a figure; say what the figure shows; never invent a number.

Validation and done:
- npm run validate checks the new unit (keys present, concept tags valid, quiz groups fillable from their pools), plus a unit check that every ★ fact ID appears in at least one question key and every fact ID used exists in the fact file.
- Full chain passes (validate, tsc, lint, test, build); changes left uncommitted.
- Success: a student can complete 8 attempts without a repeated question; every answer key, figure and explanation traces to a fact ID; no question contains a figure that is not in the fact file.

Open decisions for /speckit-clarify (state the default above if not settled): the per-attempt split by economy (default above); the pool size (default at least 8 per pool); SA marks (2–3); whether the unit should later add Nepal and China facts beyond the 57 (default no: the file is the scope); the unit's order on the Year 12 Economics page (default straight after The Global Economy).
```

