---
slug: hex-bridge
title: { en: Hex, tr: Hex Köprüsü }
engine: phaser
orientation: portrait
structure: match
modes: [vs-ai, online-2p]
win: Online only, link your two edges first; solo runs have no win.
ends_when: Solo, the player loses a third round to the computer; online, one side links its edges or the opponent leaves.
won_flag: sometimes
levels: 6 computer rivals (Rookie to Grandmaster; 3 on Easy), then endless rounds at the top level
session: 1.5–3 min per game; a solo run of 4–8 games is 8–20 min
score: Solo, per won round 100 × rival level + 4 per stone under 60 + 25 × streak (+25 after a swap as blue); online, the same base on a win.
issues: 0
---

# Hex — game design document

## Pitch

The classic connection game on an 11 × 11 rhombus of hexagons: red joins top to bottom, blue
joins left to right, and the first unbroken chain wins. There are no draws, and the swap rule
keeps the first move fair.

## Goal

Solo: beat a ladder of computer rivals that look deeper after every win, as many rounds in a row as
possible before three losses, for a high score. Online: connect your edges before your friend does.

## Core loop

1. Check your colour and goal in the legend under the board (red: top to bottom, blue: left to right).
2. Aim at an empty hexagon and place a stone; stones never move.
3. The rival answers after a 0.35–0.55 s "thinking" pause (the search runs in a Web Worker).
4. When a chain links two edges, its path lights up with chimes, the banner shows the result, and
   solo play clears the board for the next round.

## Controls

- **Touch:** the first tap aims (cursor and a ghost stone), a second tap on the same cell places it
  (`PlayScene.ts:111-122`). The SWAP button appears when the swap is offered.
- **Mouse:** hover aims, one click places; click SWAP to swap.
- **Keyboard:** arrows or WASD move the cursor (clamped at the edges), Space, Enter or Z places,
  X swaps (`PlayScene.ts:129-134`). Esc or P pauses a solo game; online games have no pause.

## Rules and mechanics

- **Board:** 121 cells, flat-top hexes drawn as an upright rhombus. Red moves first.
- **Win test:** after every stone, `winPath()` (`hex.ts`) looks for a chain of the mover's colour
  between its two edges; the found path is drawn and celebrated.
- **Swap rule:** after red's first stone, blue may SWAP instead of playing: the stone is mirrored across
  the long diagonal, (r, c) → (c, r), and becomes blue; red moves again (`PlayScene.ts:321-345`).
- **Solo colours:** the player is red and opens in odd rounds, blue in even rounds (`PlayScene.ts:231`).
- **Computer rivals** (`hex.ts:160-172`): Normal ladder of six as depth / candidate width / chance of
  a weaker move: Rookie 1/8/45 %, Apprentice 1/12/15 %, Adept 2/10-8/5 %, Tough 2/16-12, Expert
  3/16-12-9, Grandmaster 4/18-12-9-7. Easy ladder of three, all depth 1 with 70 %, 55 % and 45 % weaker
  moves from a wider pool. Search budget 600 ms per move, with a main-thread fallback if the worker fails.
  As red, levels 1–2 open in the centre area and higher levels near their own edge; as blue, the AI
  swaps central openings (always from level 3, half the time below).
- **Ladder:** each won round moves the rival up a level (capped); a lost round costs one of 3 lives and
  resets the streak.
- **Online:** one game; the round's starter is red (`net.myTurnFirst`); moves and the swap are sent with
  a move number so stale messages are dropped.

## How a round ends

- **Solo loss (run over):** the third lost round: `endGame({ delay: 2400 })` at
  `games/hex-bridge/PlayScene.ts:417`. No `win`, no title: "GAME OVER". Won rounds never end the run,
  so a solo run always ends in a loss.
- **Online:** the first chain ends the game: `endGame({ win, title, delay: 2400 })` at
  `games/hex-bridge/PlayScene.ts:401`, `win: true` with YOU WIN! for the player whose chain it is,
  otherwise YOU LOSE. Hex has no draw.
- **Online, opponent leaves:** the core ends the game with `win: true` and the "opponent left" title
  (`src/core/ArcadeScene.ts:77`).
- **Other:** quitting from the solo pause menu.
- Reachability: an online win needs only to out-connect a friend; solo has no win at all.
- Rewarded ads: no `ads` block in `main.ts`, so no continue and no double-score offer.

## Progression and difficulty

Within a solo run the rival climbs one level per won round (six on Normal, three on Easy); the HUD
shows the level, the rival's name and the streak, and the board alternates the player's colour.
Easy/Normal switch (`difficulty: true`); Easy runs are practice and stay off the best and the
leaderboard. Nothing is saved between runs.

## Scoring and records

- Solo, won round: `100 × (level + 1) + 4 × max(0, 60 − own stones) + 25 × streak`, plus 25 if the
  player swapped as blue (`PlayScene.ts:406`). Lost rounds score nothing; no points per move.
- Online: a win sets the score to `100 + 4 × max(0, 60 − own stones)` (`PlayScene.ts:398`); a loss
  scores 0.
- The total goes to GHA_END and the best (Normal solo runs only for the best); higher is better.

## Modes

- **Solo against the computer**, Easy or Normal, with the ladder above.
- **Online, two players** (`"multiplayer": true`): one game, no pause, no lives HUD, the opponent's
  name in a chip. Rematch starters follow the core rule: the previous winner starts.

## Content

One 11 × 11 board; no handcrafted content. Stones are canvas-drawn gradients.

## Session length

A game ends after roughly 20–35 stones per side; the player spends 2–5 s per stone and the AI under a
second: 1.5–3 minutes. An average solo player wins 1–5 rounds before the third loss: 8–20 minutes.

## Presentation

2D, modern style. A drawn hex board with coloured edges, glossy stones that drop in, a last-move
dot, the winning path lit with rising chimes, banners and bursts. Kenney casino chip sounds,
Junkala blips, coins and fanfares. No platform character.

## Open questions and issues

None found.
