<div align="center">

<img src="public/brand/lifolio-icon.png" width="96" alt="Lifolio logo" />

# Lifolio

**Lock in. Become your best self in 2027.**

A planner, habit tracker, journal and year-in-review in one calm, playful app, on the web and on Android.

[**Open the web app**](https://lifolio-one.vercel.app) · [**Download the Android APK**](https://github.com/nsarjun/lifolio/releases/latest) · [Report a bug](https://github.com/nsarjun/lifolio/issues)

![Lifolio home](docs/screenshots/home.png)

</div>

---

## What is Lifolio?

Lifolio is a life tracker built around the 2027 calendar year. Each morning it shows you today: your plans, habits, mood, a quote and how far through the year you are. Over the year it builds a picture of how you're growing: streaks, insights, a year of coloured pixels, and charms you earn along the way.

It's local-first: everything you log is saved on your device first, so the app is instant and works offline. When you sign in, your data also syncs privately to your account, so your laptop, phone and the Android app all show the same days, habits and journal.

## Features

| | |
| --- | --- |
| **Today**: a living hero (the sky changes with the time of day, a path climbs the hill as you finish things), rotating quotes, stat chips and a dashboard of cards you can drag, resize and hide. | ![Home, dark](docs/screenshots/home-dark.png) |
| **Planner**: Day, Week and Month views. Drag plans between days, keep an Inbox, run a weekly reset, print to PDF. | ![Planner](docs/screenshots/planner.png) |
| **Habits**: gentle streaks (a missed day never wipes your total), simple habit cards, and insights: best day of the week, consistency trends and your strongest habits. | ![Habits](docs/screenshots/habits.png) |
| **Journal**: a paper page per day, including past dates, with prompts, mood and energy, and a scrapbook layer: washi tape, polaroids, stickers and doodles. | ![Journal](docs/screenshots/journal.png) |
| **2027 calendar**: twelve mini-months with India's gazetted holidays and major festivals (switchable in Settings), birthdays and goal steps. | ![2027](docs/screenshots/year.png) |
| **Year in Pixels**: colour the whole year by mood, energy, habits, tasks or any tracker. | ![Pixels](docs/screenshots/pixels.png) |
| **Charm Box**: 12 enamel charms to earn, four easy, four hard and four hidden Easter eggs. | ![Charms](docs/screenshots/charms.png) |
| **Goals & Vision**: goals with a why, steps pinned to months, and a vision board. | ![Goals](docs/screenshots/goals.png) |
| **Trackers**: track anything: yes/no, counts, numbers, scales, durations, times, tags or text. | ![Trackers](docs/screenshots/trackers.png) |
| **Onboarding and tour**: a short welcome that sets up your name, birthday, focus areas, habits and calendar, then a six-stop tour of the app. | ![Onboarding](docs/screenshots/onboarding.png) |
| **Sign in**: email or Google sign-in with Clerk (email only inside the Android app). | ![Sign in](docs/screenshots/signin.png) |

Also included:

- A 30-day **recycle bin** for anything you delete.
- **Quick Add** (`⌘K` / `Ctrl+K`, or the **+** button) understands plain language: `gym tomorrow 7am`, `call Jo fri at 6:30pm for 20m`.
- A **Feedback & bugs** box in Settings for feedback, bug reports and ideas.
- Light and dark themes, four palettes, adjustable text size and animation level.

### On your phone

<p>
<img src="docs/screenshots/home-mobile.png" width="200" alt="Home on mobile" />
<img src="docs/screenshots/habits-mobile.png" width="200" alt="Habits on mobile" />
<img src="docs/screenshots/planner-mobile.png" width="200" alt="Planner on mobile" />
<img src="docs/screenshots/journal-mobile.png" width="200" alt="Journal on mobile" />
</p>

On phones the tab bar sits flush at the bottom edge, and on Android the status and gesture bars take on the app's colours. The Android app adds **four home-screen widgets**: Habits (today's ticks and streaks), Today (your next plans), Progress (day and year rings) and Quote & journal. Tapping a widget opens that part of the app.

---

## Using Lifolio

1. **Sign up** with your email (or Google on the web).
2. Go through the **welcome**: your name and birthday, what you want to focus on, a few starter habits and trackers, and the holiday calendar you want.
3. Take the **tour**, or skip it. You can replay it from Settings.
4. Each day, open **Today**: tick off habits, log your mood, add plans with **+**.
5. Write in the **Journal** whenever you like. You can go back and fill in past days.
6. Check **Habits** and **Year in Pixels** to see your progress, and collect **charms** as you go.

Want to look around first? On the onboarding screen, choose **Load demo data**.

### Install the Android app

