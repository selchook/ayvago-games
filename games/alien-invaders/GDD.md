---
slug: alien-invaders
title: { en: Alien Invaders, tr: Uzaylı İstilası }
engine: phaser
orientation: portrait
structure: endless
modes: [solo]
win: none
ends_when: The player loses the last life to bombs, or any alien marches down to the ship's line (instant loss).
won_flag: never
levels: endless
session: 3–8 min (a 40-alien fleet takes about 1–2 min to clear; most players lose three lives within 3–5 fleets)
score: Alien kills by row (10/20/30) times a level multiplier, plus 250 × level per cleared fleet, 5 per downed bomb and 50–300 per UFO.
issues: 2
---

# Alien Invaders — game design document

## Pitch

A classic Space Invaders fixed shooter: a 40-alien fleet marches side to side and steps down toward
your ship while dropping bombs. Hide behind crumbling bunkers, shoot the fleet before it lands, and
snipe the mystery UFO for a bonus.

## Goal

In one round: clear as many fleets (levels) as possible before losing three lives or being invaded.
Across rounds: beat the best score (Normal runs only; Easy runs are practice and do not count).

## Core loop

Slide under the fleet → fire one laser → duck under a bunker while bombs fall → clear the fleet →
a new, faster fleet appears with fresh bunkers.

## Controls

- **Touch:** a floating joystick anywhere on the left half (push further to move faster) and the
  `A` fire button on the right (`Controls` with `joystick: true, buttons: ['A']`,
  `games/alien-invaders/PlayScene.ts:81`).
- **Keyboard:** ← → or A / D move, Space / Z / Enter fire, Esc or P pauses.
- **Gamepad:** house mapping (stick / d-pad move, A fires, Start pauses).

## Rules and mechanics

- **Field:** a portrait 720×1280 screen. Ship line at y 1110, bunkers at y 950, ground at y 1165
  (`PlayScene.ts:16`).
- **Ship:** moves at up to 480 px/s scaled by the stick or key axis (`PlayScene.ts:326`), clamped
  40 px from the edges. Only **one player shot** can be on screen at once, with a 0.12 s cooldown;
  the laser flies at 1050 px/s (`PlayScene.ts:200-206`).
- **Fleet:** 5 rows × 8 columns (`COLS = 8, ROWS = 5`), spaced 72 × 62 px. Top row is worth 30,
  the middle two 20, the bottom two 10 (`ROW_PTS`, `PlayScene.ts:13`). The fleet steps
  12 + min(6, level) px sideways per march step and drops 28 px and reverses when its outermost
  living alien would pass a wall (`PlayScene.ts:271-280`). Step interval is
  `(0.035 + 0.6 × alive/40) × speedUp × tune.march`, so a nearly empty fleet steps almost every
  frame; `speedUp = 1 − min(0.45, (level − 1) × 0.07)` (`PlayScene.ts:340-341`). The march plays a
  four-note descending tone.
- **Bombs:** dropped by the bottom-most alien of a random column every
  `max(0.3, 1.25 − level × 0.1) × (0.6–1.4)` s (`PlayScene.ts:346`). With probability
  `min(0.6, 0.15 + level × 0.07)` the shooter is the column nearest the player (aimed fire,
  `PlayScene.ts:308`). Bomb speed is `(330 + min(10, level) × 25)` px/s (`PlayScene.ts:312`).
  A player shot can destroy a bomb for 5 points.
- **Bunkers:** 4 bunkers of 15 × 10 cells (8 px cells) with an arch cut out. Shots erode a radius 1,
  bombs a radius 2 (70% chance per neighbour cell). Aliens that march into the bunker band chew out
  every cell they overlap (`PlayScene.ts:285-294`). Bunkers are rebuilt every level.
- **Mystery UFO:** appears every 15–25 s (first after 14–20 s) while at least 6 aliens are alive,
  crosses at y 135 at `170 + level × 10` px/s with a warbling alarm loop; a hit pays a random
  50, 100, 150 or 300 (`PlayScene.ts:370-380, 408-416`).
- **Getting hit:** a bomb on the ship costs one life, clears all bombs, freezes the fleet for 1.4 s,
  respawns the ship in the centre after 1.3 s with 1.5 s of blinking invulnerability
  (`PlayScene.ts:235-256`). A low-health alarm plays when one life remains.
