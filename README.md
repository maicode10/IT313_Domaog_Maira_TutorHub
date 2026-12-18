# TutorHub

**Maira Lorraine Domaog · IT3R2 · IT313 Mobile Programming**

TutorHub is a mobile app where USTP students find peer tutoring sessions, book a slot, get warned about schedule conflicts, and check in when they arrive at the tutoring room.

> The PDF shows navy; I used purple. All colors are in `src/theme/colors.ts`.

---

## Screenshots

### Main screens

| Login | Sessions | Session Details | My Bookings | Profile |
|:---:|:---:|:---:|:---:|:---:|
| <img src="docs/login.png" width="160" /> | <img src="docs/sessions.png" width="160" /> | <img src="docs/details.png" width="160" /> | <img src="docs/bookings.png" width="160" /> | <img src="docs/profile.png" width="160" /> |

### More features

| Register | Book Session (modal) | Check-in refused (over 200 m) | Session reminder |
|:---:|:---:|:---:|:---:|
| <img src="docs/register.png" width="160" /> | <img src="docs/book.png" width="160" /> | <img src="docs/checkin.png" width="160" /> | <img src="docs/reminder.png" width="160" /> |

---

## Features

- **Create an account and log in** with email and password. The app remembers you, so you stay logged in after closing it.
- **Browse tutoring sessions** with subject, tutor, day, time and room.
- **Search** sessions by subject or tutor name, and **filter** by category (Programming, Math, Science, Languages, Business) using chips. Your last search and filter are remembered.
- **See session details** and **book a session** with your 10-digit student ID and the topic you need help with. The form shows clear errors if something is wrong.
- **Conflict warning:** if a session overlaps with one you already booked, the app shows a "Schedule conflict" warning before you book, and the session card shows a Conflict label.
- **My Bookings** shows your bookings grouped by day (Monday to Saturday), like a weekly planner. A badge on the tab shows how many bookings you have.
- **Cancel a booking** from its details screen.
- **Check in** to a session. The app checks your location and only lets you check in when you are within 200 m of the tutoring room.
- **Reminder:** tap to get a notification about the session. Tap again to cancel it.
- **Profile photo:** take a photo with the camera or pick one from your gallery. If you block the camera, the app explains it and offers to open Settings.
- **Log out** from the Profile tab.

---

## Tools and what each one does

| Tool | What it does in TutorHub |
|---|---|
| **Expo (SDK 58) + React Native** | Runs the app on Android from one TypeScript codebase. |
| **TypeScript** | Types for sessions, bookings and route params, so mistakes show up before running. |
| **React Navigation** (native stack + bottom tabs) | Moves between screens: the login screens, the three tabs, and the details/booking screens. |
| **Supabase** (`@supabase/supabase-js`) | Online database and login. Stores sessions and bookings; Row Level Security makes each user see only their own bookings. |
| **TanStack Query** | Loads data from Supabase, caches it, shows loading/error states, and refreshes My Bookings after booking, cancelling or checking in. |
| **Zustand** | Small stores for app state: search and filter, profile photo, and active reminders. |
| **AsyncStorage** | Saves the login session, the search/filter and the profile photo on the phone. |
| **expo-image-picker** | Takes or picks the profile photo. |
| **expo-location** | Gets the phone's location for check-in. |
| **expo-notifications** | Schedules and cancels session reminders. |
| **expo-splash-screen** | Shows the purple splash screen with the TutorHub logo. |
| **Jest + jest-expo + React Native Testing Library** | Unit tests for the logic and component tests for screens. |
| **EAS Build** | Builds the Android APK in the cloud. |

---

## Navigation structure

I used **React Navigation 7** (native stack + bottom tabs) with `App.tsx`, not Expo Router.

```
RootNavigator
├── AuthStack (when logged out)
│   ├── Login
│   └── Register
└── AppStack (when logged in)
    ├── Tabs (bottom tabs)
    │   ├── Sessions
    │   ├── MyBookings   (badge = number of bookings)
    │   └── Profile
    ├── SessionDetails   { sessionId: number }
    └── BookSession      { sessionId: number }
```

**Route params:** `SessionDetails` and `BookSession` both receive only `{ sessionId: number }`, never the whole session object. Each screen looks up the session from the TanStack Query cache using that id, so it always shows the latest data. The details title is the session's subject, and `BookSession` opens as a **modal**.

**Switching between Auth and App:** `RootNavigator` reads the session from `AuthContext`. While the saved session is being restored it shows the **Splash** screen, then the Auth stack or the App stack. Logging in or out switches the screens by itself; I never navigate between the two stacks by hand.

All param types are in `src/navigation/types.ts`.

---

## Where each kind of state lives, and why

