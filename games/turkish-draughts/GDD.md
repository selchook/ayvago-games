---
slug: turkish-draughts
title: { en: Turkish Draughts, tr: Dama }
engine: phaser
orientation: portrait
structure: match
modes: [vs-ai, online-2p]
win: Solo has none (a ladder of rounds until two are lost); online, leave the opponent without a legal move.
ends_when: Solo, the second lost round; online, one game won, lost or drawn (50 plies without progress, a threefold repetition or dama against dama), or the opponent leaving.
won_flag: sometimes
levels: 6 rival levels (3 on Easy), then the top level repeats
session: Solo 12–25 min (3–6 min per round, usually 3–5 rounds); online one 4–8 min game
score: Solo, captures (10 × n²), damas, round wins and streaks over the whole ladder; online, a single-game result score.
issues: 0
---

# Turkish Draughts — game design document

## Pitch

Turkish dama on a full 8 × 8 board: men step forward or sideways, captures are compulsory and the
longest capture must be played, and a crowned dama flies like a rook. Climb a ladder of six computer
rivals or play a friend online.

## Goal

Solo: win as many rounds in a row as possible against a rival that gets stronger after every win;
two lost rounds end the run, and the run's total score goes to the leaderboard. Online: beat the
other player in one game.

## Core loop

1. On your turn, pieces that can move show green rings (forced captures: "CAPTURE IS A MUST!").
2. Pick a piece, then its destination (or each landing square of a branching multi-jump).
3. The rival answers after 350–600 ms plus its search.
4. Round over: banner, score, the next round with colours swapped.

## Controls

- **Touch / mouse:** tap a piece, then its target square; a square reached by only one move plays it
  at once (`PlayScene.ts:97-102`).
- **Keyboard:** arrows / WASD move the cursor (with a piece selected they cycle its destinations),
  Space / Enter / Z select and play, X / Backspace drop the selection (`PlayScene.ts:103-129`).
  Esc / P pause (solo only; online games have no pause).
- **Gamepad:** house mapping (d-pad, A = Space, B = X).

## Rules and mechanics

All in `rules.ts`:

- 16 men each on rows 2–3 from each side; white moves first (`rules.ts:14-18`).
- Men step one square forward or sideways; a man reaching the far row becomes a dama, which slides
  any distance orthogonally (`rules.ts:23-25`, `81-95`, `99-108`).
- Captures jump orthogonally: men over an adjacent piece forward or sideways, landing right behind;
  damas from range, landing on any free square beyond. Captured pieces leave the board at once; a
  dama may not reverse 180° between two jumps (`rules.ts:27-70`).
- Capturing is compulsory and only the sequences taking the most pieces are legal (`rules.ts:73-80`).
- Promotion is checked at the end of the move only.
- A side with no legal move loses the round (`PlayScene.ts:240-241`).
- **Draws** (`DrawWatch`, `rules.ts:119-171`; checked before every turn at `PlayScene.ts:242-245`,
  recorded after every move at `PlayScene.ts:415-417`), solo and online alike:
  - **No progress:** 50 plies in a row without progress. Progress is what can never be undone: a
    capture or a man's forward step (a promotion is one) (`isProgress()`, `rules.ts:131`). A man's
    sideways step and a dama move do not reset the count, so men shuffling sideways cannot keep a
    game going forever.
  - **Threefold repetition:** the same position with the same side to move for the third time since
    the last progress.
  - **Dama against dama:** each side has one dama and nothing else.
  - The banner shows DRAW / BERABERE with the rule under it (`PlayScene.ts:482-489`).
  `node games/turkish-draughts/draw-check.mjs` checks that a sideways shuffle reaches the repetition
  draw, that non-repeating sideways steps reach the 50-ply draw, and that AI-vs-AI games all end.
