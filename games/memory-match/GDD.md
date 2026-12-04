---
slug: memory-match
title: { en: Memory Match, tr: Hafıza Kartları }
engine: phaser
orientation: portrait
structure: levels
modes: [solo, online-2p]
win: Solo has none (levels go on until the clock runs out); online, find more pairs than the opponent.
ends_when: Solo, the level clock reaches zero; online, every pair is found (or the opponent leaves).
won_flag: sometimes
levels: endless (grids 3×4, 4×4, 4×5, 4×6, 5×6, then 6×6 from level 6 on)
session: 4–8 min solo (5–8 levels of 48–83 s each plus 3 s breaks); 2–4 min online
score: 50 × combo per pair, plus 10 per second left and 100 × level per star on each cleared level.
issues: 2
---

# Memory Match — game design document

## Pitch

The classic pairs game with round animal faces against a clock. Peek at the board, then flip two
cards at a time to find every pair before the time bar empties; each cleared board deals a bigger one.
Online, two players take turns on the same board.

## Goal

Solo: clear as many levels as possible before a clock runs out, with few moves for stars and bonuses.
Online: find more pairs than the opponent. Over many rounds: a higher best score.

## Core loop

1. Memorize the faces during the MEMORIZE! peek (solo only).
2. Flip a card, then a second.
3. A pair stays up and scores (a streak builds a combo); a miss shakes and turns back after 0.9 s.
4. Clear the board: stars, time and star bonus, next level after 3 s.

## Controls

- **Touch / mouse:** tap a card to flip it.
- **Keyboard:** arrows or WASD move a yellow frame that wraps at the edges; Space, Enter or Z flips the
  framed card (`PlayScene.ts:408`). Esc / P pause (core; no pause online).
- Tapping a third card while a missed pair is still showing flips the pair back at once
  (`PlayScene.ts:242`).

## Rules and mechanics

- **Deck:** 30 Kenney animals (`ANIMALS`, `PlayScene.ts:4`); each level draws as many as it has pairs
  and deals two of each, shuffled.
- **Grids** (`GRIDS`, `PlayScene.ts:10`): level 1 3×4 (6 pairs), 2 4×4 (8), 3 4×5 (10), 4 4×6 (12),
  5 5×6 (15), 6+ 6×6 (18).
- **Clock** (`PlayScene.ts:141`): `round(15 + pairs × max(2.6, 5.5 − 0.35 × (level − 1)))` seconds:
  48, 56, 63, 68, 77, 83, 76, 70, 64, then 62 s from level 10 on. It runs only during play, not
  during the peek or the level-clear card. The last 10 seconds tick and turn red.
- **Peek** (`PlayScene.ts:196`): after the deal every face shows for `1300 + 70 × pairs − min(600,
  80 × (level − 1))` ms, then all flip back and the clock starts.
- **Moves:** one move = two cards turned. **Stars** (`PlayScene.ts:359`): 3 stars at most
  `ceil(1.5 × pairs)` moves, 2 stars at most `ceil(2.2 × pairs)`, else 1.
- **Combo:** consecutive pairs count up; a miss resets it. A combo of 3 or more shows "COMBO xN".

## How a round ends

- **Solo, time up (the only solo end):** `games/memory-match/PlayScene.ts:405`,
  `endGame({ delay: 2000, title: t('timeUp') })`, no `win`. The unfound pairs are turned face up in
  red and the result title is "TIME'S UP!" / "SÜRE BİTTİ!". Solo has no win: clearing a board always
  deals the next one (`PlayScene.ts:385`), and from level 10 on every board is the same 6×6 at 62 s.
- **Online, all pairs found:** `games/memory-match/PlayScene.ts:352`,
  `endGame({ win, title, draw: me === them, delay: 2200 })`. `win: true` when the player has more
  pairs; title "YOU WIN!" / "YOU LOSE" / "DRAW" (core strings). With 12 pairs a 6–6 draw is possible.
- **Online, opponent leaves:** the core ends the round with `win: true` and "Your opponent left"
  (`src/core/ArcadeScene.ts:77`).
- **Other:** quitting from the pause menu (solo).
- **Ads:** no `ads` entry in `main.ts`; no continue and no doubled reward.

## Progression and difficulty

Within a round the board grows to 6×6 by level 6, the time per pair drops by 0.35 s a level until
level 10 (floor 2.6 s), and the peek shortens by 80 ms a level (up to 600 ms less). Level 10's 6×6
board at 62 s (3.4 s per pair including the 15 s base) is the practical wall. No difficulty option;
nothing but the best score is saved.

## Scoring and records

- Each pair: `50 × combo` (50, 100, 150 ...) (`PlayScene.ts:282`).
- Level clear: `10 × whole seconds left` + `100 × level × stars` (`PlayScene.ts:360`).
- Online, only the player's own pairs score (`PlayScene.ts:294`); the match is decided by the pair
  count, not the score.
- The final score (higher is better) goes to GHA_END and the best. The HUD shows score, level, a
  time bar with seconds, and a pairs/moves chip under the board.

## Modes

- **Solo:** the levels above.
- **Online, 2 players** (`"multiplayer": true`): both get the same seeded 4×6 board (12 pairs) from
  `net.seed`, no clock and no peek. `net.starter` begins; a pair keeps the turn, a miss passes it. Each
  flip is sent as `{ i, n }` (card index and flip number) and replayed on the other screen.

## Content

30 animal faces from Kenney `animals/png/round`; boards are shuffled with the core `rng` each level
(seeded online). No hand-made layouts.

## Session length

Solo: a level takes most of its 48–83 s clock for an average player; a typical player reaches level
5–8, so 4–8 minutes including the 3 s level-clear cards. Online: 12 pairs at roughly 2–3 turns per
pair, 2–4 minutes.

## Presentation

2D, modern style, portrait 720×1280. Generated card textures (red diamond-pattern back, paper face),
Kenney round animal portraits. Flip tweens, green tint and burst on a match, red tint and shake on a
miss, spinning cards and a star panel on level clear, red flash and shake on time up. Card sounds
from Kenney `sfx-casino`, the rest from `oga/junkala-sfx`. No platform character.

## Open questions and issues

1. Online there is no turn timer (`games/memory-match/PlayScene.ts:435` returns early online), so a
   player who stops flipping without leaving the room stalls the match indefinitely; only leaving ends
   it.
2. Two strings are defined in both languages but never used: `great` and `tapAnywhere` ("Next level
   coming up…") in `games/memory-match/main.ts:52` and `:56`; the level-clear card shows no "next
   level" line.
