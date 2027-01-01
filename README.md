# NSW HSC Practice

NSW HSC practice quizzes — short answer and multiple choice, with an LLM grading
short answers against a rubric. Physics is the first subject. Next.js (App
Router) on Vercel.

- **Students sign in with Google.** Every page and API route needs a signed-in
  account (the only exceptions are the sign-in page, the auth callback and the
  secret-protected retention job). Results are saved to the student's account in
  Postgres, so their history follows them to any device.
- **Minimal personal data.** The database stores a student's name, email and
  Google account id, their quiz results, and a few timestamps. Nothing else. It
  is kept in Australia (Neon, Sydney) and deleted 2 years after the student's
  last activity. See the constitution (`.specify/memory/constitution.md`,
  Principle II) for the exact list.
- **Content lives in the repo.** Questions are typed TS files, version-controlled,
  reviewed in PRs, deployed atomically with the code.
- **The answer key never reaches the browser.** All grading happens server-side.
- **A database outage never blocks practice.** Multiple choice is still marked,
  short answers fall back to self-marking, and results are saved when the
  database returns.

The rules every change must follow are in `.specify/memory/constitution.md`. The
design for the sign-in and saved-scores work is in
`specs/001-student-saved-scores/`.

## Running locally

```bash
npm install
cp .env.example .env.local   # then fill in DATABASE_URL and AUTH_SECRET (see below)
npm run db:migrate           # create the tables
npm run dev                  # http://localhost:3000
```

Other commands:

```bash
npm run validate       # check content is well-formed (also runs before build)
npm test               # Vitest: authorization, cost controls, retention, queries
npm run lint
npm run build
npm run db:generate    # after changing lib/db/schema.ts: write a new SQL migration
```

**Database.** Create a Neon project in **AWS ap-southeast-2 (Sydney)** (or a dev
branch) and put its connection string in `.env.local` as `DATABASE_URL`. Use
`npx auth secret` to make an `AUTH_SECRET`.

**Signing in locally.** Without Google credentials, development builds show a
**Dev login** form on the sign-in page (any name). It exists only when
`NODE_ENV` is not `production`. To use real Google sign-in locally, create an
OAuth client in Google Cloud and set `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET`
(redirect URI `http://localhost:3000/api/auth/callback/google`).

Short answers are marked by the LLM when `OPENROUTER_API_KEY` is set; without it
(or when it fails) the student self-marks.

## How it's put together

| Path | What |
| --- | --- |
| `middleware.ts` | Redirects signed-out page requests to `/signin`, answers `401` to signed-out API calls, and **refuses to serve (503)** in production if auth/database config is missing |
| `app/signin/page.tsx` | Sign-in page with the data notice |
| `app/page.tsx` | Home — the subject menu: one card per subject (name, unit count with year levels, "to review" number), each a single link to its subject page. Counts leave out the student's archived units; the review number is the count of distinct uncleared concepts (spec 016) |
| `app/subject/[subject]/page.tsx` | A subject's page: its units only, Year 12 then Year 11 newest first, with the per-subject "Show all" switch (`?all=1`) and Archive / Unarchive. Only an address in `lib/subjects.ts` exists; any other (`/subject/Physics`, `/subject/constructor`) is not found (spec 016) |
| `app/unit/[unitId]/page.tsx` | Unit overview, the student's attempt history and best/latest score, "Continue attempt" / "Start quiz" |
| `app/unit/[unitId]/quiz/page.tsx` | Quiz runner (`components/Quiz.tsx`, client) |
| `app/progress/page.tsx` | "My progress": every unit attempted, with latest, best and trend |
| `app/attempts/[attemptId]/page.tsx` | One attempt in full: answers, marks and the feedback the student saw |
| `app/api/attempts/route.ts` | Starts an attempt: draws the questions on the server |
| `app/api/grade/route.ts` | Grades one answer and saves it |
| `app/api/results/self-mark/route.ts` | Saves a student's own mark for a short answer the AI could not mark |
| `app/api/results/retry/route.ts` | Saves a result whose first save failed (idempotent) |
| `app/api/cron/retention/route.ts` | Weekly job: deletes students 2 years after their last activity |
| `app/api/units/[unitId]/concepts/{ensure,status}/route.ts` | Starts preparing the student's weak-concept content in the background; the cheap poll the unit page uses to pick it up |
| `app/api/concepts/[conceptId]/illustration/route.ts` | A concept's live, approved picture, for `<img>` only |
| `app/admin/concepts/page.tsx`, `app/api/admin/concepts/**` | Teacher review page, regenerate route and picture preview (allow-listed, verified email only) |
| `lib/concepts/*` | Concept progress (pure replay of results), the weighted-draw loader, the generate → review → regenerate → flag pipeline, the model port, SVG checking, the database store, and `approve.server.ts` behind `npm run concept:approve` |
| `lib/admin.server.ts` | The only reader of `ADMIN_EMAILS` |
| `lib/background.server.ts` | `after()` wrapper that runs model work after the response |
| `lib/grading.server.ts` | Server-only grading logic (touches the answer key) |
| `lib/db/schema.ts`, `drizzle/` | Database schema and the committed SQL migrations |
| `lib/auth.server.ts`, `lib/session.server.ts` | Auth.js setup and the "does this student still exist?" check |
| `lib/tokens.server.ts` | Signed attempt tokens, result receipts and self-mark tokens |
| `lib/outbox.ts`, `lib/drafts.ts` | Browser-side retry queue for unsaved results, and the typed-answer draft |
| `docs/teacher-queries.sql` | Ready-to-run SQL for the teacher (see below) |
| `styles/tokens.css` | Design tokens, copied unchanged from `design/v001` |

### Sign-in and saved results

1. A visitor who is not signed in sees only `/signin`, which explains what is
   kept. Any Google account can sign in.
2. **Starting a quiz** (`POST /api/attempts`) draws the questions on the server
   and returns the public question data plus a signed **attempt token** that
   carries the question list and the option order.
3. **Answering** (`POST /api/grade` with `{ attemptId, attemptToken, questionId,
   answer }`) checks the token, grades, and saves one result row. For multiple
   choice, `answer` is the *display* index of the chosen option.
