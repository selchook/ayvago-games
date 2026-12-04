---
slug: traffic-racer
title: { en: Traffic Racer, tr: Trafik Yarışçısı }
engine: phaser
orientation: portrait
structure: endless
modes: [solo]
win: none
ends_when: The car loses its last life in a crash with a vehicle (3 lives, 4 on Easy) or the fuel tank runs dry.
won_flag: never
levels: endless (a new level every 900 m)
session: 2–5 min (levels of 15–35 s; most runs end at level 5–9)
score: 1 point per 10 m, 25 per coin, 20 per fuel can, 50 × combo per near miss; boosting doubles distance and near-miss points.
issues: 0
---

# Traffic Racer — game design document

## Pitch

A top-down four-lane highway: weave through slower cars and motorbikes, thread near misses for
combos, boost for double points while it drinks your fuel, and grab fuel cans before the tank runs dry.

## Goal

Drive as far and score as much as possible before crashing out or running out of fuel. Over many
rounds: a higher best score (Normal runs only; Easy is practice).

## Core loop

1. 3-2-1-GO! countdown; the car starts at 96 km/h.
2. Steer between lanes around traffic; boost on open road, brake when walled in.
3. Pass cars closely for NEAR MISS combos; pick up coins and fuel cans.
4. Every 900 m: LEVEL n, faster cruising speed, denser traffic, new hazards.
5. Until the last life is lost or the fuel is gone.

## Controls

- **Touch:** the shared `CarSteering` pad (`PlayScene.ts:211-216`): the left thumb steers with the
  menu's choice of ARROWS, WHEEL or TILT (`steeringOption`); the right thumb has an orange BOOST pedal
  (bolt icon) and a red BRAKE pedal. Both pedals also carry text labels (BOOST / BRAKE); BRAKE has no
  icon (built before the icon-only rule).
- **Keyboard:** ← → / A D steer (eased in over 0.25 s); ↑ / W, Space, Z or Enter boost; ↓ / S brake.
  Esc or P pauses.
- **Gamepad:** house mapping (stick steers, A boosts, down brakes).

## Rules and mechanics

- **Road:** 4 lanes of 120 px (x 180–540); the player car sits at y 960, hitbox 54 × 112.
- **Speed** (`PlayScene.ts:422-424`): cruise `min(1150, 480 + (level − 1) × 75 + min(70, 2 × seconds
  driven))` px/s (Easy +50 per level); BOOST ×1.32 (max 1518), BRAKE ×0.55 (min 300). The HUD shows
  speed × 0.2 as km/h.
- **Fuel:** 100 at start; drain `2.6 × (0.8 + speed / 2400)` per second (Easy 2.0), ×1.7 while
  boosting. A red can gives +45 (and 20 points); cans every 8.5–12 s + 0.4 s × level (Easy 7–10 s +
  0.25 s × level). Below 25 the gauge blinks, LOW FUEL! pops and the screen edges pulse red.
- **Traffic** (`spawnCar()`, `PlayScene.ts:289`): cars and motorbikes at 180–330 px/s (+60 for bikes),
  every `max(0.42, 1.3 − 0.12 × (level − 1))` s × 0.8–1.2, scaled by the player's speed (Easy 1.5 /
  0.09 / 0.6). The spawner never walls off all four lanes near the top. From level 2 (Easy 3) up to
  55 % (Easy 35 %) of cars signal for 0.8 s with orange indicators and then change lane.
- **Obstacles** from level 3 (Easy 4), every `max(2, 6 − 0.4 × level)` s, only in a lane clear of
  traffic down to the player: 3 cones or a barrel (−8 fuel, −25 % speed, no life lost), and from level 4
  (Easy 6) oil slicks (35 %) that throw the car toward the middle for 0.6 s.
- **Coins:** lines of 3–6 coins every 2.5–4 s, 25 points each.
- **Crash** (`crash()`, `PlayScene.ts:339`): −1 life, speed ×0.55 (min 380), combo reset, 2.2 s of
  invulnerability (blinking, no near misses), smoke for 2.4 s.
- **Near miss:** passing a car with a side gap under 40 px adds to a combo (max ×5) that lasts 3 s.

## How a round ends

- **Loss, wrecked:** the last life is lost in a crash → `finish(undefined, 1100)` at
  `PlayScene.ts:367` → `endGame({ title: undefined, delay })` at
  `games/traffic-racer/PlayScene.ts:265`. No `win`; the result screen shows **GAME OVER** /
  **OYUN BİTTİ**.
- **Loss, out of fuel:** the tank reaches 0 → `finish(t('outOfFuel'), 1600)` at
  `games/traffic-racer/PlayScene.ts:430`, same `endGame` call. Title **OUT OF FUEL!** /
  **BENZİN BİTTİ!**.
- **Win:** none; the highway is endless and `win: true` is never passed.
- **Other:** Retry / Menu from the pause overlay abandon the run without GHA_END.
- **Ads:** `main.ts` has no `ads` block: no continue, no 2× reward.

## Progression and difficulty

Within a run: a level every 900 m (`PlayScene.ts:464`). Each level adds 75 px/s of cruise speed
(capped at 1150 px/s, reached around level 10), shortens car gaps to 0.42 s by level 8, raises the
share of lane changers, and brings obstacles (level 3) and oil (level 4). Fuel cans get rarer by 0.4 s
per level while drain rises with speed, so from about level 10 on Normal even collecting every can
only just keeps the tank level, and boosting empties it.

The menu has the core Easy / Normal switch (`difficulty: true`, `TUNING` at `PlayScene.ts:32-57`):
Easy gives 4 lives, slower drain, more cans, a smaller speed rise, lighter traffic and later hazards.
Per the core, Easy runs do not count for the best or the leaderboard. Nothing else is saved.

## Scoring and records

- Distance: 1 point per 10 m, ×2 while boosting.
- Near miss: `50 × combo` (combo 1–5), ×2 while boosting — up to 500.
- Coin 25, fuel can 20.
- The total is the GHA_END score (with the difficulty) and the best; higher is better.

## Modes

Solo only. Easy / Normal from the menu; ARROWS / WHEEL / TILT steering on touch screens.

## Content

One endless generated highway; 20 Kenney Racing car sprites and 3 motorbikes as traffic, cones,
barrels, oil, trees on the verges. No handcrafted levels.

## Session length

About 2–5 minutes. Level 1 lasts about 34 s at 96 km/h; levels get shorter as speed rises (about
14 s at top speed). Typical runs end between level 5 and 9, by three crashes in dense traffic.

## Presentation

2D, top-down Kenney Racing Pack art (cars, motorbikes, grass, objects), drawn lane lines, jerry cans
and puffs. Juice: countdown banners, exhaust and boost flame particles, wind streaks at speed, tyre
marks on braking / swerves / oil, brake lights, near-miss streaks and pops, crash bursts, smoke and
shake, a red low-fuel edge pulse, a looping engine sound whose pitch follows the speed. Sounds from
`oga/junkala-sfx`. Fixed portrait; no platform character. Text is drawn through a local fast-text
helper (`fasttext.ts`).

## Open questions and issues

None found.
