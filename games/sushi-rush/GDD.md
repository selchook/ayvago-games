---
slug: sushi-rush
title: { en: Sushi Rush, tr: Suşi Telaşı }
engine: phaser-3d
orientation: adaptive
structure: endless
modes: [solo]
win: none
ends_when: A day closes below its coin goal, or the day's hearts run out (angry customers).
won_flag: never
levels: endless (days with a rising coin goal; the menu is complete from day 7)
session: 8–15 min (days of 80–120 s plus draft, summary and shop; most runs end on day 5–8)
score: Coins earned in the run (dish prices plus tips, minus 3 per wrong dish).
issues: 1
---

# Sushi Rush — game design document

## Pitch

Run a cozy 3D sushi bar: rabbit customers sit at the counter and order, and you send your chef
between seven stations to scoop rice, lay nori, cut fish, roll, boil noodles and steam buns, then
serve before their patience runs out. Hit each day's coin goal to open the next day.

## Goal

In one round (a run): survive as many days as possible by reaching every day's coin goal without
losing all hearts. Over many rounds: buy every kitchen upgrade with the coins kept in the purse,
reach a later day and raise the best run total.

## Core loop

1. The day's card: goal, length and menu; then pick one of three power cards (one reroll).
2. Read an order bubble, tap the stations in recipe order (up to four actions queued); start pot and
   steamer dishes so they cook while you build sushi.
3. When the plate becomes the ordered dish, tap the customer; serve the shortest patience first.
4. At closing time: goal met, see the summary and buy upgrades; goal missed, the run ends.

## Controls

- **Touch:** tap a station in the room or on the big tray of station buttons along the bottom
  (the fridge, pot and steamer open a small picker for what to take or cook), then tap the
  customer to serve. BIN empties the plate, BELL calls the next customer (Bell upgrade). In
  portrait the tray has two rows and the day's menu sits on the floor between stools and tray
  (`PlayScene.ts:34-38`, `PlayScene.ts:514-525`).
- **Keyboard:** 1–7 stations (fridge, rice, nori, knife, mat, pot, steamer); ←/→ choose a seat,
  Enter or Space serve; Backspace bins; B rings the bell; P or Esc pause. Desktop shows the keys
  when a day opens (`showKeyHelp`) and in the pause strip (`keyHelp`, `main.ts:129`).
- **Gamepad:** house mapping onto the same keys.

## Rules and mechanics

- **Plate logic** (`defs.ts:50-125`): ingredients go on the plate at stations, the board cuts them,
  the mat rolls them; whenever the plate's contents match a recipe it is that dish. 13 dishes:
  maguro and onigiri (day 1), sake nigiri and kappa roll (day 2), ramen (3), gyoza and ebi (4),
  salmon roll and udon (5), chukaman and tako (6), urchin roll and dango (7). Prices 8–20 coins.
- **Stations:** work times fridge 0.35 s, rice 0.45, nori 0.3, knife 1.15, mat 1.0, pot 0.6,
  steamer 0.5 (`defs.ts:29-37`); the chef walks at 6.2 units/s. Pot dishes cook 7.5 s, steamer
  dishes 6.5 s; a done pot dish burns after 7 s, steamer dishes keep (`defs.ts:183`,
  `sim.ts:470-481`).
- **Customers:** arrive when a stool is free every `max(2.2, 5.2 − 0.36 × (day − 1))` s; patience
  `max(15, 34 − 2.1 × (day − 1))` s; double orders from day 5 (8% rising to 30%); VIP critics
  (0 on days 1–2, 1 on days 3–5, 2 on 6–8, 3 from day 9) with 62% patience, 1.5× price and 2.2× tip
  (`defs.ts:163-173`).
- **Pay:** price plus a tip of up to 60% of the price scaled by remaining patience; a wrong dish
  costs 3 coins and 18% patience (`defs.ts:176-180`, `sim.ts:644-667`). A customer whose patience
  runs out leaves angry and costs a heart (`sim.ts:541-560`).
- **Hearts:** 3 per day on Normal, 4 on Easy, plus upgrades; refilled each day.
- **Upgrades** (`powers.ts:11-29`): nine tracks with three ranks (sandals, knife, rice cooker, pot,
  steamer, tea, decor, seats, bell), 80–830 coins per rank from the purse, kept forever. Rank I adds
  more of something, ranks II and III change behaviour (instant rice, a second pot, a second basket,
  more stools ...).
