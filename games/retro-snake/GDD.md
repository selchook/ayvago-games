---
slug: retro-snake
title: { en: Retro Snake, tr: Retro Yılan }
engine: phaser
orientation: portrait
structure: endless
modes: [solo]
win: none
ends_when: The snake's head hits its own body, a rock or (WALLS mode only) the border; there is one life.
won_flag: never
levels: endless
session: 2–4 min (about 30–50 fruit at 0.16 s falling to 0.06 s per step)
score: 10 × level per fruit and (40 + 15 × seconds left) × level per crown, all doubled in WALLS mode.
issues: 1
---

# Retro Snake — game design document

## Pitch

The classic grid snake on a 17 × 26 checkerboard: eat fruit to grow, grab the timed golden crown,
and keep your head off your own tail while the snake speeds up and rocks pile onto the field.

## Goal

Survive as long as possible and eat as much as possible in a single life. Over many rounds the goal
is a higher best score; WALLS mode is the high-score mode because it doubles every point.

## Core loop

1. Pick CLASSIC or WALLS on the in-scene chooser.
2. Steer toward the fruit (+2 segments each).
3. Every fifth fruit, race for the golden crown before its 7 s timer runs out (+3 segments).
4. Every sixth fruit the level rises: faster steps, and from level 3 new rocks.
5. Repeat until the head hits something.

## Controls

- **Keyboard:** arrow keys or WASD turn the snake. Up to three turns are queued and taken one per
  step; a turn straight back or in the current direction is ignored. On the mode chooser ↑/↓ (or W/S)
  switch the mode and Space / Enter start. Esc or P pauses.
- **Touch:** `Controls` with `joystick: true` and `StickDir`: touch anywhere and drag for a floating
  stick; every new stick direction queues a turn. The mode chooser has two big buttons.
- **Gamepad:** house mapping (D-pad / stick as arrows, A as Space).

## Rules and mechanics

- **Field:** 17 columns × 26 rows of 40 px cells (`PlayScene.ts:9`), drawn under the HUD row.
- **Snake:** starts four segments long at row 13 heading right. It moves one cell per step; a step
  takes 0.16 s at level 1. A move into a cell the tail is about to leave is allowed.
- **Modes:** CLASSIC wraps around the edges; WALLS kills on the red border and doubles all points
  (`PlayScene.ts:249`). The last mode played is remembered for the session (module variable
  `lastMode`, not saved to storage).
- **Fruit:** one at a time on a random free cell more than 3 cells (Manhattan) from the head, drawn
  from five onebit food frames (apple, pear, carrot, meat, cheese). Eating it adds 2 segments.
- **Golden crown (bonus):** spawns after every 5th fruit if none is on the board
  (`PlayScene.ts:259`), never on the outer ring, and lives 7 s (`PlayScene.ts:169`). A HUD chip in the
  top right shows a shrinking bar that turns red and the crown blinks in the last 2 s. Eating it
  adds 3 segments, flashes the screen and pops "BONUS!".
- **Levels:** every 6th fruit (`PlayScene.ts:260`) raises the level; the step time becomes
  `max(0.06, 0.16 − (level − 1) × 0.012)` s (`PlayScene.ts:277`), so it bottoms out at level 10.
- **Rocks:** from level 3 each level-up drops 2 rocks, from level 6 on 3 rocks (`PlayScene.ts:281`),
  never on the outer ring and re-rolled (up to 20 times) when they fall on the six cells straight
  ahead of the head. Rocks stay for the rest of the round.
- **Lives:** one. There is no shield, no continue and no power-up beyond the crown.

## How a round ends

- **Loss (WALLS border):** the head leaves the field in WALLS mode → `die()`
  (`PlayScene.ts:242`).
- **Loss (body or rock):** the head enters a body cell or a rock (`PlayScene.ts:245`).
- Both go through `die()`, which crumbles the snake segment by segment and calls
  `endGame({ delay })` at `games/retro-snake/PlayScene.ts:299` with no `win` and no title: the result
  screen shows **GAME OVER** / **OYUN BİTTİ**.
- **Win:** none. The game is endless and has no win condition; `win: true` is never passed.
- **Other:** Retry or Menu from the pause overlay abandon the round without a result screen or
  GHA_END.
- **Ads:** `main.ts` sets no `ads` block, so no rewarded continue and no 2× reward.

## Progression and difficulty

- Within a round: speed rises at every level up to level 10 (0.06 s per step, about 16.7 cells per
  second), and the field fills with rocks: 6 rocks by level 5, then 3 more per level (21 by level 10,
  36 by level 15). The snake grows by 2 per fruit and 3 per crown with no length cap, so the late game
  is a space problem on a 442-cell board.
- Across rounds: nothing is unlocked or saved except the best score. There is no Easy / Normal
  switch (`difficulty` is not set in `main.ts`); CLASSIC is the gentler mode.

## Scoring and records

- Fruit: `10 × level × mult` (`mult` = 2 in WALLS, 1 in CLASSIC).
- Crown: `round((40 + 15 × secondsLeft) × level × mult)`, about 145 × level when eaten at once.
- The round's score is the running total; higher is better. It is the number sent in GHA_END and
  kept as the best. CLASSIC and WALLS share one best and one leaderboard.

## Modes

Solo only. CLASSIC (wrap-around) and WALLS (deadly border, double points) are chosen in the Play
scene, not in the menu.

## Content

One generated field; no handcrafted levels. Food and rock positions are random (`rng`).

## Session length

About 2–4 minutes. A new player reaches level 4–6 (24–36 fruit); with the fruit placed at random a
fruit takes roughly 15–25 steps, i.e. 2–3 s early and about 1–1.5 s past level 8. Deaths come mostly
from self-collision once the snake is 60+ segments long.

## Presentation

2D, retro genre (Press Start 2P / Pixelify Sans), dark green checkerboard, a snake drawn as rounded
rectangles in a light-to-dark green gradient with eyes, Kenney onebit food and crown sprites, drawn
brown rocks. Juice: pop-in tweens, bursts on eating, screen flash on the crown, shake and segment-by-
segment crumble on death, an eating sound that climbs a major scale. Sounds are from
`oga/junkala-sfx`. Fixed portrait (720 × 1280); it does not use the player's platform character.

## Open questions and issues

1. **A rock can land on the cell a queued turn leads into.** `addRocks()` only keeps rocks off the
   six cells straight ahead in the current direction (`this.dir`, `PlayScene.ts:190`, `inFront` at
   `PlayScene.ts:198`), not along a turn already waiting in `this.queue`; and after 20 failed re-rolls
   the last candidate is used even if it is in front. The guide's FAQ says "a level-up never ends the
   run by itself", which is not strictly true.
