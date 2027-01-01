# Quickstart: check the subject menu

Run everything through Git Bash, as `CLAUDE.md` describes. Mockups are in `design/v002/mockups/`.

## Run it

1. Start the app with the dev login (see README "Running locally"): `npm run dev`, then sign in with the dev login.
2. Use a student who has some results, or attempt a few quizzes so some cards have "to review" pills.

## Checks

1. **Home against the mockups.** Open `/` at 1280, 601, 600, 390 and 360 px wide, and compare with `1-subjects-desktop.png` and `1-subjects-phone.png`.
   - Over 600 px: three cards side by side, drawing on top. At 601 px they may wrap; check the cards stay equal width (if the prototype's `auto-fit` looks better, say so).
   - 600 px and under: stacked, drawing on the left.
   - At 390 × 844 all three cards are visible without scrolling; at 360 px nothing scrolls sideways.
   - The drawings use the right colours (confirms `var()` works in the SVG; if not, see research R6).
   - Card text stays dark on hover (does not turn blue).
2. **Keyboard.** Press Tab from the header: each card takes focus once, shows the blue outline with a gap, Enter opens it.
3. **Subject pages against the mockups.** Open `/subject/physics`, `/subject/economics`, `/subject/english` at 1280 and 390 px; compare with the `2-*` mockups. English shows only Year 12 and no "More units coming soon". A one-question unit reads "1 question per attempt". The Year labels look as before (no bold, no extra top gap).
4. **Archive and "Show all".** On a subject page archive a unit (one 14+ days old). It leaves the list. Turn on "Show all": it returns muted with Unarchive; compare `3-show-all-on-desktop.png`. Check another subject's page is not affected.
5. **Archive all of English**, then turn on "Show all" (`4-all-archived-desktop.png` for the note): with "Show all" off the page reads "All English units archived. Turn on Show all to see them."; home's English card reads "All units archived" with no pill and still opens the page.
6. **Shared skills.** Miss a question on a skill both English units share. The card's "to review" is the number of different skills, lower than the two unit pills added together. Archive one English unit: the number still counts the skills the other unit has.
7. **Fresh numbers.** Archive a unit on a subject page, then return home each of three ways and check the card count has dropped: (a) the header back arrow, (b) the logo, (c) the browser's Back button. Repeat (c) after opening a unit and pressing the browser Back button twice. If (c) is stale, use the contingency in research R5.

   **7b. Back across "Show all".** Open a subject from home, turn on "Show all", unarchive a unit, then press the browser's Back button until home shows. Check the subject page (each time it appears on the way) and the home card are both up to date. If either is stale, use the `pageshow` contingency in research R5 on both pages.
8. **Back arrows.** Open every unit (16) from its subject page and press the header back arrow: each goes to its own subject page (with "Show all" off). The subject page's arrow goes home; home has no arrow. My progress, Account and the not-found page go home.
9. **Addresses.** Open `/?all=1` (normal menu, no switch). Open `/subject/nope`, `/subject/Physics`, `/subject/constructor` (not-found page: "That page doesn’t exist." and "Back to subjects"). Sign out and open `/subject/physics` (goes to sign-in).
10. **Empty My progress** (a student with no attempts): the button reads "Choose a subject".
11. **Database unavailable.** Stop the database (or point `DATABASE_URL` at nothing) and reload `/` and `/subject/physics`: every card and every unit shows, no pills, no Archive buttons, no switch, no error.
12. **Other headings unchanged.** Sign out and open the sign-in page: the "What we keep" heading looks the same as before (same size, weight and spacing). The teacher page `/admin/concepts` heading is also unchanged.
13. **Unchanged.** A unit page, a quiz and a finished attempt look and work as before; `git diff --stat styles/tokens.css package.json` shows nothing.

## Then the full chain

```bash
npm run validate && npx tsc --noEmit && npm run lint && npm test && npm run build
```

All five must pass. Leave the changes uncommitted.
