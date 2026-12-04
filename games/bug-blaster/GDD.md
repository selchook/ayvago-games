---
slug: bug-blaster
title: { en: Bug Blaster, tr: Böcek Avcısı }
engine: phaser
orientation: portrait
structure: endless
modes: [solo]
win: none
ends_when: The player loses the last life to a centipede segment, the spider or a flea.
won_flag: never
levels: endless
session: 3–8 min (a wave takes 30–60 s; three lives plus an extra life every 6,000 points)
score: 100 per head, 10 per segment, 200 per flea, 300–900 per spider, 1 per mushroom, 5 per repaired mushroom, 50 × wave per cleared wave.
issues: 1
---

# Bug Blaster — game design document

## Pitch

A Centipede-style shooter: a centipede snakes down through a mushroom field toward your bug wand.
Every hit splits it into two centipedes and leaves a mushroom behind, while a spider and fleas raid
your strip at the bottom.

## Goal

In one round: clear as many waves as possible before the three lives run out. Across rounds: beat the
best score (Normal runs only).

## Core loop

Move around the bottom strip → the wand auto-fires one bolt at a time → cut the centipede into pieces
and pick off the heads → dodge or shoot the spider and fleas → a new, longer centipede enters.

## Controls

- **Touch:** a floating joystick that appears wherever the player touches (anywhere on screen,
  `Controls({ joystick: true })`, `games/bug-blaster/PlayScene.ts:154`). No buttons: firing is
  automatic.
- **Keyboard:** arrow keys or W A S D move in all four directions; Esc or P pauses.
- **Gamepad:** house mapping (stick / d-pad move).

## Rules and mechanics

- **Field:** an 18 × 31 grid of 40 px cells on a 720×1280 portrait screen. The playfield starts at
  row 3; the player zone is rows 25–30, the bottom six rows (`PlayScene.ts:4-8`). The wand moves
  freely (560 px/s) inside the zone and is blocked by mushrooms (`PlayScene.ts:297-316, 396`).
- **Auto-fire:** one bolt on screen at a time, 0.07 s between bolts, 1700 px/s, swept in 14 px steps
  so it cannot skip a target (`PlayScene.ts:398-406, 470-512`).
- **Mushrooms:** 42 random mushrooms in the field and up to 5 in the player zone at the start (none in
  the four centre columns, `PlayScene.ts:145-149`). Each takes 4 hits and shows its damage.
- **Centipede:** steps one cell per grid tick (0.1 s at wave 1) and is drawn smoothly between ticks.
  It moves sideways until a wall or mushroom blocks it, then drops a row and reverses; at the bottom
  row it turns and climbs back up to the top of the zone, bouncing inside the zone from then on
  (`PlayScene.ts:231-252`). A hit segment becomes a mushroom and the body behind it becomes a new
  centipede with its own head (`PlayScene.ts:268-287`).
- **Length:** `min(16, 9 + wave)` segments (10 on wave 1). From wave 3, `min(4, floor((wave − 1)/2))`
  extra single heads join (`PlayScene.ts:209-215`).
- **Zone reinforcements:** while any centipede is in the player zone, a new single head crawls in
  from a side every `max(3, 7 − 0.4 × wave)` s (`PlayScene.ts:408-419`).
- **Spider:** first after 6 s, then 3–7 s after the last one leaves. It zigzags through the zone
  and the three rows above it at `120 + min(10, wave) × 12` px/s, changes vertical speed at random
  and eats mushrooms it crosses. Killed by one bolt: 900 points within 120 px of the wand, 600
  within 240 px, otherwise 300 (`PlayScene.ts:363-382, 421-439`).
- **Flea:** from wave 2, when fewer than `3 + wave` mushrooms remain in the zone, a flea may drop
  straight down at `420 + 20 × wave` px/s, planting a mushroom in 28% of the rows it passes. It takes
  two hits; the first speeds it up 1.8× (`PlayScene.ts:441-462, 493-503`).
- **Death:** touching a centipede segment (in or one row above the zone), the spider or a flea costs a
  life. All bugs are cleared, damaged mushrooms are repaired one by one (+5 each), a landing spot is
  cleared, and the wave restarts with a whole new centipede (`PlayScene.ts:318-361`).
- **Lives:** 3 in Normal, 5 in Easy; an extra life every 6,000 points (4,000 in Easy),
  `PlayScene.ts:188-197`.

## How a round ends

- **Loss:** the last life is lost → `this.endGame({ delay: 900 })`
  (`games/bug-blaster/PlayScene.ts:329`). Default title "GAME OVER" / "OYUN BİTTİ".
- **Other:** quitting from the pause menu returns to the menu without a result.
- **Win:** none. Waves continue forever; `win: true` is never passed.
- **Ads:** no `ads` block in `main.ts`: no rewarded continue, no 2× reward.

## Progression and difficulty

- A cleared wave pays 50 × wave and starts the next wave 0.6 s later in a new colour palette (six
  palettes cycle, `PlayScene.ts:20-27, 289-295`).
- Difficulty scales with `lvl = 1 + (wave − 1) × ramp`: step time `max(0.05, 0.1 − 0.006 × (lvl − 1))`
  (floor at wave ~9), length (cap 16 at wave 7), extra heads (cap 4 at wave 9), spider speed (cap at
  wave 10), flea speed and threshold (uncapped), zone reinforcement interval (floor 3 s at wave 10).
- **Easy / Normal** (`difficulty: true`): Easy has 5 lives, an extra life every 4,000, a 30% slower
  step, 25% slower spider and flea, and a ramp at half pace (`PlayScene.ts:15-18`).
- Nothing persists between runs except the best score.

## Scoring and records

Head 100, segment 10, flea 200, spider 300 / 600 / 900 by distance, mushroom destroyed by the player 1,
repaired mushroom after a death 5, wave clear 50 × wave. The running score is the round score sent in
GHA_END; higher is better; Easy runs do not set the best.

## Modes

Solo only, Easy / Normal.

## Content

No handcrafted levels: a random mushroom field per run that the centipede, fleas and spider keep
changing. All sprites (segments, mushrooms in four damage states, spider, flea, wand, bolt) are drawn
in code by `makeTextures` (`PlayScene.ts:33-104`).

## Session length

A wave takes roughly 30–60 s; an average player reaches wave 4–8 and earns one or two extra lives, so a
round lasts about 3–8 minutes.

## Presentation

2D, retro style (pixel fonts, CRT overlay), all art generated in code on a dark grid, six neon
palettes. Juice: bursts on every hit, shake on head kills and deaths, red flash on death, an
ascending repair chime. Sounds from `oga/junkala-sfx` (lasers, hits, impacts, alien screams, fanfare,
power-up). No platform character.

## Open questions and issues

1. **Credits name the wrong source.** `game.json` credits "Audio: Kenney (CC0)", but every sound in
   `main.ts` comes from `oga/junkala-sfx` (Juhani Junkala) and there is no Kenney art
   (`games/bug-blaster/game.json:10`, `games/bug-blaster/main.ts:14-31`).
