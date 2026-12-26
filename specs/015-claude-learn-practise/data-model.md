# Data model: Learn and Practise with Claude (spec 015)

**No new table, column, stored value, environment variable or dependency.** Everything here is built on the fly from data that already exists, and nothing is written.

## Reads that already exist, and are reused

| Data | Table or source | Read by | Spec 015 use |
|---|---|---|---|
| The student's results, in answer order | `results` | `listUnitResultsForProgress` / `listAllResultsForProgress` | the same replay the unit page uses (`unitConceptStates`) |
| Live, approved concept summary | `concept_slots` + `concept_versions` | `loadApprovedContent` | the only way a summary reaches Claude |
| "What was missing" per concept (essay units) | `essay_phases.gaps` | `latestGapDetails`, `latestEnglishGapDetails` | the same line the unit page shows |
| The 18+ declaration | `users.adult_declared_at` | `hasDeclaredAdult` | decides whether a button shows |
| Whether Claude is connected | `connector_connections` | `connectionSince` | decides "link" or "connect first" |
| Whether an attempt has saved as finished | `attempts.completed_at` | `getAttemptForUser` | the finish-screen route |

## Derived values (never stored)

### Concept view

What `get_concept` returns, and what each row of the unit page's concept list shows. One function (`conceptItems`) builds both.

| Field | Source | Rule |
|---|---|---|
| `unitId`, `unitTitle` | the unit | the unit the lookup named |
| `conceptId` | content | the id the student's list shows |
| `term` (optional), `description` | content (`conceptsOf(unit)`) | as the page shows them |
| `count` (1 to 3), `clearAfter` | `unitConceptStates`, then the concept's `clearAfter` (default 3) | "n more correct answers needed" |
| `lastMissedAt` | `unitConceptStates` | Sydney date |
| `detail` (optional) | `gapDetailsFor` | essay and English essay units only; absent otherwise |
| `summary` (optional) | `loadApprovedContent`, live and approved only | bullets; absent means "no approved summary" |

**Not in it, ever**: question ids or text, the questions a concept is tagged on, the student's answers, marks or feedback, illustrations (out of scope), any pending, failed or replaced version, review reasons, model names.

**Existence rule** (FR-018): a concept view exists only if the concept is in `unitConceptStates` for that student and unit (uncleared). Cleared, never listed, removed, unknown, and a unit without concepts all give `null`, and `null` gets the one reply in [contracts/mcp-tools.md](contracts/mcp-tools.md).

### Learning prompt

A string of at most 600 characters. A **result prompt** carries the unit title, the date and the `result_id`; a **concept prompt** carries the concept name, the unit title, the `unit_id` and the `concept_id`. Both name the connector (the `CONNECTOR_NAME` constant, "NSW HSC Practice", also used by the Account page's add link) and **both end with the same fixed instruction** for when Claude cannot use the connector (say so, tell the student to switch it on or add it from the Account page, do not guess). Built from public content and ids. Only the two names are ever shortened; an id and the instruction are never cut. Not stored, not logged.

### Chat readiness and connection state (the check route's replies)

```ts
type ChatReadiness =
  | { state: "hidden" }          // undeclared, cannot check, unknown or foreign attempt
  | { state: "pending" }         // the attempt has not saved as finished yet
  | { state: "not_connected" }   // declared, but Claude is not connected
  | { state: "ready"; prompt: string; desktopHref: string; webHref: string };
```

With no attempt id the same route returns only `{ state: "hidden" | "not_connected" | "connected" }`: the re-check the concept and attempt-page buttons use. Not stored. The same non-secret strings are built for the server-rendered buttons (attempt page, concept list).

## Connection rows (spec 014 table, changed rule)

No column changes. One rule changes: **a student's new approval replaces all their earlier `connector_connections` rows** (spec 014: up to five stayed). After an add there is exactly one row for that student, so "connected since" (the earliest row's `created_at`) is the date of the latest add, and no row is left behind by a connector removed in Claude. "Disconnect Claude" still deletes every row. Nothing is added to the table. See [research R13](research.md) for the cost (a second Claude account replaces the first).

## State and lifecycle

No state is added. The existing rules that this feature relies on:

- A concept leaves the list when its count reaches 0; a learning chat never changes a count (FR in spec 015: practice does not clear a concept).
- An attempt is finished when `completed_at` is set; only the server sets it (`finalizeIfComplete`).
- A student's connections and results are deleted with the student (retention, spec 014), so a concept view for a deleted student cannot exist.
- A connection row is deleted by: "Disconnect Claude", the student's next approval (it replaces the earlier rows), reuse of a rotated refresh token (spec 014), and the student's deletion.
- The connection state a button shows is **not stored in the browser**. It is read from the route when a page renders and re-read when a not-connected button is pressed or the student returns to the page.

## Retention and privacy

No new personal data. What Claude receives about concepts is the student's own progress, which already leaves the app under spec 014's consent. The consent screen and sign-in notice are reworded to say "results **and concept progress**" (see the amendment, Principle II).
