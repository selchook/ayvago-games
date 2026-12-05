---
slug: road-crosser
title: { en: Road Crosser, tr: Yol Geçidi }
engine: phaser
orientation: portrait
structure: levels
modes: [solo]
win: none
ends_when: The frog loses the last of three lives (vehicle, water, edge, hedge or full home, time up).
won_flag: never
levels: endless (fill 5 homes = next level; the ramp tops out around level 11)
session: 3–6 min (a level is five crossings of 10–25 s; three lives usually last 2–4 levels)
score: 10 per new row, 50 + 10 per second left per home, 200 per rescued chick, 500 + 250 x level per level.
issues: 0
---

# Road Crosser — game design document

## Pitch

A Frogger-style crossing game: hop a frog through five lanes of traffic, rest on the grass strip,
then ride logs and swimming hippos across a river to fill the five homes in the hedge.

## Goal

Fill all five homes to clear a level, as many levels as possible before the third life is gone.
Over many rounds: a higher best score.

## Core loop

1. A frog starts at the bottom with a full time bar.
2. Hop up through the road (row by row), pause on the median, cross the river on moving platforms.
3. Land in an empty home: points by time left, the next frog starts.
4. Five homes filled: level bonus, faster traffic, repeat.

## Controls

- **Touch:** a floating stick anywhere on the screen; a push hops one cell, holding keeps hopping
  (first repeat after 250 ms, then every 190 ms; `PlayScene.ts:125`). The stick latches on respawn so
  a held thumb must let go first.
- **Keyboard:** arrows or WASD hop one cell; Space hops forward (`PlayScene.ts:116-121`). A key pressed
  during a hop is queued for the next one. Esc or P pauses.
- **Gamepad:** the house mapping (d-pad / stick as arrows, A as Space).

## Rules and mechanics

- **Field** (`PlayScene.ts:4-6`): 11 columns of about 65 px, 13 rows of 72 px. Row 12 is the start
  grass, rows 7–11 the road, row 6 the grass median, rows 1–5 the river, row 0 the hedge with homes at
  columns 1, 3, 5, 7 and 9.
- **Hop:** 120 ms tween; the frog cannot go below the start row or off the side.
- **Lanes** (`PlayScene.ts:139-150`, speeds in px/s at level 1, x the level factor `k`):
  river: log 75 →, hippo trio 95 ←, long log 120 →, hippo pair 70 ←, short log 90 →;
  road: trucks 70 ←, cars 125 →, motorbikes 190 ←, cars 90 →, cars 75 ←.
- **Road:** any vehicle within its half-width + 18 px of the frog kills it, checked every frame.
- **River:** the frog must stand on a log or a surfaced hippo; it rides along at the lane speed.
  Water or drifting within 10 px of a screen edge is death (`PlayScene.ts:430-433`).
- **Diving hippos** (from level 2, half of the hippo groups, `PlayScene.ts:194`): a 6 s cycle, 3.6 s up,
  0.7 s sinking, 1 s under, 0.7 s rising. Below 45% alpha they no longer hold the frog.
- **Homes:** jumping into the hedge outside a home or into a filled home is death
  (`PlayScene.ts:286`).
- **Timer:** `max(24, 40 − 2 x (level − 1))` seconds per frog (`PlayScene.ts:243`); the bar turns
  yellow at 50% and red with ticks at 25%; running out is death.
- **Chick:** every 4–9 s a chick may sit in a random empty home (only while two or more are empty) for
  4–6 s; reaching that home while it is there gives +200 (`PlayScene.ts:401-414`).
- **Lives:** 3, shown in the HUD; a death waits 900 ms, then the next frog spawns at the start.

## How a round ends

- **Loss (the only end):** `die()` (`PlayScene.ts:362-385`) removes a life for a vehicle, water,
  the edge, the hedge, a full home or TIME'S UP!; when lives reach 0 it calls `endGame({ delay: 0 })`
  at `PlayScene.ts:383` without `win`. The result screen shows the default GAME OVER.
- **Other:** quitting from the pause menu.

There is no win: filling five homes only starts the next level, so the game is endless and always
ends in a loss. No rewarded ads: the definition (`main.ts:7`) has no `ads`. Lives are never regained.

## Progression and difficulty

Per level (`PlayScene.ts:136-138`, `:243`):

- Lane speed factor `k = min(2.3, 1 + 0.14 x (level − 1))`: 2.3x at level 11 and after.
- Road gaps shrink by 6% per level to 55% at level 9.
- Logs shorten every three levels: size 4 (levels 1–3), 3 (4–6), 2 (7+); the other log lanes are one
  and two longer (capped at 4 and 5).
- Timer 40 s at level 1, 2 s less per level, 24 s from level 9.
- Diving hippos from level 2.

From level 11 the game stops getting harder. No difficulty menu; only the best score is saved.

## Scoring and records

- 10 for each row closer to the hedge than this frog has been (`PlayScene.ts:280-283`); every new frog
  earns them again.
- Home: 50 + 10 x whole seconds left (`PlayScene.ts:325`).
- Chick rescue: +200.
- Level clear: 500 + 250 x level (`PlayScene.ts:343`).

The final score (higher is better) is sent in GHA_END and kept as the best.

## Modes

Solo only.

## Content

One hand-built field layout with procedural traffic. Kenney racing cars, trucks and motorbikes,
animal art for the frog, hippos and chick, logs drawn in code (`PlayScene.ts:57-70`).

## Session length

About 3–6 minutes. A crossing takes 10–25 s (12 hops plus waiting), a level is five crossings plus
deaths, and three lives typically last into level 2–4.

## Presentation

2D, modern style, portrait. Scrolling water, near-miss whooshes, splats with a horn, splashes,
shake and red flashes on death, green bursts on homes, LEVEL CLEAR! with TRAFFIC SPEEDS UP!.
Sounds from Junkala's OGA effects and Kenney. Does not use the platform character.

## Open questions and issues

None found.
