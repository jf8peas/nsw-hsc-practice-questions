# Contract: Home (subject menu)

**Address**: `/`. **Method**: page view. **Session**: required (signed out goes to sign-in, as on every page).

**Parameters**: none. Any query string is ignored, so an old `/?all=1` shows the normal menu.

## Content

- `h1.page-h1`: **Subjects**
- `p.page-sub`: **Choose a subject to see its units.**
- One card per subject that has a unit, alphabetical (Economics, English, Physics).
- No unit list, no "Show all" switch, no back arrow. The header is unchanged.

## Card

The whole card is one link to `/subject/<slug>`. Parts, top to bottom (left to right at 600 px and under):

| Part | Content |
|---|---|
| Drawing | Decorative (`aria-hidden`), on the forest panel |
| Name | `Physics` |
| Chevron | Decorative |
| Meta | `5 units · Year 11 & 12`, `3 units · Year 12`, `1 unit · Year 12`; or `All units archived` |
| Pill | `9 to review` (`.rd-pill.review`); omitted at 0 and when all archived |

Numbers cover only units the student has not archived; the pill is the number of distinct uncleared concepts across them.

## States

| State | Result |
|---|---|
| Normal | As above |
| Some units archived | Counts, year levels and the pill leave them out |
| Every unit in a subject archived | Card stays, opens the subject page, meta `All units archived`, no pill |
| Nothing to review | No pill |
| Archive list unreadable | Counts over all units; pills still shown if the review data is readable |
| Review data unreadable | No pills; counts as usual |
| Database unavailable (or session degraded) | Every card, counting all units, no pills, no error |
| Subject with no units | No card |

## Layout and access

- Over 600 px: cards side by side, equal width (minimum 220 px, wrapping), 16 px gap, drawing on top 132 px high.
- 600 px and under: stacked, 12 px gap, drawing on the left 112 px wide and the full card height.
- At 390 × 844 all three cards are visible without scrolling; no sideways overflow at 360 px.
- Card text stays ink-coloured on hover. Visible keyboard focus: 2 px `--rd-blue-500` outline, 2 px offset. The link's accessible name is its visible text.