Download `lifolio-v1.1.0.apk` from the [latest release](https://github.com/nsarjun/lifolio/releases/latest), open it on your phone and allow installing from your browser if Android asks. Then long-press your home screen → **Widgets** → **Lifolio** to add widgets.

### Install the web app

Open the web app in Chrome, Edge or Safari and choose **Install** or **Add to Home Screen**. Pages you've visited keep working offline.

## Live app

**Web:** https://lifolio-one.vercel.app

---

## Running it yourself

Requirements: Node 18.17+ (developed on Node 20).

```bash
git clone https://github.com/nsarjun/lifolio.git
cd lifolio
npm install
cp .env.example .env.local   # then fill in the keys (see below)
npm run dev                  # http://localhost:3000
```

### Environment variables

| Variable | What it's for |
| --- | --- |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Your Clerk publishable key (`pk_test_…` or `pk_live_…`). Leave it empty to run without sign-in. |
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL. With the key below, turns on sync across devices. |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Your Supabase publishable key (`sb_publishable_…`). Public by design; the database's access rules keep each account's data private. |
| `NEXT_PUBLIC_WEB3FORMS_KEY` | Optional. A [Web3Forms](https://web3forms.com) access key so the feedback box sends email directly. Without it, the box opens your mail app instead. |

To set up sign-in, create an application at [dashboard.clerk.com](https://dashboard.clerk.com), turn on **Email** (and **Google** if you like), and copy the publishable key into `.env.local`.

To set up sync:

1. Create a free project at [supabase.com](https://supabase.com).
2. In Clerk, open **Integrations → Supabase** and activate it. Copy the Clerk domain it shows.
3. In Supabase, go to **Authentication → Sign In / Providers → Third-Party Auth**, add **Clerk** and paste that domain.
4. Run [`supabase/schema.sql`](supabase/schema.sql) in the Supabase SQL editor.
5. Copy the project URL and publishable key (**Project Settings → API Keys**) into `.env.local`.

### Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run build` / `npm start` | Production build and server |
| `npm test` | Vitest unit tests |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint |
| `npm run icons` | Regenerates the favicon, PWA icons and OG image from `public/brand/lifolio-icon.png` |
| `npm run build:android` | Static export and `cap sync android` |
| `npm run apk` | Debug APK in `android/app/build/outputs/apk/debug` |

### Building the Android release APK

Needs JDK 17 and the Android SDK.

1. Create a keystore: `keytool -genkeypair -v -keystore lifolio-release.keystore -alias lifolio -keyalg RSA -keysize 2048 -validity 10000`
2. Add `android/keystore.properties` (it's gitignored):
   ```properties
   storeFile=/absolute/path/to/lifolio-release.keystore
   storePassword=…
   keyAlias=lifolio
   keyPassword=…
   ```
3. Build it:
   ```bash
   npm run build:android
   cd android && ./gradlew assembleRelease
   ```
   The APK is written to `android/app/build/outputs/apk/release/app-release.apk`.

### Deploying to Vercel

Import the repo in Vercel (it detects Next.js), add `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` under **Settings → Environment Variables**, and deploy. From the command line: `npx vercel --prod`.

---

## Tech stack

- **Web:** Next.js 14 (App Router), React 18, TypeScript (strict), Tailwind CSS
- **State:** Zustand, persisted to `localStorage`; photos in IndexedDB
- **Motion:** framer-motion, with one motion system that respects reduced-motion settings
- **Auth:** Clerk (`@clerk/react`)
- **Sync:** Supabase (Postgres with row-level security, Realtime and Storage), signed in with Clerk tokens
- **Android:** Capacitor 6 wrapping the static export, with native Java home-screen widgets
- **Other:** date-fns, dnd-kit, cmdk, Tiptap, perfect-freehand, next-pwa, lucide icons
- **Tests:** Vitest and Testing Library
- **Hosting:** Vercel

## Architecture

```
src/
  app/                 Routes (App Router). Each page.tsx wraps a *View component.
  components/
    auth/              Clerk provider, sign-in gate and sign-in screen
    shell/             App shell, notched nav rail, docked mobile tab bar, mobile top bar, Quick Add layer
    brand/             App icon, wordmark and lockups (one icon image feeds the web and Android icons)
    home/ planner/ year/ pixels/ habits/ trackers/ journal/ goals/ charms/ settings/ onboarding/ tour/
                       One folder per feature: a View plus its cards and editors
    ui/                Design-system primitives (Card, Button, Modal, ProgressRing, …)
  lib/
    types/             The data model
    selectors/         Pure, unit-tested logic: streaks, insights, pixels, recurrence, charms
    presets/           Starter content: quotes, prompts, habits, holidays and festivals, stickers
    feedback/          Feedback box delivery (Web3Forms or mailto)
    sync/              Cross-device sync: records, the sync engine, per-account local data
    widgets/           Snapshot and native bridge that feed the Android widgets
  store/               Zustand store, slices, migrations, recycle bin
android/               Capacitor project, launcher icons and the four widgets
scripts/               Icon generation, Android assets and screenshots
```

**Local first, then synced.** Structured data lives in one Zustand store persisted to `localStorage`, and photos go into IndexedDB, so everything works offline.

When you're signed in, `lib/sync` splits the store into small records: settings, each task, each journal day, each habit per day. It sends only the ones that changed, about 1.5 seconds after an edit.

Other devices get a live update through Supabase Realtime and fetch the new records. If the same record changed on two devices, the newest edit wins. Edits made offline wait in a queue and go out when you're back online. Photos sync through Supabase Storage.

Each account's records are protected by row-level security on the Clerk user id. Export and import JSON from **Settings → Data**.

**Deletes are recoverable.** Deleted items go to a recycle bin for 30 days and can be restored from Settings.

**Widgets.** The app writes a small JSON snapshot of today through a Capacitor plugin (`LifolioWidgetsPlugin`), and the native widgets render it. Tapping a widget deep-links into the matching page.

---

## Feedback

Found a bug or have an idea? Use **Settings → Feedback & bugs** in the app, or [open an issue](https://github.com/nsarjun/lifolio/issues).

## License

[MIT](LICENSE) © 2026 NS Arjun
