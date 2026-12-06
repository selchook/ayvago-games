---
slug: delivery-dash
title: { en: Delivery Dash, tr: Sipariş Var! }
engine: phaser-3d
orientation: adaptive
structure: campaign
modes: [solo]
win: Earn at least the one-star target before a shift's clock runs out (Endless Rush has no win).
ends_when: The shift clock (150–200 s) runs out; in Endless Rush the clock (90 s plus time per delivery) runs out.
won_flag: sometimes
levels: 18 shifts in 3 districts, plus Endless Rush
session: 3–4 min per shift (150–200 s clock plus a 3 s stars card); Endless Rush about 3–6 min
score: Earnings of the run: each delivery's fare plus tip, minus $2 per scared pedestrian. Shifts and Endless Rush have separate leaderboards (mode boards).
issues: 0
---

# Delivery Dash — game design document

## Pitch

A cheerful 3D delivery rush: drive a little van through a toy town, stop in a shop's glowing bay to
load pizzas, cakes and parcels, and get them to the marked houses before each order's clock runs
out. Fast, careful driving earns bigger tips; the money buys upgrades and bigger vehicles.

## Goal

Per round: earn as much as possible in one shift (one to three stars against its targets) or last as
long as possible in Endless Rush. Over many rounds: star every one of the 18 shifts, open Riverside
(10 stars) and Hilltop (24 stars), fill the garage, and beat the best earnings.

## Core loop

Pick up offered orders at a shop → plan the route (several orders at once from shift 2) → drive
through traffic, crosswalks and bumps without crashing → deliver for fare + tip → grab coffee for
TURBO → bank the earnings → upgrade between shifts.

## Controls

- **Touch:** steering by the shared `CarSteering` pad, picked on the menu (`steeringOption`:
  ARROWS, WHEEL or TILT); right thumb: green GAS pedal, red BRAKE pedal (reverses when stopped),
  orange TURBO button with a count (holds the gas), HORN button (`PlayScene.ts:286-289`).
- **Keyboard:** ↑ / W gas, ↓ / S brake and reverse, ← → / A D steer, Space / Z turbo, H horn, Esc
  pause (`keyHelp` in `main.ts`). On the menu, M opens the town map.
- **Gamepad:** house mapping (stick steers, A turbo, Start pauses).
- **Choice of round:** the menu's MAP button opens the town map (`MapScene`, `mapui.ts`): shifts
  by district, Endless Rush, and the garage (upgrades, vehicles, paints). PLAY starts what is
  selected there.

## Rules and mechanics

- **Town** (`town.ts`, `tiles.ts`): a Kenney road-tile town per district: Old Town, Riverside
  (humped bridges, one-way streets) and Hilltop (a raised plateau with ramps, a ring road).
  Roadworks close streets on some shifts; night shifts are dark and rainy (rain cuts grip by 30%).
- **Orders** (`sim.ts:795-850`): offered at the shop matching their cargo (pizza, flowers, cake,
  parcel, burger, ice cream), up to `offers` at a time, a new one every 1.5–4 s. Route length 22–120
  units. Each has a clock `(20 + route / 4.6) × cargo factor × difficulty` (ice cream 0.8, parcel
  1.25, flowers / cake 1.1; VIP 0.7). Fare `6 + distance / 6`, VIP × 2.2.
- **Pick-up and delivery:** stop (under 1.3 units/s for 0.35 s) in a shop's bay to load every waiting
  order there that fits (van 2, flatbed 3, truck 4, +1 per capacity level), in a house's bay to
  deliver (`sim.ts:752-791`). An offer not picked up in time is cancelled; a loaded order that runs
  out turns late and pays 40% of the fare, no tip.
- **Tips:** `fare × 0.85 × (0.2 + 0.8 × time left share) × condition^1.5`, +$2 for a "perfect"
  delivery (on time with more than 45% left and condition above 0.95). Cargo below 25% condition is
  ruined: half the fare, no tip.
- **Damage:** fragile cargo (cake, flowers) loses condition on jolts (bumps, bridges, ramps); a
  crash (impact above 3 against a car, 4.5 against a wall) stuns the van 0.55 s, damages all cargo
  (fragile 0.16, other 0.06 × impact factor) and takes 3 s off every carried order (1.5 s on Easy).
  Padding cuts damage by 20% per level (`sim.ts:316-332`, `:423-438`).
- **Traffic and walkers:** cars follow lanes and stop for each other; pedestrians cross at
  crosswalks and hop out of the van's way; passing one at speed above 4.5 is a $2 fine
  (`sim.ts:616-632`). Driving the wrong way down a one-way street shows a warning (no fine).
- **Turbo:** coffee cups on the street store one TURBO each (max 3; a cup refills after 22 s); one
  fires a 2.4 s boost.
- **Tutorial:** shift 1 the first time shows step-by-step tips and offers one order at a time with
  1.6× longer clocks.
- **Shifts** (`shifts.ts`): 150–200 s each; every shift introduces one feature (walkers, fragile
  cargo, several orders, rush hour, VIPs and roadworks, bridges, one-way streets, roadworks, night,
  busy traffic, slopes, the ring road, …, the finale with everything). Stars at earnings targets,
  e.g. shift 1: $55 / $90 / $150, shift 18: $100 / $140 / $170.
