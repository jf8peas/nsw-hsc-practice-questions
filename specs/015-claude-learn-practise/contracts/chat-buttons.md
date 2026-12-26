# Contract: the buttons, the prompts, the check route and the Account panel (spec 015)

Extends [spec 014's account-and-chat contract](../../014-claude-connector/contracts/account-and-chat.md). Where this differs (the link, the prompt text, the unconnected state, the Account panel), this file wins.

## 1. Who sees what

One server helper, `loadChatAccess(userId)`, decides. It returns `hidden` (not declared, or the declaration cannot be checked), `not_connected` or `connected`.

| Place | Rendered by | First state comes from | Shows |
|---|---|---|---|
| Finish screens (6 mount points, [research R4](../research.md)) | client `FinishChatButton` | the route below, with the attempt id | "Chat with Claude" once the attempt has saved as finished |
| Finished attempt page (`/attempts/[id]`, spec 014) | server | `loadChatAccess` + the attempt's `completedAt` | "Chat with Claude" (kept, FR-003) |
| Unit page concept list (`ConceptPanel`) | server | `loadChatAccess` | "Learn with Claude" beside each listed concept |

Never: an undeclared student; a database that cannot be read; an unfinished attempt; per-question feedback during a quiz; a `degraded` page.

All three render the same `ChatWithClaudeButton` (section 5), which keeps the connection state fresh (FR-009a).

## 2. The check route

`POST /api/account/claude-chat`

| | |
|---|---|
| Auth | Google session required (`authenticate()`); 401 otherwise. Not on the public allowlist; the route-guard test keeps the same six public routes. |
| Body | A JSON object with an **optional** `attemptId` string. Not a JSON object: 400. |
| Reads | `hasDeclaredAdult` (fails closed), `connectionSince`, and, when `attemptId` is given, the attempt looked up **under the session user** and its `completedAt`. No write. No model call. |
| Headers | `Cache-Control: no-store` |
| Database down | 503 `{ "error": "temporarily_unavailable" }`; the client keeps what it shows (see section 5) |

**With `attemptId`** (finish screens) the reply is the readiness of that attempt:

```json
{ "state": "hidden" }
{ "state": "pending" }
{ "state": "not_connected" }
{ "state": "ready", "prompt": "...", "desktopHref": "claude://claude.ai/new?q=...", "webHref": "https://claude.ai/new" }
```

Precedence: not declared or unreadable, then a malformed, unknown or foreign attempt, all give `hidden` (identical bodies, so it cannot be used to probe ids); then not finished gives `pending`; then not connected gives `not_connected`; else `ready`. `not_connected` and `pending` carry no prompt. The prompt in `ready` is built fresh each time.

**Without `attemptId`** (the concept and attempt-page buttons, which already hold their prompt) the reply is only the connection state:

```json
{ "state": "hidden" }
{ "state": "not_connected" }
{ "state": "connected" }
```

The route returns nothing else: no student data, no marks, no answers.

## 3. The prompts (FR-011 to FR-013a)

Built by `lib/connector/prompt.ts`. `<connector>` is the existing `CONNECTOR_NAME` constant ("NSW HSC Practice"). The same constant fills the Account page's "Add to Claude" link and every prompt (FR-009c), so the name Claude shows and the name the prompt uses cannot differ. The plan keeps `CONNECTOR_NAME` and `connectorInstallLink` exactly as they are in the working tree.

**Result prompt** (FR-011: unit, date, identifier, connector by name, teach then practise; FR-013a: the fallback instruction):

```text
Teach me from my NSW HSC Practice result "<unit title, max 60>" from <date>. Use the <connector> connector (result_id <attempt id>) to read it, teach the ideas that cost me marks, then give me practice questions. If you cannot use the <connector> connector, say so, tell me to switch it on or add it again from the Account page of the NSW HSC Practice app, and do not guess.
```

**Concept prompt** (FR-012: unit, concept, both identifiers, connector by name; FR-013a):

```text
Teach me this idea from NSW HSC Practice, then give me practice questions: "<concept name, max 70>" in "<unit title, max 60>". Use the <connector> connector to look it up (unit_id <unit id>, concept_id <concept id>). If you cannot use the <connector> connector, say so, tell me to switch it on or add it again from the Account page of the NSW HSC Practice app, and do not guess.
```

`<concept name>` is the concept's `term` when it has one, otherwise its description. `<date>` is the Sydney date (`formatDate`).

**Length**: the ceiling rises from 450 to **600 characters**. The fixed text is now about 340 characters (the fallback instruction alone is 167). With the longest names and ids the result prompt is about 453 and the concept prompt about 570 (concept ids look like `<unit id>.c-<slug>`, so they are long). **Only the two names are ever shortened** (with an ellipsis). An id and the fallback instruction are **never cut**. The builder does not slice the finished string. A test builds both prompts for every concept in `content/` and every unit and asserts: both ids present, the instruction present word for word, length at most 600. If the longest real prompt ever exceeded 600, the test fails and the caps are lowered rather than anything being cut at run time. The link carries the whole prompt (Claude Desktop accepts about 14,000 characters).

**Never in a prompt**: an answer, mark, feedback, name or email (FR-013). A test plants markers and asserts none appears.

## 4. The links

`chatLinks(prompt)` returns:

| | |
|---|---|
| `desktopHref` | `claude://claude.ai/new?q=` + `encodeURIComponent(prompt)`: documented to open a new chat in Claude Desktop with the prompt filled in (spec 014 R12; [research R1](../research.md)) |
| `webHref` | `https://claude.ai/new`, **no `?q=`**: no prefill is assumed (research R2) |

`chatLink` (the spec 014 `https://claude.ai/new?q=` builder) is removed.

## 5. The button component and its connection check

`ChatWithClaudeButton` (client component, extended; the spec 014 callers are updated).

| Prop | Meaning |
|---|---|
| `label` | "Chat with Claude" (results) or "Learn with Claude" (concepts) |
| `accessibleName` | optional; the concept buttons pass `Learn with Claude: <concept name>` so a list of them can be told apart (FR-006) |
| `prompt`, `desktopHref`, `webHref` | as sections 3 and 4 |
| `connected` | the state the page or route gave when it rendered |
| `recheck` | `{ attemptId?: string }`: what to send the route when the connection is checked again (the finish screen passes its attempt id; the others pass `{}`) |

**Connected**: an `<a href={desktopHref}>`, which works without JavaScript and opens instantly on press (no check is put in front of it). On press it copies the prompt and shows the panel below. It does not open a new tab for the desktop link.

**Not connected**: a `<button type="button">`, not a link. Pressing it **checks the connection again first**:

- the route says connected: the button becomes the connected link and Claude opens in the same press (`location.assign(desktopHref)`, which a browser may block because the call comes after a request; the panel below, with the browser link, is shown at once so a blocked launch is recoverable, and pressing again opens it);
- the route says not connected: the connect-first message is shown and **Claude does not open**;
- the route says `hidden` (declaration withdrawn): the button disappears;
- the route fails (503 or network error): the connect-first message stays, with no change.

**On return to the page** (FR-009a): while a button is in the not-connected state it listens for `visibilitychange` (to visible) and window `focus`, and checks again. If the student has connected in the other tab the button turns into the connected link by itself, with no reload, so one more press opens Claude (spec scenario 4.7). Several buttons on one page share **one** in-flight request (a module-level promise; `lib/singleFlight.ts` is server-only and is not used). A connected button does not check on return: it only checks again if the student presses a not-connected one. This is deliberate: a connected student's press must stay instant, and Claude's own reply (the prompt's fallback instruction, section 3) covers a connector removed in Claude.

Text (exact):

| State | Text |
|---|---|
| After a press, connected | `Prompt copied.` then `In Claude, send the prompt, then press the voice button to talk.` then `Claude did not open? Open Claude in your browser, then paste the prompt.` where "Open Claude in your browser" is a link (`webHref`, new tab, `rel="noopener noreferrer"`) |
| Copy refused | the lines above without "Prompt copied.", then `Copy this prompt and paste it into Claude:` and the prompt in a read-only box that selects on focus (as spec 014) |
| Not connected, after a press | `Connect Claude first: add the connector in Claude (the steps are on your Account page), then come back here and press this again.` with the link `Go to Account`, which is `<a href="/account" target="_blank" rel="noopener noreferrer">` so **the finish screen and the quiz stay open** (FR-009a) |
| Connected after a return to the page | `Claude is connected. Press the button again to open it.` (polite live region) |

The panel is a polite live region. It never says that voice starts by itself (FR-010).

## 6. The finish-screen wrapper

`FinishChatButton` (client): asks the route with the attempt id once when mounted (for `Quiz`, once its outbox shows nothing pending or lost). On `pending` it asks again at 1.5, 3, 6 and 12 seconds, then stops and shows nothing. On `hidden`, on a 503 or a network error **before anything has been shown**, it shows nothing and stops. Once a button is showing, its own connection check (section 5) takes over, using `recheck={{ attemptId }}`, so a later failure never removes a button or loses the screen. It never shows a button it has not been told is allowed.

## 7. The unit page concept list

`ConceptPanel` keeps its markup. For `connected` or `not_connected` it adds one `ChatWithClaudeButton` (label "Learn with Claude", `recheck={{}}`) inside each concept's `<li>`, **after** the `<details>` block (a button inside `<summary>` would be an interactive element inside an interactive element). The prompt for each concept is built on the server; the page passes strings only. `hidden`, `degraded` and "list unavailable" render no button.

## 8. The Account panel (FR-009b, FR-009c, scenarios 4.6)

`ClaudeConnectionPanel` offers **"Add to Claude"** (the existing `connectorInstallLink(address)` link, name from `CONNECTOR_NAME`) in **both** states:

| State | What shows |
|---|---|
| Ready (not connected) | the steps, **Add to Claude**, **Copy address** (as in the working tree) |
| Connected | "Claude is connected (since <date>)." and a row with **Add to Claude** beside **Disconnect Claude**, with one line: `If you removed it in Claude, or it stopped working, add it again here. You do not need to disconnect first. If Claude still lists NSW HSC Practice, remove that one in Claude first, so there is only one.` |

The connected state gains the address in its props (`{ kind: "connected"; since; declared; address }`); the Account page already computes it. The not-declared and unavailable states are unchanged. The link text and the add link come from one `CONNECTOR_NAME` import (a test asserts the name in the link and in both prompts is the same value).

**Adding again when a connection already exists** (checked by reading the code: `/oauth/authorize`, `/api/oauth/consent` and `/api/oauth/token` never look at existing connections, so adding again works). The old behaviour left the earlier connection behind, because the app cannot see that it was removed in Claude: up to five stayed, the Account page showed "since" the **oldest**, and the dead ones lingered. The plan changes this ([research R13](../research.md)): **a student's new approval replaces all their earlier connections**. `createConnection` gains a replace step: after inserting the new row it deletes every other row of that student in the same request (the existing "oldest beyond 5" rule goes). "Since" is therefore the date of the latest add, and "Disconnect Claude" (which already deletes all rows) leaves none. A second Claude account that the student adds later replaces the first (the first then gets the existing "connection is no longer active" reply, and they add it again).

## 9. Spec 014 behaviour that is kept

The attempt page's button stays for finished attempts only (FR-003, spec 014 FR-022), with the new prompt, the two links, the connect-first state and the connection check. The Account page's address, steps and copy button are unchanged except as section 8 says.
