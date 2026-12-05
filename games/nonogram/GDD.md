---
slug: nonogram
title: { en: Pixel Logic, tr: Piksel Mantık }
engine: phaser
orientation: portrait
structure: puzzle-set
modes: [solo]
win: Solve all 12 nonograms before the shared clock runs out.
ends_when: All 12 puzzles are solved (win) or the shared clock reaches zero (loss).
won_flag: sometimes
levels: 12 puzzles (four 5×5, four 8×8, four 10×10)
session: 15–30 min for a full run (1,980 s of clock if no mistakes); a timed-out run is shorter
score: 5 per correct square, 20 per finished line, 100 × size (+300 if perfect) per puzzle, 5 per second left at the end.
issues: 0
---

# Pixel Logic — game design document

## Pitch

A picture-logic (nonogram) puzzle: read the run-length clues on every row and column, paint the
right squares, and a hidden pixel picture bursts into colour. Twelve pictures, one shared clock.

## Goal

Solve all twelve puzzles in one run before the clock runs out, with as few mistakes and as much
time left as possible. Over many runs, beat the best score.

## Core loop

Read a row or column clue → fill the squares that must be filled, mark the ones that must be empty
→ a finished line crosses itself out → the picture is revealed → the next, larger grid adds time.

## Controls

- **Touch / mouse:** tap or drag on the grid. A drag locks to the row or column it starts along and
  fills every cell it passes (`PlayScene.ts:260-281`). The FILL and MARK buttons under the grid
  switch modes. In FILL mode a tap on a non-empty square does nothing; in MARK mode a tap toggles an
  X (`PlayScene.ts:238-258`).
- **Keyboard:** arrows / WASD move a cursor (the first arrow press only shows it); Space, Enter or
  Z fills (or marks / unmarks in MARK mode), and held while moving repeats that action along the
  line; X toggles a mark; M or Tab switches FILL / MARK (`PlayScene.ts:283-312`). Esc or P pauses.
- **Gamepad:** house mapping (D-pad moves, A fills, Start pauses).

## Rules and mechanics

- **Clues:** each row and column clue lists its runs of filled squares in order; an empty line shows
  0 and is crossed out from the start (`PlayScene.ts:17-26`, `:209-212`).
- **Filling:** a correct square turns cyan (+5). A wrong square becomes a red X, counts as a mistake
  and costs 10 s of clock (`PENALTY`), and cancels the current drag (`PlayScene.ts:333-375`). Filled
  or mistaken squares can never be changed; there is no undo.
- **Marking:** an X on an empty square, no penalty and no check; a marked square cannot be filled
  until unmarked.
- **Finished lines:** when every solution square of a row or column is filled, its clue greys, its
  remaining squares are marked automatically and it scores +20 (`PlayScene.ts:392-420`).
- **Solving:** when every solution square is filled the puzzle is solved: the picture is revealed
  in its palette colours with its name ("HEART!"), the info chip shows "SOLVED!" or "PERFECT! +300",
  and after 2.4 s the next puzzle is built (`PlayScene.ts:422-471`). Wrong squares never block a
  solve.
- **Clock:** one countdown for the whole run, starting at 60 s, with 90 / 150 / 240 s added when a
  5×5 / 8×8 / 10×10 puzzle appears (`PlayScene.ts:11-12`, `:219`). It is stopped while a puzzle is
  being built or revealed. A beep sounds every second of the last 10.

## How a round ends

- **Win:** solving the 12th puzzle adds 5 points per whole second left and calls
  `this.endGame({ win: true, title: t('allDone'), delay: 200 })` —
  `games/nonogram/PlayScene.ts:465`. The result screen shows "ALL SOLVED!" / "HEPSİ ÇÖZÜLDÜ!".
  Reachable: a run has 1,980 s of clock if no mistakes are made (60 + 4×90 + 4×150 + 4×240), and
  every puzzle is line-solvable without guessing (checked with a line solver).
- **Loss:** the clock reaching 0 shows the missing squares in purple and calls
  `this.endGame({ title: t('timeUp'), delay: 1300 })` — `games/nonogram/PlayScene.ts:501`
  ("TIME'S UP!" / "SÜRE BİTTİ!", no win).
- **Other:** RETRY or MENU from the pause overlay (the clock stops while paused).
- **Ads:** no `ads` field in `main.ts`: no rewarded continue and no double-score offer.

## Progression and difficulty

Fixed order, growing grids: puzzles 1–4 are 5×5, 5–8 are 8×8 and 9–12 are 10×10. Time saved on the
small grids carries into the large ones; each mistake eats 10 s. No Easy/Normal switch, no saved
progress between runs (every run starts again at puzzle 1).

## Scoring and records

- +5 per correct square, +20 per finished row or column (not for rows or columns that are empty
  from the start).
- Per solved puzzle: +100 × grid size (500 / 800 / 1,000), +300 more with no mistakes in it.
- Win only: +5 per second left on the clock.

A perfect run scores 18,425 points before the time bonus (computed from `puzzles.ts`). The score
sent to GHA_END and kept as best is the running total, also on a timed-out run. Higher is better.
HUD: the score chip, "PUZZLE n/12 · NxN" in the centre chip, the clock in the right chip, and a
"Mistakes: n" chip under the grid.

## Modes

Solo only.

## Content

Twelve handcrafted pictures in `games/nonogram/puzzles.ts`: Heart, Mushroom, House, Star (5×5);
Cat, Fish, Tree, Robot (8×8); Big Mushroom, Rocket, Duck, Ship (10×10), with an 11-colour palette
for the reveal. All twelve have a unique, line-by-line solution (verified with a line solver for
this document).

## Session length

A full run takes about 15–30 minutes for an average player (roughly 1 min per 5×5, 2 min per 8×8,
3–4 min per 10×10), within the 33-minute total clock. Players who make many mistakes time out
somewhere in the 8×8 or 10×10 sets.

## Presentation

2D, modern style (genres `puzzle`, `casual`), fixed portrait. Code-drawn grid and clue panels with
yellow lines every five cells, a row/column highlight band, a pulsing magenta cursor for keyboard
play, pop-in tweens, line pulses, a full-colour reveal with a particle burst. Sounds from
`oga/junkala-sfx` (blips for fill and mark rising in pitch through a drag, an error sound, coins for
lines and a perfect solve, a fanfare per picture, countdown beeps, a time-up sound). Core music.
No platform character.

## Open questions and issues

None found.