- **Endless Rush:** Old Town, 90 s on the clock; each delivery adds `clamp(10 + distance / 5, 14, 28)`
  s, shrinking 2.5% per delivery down to half (×1.25 on Easy); traffic grows from 4 to 16 cars with
  deliveries; dusk at 90 s, night at 150 s, rain from 200 s.

## How a round ends

- **Shift won:** the clock reaches 0 with earnings at or above the one-star target; after a 3 s stars
  card, `this.endGame({ win: won, title: won ? t('shiftDone', { n }) : t('timeUp'), delay: 200 })` —
  `games/delivery-dash/PlayScene.ts:713` with `win: true` and the title "SHIFT n DONE!". The core
  RETRY button reads NEXT and starts the next open shift (`PlayScene.ts:669`).
- **Shift lost:** the same call with `won = false` when the earnings stay below the one-star target:
  title "TIME'S UP!" (`PlayScene.ts:713`). A shift with no star must be replayed before the next one
  in its district opens.
- **Endless Rush:** the clock reaching 0 calls `this.endGame({ win: false, title: t('rushOver'),
  delay: 900 })` — `games/delivery-dash/PlayScene.ts:661`. Rush never wins.
- A win is reachable in every shift: `balance.ts` tunes the targets so a casual bot earns about two
  stars in Old Town and nearer one in Hilltop. Completing all 18 shifts has no separate ending.
- **Other:** RETRY or MENU from the pause overlay. The earnings of every finished run go into the
  wallet, also on a failed shift (`PlayScene.ts:655`).
- **Ads:** no `ads` field in `main.ts`: no rewarded continue and no double-score offer.

## Progression and difficulty

- **Campaign:** shifts open in order inside a district (the previous one needs a star); Riverside
  opens at 10 total stars, Hilltop at 24 (`shifts.ts:32-36`, `meta.ts`). Traffic, offers, VIP share
  and features rise shift by shift.
- **Garage** (`defs.ts`): Engine 3 levels ($80 / 180 / 320; +7% top speed, +10% acceleration each),
  Handling 3 ($70 / 160 / 300), Capacity 2 ($150 / 380; +1 order), Padding 3 ($60 / 140 / 260;
  −20% damage); vehicles Van (2 orders), Flatbed $450 (3), Truck $1,100 (4, slower to accelerate and
  turn); 7 paints ($60–120). Wallet, upgrades, stars and choices are saved in local storage
  (`delivery-dash:meta`).
- **Easy / Normal** (`difficulty: true`, `defs.ts` `TUNING`): Easy has 1.4× order clocks, 60% of the
  traffic at 85% speed, 45% of the fragile damage, more steering assist and 1.5 s crash penalty.
  Stars count the best of Easy and Normal; Easy runs stay off the leaderboard.

## Scoring and records

The round's score is its earnings: fares plus tips minus $2 fines (`sim.ts:784`, `:630`;
`PlayScene.ts:656`). Higher is better. It is sent in GHA_END. Money shows as $ in English and ₺ in Turkish. HUD:
earnings, the clock (centre), an order panel on the left, a minimap, the star goal (or "earned" in
Rush) and a turbo chip on the right.

**Two leaderboards** (mode boards, protocol 2.9; `game.json` `platform.boards`): **Shifts** /
**Vardiyalar** (`shift`, the default board, which keeps the game's earlier leaderboard) and
**Endless Rush** / **Sonsuz Telaş** (`rush`). `PlayScene.endGame()` (`PlayScene.ts:154-156`) gives every
round its mode's board: a Rush round ends with `board: 'rush'`, which GHA_END carries; shift rounds go
to the default board and send no board. Each board keeps its own local best
(`best:delivery-dash~rush` beside `best:delivery-dash`); the Endless Rush card on the town map shows
the Rush board's best (`getBest('delivery-dash', 'rush')`, `mapui.ts:363`).

## Modes

Solo only: Campaign shifts or Endless Rush, Easy or Normal.

## Content

18 handcrafted shift definitions in `shifts.ts`, three district maps built from tile layouts
(`town.ts`, `tiles.ts`), procedural orders and traffic from a seeded RNG. 3D art: Kenney Road Pack
tiles, City Kit Suburban, Commercial and Roads, Nature Kit, Car Kit vehicles and traffic, Food Kit
cargo, Mini Characters as pedestrians. A live autopilot drives behind the menu (`bot.ts`).

## Session length

A shift is 150–200 s of clock plus the stars card, about 3–4 minutes. Endless Rush starts at 90 s
and a delivery every ~20–30 s adds 14–28 s at first, less later; a typical Rush lasts 3–6 minutes.

## Presentation

3D through `@core/three`, modern style with its own menu theme (`DELIVERY_THEME`: cardboard and
packing tape, a road round the screen, a winged parcel behind the logo). Shop beacons and glowing
bays, a route arrow, pay popups, speed lines, smoke, rain and night lighting, camera shake on
crashes. Sounds from `oga/junkala-sfx` and Kenney Impact / Interface sounds, plus a horn, doorbell,
till, tyre screech, rain and town ambience made in code (`audio.ts`). Core music. Pedestrians are
Mini Characters; the player's platform character is not used.

## Open questions and issues

None found.
