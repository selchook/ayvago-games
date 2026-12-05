---
slug: snack-shack
title: { en: Snack Shack, tr: Lezzet Durağı }
engine: phaser-3d
orientation: adaptive
structure: campaign
modes: [solo]
win: none
ends_when: The last heart is lost to customers storming off (4 hearts on Normal, 6 on Easy).
won_flag: never
levels: endless days (new dishes and stations on days 1–5, then a growing rush)
session: 10–20 min (a day is 64–94 s of service plus its cards; most runs close between days 5 and 9)
score: Order prices plus tips, plus each day's star bonus.
issues: 1
---

# Snack Shack — game design document

## Pitch

A 3D time-management rush in a tiny diner: customers sit at the bar and order burgers, fries, sodas,
deluxe burgers, hot dogs and ice cream; you cook and serve with one tap per station before their
patience runs out, then spend the tips on upgrades between days.

## Goal

Keep the shack open as many days as possible and earn as much as possible. Over many rounds: beat
the best score (Normal runs only).

## Core loop

1. Day intro card (new dishes and stations).
2. Service: tap stations to start food, tap again to plate or serve; tap a customer to hand over
   everything ready for them.
3. Closing: the last customers leave; a result ticket with stars and bonus tips.
4. Upgrade shop, then the next, busier day.

## Controls

- **Touch / mouse:** tap a station to cook or to serve what is ready there; tap a customer to give
  them everything prepared for their order. Cards and shop rows are tapped.
- **Keyboard:** 1–7 use the stations (1 grill, 2 plates, 3 drinks, 4 fryer, 5 veggies, 6 hot dogs,
  7 ice cream); arrows move a highlight and Enter / Space use it, in the kitchen and in the shop
  (`PlayScene.ts:559-590`). Esc / P pause. Keys are shown on the first day and in the pause strip
  (`keyHelp`, `main.ts:22-27`).
- **Gamepad:** house mapping (d-pad as arrows, A = Enter).

## Rules and mechanics

All rules live in the pure simulation `sim.ts`, shared with the menu's attract demo and the balance bot.

- **Stations** (`sim.ts:21-23`, `431-547`): grill (patty cooks 4.2 s, burns 5 s after done; a tap
  moves a done patty to a free plate as a burger, bins a burnt one, or starts a new one), plates /
  pass (serves the plate item the most impatient customer wants; if all plates are full and nobody
  wants them, clears the oldest), soda (fills in 2.6 s), fryer (a batch of 2 in 4.8 s into a tray of
  up to 3), veggie (turns a plain burger on a plate into a deluxe), hot dogs (like the grill, 3.4 s,
  2 slots), ice cream (1.6 s). Stations open on days 1, 1, 1, 2, 3, 4, 5.
- **Menu and prices** (`sim.ts:24-27`): burger 10 and soda 5 (day 1), fries 6 (day 2), deluxe 14
  (day 3), hot dog 9 (day 4), ice cream 7 (day 5). A day's new item appears in 55% of its orders.
- **Customers** (`sim.ts:224-254`, `326-407`): arrive through the day with orders of 1–2 items, up to
  3 from heat 2 and 4 from heat 4.5; three stools (up to five with upgrades) and a queue of three by
  the door. Patience at the bar: `21 × max(0.5, 1 - 0.06 (heat - 1)) + 6 per extra item` s, +15% per
  Comfy Stools level; the queue gives up after 14 s. A customer who runs out storms off and costs a
  heart.
- **Hearts:** 4 at the start, at most 5 (Easy 6 / 8). A day with 2+ stars gives one back
  (`sim.ts:616-624`).
- **Upgrades** (tips, run only, `sim.ts:62-70`): Comfy Stools (patience +15%, 3 levels: 50/110/190),
  Hot Grill (patties and sausages ×0.8 cook time, 2 levels: 70/150), Extra Stool (+1 seat, 2 levels:
  90/190), Bigger Pass (4th plate and 4th burner, 90), Kitchen Timer (burn time ×1.8, 55), Fast Tap
  (drinks and ice cream ×0.65, 70), Big Basket (3 portions, frying ×0.8, 85, from day 2).

## How a round ends

- **Loss:** the hearts run out (`sim.ts:406`); the Play scene shows "You made it to day n", then ends the
  round with the title "SHACK CLOSED" / "LOKANTA KAPANDI", no `win` flag
  (`games/snack-shack/PlayScene.ts:1017`, from `lose()` called at `PlayScene.ts:693`).
- **Win:** none. Days are endless; this is the only `endGame` call.
- **Other:** quitting from the pause menu.
- **Ads:** `ads: { continue }` is enabled (`main.ts:29`). One rewarded continue: two hearts back (up to
  the maximum), seated customers back to at least 60% patience and the queue's wait reset
  (`sim.ts:646-651`, `PlayScene.ts:1021-1027`). No score doubling.

## Progression and difficulty

Each day the heat `1 + (day - 1) × ramp` rises (ramp 1 on Normal, 0.6 on Easy): opening hours grow
from 64 s by 4 s a day up to 94 s; arrivals come every `6.4 / (1 + 0.16 (heat - 1))` s down to a 2.3 s
floor, which itself sinks 3% a day after day 10 (to 70%); orders get bigger and patience shrinks to
half by heat 9.3 (`sim.ts:222-254`, `347-351`). Days 1–5 add a dish and a station each. Easy
(`difficulty: true`): 6 hearts, patience 30 + 8 per item, queue 22 s, gap 7.6 s (floor 3.2), faster
cooking, burn 8 s (`sim.ts:56-59`). Upgrades and hearts carry over between days but not between runs.

## Scoring and records

- A completed order pays its price plus a tip `round(price × (0.06 + 0.36 × patience left) × combo)`,
  where orders within 8 s of each other add +15% per combo step up to +75% (`sim.ts:580-598`).
- Day end: stars from the share of happy customers (3 at 100%, 2 at 80%, 1 at 50%), and a bonus of
  6 / 14 / 26 + 2 × (day - 1) added to score and tips (`sim.ts:603-613`).
- The score is the total earned (`sim.score`) and is sent in GHA_END; Easy runs are not ranked.
  Higher is better. Tips are a separate wallet for the shop.

## Modes

Solo only, Easy or Normal.

## Content

Six dishes, seven stations, seven upgrades, one diner whose room grows with the day (until day 5) and
the number of stools. Customers are seeded per run and day (`sim.ts:224-226`).

## Session length

A day is 64–94 s of opening hours plus the closing rush and about 15–25 s of cards and shopping. On
Normal most players lose their hearts somewhere between days 5 and 9, when ice cream joins and orders
of three or four arrive every 3–4 s: about 10–20 minutes.

## Presentation

3D through `@core/three`, adaptive (portrait: two HUD rows over the bar; landscape: a closer camera,
one HUD row). Kenney Food Kit, Furniture Kit and Mini Characters (customers and the chef), Kenney HUD
coin and lock icon. A themed menu (`SNACK_THEME`: awning buttons, chalkboard, gingham) with a live
attract rush run by the bot, themed day cards, ticket and shop (`screens.ts`), first-time hint lines
(saved in storage), flying food, coins to the tip chip, steam, sparks and camera nudges. Junkala and
Kenney sounds; the core's `level3` play track. The chef is not the player's platform character.

## Open questions and issues

1. The veggie station's comment says it prefers a plain burger "when someone waits for a deluxe one",
   but the code turns the first plain burger on the pass into a deluxe regardless of demand
   (`games/snack-shack/sim.ts:540-546`). A tap can spoil a burger a seated customer ordered, leaving
   a deluxe nobody wants.
