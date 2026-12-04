---
slug: sky-road
title: { en: Sky Road, tr: Gök Yolu }
engine: phaser-3d
orientation: adaptive
structure: endless
modes: [solo]
win: none
ends_when: The car loses its last of three hearts (a crate, spikes or a fall off the road).
won_flag: never
levels: endless (a new level every 250 m)
session: 1–3 min (speed rises from 11 to 26 m/s over the first 825 m)
score: One point per row of blocks passed (1.6 m) plus 10 per coin.
issues: 1
---

# Sky Road — game design document

## Pitch

A 3D endless drive on a three-lane road of floating blocks above the clouds: steer around crates and
spikes, jump gaps and missing lanes, grab coins, while the car keeps speeding up.

## Goal

Drive as far as possible and collect coins before the third heart is gone. Over many rounds: beat
the best score.

## Core loop

1. The car drives forward on its own.
2. Steer freely across the three lanes (not lane-locked) to dodge obstacles and stay on blocks.
3. Jump gaps and obstacles; land on a block.
4. Collect coins (and hearts when one is missing); every 250 m a SPEED UP! sign.

## Controls

- **Touch:** the shared `@core` car steering chosen on the menu (`menuOption: steeringOption`):
  ARROWS, WHEEL or TILT (full lock at 26° tilt) under the left thumb, and a round blue JUMP button
  with the house jump icon under the right thumb (`PlayScene.ts:121-131`).
- **Keyboard:** ← → / A D steer; Space, ↑, W, Z or Enter jump. Esc / P pause. The keys are shown along
  the bottom on the first drive and in the pause strip (`keyHelp`, `main.ts:12-16`;
  `showKeyHelp`, `PlayScene.ts:148`).
- **Gamepad:** house mapping (stick steers, A jumps).

## Rules and mechanics

- **Road:** three lanes of 1.6 m blocks along −z; 46 rows are built ahead, 6 kept behind
  (`PlayScene.ts:6-9`).
- **Car:** speed `11 + min(15, distance / 55)` m/s (`PlayScene.ts:322`). Sideways speed at full lock
  7.2 m/s at top speed, 85% of that at the start; the car may drift up to 1.98 m from the centre
  (`PlayScene.ts:10`, `20-21`, `333-336`). Jump: 8.2 m/s up, gravity 26 m/s², about 0.63 s in the air
  (`PlayScene.ts:11-12`). The car only falls once none of its four corners is over a block
  (`PlayScene.ts:298-301`).
- **Track chunks** (`PlayScene.ts:160-206`), with difficulty `d = min(1, distance / 900)`:
  - 22%: a straight of 5–8 rows with a coin line; if a heart is missing, 18% of these end in a heart;
  - 23%: missing lanes for 4 to `6 + 4d` rows: one lane kept, or two (`two` chance `0.3 + 0.4 d`
    keeps only one), coins on the kept lane;
  - 30%: 7–11 rows of crates (60%) and spikes, every third row (every second when d > 0.5), two in a
    row with chance `0.25 + 0.45 d`, always one free lane with a coin in it;
  - 25%: a full-width gap of 2 to `2 + 2d` rows, capped at the jump length at the current speed minus
    two rows, with coins along the jump arc.
- **Hazards:** a crate (height 0.8) or spikes (0.3) hit below their height costs a heart, the obstacle
  shatters and the car blinks for 1.6 s (`PlayScene.ts:382-399`, `417-442`). Falling 6 m below the
  road costs a heart; after 0.6 s the car drops back in over the next solid, obstacle-free pair of
  rows with 1.6 s of invulnerability (`PlayScene.ts:444-465`).
- **Hearts:** start with 3, at most 3; a heart pickup gives one back (`PlayScene.ts:13`, `405-410`).

## How a round ends

- **Loss:** the third heart is lost (crash or fall); the car freezes and the round ends with the
  default "GAME OVER" / "OYUN BİTTİ", no `win` flag (`games/sky-road/PlayScene.ts:433`).
- **Win:** none. This is the only `endGame` call; the road is endless.
- **Other:** quitting from the pause menu.
- **Ads:** no `ads` block in `main.ts`; no continue, no score doubling.

## Progression and difficulty

Speed climbs from 11 to 26 m/s over the first 825 m and the camera's field of view widens with it;
the track difficulty `d` rises over the first 900 m (longer lane drops, more single-lane stretches,
denser and doubled obstacles, wider gaps). The level counter goes up every 250 m with a SPEED UP!
callout (`PlayScene.ts:320-330`). No Easy / Normal option; nothing carries over between runs.

## Scoring and records

`score = floor(distance / 1.6) + 10 × coins`, set every frame (`PlayScene.ts:374`); hearts give no
points. The final score is sent in GHA_END and kept as the best; higher is better.

## Modes

Solo only.

## Content

One endless, procedurally planned road built from four chunk types; scenery islands with trees or
rocks every 9 rows and 26 recycled clouds.

## Session length

At 11–26 m/s the car passes 825 m in under a minute; most runs end within 1–3 minutes, typically
between 500 m and 1500 m, from falls at single-lane stretches and gaps at top speed.

## Presentation

3D through `@core/three` (World3D with fog and shadows), adaptive: portrait on phones, landscape on
desktops and tablets, with a closer chase camera in landscape (`CAM_LAND`, `PlayScene.ts:34-36`).
Kenney Car Kit (race car) and Platformer Kit (blocks, coins, crates, spikes, hearts, trees, rocks).
A themed menu (`menuTheme: SKY_THEME`, `theme.ts`: Racing Sans One, road signs, clouds, a winged car
emblem) and callouts painted in the same face (`callouts.ts`). Squash on landing, shards on crashes,
flash and shake. Junkala SFX. Core music. No platform character (a car).

## Open questions and issues

1. The SPEED UP! callout fires every 250 m forever (`games/sky-road/PlayScene.ts:323-330`), but the
   speed stops rising at 825 m (`min(15, dist / 55)`, `games/sky-road/PlayScene.ts:322`) and the
   track difficulty at 900 m, so from the 1000 m sign on nothing speeds up.
