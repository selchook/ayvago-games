---
slug: mine-sweeper
title: { en: Mine Sweeper, tr: Mayın Tarlası }
engine: phaser
orientation: portrait
structure: endless
modes: [solo]
win: none
ends_when: The countdown of the current field reaches zero (time drains normally and 15 s per mine hit).
won_flag: never
levels: endless (generated fields, 3 difficulty sizes)
session: 4–10 min (fields of 3–5 min on the clock; most runs clear 1–3 fields)
score: 5 × mult per opened square, −25 × mult per mine hit, 250 × mult × field + 2 × mult per second left per cleared field.
issues: 1
---

# Mine Sweeper — game design document

## Pitch

Classic Minesweeper against a countdown: read the numbers, flag the mines, open every safe square.
A mine does not end the run, it costs 15 seconds; the run ends when the clock hits zero.

## Goal

Clear field after field before the clock runs out. Each field has more mines and less time. Over many
rounds: a higher best score (one leaderboard for all difficulties) and a local best clear time per
difficulty.

## Core loop

1. Choose EASY, MEDIUM or HARD on the in-scene difficulty screen.
2. First tap: mines are laid around it (never on or next to it) and the clock starts.
3. Deduce, flag, open; chord satisfied numbers to open many squares at once.
4. Field clear: bonus, "FIELD CLEAR!" band for 2.2 s, next field with more mines and less time.
5. Repeat until TIME'S UP.

## Controls

- **Touch:** tap opens a square; hold 380 ms plants or lifts a flag; dragging more than 36 px cancels
  the press. A MODE: DIG / MODE: FLAG button under the field turns taps into flags.
- **Mouse:** left-click opens, right-click flags (context menu disabled).
- **Keyboard:** difficulty screen: 1 / 2 / 3, or ↑ ↓ (W / S) and Space / Enter / Z. Field: arrows or
  WASD move a cursor (wrapping at the edges), Space / Enter / Z open, X / F flag, M / Tab toggle the
  mode. Esc or P pauses.
- Opening an already open number "chords" it (opens all unflagged neighbours when the flag count
  matches).

## Rules and mechanics

- **Difficulties** (`DIFFS`, `PlayScene.ts:14-18`):
  - EASY 8 × 10, 10 mines, 3:00, multiplier 1, +1 mine per field.
  - MEDIUM 8 × 12, 16 mines, 4:00, multiplier 2, +2 mines per field.
  - HARD 8 × 12, 22 mines, 5:00, multiplier 3, +2 mines per field.
- **Field n** (`buildBoard()`, `PlayScene.ts:169-170`): mines `min(floor(cells × 0.3), base + (n − 1) ×
  grow)`; time `max(55 % of base, base − 10 × (n − 1))` s.
- **Safe first tap:** mines are placed on the first reveal, excluding that square and its 8
  neighbours (`seed()`, `PlayScene.ts:222`). The clock only runs after this and while the field is in
  play.
- **Flood fill:** a zero opens its area outward with a staggered animation.
- **Mine hit** (`explode()`, `PlayScene.ts:404`): the square stays open and marked, −15 s
  (`PENALTY`), −25 × mult points, 0.9 s stun in which no square can be opened. A blown mine counts as a
  flag for chording and for the mine counter.
- **Wrong chord:** a chord with a wrong flag sets off the hidden mine (same penalty).
- **Field clear:** every non-mine square open (`checkWin()`, `PlayScene.ts:429`); remaining mines are
  flagged automatically.
- HUD: field number in the centre slot, a clock chip (red in the last 10 s, ticking) and a mines-left
  chip (mines − flags − blown) in the second row.

## How a round ends

- **Loss, time up:** the clock reaches zero in `updateGame()` (`PlayScene.ts:506`) or a mine penalty
  takes it to zero (`PlayScene.ts:425`). Both call `timeUp()`, which detonates every remaining mine
  and calls `endGame({ delay, title: t('timeUp') })` at `games/mine-sweeper/PlayScene.ts:490`. No `win`;
  the result screen shows **TIME'S UP!** / **SÜRE BİTTİ!**.
- **Win:** none. A cleared field always leads to the next one (`PlayScene.ts:466-467`); `win: true` is
  never passed. Hitting a mine is never fatal on its own.
- **Other:** Retry / Menu from the pause overlay abandon the run without GHA_END. Before the first tap
  of a field the clock is stopped, so a player who never taps never ends the round.
- **Ads:** `main.ts` has no `ads` block: no continue, no 2× reward.

## Progression and difficulty

- Mines rise per field until the 30 % density cap: EASY 24 mines at field 15, MEDIUM 28 at field 7,
  HARD 28 at field 4. Time falls 10 s per field to its floor: EASY 1:39 from field 10, MEDIUM 2:12
  from field 12, HARD 2:45 from field 15. After that every field is the same difficulty.
- The difficulty is chosen in the Play scene every run (it is not remembered). There is no core
  Easy / Normal switch.
- Saved across runs: the best score and, locally, a best clear time per difficulty (`ms-best-0..2`),
  shown on the difficulty screen.
- Boards are random, not "no-guess" boards; late fields can require guesses, softened by the
  time-only mine penalty.

## Scoring and records

- Opened square: 5 × mult (flood fills score every square they open).
- Mine hit: −25 × mult (score floors at 0).
- Field clear: `250 × mult × field + 2 × mult × floor(seconds left)` (`PlayScene.ts:451`).
- The running total is the score in GHA_END and the best; higher is better. All three difficulties
  share one leaderboard; HARD's ×3 multiplier makes it the score difficulty.

## Modes

Solo only. EASY / MEDIUM / HARD are picked in the Play scene.

## Content

Generated minefields on three board sizes; no handcrafted content.

## Session length

About 4–10 minutes. Clearing an EASY field takes a typical player 1–2 minutes of its 3:00, so a run
lasts several fields; on HARD a typical player clears 1–2 fields of 3–5 minutes each. A run ends only
by the clock, so its length is bounded by the field times plus penalties.

## Presentation

2D retro look: procedurally drawn indigo tiles, Kenney onebit flag / bomb / hourglass sprites,
numbers in Press Start 2P with classic per-number colours. Juice: tiles pop in diagonally, flood
fills ripple with small bursts, flags bounce in, mines shake the screen and flash red, field clears
fire confetti bursts, time up detonates every mine in sequence. Sounds from `oga/junkala-sfx`. Fixed
portrait; no platform character.

## Open questions and issues

1. **The per-difficulty "best time" mixes fields of different size.** `boardClear()` compares the
   clear time of any field with the stored best for the difficulty (`PlayScene.ts:439-442`), but later
   fields have more mines and less time. Field 1 nearly always holds the record, so "NEW BEST TIME!"
   on later, harder fields is rare and the shown best time does not say which field it was.
