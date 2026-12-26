# Research: 18+ Declaration

Each item: decision, reason, alternatives rejected. Code facts were checked against the repository on 2026-12-26.

## Facts taken as given (checked)

- Latest migration is `0010_english_essay`; the next is `0011`. `vercel-build` runs `db:migrate` before `build`, so old code runs briefly on the new column. A nullable column with no default is safe.
- `upsertUserOnSignIn` sets only `name`, `email` and `last_sign_in_at` on conflict, so a repeat sign-in leaves the new field alone. Test only.
- Retention uses last answer, last sign-in and created time; deletion removes the whole `users` row. No change.
- `getUser` selects every column. Only tests call it. The new code does not use it for the page and passes nothing from it to the browser.
- `requirePageUser` gives `degraded: true` when the database is down, and the header name comes from the JWT, so the page can still show name and email.
- `ArchiveButton` shows nothing when a request fails. The new button copies its shape and adds an error message.
- `formatWhen` shows a short month and a time; a date-only formatter is needed. `HISTORY_UNAVAILABLE` talks about marking, so it is not reused.

## 1. Declaring

**Decision**: `declareAdult(db, userId)` runs one statement: `update users set adult_declared_at = now() where id = $1 and adult_declared_at is null`. `withdrawAdult(db, userId)` runs `update users set adult_declared_at = null where id = $1`. The time is the database's `now()`, not the app server's clock. The route returns `{ ok: true }` for both, whether or not a row changed. The page re-reads the true state.

**Why**: the `IS NULL` condition makes a repeat or a second tab a no-op, so the original date survives with no read first; Postgres re-checks the condition after waiting on a row lock, so two simultaneous requests cannot both write. Returning only `{ ok: true }` matches the archive route and means the response can never disagree with the stored state.

**Rejected**: read then write (a race and two round trips); an upsert or `coalesce` set (rewrites the row on every repeat); returning the date from the route (a second source of truth that the page must trust); the app server's `Date` (clock skew between instances).

## 2. A save that times out

**Decision**: the client treats any non-OK response or thrown fetch as a failure: it shows an error, then calls `router.refresh()` so the server re-reads the saved state. The error text is held in the client component's own state, so it survives the refresh. The server page renders the component in a fixed position with no changing `key`, so React keeps the instance (and the message) while its props change from not-declared to declared. A new click clears the message. If the re-read also fails, the server page renders the unavailable notice instead of the component, which replaces the error with the honest "cannot be shown right now" state. The error message is `role="alert"`.

Messages: `Sorry, that did not save. Please try again.` (shown beside whichever state the re-read finds).

**Why**: a 503 on a timeout does not mean the write did not land, so the page must never assume the old state. Keeping the error in client state needs no query string, cookie or server action state.

**Rejected**: an optimistic flip (shows a state that may be false); putting the error in the URL or a cookie (persists across reloads and leaks into history); a server action returning state (a second pattern next to every other button in the app, and no simpler); retrying automatically (could repeat a removal the student did not want repeated after a failed declare).

## 3. The declaration check

**Decision**: `lib/adult-declaration.server.ts`, `import "server-only"`:

```ts
export async function hasDeclaredAdult(userId: string): Promise<boolean>
```

It calls `dbCall` with the standard 1.5 s timeout and the query `adultDeclaredAt(db, userId)`, and returns `value !== null`. No React `cache()`, no session claim, no module-level memo. Every error returns `false`: a `DbUnavailableError` silently; any other error is logged with `console.error` (error name and message only, no student data) and also returns `false`. The only path to `true` is a successful read of a non-null value.

The account page does not use it. It uses a separate loader, `loadAdultDeclaration(userId)` (built on `load()` from `history.server.ts`), returning `{ status: "ok", data: Date | null } | { status: "unavailable" }`, because the page needs three states and the check collapses two of them into "no".

**Why**: callers get a boolean that is safe by construction and need no try/catch to stay safe. Swallowing non-outage errors is acceptable here because the failure direction is always "no", and the log keeps a bug visible; a thrown error would instead depend on each future caller handling it.

**Rejected**: throwing on non-outage errors (a caller that forgets to catch gets a 500, which is also safe, but forces every caller to know about errors); `cache()` (would survive a removal within one request); reading `session.user` (a copy in a 30-day token outlives a removal); reusing the check to draw the page (cannot tell "no" from "unavailable").

## 4. Header link

**Decision**: in `UserMenu`, the `span.user-menu-id` becomes `<Link href="/account" className="user-menu-id" title={email} aria-label={`${name || email}, account`}>`, still containing `span.user-menu-name`. The email stays as the hover title on the link; the progress link and Sign out are unchanged.

