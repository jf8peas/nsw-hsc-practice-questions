# Contract: Account page, disconnect route, "Chat with Claude" button

## `/account` (spec 013's page): new section "Claude (voice chat about your results)"

Read through the session user. Shown states:

| State | Content |
|---|---|
| Not declared | "Claude chat is for students who are 18 or over. Confirm above to use it." No address, no button. |
| Declared, not connected | The connector address (`<origin>/api/mcp`) with a **Copy** button; three steps: open Claude → Settings → Connectors → Add custom connector → paste the address; sign in with the same Google account; read and allow. A line: what Claude can read, that it leaves the app and stays in Claude's history outside the 2-year deletion. |
| Declared, connected | "Claude is connected (since <date>)." **Add to Claude** beside **Disconnect Claude** (spec 015: add it again without disconnecting first; "since" is the latest add). Disconnect has no extra confirmation and takes effect at once. |
| Database unavailable | "This setting cannot be shown right now." No state is claimed (as for the 18+ section). |

The exact menu names in step list are **assumed** from the connector docs and must be checked in the spike (quickstart 1).

## `DELETE /api/account/claude-connection` (session required, via `authenticate()`)

Takes nothing from the client. Deletes **all** `connector_connections` rows for the session user. Idempotent: `200 { "connected": false }` whether or not any existed. `401` signed out; `503 temporarily_unavailable` if the database is down. It is **not** on the public allowlist.

(Pending codes die by themselves within 60 seconds; the route also deletes the student's codes.)

## "Chat with Claude" button

- **Where**: the result block of the attempt page, in the result views of the essay units and the quiz result. Rendered by a server component that calls `hasDeclaredAdult` (so an undeclared student gets no button in the HTML at all).
- **When**: only for a finished result (attempt completed; essay row finished). Never for an in-progress attempt (FR-023), never for a signed-out or undeclared student, and not when the declaration cannot be read.
- **Prompt** (naming only, FR-024; ≤ 300 characters):
  > Help me understand my NSW HSC Practice result "{unit title}" from {date}. Use the NSW HSC Practice connector (result_id {attemptId}) and ask me questions about where I lost marks.
- **Behaviour**: on tap: copy the prompt (`navigator.clipboard.writeText`), then open `https://claude.ai/new?q=<encoded prompt>` in a new tab with `rel="noopener noreferrer"`, and show "Prompt copied. If it does not appear in Claude, paste it." If the clipboard is refused, show the prompt in a read-only text box (select-all on focus) with the same message. It is an `<a>` so it works without JavaScript (the copy is progressive enhancement).
- **Not used**: `claude://claude.ai/new?q=` (research R12: documented for Claude Desktop only; mobile unverified; fails silently).
- Tap target ≥ 44 px, works at 360 px, design tokens only.