4. The student sees their mark immediately. If the save is slow or fails, they
   still get the mark plus a signed **receipt**; the browser keeps unsaved
   receipts in a small `localStorage` outbox and retries them
   (`POST /api/results/retry`) with backoff. The student is told "a result could
   not be saved" only if a result is finally lost.
5. **Resume:** the latest unfinished attempt at a unit can be continued on any
   device. An attempt is complete once every drawn question that still exists has
   a result — decided by the server, never the client.
6. **Account page** (`/account`, reached by tapping the student's name in the header): shows
   the student's name and email and one setting, "Features for students 18 and over". A student
   who is 18 or over can confirm it, and remove it at any time. Only the date they confirmed
   is saved (`users.adult_declared_at`), never an age or date of birth. It is self-declared
   and unverified, and nothing uses it yet. A later feature that does MUST call
   `hasDeclaredAdult(userId)` (`lib/adult-declaration.server.ts`) on each request: it reads the
   database every time, never the session, and answers no when the value is missing or the
   database is down.

Question ids are keys in the results table, so they are never renumbered or
reused, and removing a question never deletes its stored results (it shows as
"retired" in a student's history).

### The grade endpoint

- **MC** — marked instantly against the answer key, server-side. Never limited.
- **Short answer** — sent to the LLM grader (`lib/openrouter.server.ts`) when
  `OPENROUTER_API_KEY` is set: it returns `marksAwarded` (partial credit),
  written `feedback`, and `rubricHits` / `rubricMisses`. It grades one mark per
  rubric point, on the substance of the reasoning rather than wording, and the
  answer key's `notes` field is passed through as extra marking guidance
  (used e.g. by `y11-economics-essay-scaffold` to steer essay-scaffold marking).
  On any failure (no key, bad key, timeout, unparseable JSON — retried once) it
  returns `needsSelfMark` and the client falls back to student self-marking.
  The stored result keeps the feedback and rubric hits/misses the student saw,
  never the model answer or rubric text.

The browser never holds the API key or the full answer key.

### Cost and abuse controls

Short answers are the only thing that spends OpenRouter credits, so only they are
limited. Multiple choice is never limited.

- **Daily allowance per student:** `LLM_DAILY_CAP` AI-graded short answers per
  student per Sydney calendar day (default **40**; `0` turns AI marking off).
  The count is a single atomic database update, so concurrent requests can never
  exceed it. A failed or fallen-back marking does not count. Over the limit, the
  student self-marks and is told AI marking returns at midnight Sydney time.
- **Rate limits:** `GRADE_RATE_LIMIT` per signed-in student per minute (default
  20) is the primary limit, with a looser per-IP backstop `GRADE_IP_RATE_LIMIT`
  (default 150) because a school shares addresses. `ATTEMPT_RATE_LIMIT` (default
  20) limits starting attempts. `DRAFT_RATE_LIMIT` (default 30) limits the
  sentence-writing draft saves (spec 006) — a separate namespace so draft
  beacons never consume the grading budget; draft saves are never AI-graded and
  never count against `LLM_DAILY_CAP`. They use Upstash Redis when
  `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` are set, otherwise a
  per-instance in-memory window (`lib/ratelimit.server.ts`). Over the limit →
  `429` with `retryAfter`.

### When the database is unavailable

Every database call on a request path has a 1.5 second timeout. If the database
cannot be reached:

- a quiz can still be started and runs from the browser tab;
- multiple choice is marked from the signed attempt token;
- short answers switch to self-marking (and never count against the daily cap);
- the history sections show "History is temporarily unavailable — your answers
  are still being marked and will be saved." (never a 500);
- results are queued as receipts; when the database returns, the retry creates
  the attempt (if it was never stored) and saves each result exactly once.

Accepted trade-offs: during an outage a deleted student's still-valid session can
practise, but nothing is saved for them; resume and history are unavailable.

### For the teacher

There is one teacher page, `/admin/concepts` (see "Learn From Mistakes" below);
everything else is the database console and these repo commands:

- **Class analysis:** open `docs/teacher-queries.sql`, paste one query into the
  Neon SQL Editor, edit the small `params` block at the top (date range, include
  or exclude self-marked answers, unit, student email) and run it. It has: units
  by class average (lowest first), questions in a unit by average mark, the most
  common wrong multiple-choice option per question, one student's history,
  students' last-active dates, AI-graded answers used today, concept content that
  was held back after failing review (`flagged_concept_content`), and concept
  generation calls used on a day (`concept_generation_usage`).
- **Delete one student immediately** (on request): `npm run delete-student --
  student@example.com` shows what will be removed and asks you to type the email
  to confirm (`--yes` skips the prompt). Their account, attempts and results are
  gone from every query and from their own view; if they sign in again they start
  as a new student.
- **Clear a student's 18+ confirmation** (if you know it is false): students set it themselves
  and there is no screen for it. Run this in the Neon SQL Editor, with the student's email
  (any letter case):

  ```sql
  update users set adult_declared_at = null where lower(email) = lower('student@example.com');
  ```

  The student can confirm again afterwards; nothing blocks that. It is deliberately not in
  `docs/teacher-queries.sql`, which only reads.
- **Retention is automatic.** A weekly Vercel Cron call (Sunday night UTC, early Monday in Sydney) to
  `/api/cron/retention` (protected by `CRON_SECRET`) deletes any student whose
  last activity — the later of their last answer and last sign-in, or account
  creation — is more than 2 years old, and prunes old daily-usage rows and expired Claude connector codes. Using the connector is not activity for this clock.

### Claude connector (spec 014)

A student who has confirmed they are 18 or over can add the app to their **own** Claude account (web, desktop or phone) and talk through their results, including by voice. Claude runs on the student's own plan; the app calls no paid model and the connector never counts against `LLM_DAILY_CAP`.

- **The address** a student pastes into Claude is `<your site>/api/mcp`, shown on their Account page. They sign in with the same Google account and approve a consent screen.
- **What Claude can read** (read-only): recent results, one result in full (their answers, marks and the feedback they were shown, and a model answer only if the app already shows it), their "Things I need to know" list, and one concept at a time (spec 015, below). Never marking notes, rubric text, school criteria, which questions carry which concept, the prescribed text of *Away*, or another student's data.
- **Every request** checks the 18+ confirmation in the database. If a student withdraws it, or you clear it (the SQL above), the connector returns nothing straight away; if the database cannot be reached, it returns nothing.
- **Adding it again:** Account also offers "Add to Claude" while connected (the app cannot see that a student removed the connector in Claude), and a new approval **replaces** the student's earlier connection, so no stale one is left. A second Claude account added to the same student replaces the first.
- **Disconnect:** the student presses "Disconnect Claude" on Account. `npm run delete-student` and the 2-year retention job also remove a student's connections. What Claude already received stays in the student's Claude chat history and cannot be deleted by the app.
- **Emergency stop:** there is no on/off switch. Clear students' confirmations (SQL above), or roll back the deployment.
- **Limits and logs:** `CONNECTOR_RATE_LIMIT` and `OAUTH_IP_RATE_LIMIT`. The log has one line per call with a hashed student id, the tool, the outcome and the duration, nothing else.

#### Learn and practise with Claude (spec 015)

For a declared student the app starts a **learning chat**: Claude teaches one idea, checks it was understood, then asks new practice questions one at a time. Practice happens in the Claude chat only: nothing is stored in the app, and nothing said there clears a concept or changes a mark.

- **Buttons.** "Chat with Claude" on the finish screen of every unit type (once the attempt has saved as finished) and on a finished attempt's page; "Learn with Claude" beside each concept to review on a unit page. Nothing shows to an undeclared student, during a quiz, or when the declaration cannot be checked. A declared student who has not connected Claude gets a "connect first" message (with an Account link in a new tab); the button checks again when pressed and when the student returns to the page, so connecting in another tab needs no reload.
- **Opening Claude.** The main target is a PC with Claude Desktop: the button is a `claude://claude.ai/new?q=…` link, documented to open a new chat with the prompt filled in. Every press also copies the prompt and offers "Open Claude in your browser" (plain `https://claude.ai/new`, no prefill assumed), because a custom link fails silently when the app is not installed. **No link can start voice mode**: the page says to send the prompt and then press Claude's voice button.
- **The prompts** name a result or a concept, carry its ids, tell Claude to use the connector by name (`CONNECTOR_NAME`, one shared value), and end with an instruction for when Claude cannot use it (say so, switch it on or add it from Account, do not guess). That instruction is in the prompt because Claude only receives the tutoring guidance *through* the connector.
- **`get_concept`** (one more read-only tool) returns what the unit page shows for one concept to review: name, description, unit, the **approved** summary points only, the "what was missing" line on essay units, how many correct answers are still needed and when it was last missed. A cleared, never-listed, removed or unknown concept all get the same reply, and it never says which questions carry a concept. It starts no summary preparation and calls no model. `get_things_to_know` now shows each concept's `concept_id` and unit.
- **The tutoring guidance** is `SERVER_INSTRUCTIONS` in `lib/connector/instructions.ts`. Whether Claude follows it is checked by the trial chats in `specs/015-claude-learn-practise/quickstart.md` (maintainer task).
- **No new table, setting or dependency.** One new route, `POST /api/account/claude-chat` (session required, reads only), tells a button whether to show.

## Learn From Mistakes

Every question in a unit that has adopted concepts carries a `concept` tag from the
unit's `concepts.ts`. From the student's saved results the app derives, per concept, a
count of correct answers still needed: a wrong answer (any answer short of full marks)
sets it to 3, a full-marks answer on any question with that tag takes 1 off, and at 0
the concept is cleared. Results are replayed in the order they were **answered**, and a
late save keeps its answer time. Nothing about concepts is stored per student.

- **"Concepts to review"** on the unit page lists the student's uncleared concepts
  (highest count first, then most recently missed). "Start quiz" stays above it.
- **Weighted quizzes.** In a unit with a `quiz`, exactly half the places, rounded up,
  go to questions on the student's uncleared concepts whenever enough exist: highest
  count first, unseen questions first, spread across concepts. That beats the unit's
  MC / short-answer mix, which is kept only as far as it does not cost a weighted
  place. If the database cannot be read, the quiz is drawn as before.
- **Concept summaries and pictures** are written by a model once per concept, and shared.
  A different model (`REVIEW_MODEL`) must approve each one against the concept
  description and the unit's answer key before any student sees it. A failed item is
  regenerated once; if it fails again it is held back (students see only the one-line
  description) and flagged. With `REVIEW_MODEL` unset, or the same as the generator,
  nothing is approved. Generation runs after the response (`after()`), never
  while a student waits, and has its own daily cap (`CONCEPT_DAILY_CAP`), separate from
  AI marking. The page picks up approved content without a reload.
- **Pictures** are SVG from `ILLUSTRATION_MODEL`, checked against an allowlist (rejected,
  never repaired), rendered for the reviewer, and shown only through `<img>`.
- **Wrong-option explanations.** A unit with `explanationsComplete` has a written
  explanation for every wrong multiple-choice option in its answer key
  (`wrongExplanations`, keyed by option text). It is shown after the student answers
  and on the attempt page; nothing is stored per result.
- **Teacher page.** Teachers on `ADMIN_EMAILS` with a verified Google email open
  `/admin/concepts` to see every concept's live and replacement content, reviewer
  reason, models and times, and to regenerate a summary or picture. The student's
  version stays live until the replacement is approved. To fix a held-back item by
  hand, edit it in the SQL console and run
  `npm run concept:approve -- --concept <id> --kind summary|illustration`
  (add `--bullets-file` to replace a summary's bullets from a file).

### Authoring concepts

- `content/units/<unit>/concepts.ts` exports `concepts` (`{ id, description }`, ids of the
  form `<unit-id>.c-<slug>`, never renamed or reused; descriptions up to 120 characters)
  and `retired`. Register both in `content/index.ts`.
- Add a `concept` to every question, then set `conceptsReady: true` in the unit's
  `meta.ts`. Set `explanationsComplete: true` only once every MC question has an
  explanation for each wrong option. `npm run validate` enforces both rules.
- **Wrong-option explanations** go in the unit's `explanations.ts`: for each MC question number, one
  `[start of the wrong option's text, explanation]` entry per wrong option. `answers.ts` merges them
  with `withWrongExplanations` (`content/explanation-helpers.ts`), which fails the build if a start
  matches no option, several options, or the correct one.
- **Removing a question needs a tombstone.** Add its id to `retired` in `concepts.ts`
  with the concept it carried, or `null` in a unit not yet tagged (a `conceptsReady`
  unit may not have `null` tombstones). A `concepts.ts` may hold only `retired`.
- `content/shipped-ids.json` is a snapshot of every question and concept id ever shipped.
  `npm run validate:shipped` adds new ids to it (commit the file); it never removes one,
  so a removed or renumbered id fails the build unless it is tombstoned. To remove a **whole unit**,
  delete its folder and registry entries and add its id to `retiredUnits` in `content/shipped-ids.json`;
  students' saved results for it stay in the database and show under its id in their history.

### Trying it locally

`npm run fake-openrouter` starts a stand-in model server (`FAKE_REVIEW=pass|fail|fail-once|down`).
Point `OPENROUTER_BASE_URL` at it in `.env.local`; the variable is ignored in production. The
steps are in `specs/002-learn-from-mistakes/quickstart.md`.

## Content structure

One folder per unit. **The unit id, the folder name, and every question id
prefix must match.**

```
content/
  units/
    y11-physics-preliminary/
      meta.ts        # PUBLIC  — id, year, topic, type, title, description, order
      questions.ts   # PUBLIC  — prompt, formula, MC option text, maxMarks
      answers.ts     # KEY     — correctIndex / modelAnswer / rubric / notes / wrongExplanations
      concepts.ts    # PUBLIC  — the unit's concepts and retired-question tombstones (optional)
  index.ts           # PUBLIC registry — the only file that imports every unit
  answers/index.ts   # `import "server-only"` registry of answer keys
  exams.ts           # upcoming exams, referencing unit ids
```

- `content/index.ts` is safe to import anywhere (client included). It has **no
  answer keys**.
- `content/answers/index.ts` has `import "server-only"` at the top — the build
  fails if anything client-side pulls it in. Only `lib/grading.server.ts` uses it.
- Question ids are namespaced: `y11-physics-preliminary.s03` / `.m12`. The grade
  endpoint finds the answer from the id alone, so the client sends only the
  question id, the answer, the attempt id with its signed token (and, for a
  self-mark or a save retry, the signed token or receipt the server issued) —
  never a user id or marks.
- MC option order in `questions.ts` is scrambled deterministically by id
  (`lib/shuffle.ts`), and the answer key stores the correct option's **text**
  (`correctText`), not its index — so the public bundle never reveals a
  "correct option is first" pattern.
- If `meta.quiz` is set (`{ short, mc, passMark }`), each attempt draws that many
  of each type at random from the bank (on the server, when the attempt starts). For finer control, `meta.quiz.groups`
  (`[{ group, n }]`) draws `n` from each named `group` (a question's `group`
  field), in listed order — `y11-economics-supply-demand` uses this to draw
  4 multiple-choice + 4 curve-shift + 2 wider-micro per attempt. A groups unit may also set
  `quiz.drawUnseenFirst` (spec 012): each group then takes a question the student has never answered while one exists,
  then the one answered longest ago (if their results cannot be read, the draw is random).
- MC answers grade instantly server-side; **short answers are LLM-graded** when
  `OPENROUTER_API_KEY` is set, otherwise the student self-marks.
- A question may carry an inline `diagramSvg` (built by a per-unit
  `diagram.ts` — see `y11-economics-supply-demand`), shown between the prompt
  and the answer box.
- `meta.formulas` is the list shown on the unit page (below Start quiz and the
  student's history, so mobile users can go straight to the quiz).

### Units

| Unit | Source |
| --- | --- |
| `y11-economics-supply-demand` | NESA Economics 11–12 syllabus ("The Market Economy") + `resources/topic002`. ~84 MC + ~64 diagram SA + 40 written SA covering demand/supply, elasticity (calcs + total outlay), government intervention (ceilings/floors/taxes/subsidies), labour markets and the housing/commodity markets. SVG diagrams from a per-unit `diagram.ts` (curves, shifts, price ceilings/floors, tax/subsidy, labour axes, inelastic housing supply). |
| `y11-economics-preliminary` | Broad prelim-exam revision across all six Year 11 syllabus focus areas — see `docs/y11-economics-preliminary-research.md`. 50 MC + 50 written SA, original questions written to the current (2025) syllabus. Draws 5 MC + 5 SA (MC first). |
| `y11-physics-preliminary` | Broad prelim-exam revision across the three Year 11 physics modules (mechanics, waves, electricity & magnetism) — see `docs/y11-physics-preliminary-research.md`. 50 MC + 50 SA, all factual/reasoning (no calculations). SVG diagrams from a per-unit `diagram.ts` (motion graphs, free-body forces, transverse wave, ray-at-boundary, charge field lines). Draws 5 MC + 5 SA (MC first). |
| `y11-economics-essay-scaffold` | Practice planning 20-mark Preliminary Economics essays (Government & the Economy / Financial Markets), many with real-world stimulus. 34 essay prompts; the student writes a 5-part scaffold (intro / 3 body / conclusion), 5 marks (1 per part), LLM-marked on reasoning and structure. Draws 3 per attempt. `meta.guide` renders the essay-structure panel on the unit page; the answer key's `notes` field carries the examiner-LLM grading directive. |
| `y12-physics-advanced-mechanics` | Module 5 Advanced Mechanics (2017 syllabus, examined in the 2027 HSC) — see `docs/y12-physics-advanced-mechanics-research.md`. 180 MC + 180 SA, every question copied word for word from a school trial or half-yearly paper with its source shown (no HSC questions). Gravitation 90/90, projectiles 54/54, circular motion 36/36, weighted like the HSC. SVG diagrams from a per-unit `diagram.ts` (orbits, banked tracks, force diagrams, graphs). Draws 5 MC + 4 SA (MC first). |
| `y12-physics-electromagnetism` | Module 6 Electromagnetism (2017 syllabus, examined in the 2027 HSC) — see `docs/y12-physics-electromagnetism-research.md`. 180 MC + 159 SA: charged particles and fields (36 + 36), the motor effect (20 + 20), electromagnetic induction (62 + 48) and applications of the motor effect (62 + 55). Every question copied word for word from a school trial or half-yearly paper with its source shown (no HSC questions). SVG diagrams from a per-unit `diagram.ts`. Draws 5 MC + 4 SA (MC first). |
| `y12-physics-circular-motion-practical` | Preparation for the whirling-bung practical (Module 5 dot point C1) — see `resources/topic007/` (the student's practical guide, the Qwen research prompt, its batches and `03-review.md`). 30 original short-answer questions (2–4 marks) on the aim and variables, apparatus, procedure, the Mg = mv²/r model, the v² vs r graph, data processing, measuring r, errors and recording. Draws 5 SA per attempt. `meta.guide` shows the key relationships. |
| `y12-physics-task1-exam-practice` | "Analysing Results: Errors, Reliability and Graphs" — practice for the Year 12 Physics Assessment Task 1 exam (18 Nov 2026), targeting six misunderstandings from a student's practice papers. 37 original short-answer questions (2–3 marks) in five groups: tracing an error to its effect on the result (random vs systematic, direction), accuracy vs reliability vs validity and why averaging helps, rearranging the model into y = (gradient) × x, increases vs proportional (choosing axes), and sanity checks / percentage error / anomalies. Draws one from each group per attempt (7 attempts). s01–s35 (the first version) are retired. No torque and no banked tracks. `meta.guide` shows the rules to apply. |
| `y12-economics-global-economy` | HSC Economics Topic 1: The Global Economy (2009 syllabus, examined in the 2027 HSC) — see `docs/y12-economics-global-economy-research.md`. 96 MC + 73 SA (73 MC + 64 SA copied word for word from school trial papers with their source shown, 23 MC + 9 SA original to fill syllabus gaps; no HSC questions). 14 concepts, 19 redrawn market diagrams and 13 data tables. Draws 5 MC + 4 SA (MC first). |
| `y12-economics-case-study-facts` | HSC Economics Topic 1 case study facts for China and Nepal (spec 012), built from one fact file: `docs/y12-economics-case-study-facts-research.md` (67 facts with their sources). 48 original questions in five pools: 9 each in MC China and MC Nepal, 10 each in SA China, SA Nepal and SA both; a quiz draws one from each, unseen questions first. Validation checks that every priority fact and fact group is tested and that every key names its facts. `npm run case-facts:check` traces each figure to the fact file; `npm run case-facts:marker-check` runs the sample marker cases. |
| `y12-economics-paragraph-writing` | Writing economics paragraphs (spec 007): the paragraph-level sequel to sentence writing. Students build a Band 6 body paragraph one part at a time (Topic Sentence, Theoretical Mechanism, Evidence & Application, Evaluation & Limitation, Linking Judgement). A quiz is one part of one essay; the next quiz continues the same essay, chosen in order from the student's results (not random). Each part is marked out of 4 on three part criteria plus conventions (precise language, within the part's word limit) by the AI marker built from `lib/paragraph/rubric.json`; a first try under 4 gets tips for the lost criteria and one correction capped at 3; the recorded mark is the higher try. If the marker is unavailable at the first try the student self-marks (ticks); if it is unavailable for the correction the first-try mark stands. Essays live in `content/units/y12-economics-paragraph-writing/` (briefs, model parts and marking notes are server-only). 17 writing tips as concepts (part tips clear after 2 correct first tries, all-parts tips after 3). "This mark seems wrong" flags an answer for offline review (`npm run paragraph-flags`; `npm run paragraph-remark` re-marks full-mark answers with a stronger model; `python scripts/pilot-paragraph-marker.py --gate` reruns every labelled case). Sources: `docs/y12-economics-paragraph-writing-research.md`. |
| `y12-english-advanced-unseen-texts` | Advanced English unseen-text short answers (spec 008): the app's first English unit, for Section I of Paper 1, Texts and Human Experiences (Year 12 Task 1 on 7 Dec 2026, and the 2027 HSC). A quiz is one unseen text (poem, prose, non-fiction or a cropped visual) with one single-text question, no timer; an icon beside the text's heading opens the text alone in a new tab (`/unit/<unit>/text/<text>`, sign-in and an attempt on a question using that text required) so it can sit beside the answer, and a highlighter toggle beside it marks words in the quiz and the open text tab together (kept only in the browser, per attempt). Questions are copied word for word from school trial papers with the source shown (e.g. `Fort St 2025 Trial, Q1`); no real HSC text or question. An AI marker (`ENGLISH_ADV_GRADING_MODEL`, default `deepseek/deepseek-v4.1-flash`; prompt in `lib/unseen/rubric.json`) gives a whole mark, a met or missed verdict with a reason for each of seven skills, feedback and the biggest gap (a full-mark first try gets one "Make it even stronger" sentence instead, which never changes the mark). There is **no self-marking**: if the marker fails the answer stays in the box to resubmit, and past `LLM_DAILY_CAP` the student comes back the next Sydney day. A mark below full gets one retry capped at full marks minus one (a 1-mark question gets none); the recorded mark is the higher try, and the model answer appears only in the discussion. The seven skills are concepts (`clearAfter: 2`, first tries only). The draw is weighted toward weak text forms and uncleared skills. The question key (criteria, marking notes, model answer, a visual's description) is server-only; visual texts are images under the unit's `images/` folder served to signed-in students only by `/api/unseen/image/[textId]` (the Principle V school-paper exception). Generated by `npm run unseen-build-bank` from `resources/english-unseen/bank/`. There is no student flag: `npm run unseen-remark` re-marks a sample of first tries from every mark band with a stronger model and exports disagreements as field cases; `python scripts/pilot-unseen-marker.py --gate` reruns every labelled case; `npm run check-unseen-descriptions` checks a visual's description; `npm run unseen-report` writes the bank review report). Sources: `docs/y12-english-advanced-unseen-texts-research.md`. |
| `y12-english-advanced-comparative-texts` | Advanced English comparative short answers (spec 009): spec 008 with two texts per question, for the Section I question that asks the student to compare two unseen texts (usually Question 5; Year 12 Task 1 on 7 Dec 2026, and the 2027 HSC). Each text is in its own tab (never side by side), each tab opens only that text in a new browser tab and has its own highlighter (per user, attempt and text). A **fixed-pair** question names both texts; a **choice** question lets the student pick ("Text 5 and ONE other text", "any TWO of Texts 1 to 4") from chips before submitting: the pick is saved with the draft (`POST /api/comparative/pick`), fixed on the first submit and read-only on the retry, and the marker receives only the picked texts. The same AI marker pipeline and no-self-marking, daily-limit and database rules as spec 008, with its own prompt (`lib/comparative/rubric.json`, `promptVersion` `comparative-pilot-N`, model `ENGLISH_ADV_GRADING_MODEL`) and **nine skills**: spec 008's seven (same ids and tips, **one count shared across both units**: two first tries that show a skill, in any mix of units, clear it in both) plus *Compares the texts* and *Treats both texts in depth* (this unit's first tries only). One capped retry; the model answer (and, for a choice question, the pairing it shows) only at the discussion. Texts, cropped images and descriptions are stored once in the shared store (spec 008's unit folder: `store-texts.ts`, `images/`) and served by `/unit/<unit>/text/<text>` (an attempt in either unit on a question that shows the text) and `/api/unseen/image/[textId]`. The unit is registered only once its bank is released: it is gated by the marker check (`python scripts/pilot-unseen-marker.py --unit comparative --gate`, tuning, holdout and field reported separately). Generated by `npm run unseen-build-bank` from `resources/english-unseen/bank/comparative/`; `npm run unseen-report` also writes `review/comparative-report.md`; `npm run unseen-remark -- --unit comparative` re-marks a sample of first tries offline. Phase rows are spec 008's `unseen_phases` (with `picked_text_ids`); the pick is also held in `rewrite_drafts` until the first try. See `specs/009-english-comparative-short-answers/`. |
| `y12-economics-essay-writing` | Economics whole-essay writing (spec 010), for Year 12 Assessment Task 1 (in-class extended response on Tue 1 Dec 2026, 600-800 words, and the 2027 HSC Section IV). The student **picks one of six essays** (offered 1, 3, 5, 2, 4, 6 by economy: China, Nepal, both), plans it in a **20-field scaffold capped at 250 words** (autosaved; judgement and one body point required), optionally gets **plan feedback** (seven strength-or-fix lines, fixes as questions, no mark; `ESSAY_REVIEW_MODEL`), then writes **600 to 800 words** (hard limit in the browser and on the server, one word counter, **pasting switched off**, optional client-only 50-minute timer that never blocks Submit) and is **marked once out of 20** in the five AT1 bands by an AI marker (`ESSAY_GRADING_MODEL`; prompt in `lib/essay/rubric.json`, `promptVersion` `essay-pilot-N`, concept list in `lib/essay/concepts.json`): five criteria each with a verdict and a reason, two lift points, clearly wrong figures flagged "check this figure" (never corrected), and a mark capped at 12 when a two-economy question is answered for one. Never self-marked: a marker failure returns the editable box, the daily limit keeps the drafts. After marking: the band 1 model essay (the student's own finished result only) and up to five gaps in "Things I need to know" (26 concepts; a gap clears after 2 later correct uses on **different** essays, never a redo). One attempt open at a time; Redo a finished essay (latest mark counts); Discard an unmarked attempt. Three essays are verbatim school-trial questions with their source shown (Barker 2024, Sydney Boys 2020, Abbotsleigh 2025) and the school's own criteria as a server-only rubric; three are original; no real HSC question. An essay is `live` only after review and the marker check (`python scripts/pilot-essay-marker.py`, results in `resources/topic011/`); the unit is registered only once an essay is live. The key (marking notes, school criteria, model essay, concept tags) is server-only. One new table `essay_phases` (migration 0009). Sources: school trial papers in `resources/y12_economics_trial_exams/`. See `specs/010-economics-essay-writing/`. |
| `y12-english-essay-writing` | Advanced English whole-essay writing on Michael Gow's *Away* (spec 011), Paper 1 Section II (Common Module). The student **picks one of six school-trial questions** (Knox 2025, Pymble 2024, Abbotsleigh 2025, Fort Street 2023, Girraween 2025 and Barker 2026, each verbatim with its source shown; the directive, such as "to what extent", "discuss", "how" or "evaluate", is highlighted and explained), makes a **light plan** (a thesis and up to three optional claim-and-evidence-note pairs, **150 words at most**, autosaved; the thesis is required), then writes **800 to 1,200 words** (one word counter, **pasting switched off**) and is **marked once out of 20** by an AI marker (`ENGLISH_ESSAY_GRADING_MODEL`; prompt `eng-essay-pilot-5` in `lib/english-essay/rubric.json`, concept list in `content/units/y12-english-essay-writing/concepts.ts`): four criteria each with a verdict and a reason, two lift points, a question-focus verdict (an essay that answers the question only partly or barely is capped at 12 or 10), and **knowledge errors** (one mark each, at most two, and two or more cap the mark at 16). Every quotation is **checked in code against the play** (a port of the pilot's quote check; a near miss shows the exact words and costs nothing, an invented quotation is a knowledge error). Never self-marked: a marker failure returns the editable box, the daily limit keeps the drafts, and a missing reference text refuses marking rather than skipping the check. After marking: the band 1 model essay (the student's own finished result only) and up to five gaps in "Things I need to know" (19 concepts; a gap clears after 2 later correct uses on **different** essays). One attempt open at a time; Redo a finished essay (latest mark counts); Discard an unmarked attempt. An essay is `live` only after its content review and the marker gate (`python scripts/pilot-english-essay-marker.py`, results in `resources/english-essay/`); the unit is registered only once an essay is live. The key (marking notes, model essay, key concept tags) and the play text are server-only. The play is **not in the repository**: it is loaded from a gitignored local copy (`resources/english-unseen/away-by-michael-gow.txt`) into the server-only `reference_texts` table with `npm run reference-text:load -- --id away` (run it for the local, Preview and Production databases after the migration), and must be removed or replaced before the app goes commercial (constitution Principle V). New table `reference_texts` and new `essay_phases` columns (migration 0010). Offline tools: `npm run english-essay-quote-parity`, `english-essay-check-models` and `english-essay-build-answers` (they need the local play and gitignored content). The optional plan review and the 45-minute timer are the second slice and stay off until their own pilots pass. See `specs/011-english-essay-writing/`. |
| `y12-economics-sentence-writing` | Economics Sentence Writing (spec 005): 61 original sentence-writing questions for HSC Economics Topic 1 (2009 syllabus, examined in the 2027 HSC). The student rewrites a plain-English sentence as one concise sentence in economics language, graded out of 3 (meaning and cause-effect kept; every target term used correctly, all or nothing; concise within 25 words). Scores under 3 get a hinted retry capped at 2 marks, then the model sentence and feedback. 31 tracked terms as concepts. Draws 5 per attempt. |

### Adding a unit

1. `mkdir content/units/<unit-id>` and add `meta.ts`, `questions.ts`,
   `answers.ts` (copy an existing unit as a template). **Every unit needs a
   `subject` in its `meta.ts`** (`"economics"`, `"english"` or `"physics"`, exactly
   as in `lib/subjects.ts`); it is set by hand and never worked out from the id.
   `npm run validate` fails without one, and the unit only shows on its subject's page.
2. Give every question an id of the form `<unit-id>.<n>`.
3. Register it in **two** places:
   - `content/index.ts` — import its `meta` + `questions`, add to `UNITS`.
   - `content/answers/index.ts` — import its `answers`, spread into `ALL_ANSWERS`.
4. `npm run validate` — checks id namespacing, uniqueness, that every question
   has a matching answer key, MC `correctText` is one of the options, short
   answers have a model answer, `short` rubrics have one point per mark, and
   exams reference real units.

Never renumber or reuse a shipped question id — students' saved results (the
`results.question_id` column) and any bookmarked URLs depend on it. Append new
ids instead. Removing a question is safe: past results stay in the database and
show as "retired" in the student's history. Record the removal as a tombstone in the
unit's `concepts.ts` (see "Authoring concepts"); the validator fails otherwise.

### Adding a subject

1. Add one entry to `SUBJECTS` in `lib/subjects.ts` (`slug`, the lower-case address under `/subject/`, and the display `name`), keeping the list alphabetical. A slug is never renamed once shipped: it is in bookmarks.
2. Add its drawing to `SUBJECT_ART` in `components/SubjectArt.tsx`. The record is typed by the subject list, so `tsc` fails until the drawing exists.
3. Give at least one unit that `subject` in its `meta.ts`. The card appears on home once a subject has a unit; a subject with no units has no card and its page is not found.

### Adding an exam

Add an entry to `EXAMS` in `content/exams.ts` with an ISO `date` and the
`unitIds` it covers. Past exams drop off automatically.

## Deploying to Vercel

Import the repo in Vercel (framework auto-detects as Next.js). `vercel.json` sets
the function region to `syd1` and the weekly retention cron. The build command is
the `vercel-build` script, which runs `npm run db:migrate` and then the normal
build, so new migrations are applied on each deploy.

**Production refuses to serve until it is configured.** If `AUTH_SECRET`,
`AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` or `DATABASE_URL` is missing, every
request gets a `503` — the site never falls back to open access. (This applies to
any build with `NODE_ENV=production`, including Preview deployments.) The check
runs per request, so `next build` still succeeds without secrets.

**Env vars** go in Vercel → Project → Settings → Environment Variables. Set
Production and Preview **separately** (Preview must use a different database).

| Var | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | yes | Neon Postgres connection string (project in `aws-ap-southeast-2`) |
| `AUTH_SECRET` | yes | signs sessions and the attempt/receipt/self-mark tokens (`npx auth secret`) |
| `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` | yes | Google OAuth client; redirect URI `https://<domain>/api/auth/callback/google` |
| `CRON_SECRET` | yes, for retention | Vercel sends it as `Authorization: Bearer …` to `/api/cron/retention`; without it the route answers 503 and no one is deleted |
| `OPENROUTER_API_KEY` | no | turns on LLM short-answer grading (otherwise students self-mark) |
| `GRADING_MODEL` | no | model slug, default `deepseek/deepseek-chat` |
| `ENGLISH_ADV_GRADING_MODEL` | no | model slug that marks the Advanced English unseen-text unit, default `deepseek/deepseek-v4.1-flash`; never falls back to `GRADING_MODEL` |
| `ESSAY_GRADING_MODEL` | no | model slug that marks the Economics essay-writing unit (spec 010), default `deepseek/deepseek-v4.1-flash` (or the model its marker check names); never falls back to `GRADING_MODEL` |
| `ENGLISH_ESSAY_GRADING_MODEL` | no | model slug that marks the English essay-writing unit (spec 011), default `openai/gpt-6.2-sol`; never falls back to the review model, `ESSAY_GRADING_MODEL`, `ENGLISH_ADV_GRADING_MODEL` or `GRADING_MODEL` |
| `ENGLISH_ESSAY_REVIEW_MODEL` | no | model slug that gives the English essay unit's optional plan review (second slice), default `openai/gpt-6.2-sol`; independent of every other model setting |
| `ESSAY_REVIEW_MODEL` | no | model slug that gives the optional plan review in the essay-writing unit, default `deepseek/deepseek-v4.1-flash`; never falls back to another unit's model |
| `VISION_MODEL` | no | model that transcribes handwritten photo answers; unset = photo answers are unavailable (the route answers 503 and the student self-marks) |
| `SITE_URL` | no | sent to OpenRouter as `HTTP-Referer` |
| `LLM_DAILY_CAP` | no | AI-graded short answers per student per Sydney day (default 40; `0` = AI marking off) |
| `GRADE_RATE_LIMIT` | no | short-answer submissions per student per minute (default 20) |
| `GRADE_IP_RATE_LIMIT` | no | looser per-IP backstop per minute (default 150) |
| `ATTEMPT_RATE_LIMIT` | no | attempts a student can start per minute (default 20) |
| `FLAG_RATE_LIMIT` | no | "This mark seems wrong" flags per student per minute (default 10; paragraph unit, never AI-graded) |
| `REMARK_MODEL` | no | scripts only (`npm run paragraph-remark`, `npm run unseen-remark`): a model STRONGER than `GRADING_MODEL` (and `ENGLISH_ADV_GRADING_MODEL`) that re-marks a sample of full-mark paragraph and unseen-text answers offline; never read at request time and never counted against `LLM_DAILY_CAP` |
| `DRAFT_RATE_LIMIT` | no | sentence-writing draft saves per student per minute (default 30; never AI-graded, never counted against `LLM_DAILY_CAP`) |
| `UPSTASH_REDIS_REST_URL` / `_TOKEN` | no | distributed rate limiting (create the database in `ap-southeast-2`); falls back to in-memory |
| `CONCEPT_MODEL` | no | model that writes concept summaries (default `deepseek/deepseek-chat`) |
| `ILLUSTRATION_MODEL` | no | model that draws concept pictures as SVG; unset = no pictures |
| `REVIEW_MODEL` | no, but nothing is approved without it | independent reviewer; must differ from the generator (case and `:variant` ignored) |
| `CONCEPT_DAILY_CAP` | no | model calls (generate, review, regenerate) per Sydney day across all students (default 100; `0` = off) |
| `CONCEPT_RATE_LIMIT` | no | concept preparation requests per student per minute (default 10) |
| `CONNECTOR_RATE_LIMIT` | no | Claude connector requests per student per minute (default 60; no paid model is called, so never counted against `LLM_DAILY_CAP`) |
| `OAUTH_IP_RATE_LIMIT` | no | public connector sign-in requests (register, token, revoke, consent) per IP address per minute (default 30) |
| `ADMIN_EMAILS` | no | comma-separated teacher emails for `/admin/concepts`; empty admits nobody, and the email must be verified by Google |
| `OPENROUTER_BASE_URL` | no | local fake model server only; ignored when `NODE_ENV` is `production` |

`CLASS_CODE` and `SKIP_CLASS_CODE` are gone: signing in replaces the class code.
Remove them from Vercel if they are still set.

**Previews.** Preview deployments run the real Google sign-in against a
**non-production** database: give the Preview environment its own `DATABASE_URL`
(a Neon branch created from an empty, schema-only branch — never from the
production branch, which would copy real students' data into previews), and use
a stable preview domain registered as a redirect URI in the Google OAuth client.

**Before launch** (Principle II, not code): school approval / consent for holding
students' name, email and results, and the date a student chose to confirm they are 18 or over — including that students aged 18 or over may connect their own Claude account, after which the results and concept progress they ask Claude about are sent to that Claude account and stay in their Claude chat history, outside the 2-year deletion (spec 014; there is no on/off switch, so this consent must be in place before production launch) — including that the text they type for short
answers is sent to a third-party AI service for marking, and that answer photos
are sent to an AI provider that may use them for training (students must keep
personal or sensitive information out of photos) — and that some answers may be re-marked later, without the student's name, to check and
improve the marker (paragraph and unseen-text units, specs 007 and 008; the answer text and per-criterion or per-skill results) — and a named person who
handles `npm run delete-student` requests.

Locally, copy `.env.example` to `.env.local`. `.env.local` is gitignored — never
commit a real key. Nothing is prefixed `NEXT_PUBLIC_`. Secrets are read only in
server-side code: `app/api/**`, `lib/*.server.ts`, `middleware.ts` (auth config
only), `drizzle.config.ts` and `scripts/**`.

## Roadmap

1. ✅ Full flow — home / unit / quiz / results.
2. ✅ Answer key is server-only; `/api/grade` live.
3. ✅ LLM short-answer grading via OpenRouter, with self-mark fallback.
4. ✅ KaTeX formula rendering — LaTeX in `content/formulas.ts`, pre-rendered to
   HTML at build time (`scripts/gen-formula-html.ts`) so KaTeX stays out of the
   client bundle.
5. ✅ Google sign-in; results saved per student (attempts, answers, feedback),
   on any device; resume; "My progress"; attempt detail.
6. ✅ Per-student daily AI allowance plus per-user and per-IP rate limits (the
   class-code gate is retired).
7. ✅ Teacher analysis from the database (`docs/teacher-queries.sql`), immediate
   delete by email, and automatic 2-year retention.
8. ✅ A database outage never blocks practice.

Possible next: an in-app teacher view (the data and the allowlist rules are
already designed — constitution Principle IX); student groups; more units; OCR
the 3 scanned exam papers; a bigger MC bank; re-weight short vs MC marks
(currently 3:1).

## Notes

- `npm audit` flags a high-severity `postcss` advisory pulled in transitively by
  Next 15's build tooling. It's build-time only and not in the request path;
  clearing it means moving to Next 16. Revisit deliberately.
- `content/formulas.generated.ts` is generated — `npm run gen:formulas` (also
  runs in `prebuild`). Committed so `next dev` works without a build step.
- `design/v001/` is the original Claude Design canvas prototype, kept for
  reference. `styles/tokens.css` is copied from it. `design/v002/` is the approved
  design for the subject menu and subject pages (spec 016): mockups, the three card
  drawings in `subject-art/`, and a prototype in `source/` that is a reference, not
  code to port.
- `next lint` is deprecated in Next 15.5 and removed in Next 16; migrate to the
  ESLint CLI when moving to Next 16. Likewise `middleware.ts` is renamed `proxy`
  in Next 16.
- Auth.js v5 is still published under the `beta` tag; `next-auth` is pinned to an
  exact version in `package.json`. Upgrade it deliberately.