- **Accessible name**: `"<visible name>, account"`, so it contains the visible text (WCAG 2.5.3 label in name) and says where it goes. When the name is empty the visible text is the email, and the name is `"<email>, account"`.
- **Tap size**: `min-height: 30px` with centred content, the same 30px box the Sign out button and the progress icon already use. No horizontal padding.
- **Width**: because there is no extra padding, the link is exactly as wide as the old span, so the existing 72px name limit at 480px and below still fits at 360px, with or without the back button. The quickstart checks this on the page with a back button (`/progress`, `/unit/...`) as well as the home page.
- **Focus**: `.user-menu-id:focus-visible { outline: 2px solid #fff; outline-offset: 2px; border-radius }` (white on the dark header). Hover underlines the name.
- **Colours**: the name keeps its current white colour; no new tokens.

**Why**: the prompt forbids a new header item and the header is full at 360px; this changes an existing element into a link at zero width cost.

**Rejected**: a new header icon (no room); padding for a bigger tap target (would change the width budget); `aria-label` without the visible name (fails label-in-name).

## 5. Account page and button

**Decision**: `app/account/page.tsx` is a server page inside `Shell` (back button to `/`), guarded by `requirePageUser`. It shows "Account", the student's name and email (read-only, from the session), and the section "Features for students 18 and over". Declared: the FR-009 sentence, with the date formatted on the server by a new `formatDate` (`"26 December 2026"`, `Australia/Sydney`), and the button "Remove my confirmation". Not declared: the two FR-008 paragraphs and the button "I confirm I am 18 or over". Unavailable (degraded session, or the loader says unavailable): a `role="status"` notice, `This setting cannot be shown right now. Please try again in a few minutes.` (`ADULT_SETTING_UNAVAILABLE` in `lib/format.ts`), with no button and no claim either way.

`components/AdultDeclarationButton.tsx` (client) takes `declaredOn: string | null` (already formatted) and renders the state text and the button. It copies `ArchiveButton`'s shape: `useTransition`, `fetch` with `POST` or `DELETE` and no body, `router.refresh()`. Differences: it shows the error (decision 2), it ignores a click while a request is running (a ref guard on top of `aria-disabled`), and the state text sits in a `role="status"` region so a change is announced.

- **Pending**: the button is `aria-disabled`, `aria-busy`, and reads `Saving…` (declare) or `Removing…`.
- **Focus**: one `<button>` element stays in the same place for both states, so React keeps it and keyboard focus stays on it while its label changes; the announcement comes from the status region. (A disabled button loses focus in some browsers, so the button uses `aria-disabled` plus the ref guard rather than `disabled` while pending.)
- **Why a server page plus one client component**: the saved state is read on the server each request; only the click needs the browser.

**Rejected**: a settings framework or form library; a confirmation dialog for removal (the spec says removal is immediate); passing a `Date` to the client (a hydration and time-zone risk).

## 6. Migration test

**Decision**: add `createTestDbThrough(lastTag: string)` to `tests/helpers/db.ts`. It copies `drizzle/` to a temp folder keeping only the SQL files and journal entries up to `lastTag`, migrates a PGlite database with that folder, and returns the `TestDb` plus a `migrateRest()` that runs Drizzle's migrator on the real folder (it applies only the migrations not yet recorded). The test applies through `0010_english_essay`, inserts a student with raw SQL, calls `migrateRest()`, and checks the new column exists and is null for that student, and that the column is nullable with no default.

**Why**: it uses Drizzle's own migrator with Drizzle's own bookkeeping, so there is no SQL parsing in the test, and it runs the same SQL production runs.

**Rejected**: parsing the `--> statement-breakpoint` SQL by hand (re-implements the migrator); asserting only the SQL text (does not prove behaviour); a snapshot of schema only (the existing exact-column test already does that).

## 7. Sign-in notice wording

Two lines added to the "What we keep" list in `app/signin/page.tsx`, in the plain style of the list:

- After the quiz-results line: `If you choose to confirm you are 18 or over, the date you confirmed it.` (FR-024, verbatim)
- After the "short answers are marked by an AI service" line: `A photo of an answer is sent to an AI provider to be read. The provider may use it for training. We do not keep the photo, so keep personal information out of your photos.` (FR-025)

The "It is stored in Australia (Sydney) and is not shared." line and the line "All of it is deleted automatically…" are left unchanged (FR-027). "All of it" already covers the new date.

The photo line says "an AI provider" and does not name one, because the prompt does not and the existing text names OpenRouter only for typed answers.

README: the "For the teacher" section gains a bullet with the statement (`update users set adult_declared_at = null where lower(email) = lower('student@example.com');`), the "Before launch" paragraph gains the declaration date, and "Sign-in and saved results" gains a short item about the account page.
