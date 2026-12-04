---
slug: city-defender
title: { en: City Defender, tr: Şehir Savunması }
engine: phaser
orientation: portrait
structure: endless
modes: [solo]
win: none
ends_when: The last of the six cities is destroyed.
won_flag: never
levels: endless
session: 4–10 min (a wave lasts 30–60 s plus a ~4 s tally; most players lose their cities between waves 6 and 12)
score: Missiles destroyed (25 × wave multiplier × chain step), plus 5 per unused interceptor and 100 per standing city at each wave's tally.
issues: 1
---

# City Defender — game design document

## Pitch

Missile Command: enemy warheads streak down toward six cities, and you pick points in the sky where
your interceptors burst into fireballs. Catch several trails in one blast and set off chain
explosions.

## Goal

In one round: keep at least one city standing for as many waves as possible. Across rounds: beat the
best score (Normal runs only).

## Core loop

Watch the incoming trails → tap a point ahead of them → the nearest base launches an interceptor that
explodes there → fireballs and chains clear the sky → the wave's tally pays for spare ammo and cities
→ bases reload for the next, bigger wave.

## Controls

- **Touch / mouse:** tap or click anywhere in the sky; the interceptor explodes at that point. Taps
  below the city line aim 90 px above the ground. The mouse crosshair follows the pointer
  (`games/city-defender/PlayScene.ts:96-101`). No on-screen buttons.
- **Keyboard:** arrows or W A S D move the crosshair at 720 px/s; Space / Z / Enter (A) or
  X / Shift (B) fire at it (`PlayScene.ts:269-273`). Esc or P pauses.
- **Gamepad:** stick moves the crosshair, A or B fires.

## Rules and mechanics

- **Ground:** y 1150 on the 720×1280 portrait screen. Three launch bases at x 70, 360, 650 and six
  cities at x 150–570 (`PlayScene.ts:9-11`).
- **Bases:** 10 interceptors each per wave (14 in Easy), shown under each base and turning LOW at 3
  and OUT at 0. The base nearest to the target fires; the centre base's interceptors fly at
  1150 px/s, the outer ones at 820 px/s (`PlayScene.ts:150-166`). A hit base is out (ammo 0) for the
  rest of the wave; all bases are rebuilt and reloaded at the start of the next wave
  (`PlayScene.ts:136-139`).
- **Blasts:** a player fireball grows to radius 78 (92 in Easy) in 0.32 s, holds 0.25 s and fades
  over 0.45 s. Any missile inside is destroyed and spawns its own 44 px fireball one chain step
  higher, so chains cascade (`PlayScene.ts:168-173, 312-333`). Three kills by one fireball show
  "COMBO!".
- **Enemy missiles:** each wave sends `min(34, 8 + round(3 × wave))` missiles (11 on wave 1) in salvos
  of 1 to `min(4, 1 + floor(wave/2))`, every `max(0.9, 3.2 − 0.18 × wave) × (0.6–1.2)` s
  (`PlayScene.ts:142, 277-285`). Speed is `min(240, 66 + 13 × wave)` px/s ±15% (×0.7 in Easy). 72% of
  missiles aim at a city, the rest at any living site (`PlayScene.ts:176-182`).
- **Splitting:** from wave 3, a missile has a `min(35%, 8% + 3% × wave)` chance to split at a random
  height between y 300 and 650, adding two more warheads (three in all) (`PlayScene.ts:190, 303-307`).
- **Impact:** a missile reaching the ground blasts a small enemy fireball (it does not destroy other
  missiles) and ruins its target city or base (`PlayScene.ts:200-218`). A low-health alarm plays when
  one city is left.
- **Bonus cities:** one every 10,000 points (6,000 in Easy; Easy also starts with one spare). At the
  end of a wave's tally one ruin is rebuilt; extra bonus cities are banked (`PlayScene.ts:246-258`).

## How a round ends

- **Loss:** the last city is ruined → `this.endGame({ title: t('fallen'), delay: 1500 })`
  (`games/city-defender/PlayScene.ts:216`). Title "CITIES FALLEN" / "ŞEHİRLER DÜŞTÜ". Losing all
  bases does not end the round; the wave plays out with no ammo.
- **Other:** quitting from the pause menu returns to the menu without a result.
- **Win:** none. Waves continue forever; `win: true` is never passed.
- **Ads:** no `ads` block in `main.ts`: no rewarded continue, no 2× reward.

## Progression and difficulty

- A wave ends when every missile, interceptor and fireball is gone; the tally then counts leftover
  interceptors and standing cities, and the next wave starts about 2–4 s later (`PlayScene.ts:221-260,
  338`).
- The score multiplier is `min(6, 1 + floor((wave − 1)/2))`: x1 on waves 1–2, x2 on 3–4 ... x6 from
  wave 11 (`PlayScene.ts:105`), shown in the HUD's right chip.
- Difficulty scales with `lvl = 1 + (wave − 1) × ramp`: missile count (cap 34 at wave 9), salvo size
  (cap 4 at wave 6), salvo interval (floor at wave 13), speed (cap at wave 14), split chance (cap 35% at
  wave 9). Cities are never rebuilt for free, so damage accumulates.
- **Easy / Normal** (`difficulty: true`): Easy has 14 interceptors per base, radius 92 fireballs,
  missiles 30% slower, a ramp at half pace, one spare city from the start and a bonus city every 6,000
  points (`PlayScene.ts:18-21`).

## Scoring and records

- Destroyed missile: 25 × multiplier × (1 + chain step) (`PlayScene.ts:323`).
- Tally: 5 × multiplier per unused interceptor, 100 × multiplier per standing city
  (`PlayScene.ts:231, 240`).
- The running score is sent in GHA_END; higher is better; Easy runs do not set the best.

## Modes

Solo only, Easy / Normal.

## Content

One fixed ground layout (6 cities, 3 bases); waves are generated from the formulas above. Cities,
ruins and hills are drawn in code (`makeTextures`, `PlayScene.ts:25-45`).

## Session length

Wave 1 has 11 slow missiles and takes under a minute; by wave 9 a wave is 34+ fast missiles against 30
interceptors. An average player loses the last city between waves 6 and 12, about 4–10 minutes.

## Presentation

2D, retro style. Night-sky gradient with twinkling stars, Kenney `space-shooter` turrets, guns, laser
markers and warheads, a Kenney `shooting-gallery` crosshair, flickering multicolour fireballs, red
trails. Juice: shakes on impacts, red flash when a site falls, bursts, a coin-counting tally. Sounds
from `oga/junkala-sfx`. No platform character.

## Open questions and issues

1. **Credits name the wrong audio source.** `game.json` credits "Art & audio: Kenney (CC0)", but every
   sound in `main.ts` is from `oga/junkala-sfx` (Juhani Junkala)
   (`games/city-defender/game.json:10`, `games/city-defender/main.ts:21-37`).
