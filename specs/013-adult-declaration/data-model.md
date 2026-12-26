# Data Model: 18+ Declaration

## `users.adult_declared_at`

| Field | Type | Null | Default |
|---|---|---|---|
| `adult_declared_at` | `timestamp with time zone` | yes | none |

Drizzle: `adultDeclaredAt: ts("adult_declared_at")` (the same `ts` helper as `lastAnswerAt`).

Generated migration `0011_adult_declaration.sql`:

```sql
ALTER TABLE "users" ADD COLUMN "adult_declared_at" timestamp with time zone;
```

No back-fill, no default, no index, no constraint. Existing rows are null, so nobody is declared.

## Meaning and transitions

- `null` = not declared.
- A value = the moment the student confirmed they are 18 or over, set by the database clock.

| From | Action | To |
|---|---|---|
| null | student declares | now() |
| a date | student declares again | unchanged (original date kept) |
| a date | student removes | null |
| null | student removes | null (no change) |
| a date | teacher runs the README statement | null |
| any | sign-in | unchanged |
| any | student deleted | row gone; a new sign-in creates a null row |

## Unchanged

- Retention uses last answer, last sign-in and created time only, so declaring or removing is not activity.
- `last_answer_at`, `last_sign_in_at` and `created_at` are never touched by this feature.
- The session token carries no copy of the value.
- No history table, no audit log, no blocking field.