- **AI** (`rules.ts:175-256`): negamax with alpha-beta and iterative deepening, an 800 ms budget,
  capture extensions of up to 4 plies, evaluation of material (man 100 + 7 per row advanced, +12 near
  promotion, +3 in the centre columns; dama 330). Ties are broken at random. The search knows no
  draw rules; standing better (evaluation above 0), the rival leaves out moves that would draw at once
  by repetition or by the no-progress count while it has others (`rules.ts:230-233`,
  `PlayScene.ts:278-280`).
- **Solo setup:** you play white and open odd rounds; the CPU plays white and opens even rounds, the
  board turned so your pieces stay at the bottom (`PlayScene.ts:223-228`).

## How a round ends

The game uses "round" for one draughts game; the platform round (one `endGame`) differs by mode.

- **Solo, loss:** the second lost game (2 lives, `PlayScene.ts:52`, `507`) ends the run with the default
  "GAME OVER" title and no `win` flag (`games/turkish-draughts/PlayScene.ts:510`). Won and drawn games
  never end the run; a win only advances the ladder. So solo has no win: `win: true` is never sent.
- **Online:** each game ends the round at once: win (`win: true`, "YOU WIN!"), loss ("YOU LOSE") or
  draw ("DRAW", `draw: true`, by any of the three draw rules) (`games/turkish-draughts/PlayScene.ts:500`). The online result screen
  offers a rematch.
- **Online, opponent leaves:** the core ends the round with `win: true` and "Your opponent left"
  (`src/core/ArcadeScene.ts:77`).
- **Other:** quitting from the pause menu (solo).
- **Ads:** no `ads` block in `main.ts`; no continue, no score doubling.

## Progression and difficulty

Each solo win moves the rival up one level (`PlayScene.ts:506`):

| level | name (EN / TR) | depth | random-move chance |
|---|---|---|---|
| 1 | Rookie / Acemi | 1 | 45% |
| 2 | Amateur / Heveskâr | 2 | 20% |
| 3 | Local Hero / Mahalle Ustası | 3 | 8% |
| 4 | Tough / Zorlu | 4 | 0 |
| 5 | Expert / Uzman | 5 | 0 |
| 6 | Dama Master / Dama Ustası | 6 | 0 |

After level 6 the top level repeats. Losses and draws do not lower the level. Easy
(`difficulty: true`) uses a three-step ladder: depth 1 with 60% and 45% random moves, then depth 2 with
35% (`rules.ts:219`). Nothing carries over between runs.

## Scoring and records

- **Solo** (accumulated over the run): your captures `10 × n²` for n pieces in one move; a new dama
  +50; a won game `200 × level + 15 × men left + 30 × damas left + 50 × streak`; a drawn game +60
  (`PlayScene.ts:451`, `460`, `503-508`).
- **Online:** the score is replaced: a win scores `200 + 15 × pieces left`, a loss or draw
  `10 × pieces captured` (`PlayScene.ts:499`).
- The score is sent in GHA_END; Easy runs are not ranked. Higher is better.

## Modes

- **Solo vs the computer**, Easy or Normal.
- **Online 2-player** (`"multiplayer": true`): the round's starter plays white and moves first; moves
  are sent as `mv` messages; no pause. If the opponent leaves, you win.

## Content

One board, the full Turkish rule set, six rival levels (three on Easy).

## Session length

A game lasts roughly 40–80 plies; with the CPU answering in under 1.5 s and the player taking
3–8 s per move, one game is about 3–6 minutes. A typical solo run wins 1–3 games before losing two
(levels 3–4 are the usual wall), so 12–25 minutes. An online game is 4–8 minutes.

## Presentation

2D, modern style (genres strategy / puzzle / casual), portrait. A wooden board drawn in code, Kenney
boardgame pieces with a code-drawn crown for damas, ring and dot markers, hop tweens along capture
paths, bursts, flashes and shake, round banners. Junkala SFX. Core music. No platform character.

## Open questions and issues

None found.