| State | Where it lives | Why |
|---|---|---|
| Sessions and bookings (server data) | **TanStack Query** (`src/hooks/useSessions.ts`, `src/hooks/useBookings.ts`) | It comes from Supabase. Query handles caching, loading and error states, retry, and refetching. After a booking, cancel or check-in, `invalidateQueries(['bookings'])` refreshes My Bookings and the badge. The user id is in the query key, so two accounts never share a cache. |
| Logged-in user | **AuthContext** (`src/context/AuthContext.tsx`), saved by Supabase in AsyncStorage | Every screen needs to know who is logged in, and the session must survive closing the app. |
| Search text and category filter | **Zustand + persist** (`src/store/useFilterStore.ts`) | Shared app state, and it is nicer if your last filter is still there when you come back. |
| Profile photo | **Zustand + persist** (`src/store/useProfileStore.ts`) | It is only on this phone, so it does not need the server. |
| Active reminders | **Zustand, not persisted** (`src/store/useReminderStore.ts`) | Maps a session to its notification id so a second tap can cancel it. Reminders are short, so there is no need to save them. |
| Form inputs and errors | **useState** in the screen | Only that one screen uses them. |

---

## Performance and resilience

- `SessionCard` and `FilterChip` are wrapped in `React.memo`, so a card only re-renders when its own props change.
- In `SessionsScreen`, `openSession` and `renderItem` use `useCallback`, so the memoized cards get the same functions on every render.
- The filtered list is computed with `useMemo`, so filtering only runs again when the sessions, the search text or the category change.
- `ErrorBoundary` (in `App.tsx`) catches a crash in any screen and shows a fallback with a **Try again** button instead of a blank app.

## Security (Row Level Security)

The `bookings` table has four policies in `supabase/schema.sql` (select, insert, update, delete), each allowing only rows where `user_id = auth.uid()`. The app's query has **no** user filter; the database does the filtering. Logged in as `mai@gmail.com`, you see only Mai's bookings; logged in as `lorraine@gmail.com`, you see only Lorraine's. Only the public (anon/publishable) key is in the app, read from `EXPO_PUBLIC_` variables; `.env` is not committed, only `.env.example`.

## Conflict rule

Two sessions conflict when they are on the **same day** and their times **overlap**:

```
start A < end B   AND   end A > start B
```

- Sessions that only touch (one ends at 10:00, the next starts at 10:00) are **not** a conflict.
- A session is never compared with itself.
- The rule is in `src/utils/hasConflict.ts`. It returns the session that clashes (or `null`), so the booking screen can say exactly which one overlaps.
- The app **warns** but does not block: the button changes to "Book anyway".

## My own enhancement (F22)

**My Bookings grouped by day.** Instead of one long list, bookings are shown in sections, Monday to Saturday in weekday order, with the earliest session first in each day. It reads like a weekly planner, so a student can see their tutoring week at a glance.

The logic is in `src/utils/groupByDay.ts` and is unit tested.

---

## How to run

1. Install the packages:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in your Supabase URL and key:
   ```bash
   cp .env.example .env
   ```
   ```
   EXPO_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
   EXPO_PUBLIC_SUPABASE_KEY=your-publishable-or-anon-key
   ```
3. Set up the database: open the Supabase SQL Editor and run `supabase/schema.sql`.
4. Start the app:
   ```bash
   npx expo start
   ```
   Notifications do not fully work in Expo Go on Android. Use the preview APK below, or a development build (`npx expo run:android`).

### Demo accounts (test accounts only)

| Email | Password |
|---|---|
| mai@gmail.com | 12345678 |
| lorraine@gmail.com | 87654321 |

---

## How to run the tests

```bash
npm test
```

Type check:

```bash
npm run typecheck
```

The tests are in `src/__tests__/`:

- `hasConflict.test.ts`: overlap on the same day, touching times, different days, empty list
- `filterSessions.test.ts`: search by subject and tutor, combined with the category chip
- `groupAndValidate.test.ts`: grouping by day (F22) and form validation
- `distance.test.ts`: distance used for the 200 m check-in
- `SessionCard.test.tsx`: the card shows the right info, Booked badge and Conflict label
- `SessionsScreen.test.tsx`: the screen shows sessions, and shows an error with Retry when loading fails

---

## Debugging story

1. **Reproduce:** I logged in and opened the Sessions tab. Instead of the list, it showed the error view, and the Expo console said `SUPABASE ERROR: permission denied for table sessions` with code `42501`.
2. **Locate:** The error was printed from `fetchSessions` in `src/services/sessionsApi.ts`. The query itself was just `select('*')` from `sessions`, so the app code was fine. Code `42501` is a Postgres permission error, so I knew the problem was in Supabase, not in the app.
3. **Explain:** My table had an RLS policy that allowed reading, but the `authenticated` role had no basic `GRANT` on the table. Postgres checks the grant first, so it blocked the request before the RLS policy was even used.
4. **Fix:** In the Supabase SQL Editor I granted `select, insert, update, delete` on the tables to `authenticated`, kept RLS turned on, and kept the policies. I reloaded the app and the Sessions list loaded. Commit: `Fix Supabase sessions table read permission`. I also saved the grants in `supabase/schema.sql` so a fresh database works the first time. Commit: `Save the table grants in schema.sql`.

---

## Preview build

Android APK (EAS preview build):
https://expo.dev/accounts/rraineaira/projects/tutorhub/builds/35061d2d-725b-4696-8dfd-8c9695b61922
