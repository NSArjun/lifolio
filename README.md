# Lifolio

**Becoming a better version of yourself.**

Lifolio is a 2027 life tracker: a daily dashboard, a planner, habits, trackers for anything, a journal you can scrapbook, goals with a vision board, and the whole year as pixels. It's a Next.js web app you can install as a PWA. Everything lives on your device.

![Home](docs/screenshots/home.png)

---

## Setup

Requirements: Node 18.17+ (developed on Node 20).

```bash
npm install
npm run dev          # http://localhost:3000
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server (the service worker is off in dev) |
| `npm run build` / `npm start` | Production build and server (PWA enabled) |
| `npm test` | Vitest unit tests (selectors, parser, store) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint (Next config) |
| `npm run icons` | Regenerates favicons, PWA icons and the OG image in `public/` from the logo geometry |
| `node scripts/screenshot.mjs <url> <dir> --demo …routes` | Page screenshots with system Chrome (used for this README) |

On first launch you'll go through a five-step onboarding: name, focus areas, habits, trackers, goals and colours. **Load demo data** fills the app with a few realistic weeks, so you can look around first.

### Install as an app

Run a production build (`npm run build && npm start`), open it in Chrome, Edge or Safari, and choose **Install** or **Add to Home Screen**. Pages you've visited keep working offline; if a page isn't cached yet you'll see a friendly offline screen.

---

## Pages

| | |
| --- | --- |
| **Today**: a living hero (sky by time of day, a path up the hill, rotating quotes, stat chips, year progress) and a dashboard of cards you can drag, resize and hide. | ![Home, dark](docs/screenshots/home-dark.png) |
| **Planner**: Week (seven day cards plus an Inbox, drag plans between them), Month (calendar grid, goal steps for the month) and Day (hourly schedule, to-dos, day note). Weekly reset, print to PDF. | ![Planner](docs/screenshots/planner.png) |
| **Month view** | ![Planner month](docs/screenshots/planner-month.png) |
| **2027**: twelve mini-months, key dates and goal steps by month. | ![2027](docs/screenshots/year.png) |
| **Year in Pixels**: colour the year by mood, energy, habit completion or any numeric tracker. Hover for the day, click to edit it. | ![Pixels](docs/screenshots/pixels.png) |
| **Habits**: gentle streaks (a missed day never wipes your total), weekly table, heatmaps, reminders. | ![Habits](docs/screenshots/habits.png) |
| **Trackers**: build any tracker: yes/no, count, number, scale, duration, time, tags, text. Pick the widget, unit, target and direction. | ![Trackers](docs/screenshots/trackers.png) |
| **Journal**: a paper page per day (lined, dotted or plain) with prompts, rich text, mood and energy, search, On this day, and a scrapbook layer: washi tape, polaroids, stickers and freehand doodles. | ![Journal](docs/screenshots/journal.png) |
| **Goals & Vision**: goals with a why, steps you pin to a month and reorder, plus a free-form vision board. | ![Goals](docs/screenshots/goals.png) |
| **Settings & Customize**: see below. | ![Settings](docs/screenshots/settings.png) |
| **Onboarding** | ![Onboarding](docs/screenshots/onboarding.png) |
| **Mobile**: bottom bar with a centre Quick Add button, and a More sheet. | ![Mobile](docs/screenshots/home-mobile.png) ![Mobile journal](docs/screenshots/journal-mobile.png) |

**Quick Add** (`⌘K` / `Ctrl+K`, or the **+** button) understands plain language: `gym tomorrow 7am`, `call Jo fri at 6:30pm for 20m`, `dentist jan 14 9:15`, `plan trip someday`. From the same box you can tick off a habit, log a tracker, write a journal line, add a goal step, or jump to any page.

The **Charm Box** collects keepsakes for milestones, like your first journal page or a week-long streak.

---

## Architecture

```
src/
  app/                 Routes (App Router). Each page.tsx is a thin wrapper around a *View component.
  components/
    shell/             AppShell (hydration gate, onboarding redirect), Rail, BottomBar, MoreSheet,
                       ThemeApplier, GlobalLayer (shortcuts, Quick Add, celebrations)
    ui/                Design-system primitives: Pressable, Card, Button, Chip, Checkbox, HabitCircle,
                       ProgressRing, NumberRoll, Modal (focus-trapped), Toaster, Controls, IconPicker
    brand/  art/       Logo mark, wordmark, avatars; charm, sticker and washi-tape artwork (all SVG)
    home/ planner/ year/ pixels/ habits/ trackers/ journal/ goals/ charms/ settings/ onboarding/
                       Feature folders: one View per page, plus its cards, editors and widgets
    quickadd/          Command palette (cmdk)
    effects/           Confetti, charm watcher, overlays
  lib/
    types/             The whole data model (Task, Habit, Tracker, DayLog, JournalEntry, Goal, …)
    selectors/         Pure, unit-tested derivations: streaks, day progress, pixels, recurrence, charms
    presets/           Every piece of starter content: quotes, prompts, habit/tracker presets,
                       scales, categories, holidays, stickers. Nothing user-facing is hard-coded elsewhere.
    theme/             Palettes, fonts, colour-class maps
    motion.ts          The motion system (see below)
    parse.ts           Quick Add natural-language parser
    images.ts          Image storage in IndexedDB (compressed on the way in)
    sync.ts            SyncAdapter interface: the seam for a future backend
  store/
    index.ts           Zustand store, persisted to localStorage under `lifolio-store`
    slices/            core, planner, habits, trackers, day, goals, content
    migrations.ts      Versioned schema migrations, run on load
    ui.ts              Non-persisted UI state (Quick Add, toasts, layout editing)
