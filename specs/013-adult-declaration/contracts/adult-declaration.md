# Contract: `/api/account/adult-declaration`

One route file, `app/api/account/adult-declaration/route.ts`, `runtime = "nodejs"`. Session cookie required (the middleware already returns 401 for unauthenticated `/api` paths, and the handler re-checks with `authenticate()`).

**Request**: no body, no query, no headers beyond the cookie. Anything sent is ignored (never read). The student is the session user; the time is the database's `now()`.

## `POST` — declare

Sets `adult_declared_at = now()` for the session user only where it is currently null.

| Case | Status | Body |
|---|---|---|
| Declared, or already declared (original date kept) | 200 | `{ "ok": true }` |
| Signed out, or the student no longer exists | 401 | `{ "error": "unauthenticated" }` |
| Database unavailable or timed out | 503 | `{ "error": "temporarily_unavailable" }` |

## `DELETE` — remove

Sets `adult_declared_at = null` for the session user.

| Case | Status | Body |
|---|---|---|
| Removed, or already not declared | 200 | `{ "ok": true }` |
| Signed out, or the student no longer exists | 401 | `{ "error": "unauthenticated" }` |
| Database unavailable or timed out | 503 | `{ "error": "temporarily_unavailable" }` |

## Guarantees

- Only the session user's own row is ever written (Principle IX).
- Repeating either request is safe. Declaring after a removal records a new date.
- A 503 may follow a write that landed; the page re-reads the saved state after any failure.
- Any other error is rethrown (a 500), as on the archive route.
- The response never contains the date, the user id or any row data.

## Server-only check (not an HTTP interface)

`hasDeclaredAdult(userId: string): Promise<boolean>` in `lib/adult-declaration.server.ts`. One database read per call. `true` only when `adult_declared_at` is not null. `false` for null, removed, an unavailable database and any other error. Nothing calls it yet apart from its tests.
