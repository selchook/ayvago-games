---
slug: sudoku
title: { en: Sudoku, tr: Sudoku }
engine: phaser
orientation: portrait
structure: puzzle-set
modes: [solo]
win: Solve the EXPERT puzzle at the top of the climb (1 to 4 generated puzzles, depending on the starting difficulty).
ends_when: The EXPERT puzzle is solved (win) or a puzzle gets its third mistake (loss).
won_flag: sometimes
levels: generated (4 difficulties; a run climbs from the chosen one to EXPERT)
session: 10–20 min per puzzle; a full climb from EASY about 40–60 min
score: 5 × mult per correct digit, 25 × mult per completed unit, plus a per-puzzle base and par-time bonus minus hint and mistake cuts.
issues: 1
---

# Sudoku — game design document

## Pitch

Classic 9×9 Sudoku with freshly generated, single-solution grids. Pick a starting difficulty and
climb: every solve moves you up one level until EXPERT, with notes, three hints and a clock.

## Goal

Within one run, solve each puzzle from the chosen difficulty up to and including EXPERT without
making three mistakes in any one of them, fast and without hints for a higher score. Across runs,
beat the best score and the best time per difficulty.

## Core loop

Select a cell → enter a digit (checked at once) or pencil a note → completed rows, columns and
boxes flash → the grid is full: SOLVED!, score bonus → the next difficulty is generated.

## Controls

- **Touch / mouse:** tap a cell, then a digit on the 5 + 4 pad under the grid. The tools row above
  the pad: NOTES ON/OFF, ERASE (clears a cell's notes), HINT n (`PlayScene.ts:148-165`).
- **Keyboard:** arrows / WASD move the selection (wrapping around), 1–9 (or numpad) enter a digit,
  N or Space toggles notes, H takes a hint, Backspace / Delete / 0 / X erases notes
  (`PlayScene.ts:294-321`). On the difficulty screen ↑ / ↓ and Enter / Space, or 1–4 to pick
  directly. Esc or P pauses.
- **Gamepad:** house mapping (D-pad moves, A = Enter on the difficulty screen, Start pauses).

## Rules and mechanics

- **Difficulty screen** (inside the Play scene, `PlayScene.ts:79-112`): EASY 38 givens, MEDIUM 32,
  HARD 27, EXPERT 24, each showing its best time (stored locally under `sudoku-time-<i>`).
- **Generation** (`generator.ts`): a random full grid by depth-first search, then cells removed in
  symmetric pairs and then singly while the puzzle keeps exactly one solution; up to 13 tries keep
  the sparsest. The result has at least the target number of givens, sometimes more.
- **Entering digits:** every digit is checked against the solution. A correct digit is placed
  (cyan) and removes that digit from the notes in its row, column and box. A wrong digit is not
  placed: it flashes red and counts as a mistake (`PlayScene.ts:337-353`, `:404-430`). Given and
  placed cells cannot be changed.
- **Notes:** with NOTES on, digits toggle pencil marks in a 3×3 layout.
- **Hints:** 3 per puzzle. A hint fills the selected empty cell, or, if a filled cell is selected,
  the empty cell with the fewest candidates. Hinted digits are gold and score nothing
  (`PlayScene.ts:432-450`).
- **Highlights:** the selected cell's row, column and box are shaded, and every copy of its digit
  lights up; each pad key shows how many of its digit are still missing and dims at 0.
- **Clock:** per puzzle, shown in the second HUD row with "Puzzle n" and "MISTAKES m/3"; it stops
  while paused and between puzzles.
- **Climb:** after a solve, 2.4 s of celebration, then the next difficulty (`PlayScene.ts:481-492`).
  Mistakes and hints reset per puzzle.

## How a round ends

- **Win:** solving the EXPERT puzzle calls `this.endGame({ win: true, title: t('allSolved') })` —
  `games/sudoku/PlayScene.ts:485`. The result screen shows "ALL SOLVED!" / "HEPSİ ÇÖZÜLDÜ!". It is
  reachable: every grid has a unique solution, and a player starting on EXPERT needs only one solve
  (one starting on EASY needs four).
- **Loss:** the third mistake in a puzzle reveals the missing digits in red and calls
  `this.endGame({ title: t('tooMany'), delay: 1600 })` — `games/sudoku/PlayScene.ts:428`
  ("3 MISTAKES!" / "3 HATA!", no win).
- **Other:** RETRY or MENU from the pause overlay. There is no time limit.
- **Ads:** no `ads` field in `main.ts`: no rewarded continue and no double-score offer.

## Progression and difficulty

The run climbs one difficulty per solve, from the starting choice to EXPERT (`DIFFS`,
`PlayScene.ts:12-17`):

| | Givens | Base | Par | Multiplier |
|---|---|---|---|---|
| EASY | 38 | 300 | 6:00 | ×1 |
| MEDIUM | 32 | 600 | 9:00 | ×2 |
| HARD | 27 | 1,000 | 13:00 | ×3 |
| EXPERT | 24 | 1,600 | 17:00 | ×4 |

There is no core Easy/Normal switch; the difficulty choice is made in the Play scene. Best times
per difficulty are kept in local storage.

## Scoring and records

- Correct digit: 5 × multiplier; each row, column or box it completes: 25 × multiplier
  (`PlayScene.ts:368`, `:381`). Hints score nothing.
- Solved puzzle: `max(50, base + (par − seconds) × multiplier − 15% of base per hint − 10% of base
  per mistake)` (`PlayScene.ts:452-459`).

Starting lower gives more puzzles and therefore more points. The running total is the score sent
to GHA_END and kept as best, also on a loss. Higher is better.

## Modes

Solo only.

## Content

Endless generated puzzles (`generator.ts`) at four target clue counts. No handcrafted content.

## Session length

One puzzle takes an average player roughly 5–10 min on EASY up to 15–25 min on EXPERT (par times
6–17 min); a full climb from EASY about 40–60 min, a straight EXPERT run 15–25 min.

## Presentation

2D, modern style (genres `puzzle`, `casual`) for the core UI, but the grid, pad and digits are drawn
with Press Start 2P text directly (`PlayScene.ts:131-136`, `:171-176`). Fixed portrait. Pop-in
tweens, row/column/box flash waves, a red ghost digit and screen flash on mistakes, a burst on
SOLVED!. Sounds from `oga/junkala-sfx` (menu moves, blips, errors, coins for completed units,
a power-up for hints, a fanfare per solve). Core music. No platform character.

## Open questions and issues

1. **The last digit's units score nothing.** When the final digit fills the grid, `place()` calls
   `solved()` and returns before the completed-unit bonus (`games/sudoku/PlayScene.ts:378` vs
   `:379-383`), so the row, column and box it completes (at least three units, 75–300 points by
   multiplier) are not paid. The guide's FAQ says every completed row, column or box earns
   25 × the multiplier.
