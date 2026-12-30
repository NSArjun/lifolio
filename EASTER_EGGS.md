# Lifolio easter eggs

Spoilers. These are left out of the README on purpose.

Every egg respects **Settings → Look & feel → Little surprises** (off = none of these happen) and the animation level. At **Off**, or with the OS "reduce motion" setting, the animated parts are skipped, but any charm still unlocks. Secret charms show as `???` in the Charm Box until found. When surprises are off, unfound secret charms are hidden from it entirely.

| Egg | How to trigger | What happens | Where it lives |
| --- | --- | --- | --- |
| **Busy bee** | Click the Lifolio logo in the rail **7 times within 3 seconds**. | A bee loops across the screen, visits a flower that pops up from the bottom edge, and buzzes off. Unlocks the **Busy bee** charm. | `lib/eggs.tsx` (`onLogoClick`), `components/effects/EggOverlays.tsx` |
| **Sprout field** | Type the Konami code anywhere outside a text field: ↑ ↑ ↓ ↓ ← → ← → B A | A row of sprouts in your palette pops up along the bottom of the screen, sways, and settles back down. | `lib/eggs.tsx` (`onKonamiKey`), `EggOverlays.tsx` |
| **Coffee break** | Open Quick Add and type **coffee** (also "a coffee", "cup of coffee", "brew coffee"). | A "Brew a coffee" option appears at the top. Pick it and you go home to a steaming mug in the hero sky for the rest of the day (daytime only). Unlocks **Steaming mug**. | `components/quickadd/QuickAdd.tsx`, `lib/eggs.tsx` (`brewCoffee`), hero `Sky.tsx` |
| **Night owl** | Open Today between **midnight and 4am**. | The moon wears a nightcap. Unlocks **Sleepy moon**. | `components/home/hero/Hero.tsx` (`isNightOwlHour`) |
| **Birthday** | Open Today on the birthday set in your profile. | The date card wears a party hat. Unlocks **Birthday cake**. | `components/home/cards/DateCard.tsx`, `PartyHat.tsx` |
| **Summit hop** | Log your top mood **five days in a row**. | The little walker on the hill does a happy hop at the hilltop. | `Hero.tsx` (`jump`), `hero/Walker.tsx` |
| **Springy sprout** | Drag the sprout at the top of the hill, then let go. | It springs back into place and drops a leaf. | `components/home/hero/Sprout.tsx` |
| **New Year paper** | Open the 2027 page on **1 January 2027** (your focus year). | Paper confetti, once ever. | `components/year/NewYearPaper.tsx` |

## Delights (not secret, but nice to know)

- **Day complete**: finish every plan and habit due today and the dashboard bursts into leaf confetti in your habit colours, once per day (`components/home/HomeView.tsx`).
- **Streak flame**: a habit's streak chip flickers only on the day the streak grows (`components/habits/StreakChip.tsx`).
- **Tear-off date**: change the day on the date card and the big number flips like a tear-off calendar page.

## Milestone charms

These unlock automatically (via `components/effects/CharmWatcher.tsx` and `lib/selectors/charms.ts`) and aren't secret, but their hints in the Charm Box are cryptic:

Four are **Medium** and four are **Hard**; the four secret ones above are the **Easter eggs**.

| Charm | Tier | Earned by |
| --- | --- | --- |
| Fountain pen | Medium | Journal (or scrapbook) pages on 10 different days |
| Tiny campfire | Medium | Any habit reaching a 7-day streak |
| Rainbow | Medium | Hitting every tracker target on one day |
| Little broom | Medium | Finishing 4 weekly resets |
| Lucky clover | Hard | Any habit reaching a 30-day streak |
| Mountain flag | Hard | Completing 3 goals (every step done) |
| Slow & steady snail | Hard | 250 completed plans |
| Paint palette | Hard | Logging a mood on 100 days |

## Testing them

- **Fake the clock**: the screenshot script can pin the time (`--morning`). For night owl, open the app between 00:00 and 04:00, or change your system clock.
- **Reset**: Settings → Data → Reset clears charms and egg bookkeeping (`eggs` in the store).
