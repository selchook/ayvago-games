---
slug: lunar-lander
title: { en: Lunar Lander, tr: Ay İnişi }
engine: phaser
orientation: portrait
structure: endless
modes: [solo]
win: none
ends_when: The third crash (off a pad, too fast, tilted, or the body hitting the ground).
won_flag: never
levels: endless generated terrain; the rules stop tightening at level 9
session: 3–6 min (about 20–30 s a landing; most runs reach levels 5–10)
score: 50 × pad multiplier per landing, doubled for a PERFECT, plus 25 × level.
issues: 1
---

# Lunar Lander — game design document

## Pitch

The arcade classic: rotate a small lunar module, feather its engine against gravity and wind, and set
it down gently on the narrow pads of a jagged moon surface with one shared tank of fuel.

## Goal

Land on a pad on every level for as long as possible; three crashes end the run. Narrow pads pay more,
so the score rewards risk. Across runs: a higher best score.

## Core loop

1. A new level: fresh terrain, pads marked with multipliers, the module drops in at a random x with a
   random sideways drift.
2. Rotate and burn to kill drift and descent speed; the speed chips and the module's red glow show when
   the landing would be unsafe.
3. Touch down on a pad → points and fuel → next level. Crash → a life lost, retry the same terrain.

## Controls

- **Keyboard:** ← → / A D rotate (140°/s); ↑, W, Space, Z or Enter fire the engine. Esc / P pause
  (`games/lunar-lander/PlayScene.ts:91-93,283-287`).
- **Touch:** a floating stick on the left half rotates (analog, a small push turns slowly; pushing up does
  not thrust) and an A button on the right fires the engine (`Controls` with `joystick` and `buttons: ['A']`).
- **Gamepad:** house mapping (stick / D-pad rotate, A thrusts).

## Rules and mechanics

- **Physics** (`PlayScene.ts:277-302`): thrust 150 px/s² along the module's axis; gravity
  `min(95, 52 + 5 × level)` px/s²; from level 3 a constant wind of `±min(32, 7 × (level − 2))` px/s²
  (`PlayScene.ts:108-117`). The module bounces off the side walls (×−0.4) and cannot rise above y = 90.
- **Fuel:** 1000 units, 65 a second of thrust (about 15 s full). It carries over between levels. A
  landing refuels 300 (450 for a PERFECT); after a crash the tank is topped up to at least 400. LOW
  FUEL! below 150; at 0 the engine stops.
- **Safe landing** (`PlayScene.ts:10,222-230`): both feet within a pad (8 px tolerance each side),
  vertical speed < 60 px/s, horizontal < 40 px/s, tilt < 12°. The HUD shows speeds halved (safe below
  30 and 20). A PERFECT needs vy < 25, |vx| < 12, tilt < 4°. Failure reasons: NOT A PAD, TOO FAST,
  TILTED; the body touching ground is a crash with no reason.
- **Terrain** (`PlayScene.ts:119-144`): heights every 24 px between y 720 and 1000, roughness
  `30 + min(50, 6 × level)`. Pads: levels 1–2 widths 7 / 5 / 4 cells at ×2 / ×3 / ×5; from level 3
  6 / 4 / 3 at ×2 / ×4 / ×6; from level 6 the ×6 pad is dropped. All pads shrink by
  `max(0.55, 1 − 0.06 × (level − 1))`, never under 3 cells (72 px).
- **Lives:** 3; a crash respawns at the top of the same level (`PlayScene.ts:250-267`).

## How a round ends

- **Loss:** `games/lunar-lander/PlayScene.ts:264` — `endGame({ delay: 1600 })` when the third crash takes
  the last life. No title override, so **GAME OVER / OYUN BİTTİ**; `win` false.
- **Win:** none; every landing leads to a new level, the run is endless.
- **Other:** pause menu RETRY / MENU. Running out of fuel does not end the run by itself; the module
  falls and crashes.
- **Ads:** no `ads` option in `games/lunar-lander/main.ts`.

## Progression and difficulty

Each level adds 5 to gravity (cap 95 at level 9), roughness (cap at level 9), wind (from level 3, cap 32
at level 7) and shrinks the pads (cap at level 9); the best pad disappears at level 6. From level 9 the
rules stop changing. The fuel economy tightens with gravity: a landing refuels 300–450, while a level
can easily burn more, so the tank slowly drains. No Easy mode, nothing carried between runs.

## Scoring and records

Landing: `50 × multiplier × (2 if PERFECT) + 25 × level` (`PlayScene.ts:235-237`). The run total is the
GHA_END score and the best; higher is better. Example: PERFECT on ×6 at level 5 = 725.

## Modes

Solo only.

## Content

Procedural terrain per level (`buildTerrain`), one module drawn with Graphics (`makeLanderTexture`),
Kenney space-shooter flame, stars and a planet.

## Session length

A landing takes 20–30 s (drop from y 196 to 720–1000 with braking) plus a 2.3 s banner. Three crashes
typically come between levels 5 and 10, so a run is 3–6 minutes.

## Presentation

2D, retro style (genre `retro`: pixel fonts, scanlines), fixed portrait. Flame sprite and exhaust
particles, dust when thrusting near the ground, landing bursts and green flash, big explosion, shake
and red flash on a crash, a looping engine sound, a low-fuel alarm. Sounds from `oga/junkala-sfx` and
Kenney impacts. No platform character.

## Open questions and issues

1. **Pad precision wall from level 9.** Pads bottom out at 3 cells = 72 px (`PlayScene.ts:122,126`)
   while the feet span 70 px (`PlayScene.ts:9`) and the tolerance is 8 px a side (`:225`), so the
   module's centre must land within about ±9 px of the pad's centre, under the strongest gravity (95)
   and wind (32). Every level after 9 is the same; check that this is landable often enough.