```

**Data.** All data is local. Structured data lives in one Zustand store persisted to `localStorage`, and photos go into IndexedDB so the store stays small. Every mutation stamps `updatedAt`. `lib/sync.ts` defines a `SyncAdapter` (`push`/`pull`) so a backend can be added later without touching components. Export and import JSON (and journal Markdown) from **Settings → Data**.

**Schema changes.** Bump `SCHEMA_VERSION` in `store/migrations.ts` and add a step that turns version *n* into *n + 1*. Settings, profile and egg state are merged over defaults on load, so a new optional setting only needs a default in `store/defaults.ts`.

**Deletes are undoable.** Every delete action returns a `Restore` closure, and `toastDeleted(label, restore)` shows the undo toast.

**Pure logic is tested.** Selectors take plain data and return plain data, so they're tested without React (`src/lib/selectors/__tests__`, `src/store/__tests__`).

**Stack.** Next.js 14 (App Router), React 18, TypeScript (strict), Tailwind CSS 3, Zustand, framer-motion, date-fns, dnd-kit, cmdk, Tiptap, perfect-freehand, idb-keyval, next-pwa, lucide icons, Vitest + Testing Library.

---

## Customization guide

Nearly everything is a setting, and the rest is a preset file.

**In the app (Settings & Customize)**

- **You**: name, birthday, avatar (presets or your own photo), week start, 12/24-hour time, re-run onboarding.
- **Look & feel**: light / dark / system; four palettes (Pastel Pop, Matcha, Sorbet, Ink & Paper) or a custom accent colour; text size; animation level **Full · Subtle · Off** (your OS "reduce motion" setting always wins).
- **Home**: which hero chips show, timeline hours, quote rotation speed and sources. Use **Edit layout** on the dashboard to drag, resize (S / M / L) and hide cards, with separate layouts for desktop and mobile.
- **Mood & energy**: rename, recolour and re-emoji every mood level; set the energy range and its labels.
- **Categories**: plan categories and goal categories, each with a colour.
- **Quotes & prompts**: add your own quotes, favourite them, choose which sources rotate; edit intention and journal prompts.
- **Dates**: birthdays, anniversaries and other special days; holiday region.
- **Habits and trackers**: built and edited on their own pages, including targets, schedules, reminders, widgets and units.
- **Data**: export, import, reset.

**In code**

- **Colours**: `src/app/globals.css` defines every colour as an RGB-triplet CSS variable (`--butter`, `--ink`, `--paper`…). Tailwind's palette is *replaced* by these tokens (`tailwind.config.ts`), so a hard-coded hex can't sneak in. Add a palette in `src/lib/theme/palettes.ts`. Dark mode is derived by flipping ink and paper and desaturating the pastels.
- **Type**: Bricolage Grotesque (display), DM Sans (body), Caveat (handwriting), loaded locally in `src/lib/theme/fonts.ts`.
- **Starter content**: `src/lib/presets/*` holds quotes, prompts, habit and tracker presets, mood scale, categories, goal templates, holidays and stickers.
- **Dashboard cards**: register a card in `src/components/home/cards/registry.tsx` and add it to `DEFAULT_LAYOUT` in `src/store/defaults.ts`. Migrations repair stored layouts so the new card appears for existing users.
- **Tracker widgets**: `src/components/trackers/widgets/*`, mapped per tracker type in `widgetsFor`.

---

## Motion principles

The design is pastel neo-brutalist: chunky ink outlines, hard offset shadows, flat colour. Motion follows the same rules.

1. **Physical, not floaty.** Cards lift on hover and press *onto* their shadow. The shadow layer stays put and only the face moves.
2. **Transform and opacity only.** Nothing animates layout properties, so animation never causes reflow.
3. **Short and well-damped.** Most transitions run 150 to 350 ms on high-damping springs (`SPRING.ui`). Only deliberate delight moments, like a completed habit or a stamped checkbox, get a little overshoot.
4. **One source of truth.** Every duration, spring, easing and distance lives in `src/lib/motion.ts` and is scaled by the animation level: **Subtle** shortens and shrinks, **Off** collapses to instant. `useAnimationLevel()` combines the setting with `prefers-reduced-motion`.
5. **Ambient motion is optional.** Hero loops, drifting clouds and wiggles run only at Full, and the global CSS turns keyframes off for reduced motion.
6. **Meaningful moments.** Checkboxes stamp, habit circles fill like ink soaking in, deleted tasks crumple, washi tape unrolls, stickers peel on, numbers roll, and confetti is reserved for finishing a whole day.
7. **Never generic.** No glassmorphism, no glow, no gradient shimmer, no bouncing everything, no parallax for its own sake.

---

## Accessibility

- Every page passes axe-core with no violations, in light and dark.
- All interactive pieces are reachable by keyboard: drag handles for planner plans, sortable steps and cards, arrow-key nudging on the vision board, focus-trapped dialogs, and a skip link.
- Colour is never the only signal; labels, icons and patterns back it up.
- Text size is adjustable, and motion respects both the in-app setting and the OS preference.
