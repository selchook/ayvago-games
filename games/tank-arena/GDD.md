---
slug: tank-arena
title: { en: Tank Arena, tr: Tank Arenası }
engine: phaser
orientation: landscape
structure: endless
modes: [solo]
win: none
ends_when: The player's tank loses its last life (3 on Normal, 5 on Easy).
won_flag: never
levels: endless
session: 4–8 min (waves of 3, 4, 6, 7, 8, 10 … tanks; most runs end between waves 5 and 9)
score: Tank kills (100–350), crates 25, barrels 40, power-ups 30, plus 200 × wave (+500 if perfect) per cleared wave.
issues: 1
---

# Tank Arena — game design document

## Pitch

A single-screen, top-down tank battle: drive the blue tank around sandbags and crates while your
turret locks onto the nearest enemy, survive endless waves, and set off barrels for chain reactions.

## Goal

Survive as many waves as possible and score high. Over many rounds: beat the best score (Normal
runs only; Easy runs are practice).

## Core loop

1. A wave banner; enemy tanks roll in from the edges.
2. Drive for cover and a clear line of fire; the turret tracks the nearest enemy; fire.
3. Shoot crates and barrels for points and power-ups.
4. Clear the wave for a bonus (PERFECT! without damage), 2.2 s pause, next wave.

## Controls

- **Touch:** a floating joystick on the left half; an on-screen `A` button fires; a tap on the right
  half aims at that spot and fires (`PlayScene.ts:79-88`).
- **Keyboard:** arrows / WASD drive; hold Space, Z or Enter to fire at the locked target. Esc / P pause.
- **Mouse:** click to aim and fire; holding the button makes the turret follow the pointer and fire
  continuously (`PlayScene.ts:412-415`).
- **Gamepad:** house mapping (left stick drives, A fires).

## Rules and mechanics

- **Arena:** 1280×720, a 16 × 9 grid of 80 px cells. One of three symmetric sandbag layouts, up to
  three trees (both indestructible), and `10 + min(8, wave)` crates and barrels refilled at the start
  of every wave, kept off the border lanes and the player's start (`PlayScene.ts:116-155`).
  A crate takes 2 hits; a barrel (25% of the fill) explodes, breaking crates and barrels within
  130 px, dealing 2 damage to tanks within 130 px and hurting the player within 110 px
  (`PlayScene.ts:250-260`).
- **Player tank:** speed 230 px/s, a shot every 0.4 s at 720 px/s (`PlayScene.ts:75`). The turret
  turns towards the nearest enemy at 6 rad/s (`PlayScene.ts:416-418`).
- **Enemies** (`PlayScene.ts:8-13`):

  | kind | hp | speed | fire every | shell speed | points | from wave |
  |---|---|---|---|---|---|---|
  | green | 1 | 85 | 2.8 s | 360 | 100 | 1 |
  | beige | 1 | 150 | 1.9 s | 400 | 150 | 2 |
  | red | 2 | 110 | 1.4 s | 430 | 200 | 3 |
  | black | 4 | 70 | 1.7 s | 460 | 350 | 5 |

  Each picks a goal (55–85% of the time a point 140–280 px around the player, otherwise a random
  spot) every 1.5–3 s, and fires only when its gun points within 0.25 rad of the player and the player
  is within 650 px (`PlayScene.ts:428-451`). Per wave level they get up to +50% speed, faster gun
  turning (1.5 → 3 rad/s) and up to +60% fire rate. From wave 8 red and black become more common.
- **Waves:** `round(2 + lvl + floor(lvl / 3))` tanks (3, 4, 6, 7, 8, 10, …), at most `4 + floor(lvl / 2)`
  on the field, one every `max(0.6, 1.6 - 0.08 lvl)` s from six edge spawn points at least 300 px from
  the player (`PlayScene.ts:355-365`, `458-464`).
- **Power-ups:** dropped by 14% of wrecks and 28% of broken crates; they vanish after about 9 s
  (`PlayScene.ts:295-302`). RAPID FIRE (a shot every 0.16 s, 8 s), TRIPLE SHOT (±0.22 rad, 8 s),
  SHIELD (stops one hit within 8 s), REPAIR (+1 life, up to 5) (`PlayScene.ts:304-317`).
- **Damage:** a hit costs one life, then 1.6 s of invulnerability (`PlayScene.ts:319-336`).

## How a round ends

- **Loss:** the last life is lost (enemy shell or barrel blast); the tank explodes and the round ends
  with the default title "GAME OVER" / "OYUN BİTTİ", no `win` flag
  (`games/tank-arena/PlayScene.ts:334`; the override at `PlayScene.ts:338-341` only clears banners).
- **Win:** none. The waves are endless.
- **Other:** quitting from the pause menu.
- **Ads:** no `ads` block in `main.ts`; no continue, no score doubling.

## Progression and difficulty

Difficulty follows `lvl = 1 + (wave - 1) × ramp` (`PlayScene.ts:169-171`): bigger waves, more tanks
at once, faster spawns, tougher kinds, faster and more accurate enemies, more crates. The menu offers
Easy / Normal (`difficulty: true`, `main.ts`): Easy has 5 lives (up to 6), enemies at 80% speed,
70% gun turning, 60% fire rate and a wider spread (±0.15 rad instead of ±0.06), the ramp at half
speed and more drops (25% / 40%) (`PlayScene.ts:28-31`). Nothing carries over between runs.

## Scoring and records

Kills 100 / 150 / 200 / 350; crate 25, barrel 40 (only when the player's shell started it); power-up
30; wave clear `200 × wave`, +500 without damage (PERFECT!) (`PlayScene.ts:468`). The final score is
sent in GHA_END with the difficulty; the stored best and the leaderboard count Normal runs only.
Higher is better.

## Modes

Solo only, Easy or Normal.

## Content

One arena with three wall layouts and random crate placement; four enemy types; four power-ups.

## Session length

A wave takes 30–60 s; on Normal most players fall between waves 5 and 9 (black heavies, 8–14 tanks
per wave), about 4–8 minutes. Easy runs last much longer.

## Presentation

2D, retro style (genre `retro`), landscape. Kenney Tanks pack (tanks, barrels, shells, sand, sandbags,
trees, smoke), a Kenney Sokoban crate and Space Shooter power-ups and shield. Track marks, muzzle
smoke, barrel recoil, explosions with smoke puffs, hit flashes, shake, wave banners. Junkala SFX.
Core music. No platform character.

## Open questions and issues

1. A tank whose spawn finds no free spawn point is lost from the wave: `toSpawn` is decremented
   before `spawnEnemy()` (`games/tank-arena/PlayScene.ts:462-463`), which then returns without
   spawning when every spot is within 300 px of the player or blocked (`PlayScene.ts:183`). Waves can
   end up smaller than the guide's counts.
