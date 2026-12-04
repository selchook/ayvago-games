---
slug: bomb-maze
title: { en: Bomb Maze, tr: Bomba Labirenti }
engine: phaser
orientation: portrait
structure: levels
modes: [solo]
win: none
ends_when: The player loses the last of three lives to a blast (their own or a bot's).
won_flag: never
levels: endless
session: 4–8 min (three lives, about 1–2 min per level, most runs end on level 3–5)
score: 10 per crate and 25 per power-up, 200 × level per bot caught in the player's fire, 500 × level per cleared level.
issues: 1
---

# Bomb Maze — game design document

## Pitch

A Bomberman-style maze duel: walk a grid of pillars and crates, drop bombs that blast in a cross,
grow your bomb count, range and speed from the crates, and blow up the computer bombers hunting
you. Every level sends one more, smarter bot.

## Goal

Clear each level by eliminating every bot, and go as many levels deep as possible on three lives.
Over many rounds: a higher best score.

## Core loop

1. Walk the corridors and drop a bomb next to crates or in a bot's line.
2. Step around a corner before the 2.3 s fuse runs out.
3. Collect the power-ups the broken crates leave.
4. When the last bot is gone, bank the level bonus and start a fresh, denser maze with more bots.

## Controls

- **Touch:** the house floating stick on the left half walks (via `StickDir`, with dead zone and axis
  lock); the round red **A** button on the right drops a bomb. A "BOMB" text label sits beside it
  and a "Touch and drag: walk" hint near the stick (`PlayScene.ts:96-100`).
- **Keyboard:** arrow keys or W A S D walk; Space, Z or Enter drops a bomb; Esc or P pauses.
- **Gamepad:** the house mapping (stick / d-pad walk, A bombs, Start pauses).

## Rules and mechanics

- **Arena:** 13 × 15 cells of 52 px (`PlayScene.ts:6-7`, `art.ts:3`). The border and every
  even/even cell are indestructible pillars. Other cells are crates with probability
  `min(0.78, 0.6 + 0.03 × level)` (`PlayScene.ts:129`), except the spawn cells and their four
  neighbours.
- **Player:** starts at cell (1,1) as the character chosen on ayvago.com. Grid movement, can reverse
  mid-step. Starts with 1 bomb, range 2 and speed 3.6 cells/s (`PlayScene.ts:70-72`).
  1.5 s invulnerability at level start, 2.5 s after a respawn.
- **Bombs:** fuse 2.3 s, flame lasts 0.5 s (`PlayScene.ts:10-11`). The blast runs in four directions
  up to the range, stopped by pillars, by the first crate (which breaks) and by another bomb (which
  detonates at once: chain reaction). Bombs block movement for everyone. A blast also destroys any
  power-up lying in its path. The last 0.7 s the bomb flashes red.
- **Power-ups:** each broken crate drops one with chance 0.32, weighted range 2 : bomb 2 : speed 1
  (`PlayScene.ts:360-361`). RANGE+ (+1, max 7), BOMB+ (+1, max 6), SPEED+ (+0.5 cells/s, max 6.1)
  (`PlayScene.ts:256-258`). They persist for the whole run, also across lost lives and levels.
- **Bots:** the other platform characters, one per spawn corner/side. Count `min(6, 1 + level)`.
  Per level: speed `min(4.6, 2.5 + 0.25 × (level − 1))`, range `min(4, 1 + ceil(level / 2))`,
  bombs `min(3, 1 + floor((level − 1) / 2))` (`PlayScene.ts:152-157`). They wait 1.2 s at the start.
- **Bot AI** (`PlayScene.ts:447-490`): a danger map that predicts every blast including chains.
  Each think tick (`max(0.04, 0.42 − 0.06 × (level − 1))` s, jittered) a bot (1) flees any cell
  in a blast, (2) drops a bomb if the player is in its line (chance `min(0.95, 0.45 + 0.1 × level)`)
  or a crate is adjacent (40%), but only when an escape route exists, (3) hunts the player
  (chance `min(0.95, 0.35 + 0.12 × (level − 1))`), else heads for crates, else wanders.
  Bots die in any blast, including their own and each other's.
- **Lives:** 3. Respawn 1.6 s after a death on the first safe starting cell; the player's placed
  bombs counter resets.

## How a round ends

- **Loss:** the player is hit by flame with no lives left: `endGame({ title: t('gameOver'), delay: 1300 })`
  at `games/bomb-maze/PlayScene.ts:509`. No `win`, so `win = false`; the result screen shows
  "GAME OVER" / "OYUN BİTTİ".
- **Win:** none. Clearing a level (`PlayScene.ts:516`, `PlayScene.ts:532` → `levelClear()` at
  `PlayScene.ts:535`) shows "LEVEL CLEAR!" and builds the next level after 2.2 s. The levels never
  run out, so the game is endless and the result screen never gets `win: true`.
- **Other:** quitting from the pause menu returns to the menu without a result screen.

Rewarded ads: the definition (`main.ts`) has no `ads` option, so no continue and no 2× offer.

## Progression and difficulty

Within a run every level adds one bot (2 on level 1, capped at 6 from level 5), raises crate
density (cap 0.78 from level 6), and makes the bots faster (cap at level 9), longer-ranged
(cap 4 at level 5), carry more bombs (cap 3 at level 5), think faster (floor 0.04 s from about
level 7), and hunt and bomb more eagerly (caps at levels 5–6). From level 9 on, levels are the same
difficulty apart from the random maze. The player's power-ups grow with crates broken, which is the
counterweight. No menu difficulty option, no saved progress between runs.

## Scoring and records

- Crate broken by the player's bomb: 10 (`PlayScene.ts:359`).
- Power-up collected: 25 (`PlayScene.ts:263`).
- Bot killed by flame whose last owner on that cell is the player: 200 × level (`PlayScene.ts:514`).
  Bots blown up by bots score nothing.
- Level cleared: 500 × level (`PlayScene.ts:537`).

The running total is the round's score, higher is better, sent in GHA_END and kept as the best.

## Modes

Solo against computer bots only. No online mode, no difficulty toggle.

## Content

One generated layout rule: a fixed pillar grid plus randomly placed crates each level. Bot spawn
points are fixed (`PlayScene.ts:16`). Everything is in `PlayScene.ts`; textures for floor, fire and
power-up icons are drawn in `art.ts`; characters are loaded in `cast.ts`.

## Session length

Level 1 (two bots, sparse maze) takes about a minute; each later level 1–2 min as bots multiply.
With three lives and a lethal own-bomb rule, a typical player reaches level 3–5: about 4–8 minutes.

## Presentation

2D top-down, modern style. Kenney platformer tiles (grey brick pillars, double crate, bomb) and
the platform characters (front, walk, hit poses) for the player and the bots; a yellow triangle
marks the player. Juice: crate pop-in, fuse sparks, flame tiles, bursts, screen shake and red flash
on death, chip pulse on pickups. Audio: Kenney impact sounds, Junkala explosions, power-up,
death scream and fanfare.

## Open questions and issues

1. The touch bomb button is the plain lettered "A" disc with a word label "BOMB" next to it
   (`PlayScene.ts:94`, `PlayScene.ts:97`), not the house BOMB icon (`buttonIcons`); the guide calls it
   "the BOMB button". The house rule lets older games switch only with the owner's approval.
