---
slug: stack-tower
title: { en: Stack Tower, tr: Kule Diz }
engine: phaser
orientation: portrait
structure: endless
modes: [solo]
win: none
ends_when: The third block that misses the tower completely ends the run (a rewarded continue gives one more life).
won_flag: never
levels: endless
session: 1–3 min (one floor every 1–2 s; most players reach 20–50 floors)
score: 10 per floor, 10 more per perfect in the current streak (up to 110 a floor), plus 50 × level at every 10th floor.
issues: 1
---

# Stack Tower — game design document

## Pitch

A one-button timing game: a block slides back and forth over the top of your tower and you drop it
with a tap. Whatever hangs over the edge is sliced off, so every sloppy drop makes the next block
narrower; perfect drops keep the width and, in a streak, win it back.

## Goal

In one round: build the tallest tower and the highest score before three complete misses end it.
Over many rounds: beat the best score.

## Core loop

1. A new block appears just off one side of the tower and slides across.
2. Tap when its edge lines up with the block below.
3. The overlap stays, the overhang falls away; a perfect drop keeps the full width.
4. The camera climbs, the next block slides faster.

## Controls

- **Touch / mouse:** tap or click anywhere to drop (the top-right 130 × 130 px corner is left to the
  pause button, `games/stack-tower/PlayScene.ts:96`).
- **Keyboard:** Space or Enter drops (key repeat ignored, `PlayScene.ts:100`); Esc or P pauses.
- A fresh block cannot be dropped for 0.35 s (`ARM_TIME`, `PlayScene.ts:12`), which stops double taps.

## Rules and mechanics

- **Blocks** are 56 px tall; the base plinth and the first block are 420 px wide (`START_W`, `MAX_W`).
- **Sliding:** the block moves between x = 360 ± 330 and bounces at those limits. It spawns on
  alternate sides (left on even floors, right on odd), just clear of the tower (`spawnNext`,
  `PlayScene.ts:126`).
- **Speed:** `min(860, 300 + 11 × floors)` px/s (`PlayScene.ts:138`); from level 3 each block's speed
  is randomly ×0.85–1.18 so the rhythm cannot be memorised.
- **Drop** (`drop`, `PlayScene.ts:142`):
  - offset ≤ 9 px (`PERFECT`): a perfect drop. The block snaps onto the one below at full width and
    the streak grows. From the third perfect in a row (streak ≥ 3), each perfect also widens the block
    by 18 px (`GROW`) up to 420 px, with a "REGROW!" popup.
  - partial overlap: the streak resets, the new block is the overlap, the overhang tumbles away as a
    slice with a sword sound and a small shake.
  - no overlap: a miss (`miss`, `PlayScene.ts:235`). The block falls, the tower wobbles, −1 life.
- **Lives:** three (`MAX_LIVES`), never refilled during play.
- **Retry after a miss** (`retryFloor`, `PlayScene.ts:259`): the same floor again after 1.2 s. If the
  top block is narrower than 160 px (`MERCY_W`) it is rebuilt to 160 px first, so a retry is always
  fair.

## How a round ends

- **Loss:** the third complete miss: `this.endGame({ title: t('down'), delay: 1300 })` at
  `games/stack-tower/PlayScene.ts:252`. No `win`; the result screen's title is "TOWER DOWN!" /
  "KULE YIKILDI!".
- **Win:** none. The game is endless and only ends in the loss above (or by quitting from the pause
  menu, which shows no result screen).
- **Continue:** `ads: { continue }` is enabled (`games/stack-tower/main.ts:10`). On the result screen
  the player may watch a rewarded ad once per run (when the platform has ads on); `revive()`
  (`PlayScene.ts:283`) sets lives to 1, clears the streak and retries the same floor. No `double`.

## Progression and difficulty

- A new level every 10 floors (`FLOORS_PER_LEVEL`) with a banner, fanfare, white flash and a bonus.
- The slide speed rises 11 px/s per floor and caps at 860 px/s from floor 51.
- Random per-block speed from level 3 (after floor 20).
- The perfect window stays 9 px, so at top speed it is about a 10 ms window.
- Width only shrinks by imprecision; the mercy rebuild after a miss keeps the game from becoming
  impossible.
- The sky fades from day blue through dusk to night over the first ~70 floors; stars fade in from
  floor 20 to 50.
- No difficulty option, nothing saved besides the best score.

## Scoring and records

- Each placed floor: 10 points.
- A perfect: 10 + 10 × min(streak, 10), so 20, 30 … up to 110 per floor (`PlayScene.ts:196`).
- Every 10th floor: 50 × the new level (100 at floor 10, 150 at floor 20 …, `PlayScene.ts:226`).
- The running total is the round's score (GHA_END and the best); higher is better. The HUD shows
  score, level, three lives and a big FLOOR chip.

## Modes

Solo only.

## Content

One endless tower; floor colours walk round the hue wheel. No handcrafted content.

## Session length

At 300–500 px/s a floor takes about 1–2 s including the camera move. A typical player loses three
blocks somewhere between floors 20 and 50 (where speed reaches 520–850 px/s and varies per block),
so a round lasts about 1–3 minutes.

## Presentation

2D, modern style, fixed portrait (720×1280). Everything is drawn in code (blocks with light and dark
bevels, clouds, a star field, ground); no image assets. Juice: squash on landing, dust bursts, falling
slices, perfect rings, popups with the streak, rising pitch on perfect streaks, shake and red flash on
a miss, a white flash on level up. Sounds from `oga/junkala-sfx` (landings, sword cut, coin, power-up,
falling, explosion, fanfare). No platform character.

## Open questions and issues

1. **Speed ramp stops at floor 51.** `min(860, 300 + 11 × floors)` (`games/stack-tower/PlayScene.ts:138`)
   caps there and the perfect window stays 9 px (`PlayScene.ts:7`); after that only the per-block
   random speed adds variety. Not a bug, but the late game has no new pressure.