- **Lives:** 3 in Normal, 5 in Easy (`TUNING`, `PlayScene.ts:23-26`).

## How a round ends

- **Loss, out of lives:** the last life is lost to a bomb → `this.endGame({ delay: 1200 })`
  (`games/alien-invaders/PlayScene.ts:243`). No `win`, no title: the result screen shows the
  default "GAME OVER" / "OYUN BİTTİ".
- **Loss, invaded:** any living alien's bottom reaches the ship line (`a.img.y + 20 >= PLAYER_Y − 24`)
  → `this.endGame({ title: t('invaded'), delay: 1200 })` (`games/alien-invaders/PlayScene.ts:268`,
  called from `:295`). Title "INVADED!" / "İSTİLA EDİLDİ!". Ends the run regardless of remaining lives.
- **Other:** quitting from the pause menu returns to the menu without a result.
- **Win:** none. The game is endless; `win: true` is never passed. Levels repeat forever.
- **Ads:** the definition has no `ads` block, so no rewarded continue and no 2× reward.

## Progression and difficulty

- Each cleared fleet starts the next level after 2.2 s with new bunkers and the fleet spawning
  28 px lower per level, capped at 6 steps (`PlayScene.ts:100`).
- The "difficulty level" `lvl = 1 + (level − 1) × ramp` drives march step size (cap at lvl 6),
  march speed-up (cap at lvl ≈ 7.4), bomb rate (floor 0.3 s at lvl ≈ 9.5), aimed-bomb chance
  (cap 60% at lvl 6.4), bomb speed (cap at lvl 10) and UFO speed (uncapped). So Normal stops
  getting harder at about level 10.
- **Easy / Normal** toggle on the menu (`difficulty: true` in `main.ts`). Easy: 5 lives,
  march 25% slower, bombs 40% rarer and 25% slower, ramp at half pace, and +1 life after every
  second cleared level up to 6 (`PlayScene.ts:225-229`).
- Nothing carries over between runs except the best score.

## Scoring and records

- Alien: row points × `1 + floor((level − 1) / 3)` (×1 on levels 1–3, ×2 on 4–6, ×3 on 7–9 ...,
  `PlayScene.ts:210`).
- Level clear: 250 × level (`PlayScene.ts:221`).
- Downed bomb: 5. Mystery UFO: 50 / 100 / 150 / 300.
- The running score is the round score sent in GHA_END; higher is better. Easy runs do not set the
  best and are reported as Easy.

## Modes

Solo only, with Easy / Normal. No online or versus mode.

## Content

One fleet layout repeated every level (5 × 8, three alien types, two animation frames each) and one
bunker shape. No handcrafted levels; the level number only changes speed, spawn height and the
score multiplier.

## Session length

The first fleet starts with a 0.6 s+ step interval and takes roughly 1–2 minutes to clear. With three
lives and aimed bombs ramping up, an average player lasts about 3–5 fleets: 3–8 minutes.

## Presentation

2D, retro style (the "retro" genre: pixel fonts and CRT overlay). Kenney `space-shooter` ship,
lasers, enemies and star field, Kenney `alien-ufo` for the mystery ship; a `BankedShip` that tilts
with engine flames and a trail. Juice: particle bursts on every kill and bunker chip, screen shake
and red flash on hits, level banners. Sounds are Juhani Junkala's `oga/junkala-sfx` (lasers,
explosions, coins, fanfare, alarms) plus a Kenney `sfx-digital` tone for the march. Does not use the
player's platform character.

## Open questions and issues

1. **Difficulty plateau.** Every difficulty knob except UFO speed is capped by level ~10 in Normal
   (`PlayScene.ts:276, 308, 312, 340, 346`), while the score multiplier keeps growing
   (`PlayScene.ts:210`). A skilled player can farm high levels at constant difficulty; worth a look
   if leaderboard scores run away.
2. **Credits omit the OGA sounds.** `game.json` credits only "Art & audio: Kenney (CC0)", but every
   sound except the march tone comes from `oga/junkala-sfx` (Juhani Junkala)
   (`games/alien-invaders/game.json:10`, `games/alien-invaders/main.ts:25-40`).
