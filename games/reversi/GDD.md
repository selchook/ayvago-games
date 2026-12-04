---
slug: reversi
title: { en: Reversi, tr: Reversi }
engine: phaser
orientation: portrait
structure: match
modes: [vs-ai, online-2p]
win: Online only, end a game with more discs than the opponent; solo runs have no win.
ends_when: Solo, the player loses a second round to the computer; online, the board is decided or the opponent leaves.
won_flag: sometimes
levels: 6 computer rivals (Rookie to Legend; 3 on Easy), then endless rounds at the top level
session: 2–4 min per game; a solo run of 3–6 games is 8–20 min
score: Solo, 2 per flipped disc plus round bonuses (150 × rival level + 10 × margin + 50 × streak); online, the disc count.
issues: 1
---

# Reversi — game design document

## Pitch

Classic Othello on an 8 × 8 board: place a disc to trap a line of the opponent's discs and flip
them to your colour. Solo you climb a ladder of ever stronger computer rivals; online you play a
friend.

## Goal

Solo: win as many rounds in a row as possible against a rival that gets stronger after every win,
before two lost rounds end the run, for a high score. Online: end the game with more discs.

## Core loop

1. YOUR TURN: the legal squares are marked with pulsing dots.
2. Place a disc; the trapped lines flip in a wave outward from it.
3. The rival answers (AI THINKING, 0.4–0.7 s) or the friend moves.
4. No legal move: PASS!. Neither side can move: discs are counted, a banner shows the result,
   and solo play starts the next round.

## Controls

- **Touch / mouse:** tap a square. Solo, a tap on an illegal square buzzes and wiggles the cursor.
  Online, it jumps the cursor to the nearest legal square and a second tap plays it
  (`PlayScene.ts:238-246`).
- **Keyboard:** arrows or WASD move a cursor (wrapping at the edges), Space, Enter or Z plays it
  (`PlayScene.ts:110-114`). Esc or P pauses a solo game (online games have no pause).

## Rules and mechanics

- Standard Reversi: start with four discs in the centre, black moves first, a move must flip at least
  one disc in any of the eight directions, a side with no move passes, the game ends when neither can
  move, most discs wins (`ai.ts` holds the rules).
- **Solo colours:** the player takes black and opens odd rounds; in even rounds the computer takes
  black and opens (`PlayScene.ts:187`).
- **Computer rivals** (`PlayScene.ts:10-12`): Normal ladder of six, as [search depth, chance of a
  random move]: Rookie [1, 40 %], Easy [2, 15 %], Medium 3, Hard 4, Expert 5, Legend 7. Easy ladder of
  three: [1, 65 %], [1, 50 %], [2, 40 %]. The AI (`ai.ts`) is an alpha-beta search with iterative
  deepening and a hard 80 ms budget per move, evaluated by a positional weight table plus mobility, and
  pure disc count in the last 10 empties.
- **Ladder:** each won round moves the rival up one level (capped at the last); a loss costs one of
  2 lives and resets the streak; a draw changes nothing but pays 50.
- **Online:** one game. The round's starter plays black (`net.myTurnFirst`); both screens apply the
  same moves (numbered, so stale messages after a rematch are dropped).

## How a round ends

- **Solo loss (run over):** the second lost round: `endGame({ delay: 1800 })` at
  `games/reversi/PlayScene.ts:344`. No `win`, no title: the result screen shows "GAME OVER". Won and
  drawn rounds never end the run, so a solo run always ends in a loss and `win` is never true.
- **Online:** when neither side can move, `endGame({ win, title, draw, delay: 2000 })` at
  `games/reversi/PlayScene.ts:374`: `win: true` with YOU WIN! when the player has more discs, YOU LOSE
  when fewer, DRAW when equal (`draw: true`).
- **Online, opponent leaves:** the core ends the game with `win: true` and the "opponent left" title
  (`src/core/ArcadeScene.ts:77`).
- **Other:** quitting from the solo pause menu.
- Reachability: an online win only needs a better disc count than a friend. A solo run has no win;
  reaching Legend (five straight wins on Normal) only keeps the run going.
- Rewarded ads: no `ads` block in `main.ts`, so no continue and no double-score offer.

## Progression and difficulty

Within a solo run the rival climbs one level per won round (Rookie → Legend on Normal, three levels
on Easy); the HUD shows the level, the rival's name and the streak. Easy/Normal switch
(`difficulty: true`); Easy runs are practice and stay off the best and the leaderboard. Nothing is
saved between runs.

## Scoring and records

- Solo, each player move: 2 × discs flipped (`PlayScene.ts:255`).
- Solo, won round: `150 × (level + 1) + 10 × disc margin + 50 × streak` (`PlayScene.ts:329`), where
  `level + 1` is the beaten rival's number (1–6). Draw: 50.
- Online: the score is set to the player's final disc count (`PlayScene.ts:361`).
- The total goes to GHA_END and the best (solo Normal only for the best); higher is better.

## Modes

- **Solo against the computer**, Easy or Normal, with the ladder above.
- **Online, two players** (`"multiplayer": true`): one game, no pause, no lives HUD; the opponent's
  name is shown in a chip. Rematch starters follow the core rule: the previous winner starts, a draw
  swaps the starter.

## Content

One 8 × 8 board; no handcrafted content. Kenney Boardgame Pack chips for the discs.

## Session length

A game has about 60 moves; the player makes about 30 at 2–5 s, the AI 30 at 0.5–0.8 s, plus the flip
animations: 2–4 minutes. An average solo player wins 1–4 rounds before losing two: 8–20 minutes per run.

## Presentation

2D, modern style. A drawn wooden frame and green felt board, Kenney chips, a flip animation that
ripples outward with rising pitch, a shake on flips of five or more, confetti bursts on a win. Kenney
casino chip sounds and Junkala blips and fanfares. No platform character.

## Open questions and issues

1. **The menu text says the host always plays black online.** `game.json` `howTo` (EN and TR) says
   "Online, the host plays black and moves first", but black goes to the round's starter
   (`games/reversi/PlayScene.ts:55`), and after a rematch the previous winner starts
   (`src/core/net.ts:154`). The guide's FAQ ("The starting player takes black") matches the code.
