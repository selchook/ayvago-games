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
levels: endless generated terrain; the rules stop tightening at level 9, the x2 pad never under 96 px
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
  (`games/lunar-lander/PlayScene.ts:94-96,287-291`).
- **Touch:** a floating stick on the left half rotates (analog, a small push turns slowly; pushing up does
  not thrust) and an A button on the right fires the engine (`Controls` with `joystick` and `buttons: ['A']`).
- **Gamepad:** house mapping (stick / D-pad rotate, A thrusts).

## Rules and mechanics

- **Physics** (`PlayScene.ts:281-306`): thrust 150 px/s² along the module's axis; gravity
  `min(95, 52 + 5 × level)` px/s²; from level 3 a constant wind of `±min(32, 7 × (level − 2))` px/s²
  (`PlayScene.ts:111-120`). The module bounces off the side walls (×−0.4) and cannot rise above y = 90.
- **Fuel:** 1000 units, 65 a second of thrust (about 15 s full). It carries over between levels. A
  landing refuels 300 (450 for a PERFECT); after a crash the tank is topped up to at least 400. LOW
  FUEL! below 150; at 0 the engine stops.
- **Safe landing** (`PlayScene.ts:10,226-234`): both feet within a pad (8 px tolerance each side),
  vertical speed < 60 px/s, horizontal < 40 px/s, tilt < 12°. The HUD shows speeds halved (safe below
  30 and 20). A PERFECT needs vy < 25, |vx| < 12, tilt < 4°. Failure reasons: NOT A PAD, TOO FAST,
  TILTED; the body touching ground is a crash with no reason.
- **Terrain** (`PlayScene.ts:122-148`): heights every 24 px between y 720 and 1000, roughness
  `30 + min(50, 6 × level)`. Pads: levels 1–2 widths 7 / 5 / 4 cells at ×2 / ×3 / ×5; from level 3
  6 / 4 / 3 at ×2 / ×4 / ×6; from level 6 the ×6 pad is dropped. All pads shrink by
  `max(0.55, 1 − 0.06 × (level − 1))`, never under 3 cells (72 px), and the ×2 pad never under
  `MIN_SAFE_PAD` = 4 cells (96 px, `PlayScene.ts:15,130`). The feet span 70 px and get 8 px of grace a
  side, so the module's centre may land within ±21 px of a 96 px pad's centre and ±9 px of a 72 px one.
  Widths in cells: levels 1–2 ×2 7, ×3 5, ×5 4; ×2 5 at levels 3–5 and 4 from level 6 (without the
  floor it would drop to 3 from level 8); ×4 4 at level 3 and 3 from level 4; ×6 3 at levels 3–5.
- **Lives:** 3; a crash respawns at the top of the same level (`PlayScene.ts:254-271`).

## How a round ends

- **Loss:** `games/lunar-lander/PlayScene.ts:268` — `endGame({ delay: 1600 })` when the third crash takes
  the last life. No title override, so **GAME OVER / OYUN BİTTİ**; `win` false.
- **Win:** none; every landing leads to a new level, the run is endless.
- **Other:** pause menu RETRY / MENU. Running out of fuel does not end the run by itself; the module
  falls and crashes.
- **Ads:** no `ads` option in `games/lunar-lander/main.ts`.

## Progression and difficulty

Each level adds 5 to gravity (cap 95 at level 9), roughness (cap at level 9), wind (from level 3, cap 32
at level 7) and shrinks the pads; the best pad disappears at level 6. The ×4 pad reaches its 72 px floor
at level 4; the ×2 pad reaches its 96 px floor at level 6 and stays there. From level 9 the rules stop
changing: gravity 95, wind ±32, roughness 80, a 96 px ×2 pad (±21 px for the module's centre) and a
72 px ×4 pad (±9 px). A simulation of the landing (`PlayScene.ts` physics, terrain and landing rules at
60 fps) with an autopilot lands on the 96 px pad at that setting 95 % of the time when it acts every
frame, 78 % when it decides every 0.1 s on a 0.15 s old view with a 4 px aiming error, and 55 % at
0.15 s / 0.25 s / 7 px (69 %, 45 % and 29 % on a 72 px pad). The fuel economy tightens with gravity: a landing refuels 300–450, while a level
can easily burn more, so the tank slowly drains. No Easy mode, nothing carried between runs.

## Scoring and records

Landing: `50 × multiplier × (2 if PERFECT) + 25 × level` (`PlayScene.ts:239-241`). The run total is the
GHA_END score and the best; higher is better. Example: PERFECT on ×6 at level 5 = 725.

## Modes

Solo only.

## Content

Procedural terrain per level (`buildTerrain`), one module drawn with Graphics (`makeLanderTexture`),
Kenney space-shooter flame, stars and a planet.

## Session length

A landing takes 20–30 s (drop from y 196 to 720–1000 with braking) plus a 2.3 s banner. Three crashes
typically come between levels 5 and 10, so a run is 3–6 minutes; strong pilots go on into the teens,
where the fuel economy (below) ends most runs.

## Presentation

2D, retro style (genre `retro`: pixel fonts, scanlines), fixed portrait. Flame sprite and exhaust
particles, dust when thrusting near the ground, landing bursts and green flash, big explosion, shake
and red flash on a crash, a looping engine sound, a low-fuel alarm. Sounds from `oga/junkala-sfx` and
Kenney impacts. No platform character.

## Open questions and issues

1. **The fuel economy drains at full gravity.** A landing refuels 300 (450 for a PERFECT,
   `PlayScene.ts:242`) and a crash tops the tank up to 400 (`PlayScene.ts:269`), but at gravity 95 and
   wind 32 a landing costs about 390–410 fuel for the simulated autopilot (the theoretical minimum, a
   late full burn with no detours, is roughly 260–300). So the tank drains by about 50–100 a level
   from level 9 and the best simulated runs end by running dry (median level 18 for the every-frame
   autopilot, 12 for the 0.1 s one), and a level entered with 400 after a crash is landed about 70 %
   of the time by the best autopilot. Skill (PERFECT landings, short flights) moves this limit, so it
   is not a wall, but it is a design choice to look at.
