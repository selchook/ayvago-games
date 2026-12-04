---
slug: bubble-pop
title: { en: Bubble Pop, tr: Balon Patlat }
engine: phaser
orientation: portrait
structure: levels
modes: [solo]
win: none
ends_when: A non-popping bubble sticks on row 15 or lower, or a new row pushes bubbles past it.
won_flag: never
levels: endless (board cleared = next level; the ramp tops out at level 6)
session: 4–8 min (one level is roughly 20–40 shots; most players reach level 3–5)
score: 10 x level per popped bubble, 25 x level per dropped bubble, 500 x level per cleared board.
issues: 0
---

# Bubble Pop — game design document

## Pitch

A classic bubble shooter in a wooden frame: aim the cannon, bank shots off the walls, pop groups of
three or more of a colour and drop whole clusters before the ceiling pushes the bubbles down to the
red line.

## Goal

Clear board after board for ever-larger bonuses until the bubbles reach the danger line. Over many
rounds: a higher best score.

## Core loop

1. Aim (a dotted guide shows the path, wall bounces and the landing ring).
2. Fire; the bubble sticks to the first bubble or the ceiling it touches.
3. Three or more of one colour pop; bubbles no longer connected to the ceiling fall.
4. Misses use up the SHOTS budget; when it is empty a new row drops.
5. Empty the board, collect the bonus, start the next level.

## Controls

- **Touch / mouse:** touch above the cannon and drag to aim, release to fire (`PlayScene.ts:78`).
  Tap the next bubble in the holder left of the cannon to swap (`PlayScene.ts:72`).
- **Keyboard:** ← → or A / D turn the cannon (1.8 rad/s, clamped between 0.12 rad of horizontal on
  each side), Space, Enter, Z or ↑ fires, X or Shift swaps (`PlayScene.ts:328-334`). Esc or P pauses.
- **Gamepad:** the house mapping (stick turns, A fires, B swaps).

## Rules and mechanics

- **Board** (`PlayScene.ts:7-18`): hex grid, bubble radius 32, 10 cells on even rows and 9 on shifted
  rows, walls at x 40 and 680, ceiling at y 144. The danger line is drawn at row 15 (`MAXR`).
- **Shot:** 1500 px/s, sub-stepped at 8 px, bounces off the side walls, sticks when it reaches the
  ceiling or comes within 54 px of a bubble, then snaps to the nearest empty attached cell.
- **Pops:** a connected same-colour group of 3+ including the new bubble pops; then every bubble no
  longer connected to row 0 falls (`dropFloating`, `PlayScene.ts:467`).
- **Cannon colours:** the loaded and next bubbles are always picked from colours still on the board;
  when a colour is wiped out, the loaded bubbles are re-rolled (`PlayScene.ts:494-495`).
- **Shots budget** (`PlayScene.ts:497-500`): only shots that pop nothing count as misses. After
  `shotsPerRow` misses a new row is added at the top (80% from present colours) and everything moves
  down one row; the counter resets. The SHOTS chip shows the bullets left.
- **Level setup** (`PlayScene.ts:237-240`): colours `min(6, 3 + ceil(level / 2))`, misses per row
  `max(3, 8 − level)`, starting rows `min(10, 4 + level)`. Level 1: 4 colours, 7 misses, 5 rows.
  Starting colours copy a neighbour 45% of the time, so small groups are common.

## How a round ends

Both end paths go through `lose()` (`PlayScene.ts:549-556`), which fades the board and calls
`endGame({ delay: 900 })` at `PlayScene.ts:555` without `win`, so the result screen shows the default
GAME OVER.

- **Loss, stuck too low:** a shot that does not pop sticks on row 15 or below (`PlayScene.ts:427`).
  A shot that pops a group there is safe.
- **Loss, pushed down:** a new row leaves any bubble on row 15 or below (`PlayScene.ts:527`, 260 ms
  later).
- **Other:** quitting from the pause menu.

There is no win: clearing a board only starts the next level, so the game is endless and every round
ends in a loss. No rewarded ads: the definition (`main.ts:7`) has no `ads`.

## Progression and difficulty

Each cleared board advances one level with a new background (six Kenney platformer backgrounds,
cycled). Per level: one more starting row (up to 10 at level 6), one fewer miss before a new row
(down to 3 at level 5) and a fifth colour at level 3, a sixth at level 5. From level 6 nothing gets
harder: 6 colours, 3 misses, 10 rows; only the level multiplier on points keeps growing. No difficulty
menu; nothing carries over except the best.

## Scoring and records

- Popped bubble: 10 x level (`PlayScene.ts:418`).
- Dropped bubble: 25 x level (`PlayScene.ts:422`).
- Board clear: 500 x level (`PlayScene.ts:532`).

The final score (higher is better) is sent in GHA_END and kept as the best.

## Modes

Solo only.

## Content

Procedural boards: the layout and colours of every level are random within the per-level rules
above. Six board backgrounds (`PlayScene.ts:27`).

## Session length

About 4–8 minutes. A board takes roughly 20–40 shots of 2–4 s; level 1 is gentle (7 misses per row),
and by levels 4–5 (3–4 misses per row, 5–6 colours) most rounds end.

## Presentation

2D, modern style, portrait. Bubbles are Kenney puzzle2 round tiles in six colours, board backgrounds
from Kenney platformer, a launcher built from tower-defense, tanks and space-shooter parts. Pop bursts
with rising pitch, falling bubbles with coin sounds, shake on big drops and new rows, a red flash on
loss, confetti on BOARD CLEAR!. Sounds from Junkala's OGA effects and Kenney. Does not use the
platform character.

## Open questions and issues

None found.
