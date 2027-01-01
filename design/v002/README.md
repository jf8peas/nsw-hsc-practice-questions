# Design v002: subject menu

**Agreed**: 2027-01-01
**Status**: design approved; input to `/speckit-specify` (see `specs/016-subject-menu/specify-prompt.md`)
**Changes**: the home page (`app/page.tsx`) and one new page per subject
**Live canvas**: https://claude.ai/artifact/1kVdJc3Lnfkevbt4zobFxd (private to the owner)

The home page lists every unit in one long list. In this design, home shows the subjects, and each subject has its own
page listing its units.

This file is the visual and wording reference. Once `spec.md` exists it states the requirements; where the two disagree,
`spec.md` wins and this file should be corrected. Visual values come from `styles/tokens.css`, which does not change.

## Files

| Path | What |
| --- | --- |
| `mockups/*.png` | The screens. **Start here.** Desktop is 1280 px wide, phone is 390 px |
| `subject-art/*.svg` | The three card drawings, ready to copy into a component |
| `source/*.dc.html` | The editable prototype. `Main.dc.html` holds everything; the other files open it on one subject or at phone size |
| `source/support.js` | The prototype runtime, copied unchanged from `design/v001` |

To run the prototype, serve the folder (`npx serve design/v002/source`) and open `Main.dc.html`. It needs the internet for
React and the fonts. It is a reference, not code to port: it uses inline styles and fake navigation.

| Mockup | State |
| --- | --- |
| `1-subjects-desktop`, `1-subjects-phone` | Home: choose a subject |
| `2-physics-desktop`, `2-physics-phone`, `2-economics-desktop`, `2-english-desktop` | A subject's units |
| `3-show-all-on-desktop` | "Show all" on, with one archived unit |
| `4-all-archived-desktop` | Every unit in the subject archived |

**Sample data.** Unit titles, types, dates and question counts are from `content/units/*/meta.ts` on 2027-01-01. The "to
review" numbers and the name "Student" are made up.

## Flow

```
Home (/)  ->  Subject (/subject/physics)  ->  Unit (/unit/<id>)
          <-                              <-
```

- The header's back arrow goes up one level: unit to its own subject, subject to home. Home has no back arrow.
- The logo always goes home.
- `/subject/economics`, `/subject/english` and `/subject/physics` are real addresses that can be bookmarked.

## Home: choose a subject

Heading "Subjects" (`.page-h1`), then "Choose a subject to see its units." (`.page-sub`), then one card per subject in
alphabetical order. A subject with no units has no card.

**Card**, top to bottom (the whole card is one link):

| Part | Content | Style |
| --- | --- | --- |
| Drawing | The subject's SVG, decorative (`aria-hidden`) | On `--rd-forest-900`; fills its panel, cropped from the centre |
| Name | "Physics" | Display font, 700, 20 px, letter spacing -0.3 px |
| Chevron | Right of the name, decorative | 16 px, `--rd-mute-500` |
| Meta | "5 units · Year 11 & 12", "3 units · Year 12", "1 unit · Year 12" | 13 px, `--rd-ink-700` |
| Review pill | "9 to review" | The existing `.rd-pill.review` |

Card frame as `.unit-card`: white, `--rd-border-100`, `--rd-r-lg`, `--rd-shadow-1`, and `--rd-surface-50` on hover. The
drawing is clipped to the card's corners. Text area: 16 px padding, 10 px between rows. Keyboard focus: 2 px
`--rd-blue-500` outline, 2 px offset.

**Layout**

| Width | Cards | Drawing |
| --- | --- | --- |
| Over 600 px | Side by side, equal widths (min 220 px, wrapping if needed), 16 px gap | On top, 132 px high |
| 600 px and under | Stacked, 12 px gap | On the left, 112 px wide, full card height |

At 390 x 844 all three cards show without scrolling.

**What the numbers count.** Meta and pill cover only the units the student has not archived, so a card matches the list it
opens. (The prototype does not show this: its card numbers do not change when you archive.)

- No pill when there is nothing to review.
- A concept counts once per subject. The unseen-text and comparative-text units share seven skills, so adding up the two
  unit pills would count those twice.
- Every unit archived: the card stays, its meta reads "All units archived", and there is no pill.
- Database unavailable: all units are counted, there are no pills, and no error is shown.

**Drawings.** Economics: supply and demand crossing at a yellow equilibrium. English: lines of text with a phrase
highlighted in the app's highlighter yellow. Physics: the magnetic field around a wire, its current coming out of the page.

| Colour in the SVGs | Token |
| --- | --- |
| `#0A2A1B` | `--rd-forest-900` |
| `#8FA59A` | `--rd-forest-mute` |
| `#7BA1F4` | `--rd-blue-300` |
| `#FFE58A` | `--rd-highlight-bg` |
| `#fff` | `--rd-white` |
| `#FDE047` | No token; the yellow already used by `.rd-pill.new-pill` |

## Subject page

- **Heading row:** the subject's name, with the existing "Show all" switch on the right. Below it, "Pick a unit to practise."
- **Unit list:** Year 12 then Year 11, newest first, using the existing unit card unchanged, including its "to review",
  NEW, type and date pills and its Archive button.
- **Empty years:** a year with no units in this subject is left out, heading included. English therefore shows only Year 12,
  and the "More units coming soon" box goes.
- **Year labels:** look the same (`.eyebrow`) but become `h2` headings.
- **Wording fix:** a one-question unit reads "1 question per attempt", not "1 questions per attempt".

**Archiving** works as now, but per subject:

- "Show all" applies only to the subject being viewed, and is off each time a subject is opened from home.
- The switch shows only if that subject has a unit that is archived or old enough to archive.
- A year whose units are all archived is hidden while "Show all" is off.
- Every unit archived, "Show all" off: the dashed note reads "All Physics units archived. Turn on Show all to see them."
- Database unavailable: every unit shows, with no pills, Archive buttons, switch or error.

## Not in the mockups

- The header does not change. The phone mockups leave out the student's name; the real header keeps it.
- The NEW pill is missing only because no unit was new on 2027-01-01. Subject cards have no NEW marker in this design.
