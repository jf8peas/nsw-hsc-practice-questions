# Contract: Subject page

**Address**: `/subject/<slug>` with `<slug>` one of `economics`, `english`, `physics` (exact, lower-case). **Method**: page view. **Session**: required; signed out goes to sign-in first, whatever the address.

**Parameters**

| Name | Where | Values | Meaning |
|---|---|---|---|
| subject | path | a slug in the subject list | Which subject. Anything else (wrong case, `constructor`, `__proto__`, a subject with no units, empty) shows the not-found page |
| all | query | `1` | "Show all" on. Any other value or none is off |

Opened from home, the address has no `all`, so "Show all" is off.

## Content

- Header back arrow: to `/`. Logo: to `/`.
- Heading row: `h1.page-h1` with the subject's name (for example **Physics**), and on the right the existing "Show all" switch (only when the archive list is readable and something is archived or old enough to archive). `aria-checked` reflects the state; the label is `Show all` or `Show all on`. The switch link goes to `/subject/<slug>` or `/subject/<slug>?all=1`.
- `p.page-sub`: **Pick a unit to practise.**
- For Year 12, then Year 11, only years with units: `h2` with classes `eyebrow subject-year` (**Year 12** / **Year 11**, looking as the label does today: the extra class removes the heading's top margin and bold; `.eyebrow` itself is unchanged) then that subject's units, newest first, as the existing unit cards (pills, NEW, type, date, Archive / Unarchive, chevron; unchanged).
- A unit with a single question per attempt reads **1 question per attempt**; otherwise **{n} questions per attempt**; a unit without a quiz size keeps **{n} questions**.
- No "More units coming soon" box.

## States

| State | Result |
|---|---|
| Normal | Unarchived units only |
| "Show all" on | Archived units too, muted with **Unarchive** |
| A year whose units are all archived, "Show all" off | That year and its heading are left out |
| Every unit archived, "Show all" off | Dashed note (`.units-archived-note`): **All Physics units archived. Turn on Show all to see them.** (the subject's name), with the switch still shown |
| Archive list unreadable | All units shown; no Archive/Unarchive, no switch, no note |
| Review data unreadable | No "to review" pills |
| Database unavailable (or session degraded) | Every unit, no pills, buttons, switch or error |
| Unknown address | Not-found page |

Other students' archives and results never affect the page.

## Other wording changed by this feature

| Place | Before | After |
|---|---|---|
| Not-found page (`app/not-found.tsx`) | "That unit doesn’t exist." / button "Back to units" | "That page doesn’t exist." / button **Back to subjects** (to `/`) |
| Empty My progress (`app/progress/page.tsx`) | "Pick a unit and your results will show up here." / button "Browse units" | "Pick a subject and your results will show up here." / button **Choose a subject** (to `/`) |
| Unit page back arrow | to `/` | to `/subject/<that unit's slug>` |

My progress, the account page and the not-found page keep their back arrow to `/`. Unit, quiz and attempt addresses do not change.
