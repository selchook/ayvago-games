---
slug: platform-hopper
title: { en: Platform Hopper, tr: Platform Zıpzıp }
engine: phaser
orientation: landscape
structure: levels
modes: [solo]
win: Clear all 10 levels (collect every gem, then touch the flag) before losing the third life.
ends_when: Level 10's flag is reached (win), or the third life is lost to a hazard, an enemy or a fall (loss).
won_flag: sometimes
levels: 10
session: 4–8 min (10 single-screen levels of 20–40 s plus banners; failed runs end sooner)
score: 100 per gem, 100 × stomp chain per stomp, 300 + 10 per second under 60 s per level, 1000 per life left at the end.
issues: 0
---

# Platform Hopper — game design document

## Pitch

A compact single-screen platformer of ten handmade levels, played by the character you picked on
ayvago.com: grab every gem, then touch the flag; stomp slimes, snails, flies and bees, dodge saws,
spikes and lava.

## Goal

Clear all ten levels with three lives for the whole game. Over many rounds: finish faster and with
more lives left for a higher best score.

## Core loop

1. Level banner (LEVEL n/10, "Collect every gem, then run to the flag!"); control returns after 0.7 s.
2. Run and jump across ledges collecting gems, stomping enemies.
3. Last gem raises the flag ("FLAG IS UP!").
4. Touch the flag: LEVEL CLEAR!, time bonus, next level after 1.7 s.

## Controls

- **Touch:** `Controls` with a floating stick on the left half (analog: a small push walks, a full
  push runs) and an A button on the right (house jump icon) to jump; hold for height.
- **Keyboard:** ← → / A D run; Space, Z, Enter, ↑ or W jump (held jump = higher). Esc or P pauses.
- **Gamepad:** house mapping (stick / D-pad run, A jumps).
- Pushing the stick up does not jump.

## Rules and mechanics

- **Physics** (`PlayScene.ts:7`): run speed 300 px/s with 2400 px/s² acceleration (70 % in the air),
  gravity 1800, jump −800 px/s, cut to −320 when jump is released early, spring −1290 (not cut),
  0.1 s coyote time, 0.13 s jump buffer.
- **Tiles:** 20 × 11 grid of 64 px tiles (`levels.ts`): ground, one-way platforms (jump through
  from below), spikes, lava, springs, gems, flag, start, and a 3-tile moving platform that slides 8
  tiles right and back at 110 px/s.
- **Enemies** (`spawnEnemy()`, `PlayScene.ts:218`):
  - slime (70 px/s) and snail (40 px/s) walk and turn at walls and ledges;
  - saw (140 px/s) patrols the same way, spins and cannot be stomped;
  - fly (120 px/s) flies ±4 tiles horizontally with a bob;
  - bee hovers up and down about 1.6 tiles.
- **Stomp:** landing on an enemy (falling > 50 px/s, feet within 22 px of its top) kills it and
  bounces the hero (−720 with jump held, −480 without); stomps chain until the hero touches the
  ground. Any other enemy contact kills the hero.
- **Death:** spikes, lava, a saw, a side hit, or falling below the screen. One life lost; the level
  reloads with all gems and enemies back (score already earned is kept).
- **Lives:** 3 for the whole game, never restored.
- **Flag:** only counts once every gem of the level is taken.

## How a round ends

- **Win:** the flag of level 10 is touched → `winLevel()` adds `lives × 1000` and calls
  `endGame({ win: true, delay: 300 })` at `games/platform-hopper/PlayScene.ts:314`. The result screen
  shows **YOU WIN!** / **KAZANDIN!**. Reachable: every level is clearable; the player must clear all
  ten levels while losing at most two lives.
- **Loss:** the third life is lost → `die()` calls `endGame({ delay: 0 })` at
  `games/platform-hopper/PlayScene.ts:292` after the 1.3 s fall animation. No title: **GAME OVER** /
  **OYUN BİTTİ**.
- **Other:** Retry / Menu from the pause overlay abandon the run without GHA_END. No time limit.
- **Ads:** `main.ts` has no `ads` block: no continue, no 2× reward.

## Progression and difficulty

Ten handmade levels, each introducing one idea (`levels.ts`): 1 first steps (no enemies), 2 spike
pits, 3 climb (jump-through platforms, a fly), 4 spring, 5 lava, 6 saw mill, 7 bee tower, 8 moving
platform over a 13-tile lava pit, 9 snail castle, 10 the gauntlet (spikes, lava, slime, saw, fly,
bee). The background changes every 3 levels (grass, land, shroom, desert). Nothing is saved between
runs except the best score; there is no Easy / Normal switch and no level select.

## Scoring and records

- Gem 100; stomp `100 × chain` (100, 200, 300 … in one airborne chain).
- Level clear `300 + 10 × max(0, round(60 − seconds on the level))` (`PlayScene.ts:302`).
- End bonus `1000 × lives left` on finishing level 10 (`PlayScene.ts:313`).
- The total is the GHA_END score and the best; higher is better. A won run always outscores a lost
  run that reached the same level, because of the end bonus.

## Modes

Solo only.

## Content

10 handcrafted ASCII levels in `games/platform-hopper/levels.ts` (20 × 11 tiles each), 2–4 gems per
level, Kenney Platformer art.

## Session length

About 4–8 minutes for a full run: each level takes 15–40 s plus about 3.4 s of banners, plus 1.3 s
per death. A failed run usually ends between levels 6 and 10, after 2–5 minutes.

## Presentation

2D modern style with Kenney Platformer Pack tiles, items, enemies and backgrounds. The hero is the
player's platform character (`loadCharacter`, poses stand / walk1 / walk2 / jump / hit), sized and
boxed like the original alien (`hero.ts`). Juice: dust bursts on jump and landing, gem bursts with a
rising pitch, flag pop, stomp shake and squash, red flash and fall-off spin on death, confetti and a
jingle on level clear. Sounds from `oga/junkala-sfx` and a Kenney jingle. Fixed landscape.

## Open questions and issues

None found. (The fly's animation and stomp textures in `main.ts:31` look swapped by name —
`e-fly-2` loads `fly_dead.png`, `e-fly-dead` loads `fly_move.png` — but the Kenney files themselves are
mislabelled: `fly_move.png` is the one with the X eye, so the game shows the right images.)
