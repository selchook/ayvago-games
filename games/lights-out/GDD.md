---
slug: lights-out
title: { en: Lights Out, tr: Işıkları Söndür }
engine: phaser
orientation: portrait
structure: endless
modes: [solo]
win: none
ends_when: The player runs out of moves on a board for the third time (three lives).
won_flag: never
levels: endless, generated (3×3 on levels 1–2, 4×4 on 3–4, 5×5 on 5–8, 6×6 from 9)
session: 5–15 min (a board takes 20–90 s; an average player reaches level 8–14)
score: Per solved board 100 × level + 20 per move left + 250 for solving in par or fewer; −25 per hint (score floored at 0).
issues: 2
---

# Lights Out — game design document

## Pitch

The classic switch puzzle: pressing a lamp flips it and its four neighbours. Switch the whole board
dark within the move limit; the boards grow and scramble more lamps every level.

## Goal

Clear as many boards as possible with three lives, ideally in par (the number of presses the board
was built with). Across rounds: beat the best score.

## Core loop

Read the lit pattern → press a lamp (it and its orthogonal neighbours flip) → watch the moves counter
→ board dark: points and the next, bigger board; out of moves: lose a life and get a fresh board of
the same level.

## Controls

- **Touch / mouse:** tap a lamp to press it; the HINT button under the board shows one solution lamp
  (`games/lights-out/PlayScene.ts:71-79`).
- **Keyboard:** arrows or W A S D move a cursor that wraps around the edges; Space / Z / Enter press;
  X or H hint (`PlayScene.ts:87-103`). Esc or P pauses.
- **Gamepad:** house mapping (d-pad, A presses, B hints via X).

## Rules and mechanics

- **Board:** a 600 px square, n × n lamps; n = 3 on levels 1–2, 4 on 3–4, 5 on 5–8, 6 from level 9
  (`PlayScene.ts:119`).
- **Generation:** starting from a dark board, `k = min(n² − 2, 2 + ceil(0.9 × level))` distinct lamps are
  pressed at random; if the result is already dark one press is undone. The pressed set is stored as
  the solution (`need`), so every board is solvable (`PlayScene.ts:126-130`).
- **Par and moves:** par = the size of that pressed set; the move limit is `2 × par + 2`
  (`PlayScene.ts:131-132`). The MOVES chip counts down and turns red at 2; a warning sounds with two
  or fewer left.
- **Press:** flips the lamp and its up / down / left / right neighbours and toggles the lamp in the
  solution set, so the hint always points at a lamp that still belongs to a valid solution
  (`PlayScene.ts:170-197`).
- **Hint:** rings the lamp under the cursor if it is in the solution, otherwise a random solution lamp;
  costs 25 points (`PlayScene.ts:199-209`).
- **Lives:** 3. Running out of moves with any lamp lit costs one and builds a new random board of the
  same level (`PlayScene.ts:233-246`).

## How a round ends

- **Loss:** the third time the move limit is reached with a lamp still lit →
  `this.endGame({ delay: 1200 })` (`games/lights-out/PlayScene.ts:241`). Default title "GAME OVER" /
  "OYUN BİTTİ" (the board shows "OUT OF MOVES!" above it), `win` false.
- **Other:** quitting from the pause menu.
- **Win:** none. Solving a board only advances to the next level; levels never run out.
- **Ads:** no `ads` block in `main.ts`: no rewarded continue, no 2× reward. No Easy / Normal toggle.

## Progression and difficulty

The board size steps up at levels 3, 5 and 9, and the scramble count grows by about 0.9 per level, so
6×6 boards get denser until `k` reaches 34 presses (level ~36). Nothing persists between runs except
the best score.

## Scoring and records

- Solved board: `100 × level + 20 × moves left + 250 if moves ≤ par` (`PlayScene.ts:214`). "PERFECT!"
  is shown (with a coin sound) only when par is met without a hint.
- Hint: −25 (`PlayScene.ts:207`); the core never lets the score go below 0
  (`src/core/ArcadeScene.ts:132`).
- The running score goes to GHA_END; higher is better.

## Modes

Solo only.

## Content

No handcrafted puzzles: every board is generated at random by the reverse-scramble above. Lamps and
glows are drawn in code (`makeLightTextures`, `PlayScene.ts:9-32`).

## Session length

Early 3×3 boards take 10–20 s; 5×5 and 6×6 boards with 8–15 scrambled lamps take a minute or more for
an average player, who usually loses three lives somewhere between levels 8 and 14: about 5–15
minutes.

## Presentation

2D, retro genre (pixel title fonts) with amber glowing lamps on dark glass tiles inside a cyan frame.
Juice: lamps pop and glow, sparks when a lamp goes dark, a click whose pitch rises as the board
darkens, a spinning celebration on solve, shake and red flash when out of moves. Sounds are all
`oga/junkala-sfx`. No platform character.

## Open questions and issues

1. **Hints are free at zero points.** The hint penalty is `addScore(−25)` (`PlayScene.ts:207`) and the
   core clamps the score at 0 (`src/core/ArcadeScene.ts:132`), so before the first solved board (or
   whenever the score is under 25) hints cost nothing, unlike the guide's "for 25 points".
2. **Credits name the wrong audio source.** `game.json` credits "Audio: Kenney (CC0)", but every sound
   in `main.ts` comes from `oga/junkala-sfx` (Juhani Junkala) (`games/lights-out/game.json:10`,
   `games/lights-out/main.ts:11-18`).
