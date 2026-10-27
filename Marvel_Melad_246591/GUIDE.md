# Marvel Melad (246591) — Sala7ly Phase 1

Role: Account and feedback  
Branch: `feature/marvel-account`

These are copies of YOUR files from the shared repo, so you can study them. The same files are already in
`github.com/mazameezoo/Sala7ly` on `main`. Pushing them unchanged creates no commit, so your commits must be
your own real changes (see "Your tasks").

## Your screens

| Screen | View | ViewModel | What it does |
| --- | --- | --- | --- |
| 5.3 Confirmation | `src/app/confirmation.tsx` | - | Success screen after submitting a report, with Report another / View my reports. |
| 5.11 Notifications | `src/app/notifications.tsx` | `src/viewmodels/useNotifications.ts` | List of notifications; tapping one marks it read and lowers the unread count. |
| 5.12 Profile | `src/app/(tabs)/profile.tsx` | `src/viewmodels/useProfile.ts` | User details, links to Notifications and Hotspot stats, alerts switch and Sign out. |

## How to start

```bash
git clone https://github.com/mazameezoo/Sala7ly.git
cd Sala7ly
npm install
git checkout -b feature/marvel-account
npx expo start
```

Open your files in VS Code (same paths as in this folder), make your changes, test on your phone, then:

```bash
git add -A
git commit -m "feat(<area>): <what you changed>"
git push -u origin feature/marvel-account
```

## Your tasks (real work for your commits)

- [ ] Add an EmptyState to Notifications ("You are all caught up") with a "Mark all as read" or "Clear all" button.
- [ ] Add a loading state to Notifications (wrap mockNotifications in a small fetch function with a delay, like reportService.ts).
- [ ] Add your own entry to `docs/ai-log.md` for any AI help you use (prompt, output, analysis, rationale).
- [ ] Write the description of each of your screens in the report, in your own words.

## Be ready to explain in the viva

- Which part of each screen is the View and which is the ViewModel, and why the logic is in the hook.
- What each `useState` in your viewmodel holds and when it changes.
- How your screen gets its data (mock service now, real API in Phase 2).
- How navigation works for your screens (expo-router, `router.push`).
