# Quickstart: verify spec 014 end to end

Commands run through Git Bash (see CLAUDE.md). Replace `<origin>` with the preview or local origin.

## 0. Before any code: the constitution
1. Apply [constitution-amendment.md](constitution-amendment.md) to `.specify/memory/constitution.md` (2.19.0 → 2.20.0).

## 1. Go/no-go spike (before building the rest, task T002)
Goal: prove Claude's phone voice mode can use a custom connector, and that the SDK works in a Next route.
1. `npm i @modelcontextprotocol/server zod` ; add a throwaway route that returns one fixed tool and a hard-coded bearer check.
2. Deploy a preview. In Claude on the **web**: Settings → Connectors → Add custom connector → paste `<origin>/api/mcp`.
3. On a **phone** (iPhone and Android if possible): confirm the connector appears, start voice mode, ask Claude to call the tool.
4. Record: plan type used; whether web-added connectors appear on the phone; whether voice mode can call the tool; the exact menu wording for the account page steps; whether `https://claude.ai/new?q=` and `claude://claude.ai/new?q=` open the app or web and prefill on each device.
5. **If voice mode cannot use the connector, stop and tell the user** (SC-001 depends on it). Delete the throwaway route.

## 2. Run the checks
```bash
npm run db:generate   # produces drizzle/0012_claude_connector.sql; check it adds only the two tables
npm run validate
npm run lint
npm test
npm run build
```

## 3. Manual walkthrough (declared student, local dev with fake Google or a preview)
1. Not declared: open `<origin>/oauth/authorize?...` from a Claude add attempt → "for students 18 or over" with a link to Account; no consent screen; no code.
2. Declare on `/account`. Account shows the connector address and steps.
3. Add the connector in Claude → Google sign-in → consent text (what Claude reads; leaves the app; stays in Claude history; can disconnect) → Allow.
4. In Claude: "list my recent results" → the list. "Why did I lose marks on my last Nepal essay?" → Claude calls `get_result` and quotes the student's essay and the marker's reasons. It asks questions and does not rewrite the essay.
5. Open an **in-progress** unseen attempt (try 1 marked, retry open) → `get_result` returns both tries and the verdicts, **no model answer**. Finish it → the model answer now appears.
6. Withdraw the declaration on `/account` → the very next tool call returns the "18 or over" message and no data. Re-declare → works again without reconnecting.
7. Teacher clears it (`update users set adult_declared_at = null where lower(email)=lower('…')`) → next call returns no data.
8. Disconnect Claude on `/account` → next call: the connection message; re-adding asks for consent again.
9. "Chat with Claude" on a finished result: copies the prompt and opens Claude. Note per device what happened (research R12). Undeclared student: no button. In-progress attempt: no button.
10. Ask Claude for another student's result id → identical "No result was found".
11. Delete the student (`npm run delete-student -- email --yes`) → connections and codes gone; the next call fails.

## 4. Leak check
`grep -rn` the connector responses captured in tests for the planted markers (marking notes, rubric, criteria, concept tag ids, the invented reference-text sentence): zero hits. Never use the real text of *Away* (spec 011).

## 5. Left uncommitted
`git status --short` shows the changes; nothing committed (the user commits).