- **Power cards** (`powers.ts:47-72`): 24 cards, common to legendary (weights 52 / 31 / 13 / 4), one
  picked each morning, kept for the run, never the same twice.
- **Chef:** chosen on a run's first day from five (panda and four rabbits).

## How a round ends

- **Loss, goal missed:** the day's timer ends with the day's coins below the goal (`sim.ts:670-676`):
  `endGame({ title: t('missedGoal'), delay: 1400 })` at `games/sushi-rush/PlayScene.ts:537`.
  `win = false`.
- **Loss, hearts:** the last heart is lost (`sim.ts:559`): the same call at
  `games/sushi-rush/PlayScene.ts:537` with the title `t('outHearts')`. `win = false`.
- **Win:** none. A met goal (`PlayScene.ts:540-557`) leads to the summary, the shop and the next
  day; days never run out.
- **Other:** quitting from the pause menu returns to the menu without a result screen.

Rewarded ads: `ads: { continue }` (`main.ts:127`): once per run (the core allows one continue) the
failed day goes on, with hearts back to `max(2, ceil(max / 2))` or 30 more seconds on the clock
(`sim.ts:679-688`). No 2× offer.

## Progression and difficulty

- Day length `80 + min(40, 5 × (day − 1))` s (+6 s on Easy): 80 s on day 1, 120 s from day 9.
- Coin goal `round((80 + 45d + 9d²) × k / 5) × 5` with d = day − 1 and k = 1 (0.92 Easy): 80, 135,
  205, 295, 405, 530, 675, 835, 1,015, 1,215 for days 1–10 (`defs.ts:163-169`). The quadratic term
  outgrows the linear growth in day length, so the run ends at the player's skill wall, helped by
  cards and permanent upgrades.
- The menu grows to 13 dishes by day 7; patience falls and arrivals speed up until day 10
  (patience floor 15 s) and day 9 (gap floor 2.2 s).
- Across runs (`meta.ts`): purse, upgrade ranks, chef, furthest day and the first-day coaching flag.
- Menu: Easy / Normal (Easy: 30% more patience, 15% fewer arrivals, longer days, 8% lower goals,
  4 hearts). Easy runs are practice (off the leaderboards, no local best). Hints glow on useful
  stations on days 1–2 and always on Easy.

## Scoring and records

The score is `run.earned` (`PlayScene.ts:201`): every coin and tip earned during the run, minus the
3-coin wrong-dish penalties (`sim.ts:617`, `sim.ts:627`). Cards and upgrades raise prices and tips
(streaks, golden plate, lucky coins, golden hour ...). Higher is better. The same coins also go to
the purse for upgrades.

## Modes

Solo only, Easy or Normal. The menu backdrop runs the autopilot (`bot.ts`) at the bar.

## Content

13 dishes and their recipes (`defs.ts:85-99`), 7 rabbit customer looks, 5 chefs, 9 upgrade tracks,
24 power cards; days are generated from the tuning formulas. All text TR and EN in `strings.ts`.

## Session length

A day is 80–120 s plus about 30 s of card, draft, summary and shop. A first run usually ends on day
4–6; with upgrades bought from the purse, later runs reach day 7–9. A typical round is 8–15 minutes.

## Presentation

3D through `@core/three`: the Quaternius Sushi Restaurant Kit (counter, stations, dishes, rabbits,
panda chef), order bubbles with patience rings, cook timers over the pot and steamer, coin pops,
banners and toasts painted ahead. The game's own menu theme (`menu.ts`, Grandstander logo font).
Junkala and Kenney sounds. The chef is a kit character, not the player's platform character.

## Open questions and issues

1. The guide's FAQ says "Hold the phone sideways, because the bar is laid out in landscape"
   (`guide.json`, "Can I play it on a phone?"), but the game is adaptive (`game.json`) and plays in
   portrait on phones with its own two-row tray and floor menu (`PlayScene.ts:34-38`,
   `PlayScene.ts:514-525`). The guide describes a different layout from the one phone players get.
