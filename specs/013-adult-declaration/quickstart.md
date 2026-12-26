# Quickstart: 18+ Declaration

Run through Git Bash, as `CLAUDE.md` describes (full path `C:\Program Files\Git\bin\bash.exe`, single-quoted payloads).

## Run locally

1. `npm run db:migrate`, then `npm run dev`, and sign in with the dev login (see README "Running locally").
2. Open the site at 360px wide (browser dev tools), then repeat the main steps on a real phone on the same network.

## Walk through

1. **Header link, home page.** The name in the header is a link. Hover shows your email. Tab to it and see a visible white focus ring. A screen reader says "<your name>, account".
2. **Header link, page with a back button.** Open `/progress` or any unit. The back button, home logo, name, progress icon and Sign out all fit at 360px with no horizontal scroll, and the name link opens `/account`.
3. **Declare.** On `/account` you see your name and email and "Features for students 18 and over" with the not-declared text. Tap "I confirm I am 18 or over" (two taps from any page: name, then confirm). The button shows "Saving…", then the page reads "You confirmed you are 18 or over on <today's date>." in Sydney time.
4. **Reload.** The declared state is still shown with the same date.
5. **Sign out and in.** The declaration is unchanged.
6. **Remove.** Tap "Remove my confirmation". It takes effect at once, with no confirmation step, and the not-declared text returns.
7. **Declare again.** A new date is shown.
8. **Teacher clears it.** In the local or branch database SQL console run the README statement (use your own email, in any letter case):
   `update users set adult_declared_at = null where lower(email) = lower('student@example.com');`
   Reload `/account`: not declared.
9. **Outage.** Stop the database (or point `DATABASE_URL` at nothing) and open `/account`. The page opens with your name and email and says "This setting cannot be shown right now. Please try again in a few minutes." It must not say you are declared or not declared, and it shows no button. Practise a quiz at the same time to confirm practice still works.
10. **Failed save.** With the database down, load `/account` while up, stop the database, then tap the button. An error message appears; after the database returns and you reload, the page shows the true state.
11. **Sign-in notice.** Sign out and read "What we keep" on `/signin`: it has the confirmation-date line and the photo line, and still says the data "is not shared".

## Check chain (all through Git Bash)

```text
npm run validate
npx tsc --noEmit
npm run lint
npm test
npm run build
git diff --stat docs/teacher-queries.sql   # must print nothing
git status --short                          # changes left uncommitted
```
