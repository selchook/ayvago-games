---
slug: solitaire
title: { en: Solitaire, tr: Solitaire }
engine: phaser
orientation: portrait
structure: match
modes: [solo]
win: Move all 52 cards to the four foundations.
ends_when: All foundations are full (win), no useful move or draw remains (NO MOVES LEFT), or the player confirms GIVE UP.
won_flag: sometimes
levels: generated (one random Klondike deal per round)
session: 5–10 min (a deal is about 100–150 moves; the time bonus runs out at 12.5 min)
score: 10 per card to a foundation, 5 per waste-to-column and per card turned up, −15 off a foundation, −50 per new pass, −5 per hint, 500 + time bonus on a win.
issues: 2
---

# Solitaire — game design document

## Pitch

Classic Klondike patience in portrait: build each suit from Ace to King on the foundations. Tap a
card and it jumps to its best legal spot, so the game is about choosing the move, not dragging.

## Goal

Solve the deal: all 52 cards on the four foundations, fast enough to keep most of the time bonus.
Over many rounds: a higher best score.

## Core loop

1. Look for a useful move (reveal a hidden card, send a card up, free a column for a King).
2. Tap or drag to play it; draw from the stock when nothing is left.
3. Use HINT or UNDO when stuck; AUTO FINISH once every card is face up and the rest is mechanical.
4. The deal ends solved, stuck or given up.

## Controls

- **Touch / mouse:** tap a card to send it to its best spot, or drag it to a chosen pile; tap the
  stock to draw. Buttons on the bottom row: UNDO, HINT (replaced by AUTO FINISH when it is ready),
  GIVE UP (tap twice within 3 s; the first tap shows SURE?).
- **Keyboard** (`PlayScene.ts:111-122`): ← → choose the waste or a column, ↑ ↓ choose how many cards
  of a column to take, Enter or Z plays them, 1–7 send them to that column, Space draws, X or Backspace
  undoes, H hints, A auto-finishes, N gives up. Esc or P pauses.
- **Gamepad:** the house mapping (d-pad as arrows, A as Space draws, B as X undoes).

## Rules and mechanics

- **Deal** (`PlayScene.ts:98`): a uniform random shuffle; seven columns of 1–7 cards with the top card
  face up, 24 cards in the stock. Not every deal is winnable.
- **Tableau:** down in rank, alternating colours; face-up runs move together; only a King (or a run
  starting with one) fills an empty column. Uncovering a face-down card turns it up.
- **Foundations:** one per suit, Ace to King. Cards may be taken back from a foundation (−15).
- **Stock:** draw one at a time; three passes in total (`MAX_PASSES = 3`, `PlayScene.ts:9`). Turning
  the waste back costs 50. The chip beside the stock shows Pass n/3; after the third pass the stock
  slot shows an X.
- **Undo:** up to 300 steps (`PlayScene.ts:320`); it restores cards, score, passes and the move count.
- **Hint** (`PlayScene.ts:559-580`): highlights the highest-weighted useful move (foundation plays
  first, then moves that reveal hidden cards, then moves that free a card for a foundation or empty a
  column), or the stock when only a draw helps; costs 5 points while the score is above 0.
- **Auto finish** (`PlayScene.ts:299-316`, `:429-440`): offered when every tableau card is face up and a
  simulation of foundation moves and draws alone completes the deal; it then plays the lowest fitting
  card every 90–130 ms.
- **Stuck detection** (`PlayScene.ts:425`): after every action, if auto finish is not ready, no draw
  is possible and `usefulMoves()` is empty, the deal ends.

## How a round ends

- **Win:** all four foundations hold 13 cards (`PlayScene.ts:423`). `win()` adds 500 +
  max(0, 1500 − 2 x seconds), plays the bouncing-cards cascade and calls
  `endGame({ win: true, title: t('solved'), delay: 5200 })` at `PlayScene.ts:502`. Title: SOLVED!
  (TEBRİKLER!).
- **Loss, stuck:** `stuck()` calls `endGame({ title: t('noMoves'), delay: 1900 })` at
  `PlayScene.ts:529`, `win: false`. Title: NO MOVES LEFT.
- **Loss, give up:** the second GIVE UP tap (or N) sweeps the cards together and calls
  `endGame({ title: t('gaveUp'), delay: 1200 })` at `PlayScene.ts:556`, `win: false`. Title: YOU GAVE UP.
- **Other:** retry or menu from pause leave without a result screen.

A win is reachable on deals that are solvable with draw-one and three passes, which is most but not
all random deals; the player must clear the whole deck. No rewarded ads: the definition (`main.ts:6`)
has no `ads`.

## Progression and difficulty

Each round is a fresh random deal; nothing ramps within or across rounds, and there is no difficulty
option. The only saved value is the best score.

## Scoring and records

Per action (`PlayScene.ts:380-397`): +10 for a card to a foundation, +5 for waste to a column, +5 for
each card turned face up, −15 for a card taken off a foundation, −50 for each new pass
(`PlayScene.ts:363`), −5 per hint. A win adds 500 + max(0, round(1500 − 2 x seconds))
(`PlayScene.ts:475`). The score never drops below 0 (`src/core/ArcadeScene.ts:132`). A solved deal
scores roughly 520 for the cards plus 500–2000. The final score (higher is better) is reported in
GHA_END on every ending, won or not, and kept as the best.

## Modes

Solo only.

## Content

One standard 52-card deck; cards, felt and slots are painted at run time (`art.ts`). Every deal is a
fresh shuffle.

## Session length

About 5–10 minutes: a solved deal is roughly 100–150 moves and draws at a few seconds each; the time
bonus reaches 0 at 750 s (12.5 min). Stuck deals end sooner.

## Presentation

2D, modern style, portrait, green felt with painted cards. Glow rings on hints and selections,
sparkles and stars on foundation plays, a rising chime as the foundations fill, a shake when a suit
completes, and the classic bouncing-card win cascade with trails. Card sounds from Kenney casino,
cues from Junkala's OGA effects. Does not use the platform character.

## Open questions and issues

1. Stuck detection can end a deal that still has progress. `usefulMoves()` (`PlayScene.ts:264-292`)
   only counts tableau moves that reveal a card, empty a column or free a card for a foundation, and
   ignores foundation-to-tableau moves; a move that frees a column card so the waste card can be
   played onto it is not counted. With the stock spent, `afterAction()` (`PlayScene.ts:425`) then
   ends the deal as NO MOVES LEFT, and undo is blocked.
2. Undo refunds the hint penalty: `hint()` takes 5 points (`PlayScene.ts:574`) without a snapshot,
   and `undo()` restores the score saved before the last move (`PlayScene.ts:332`), so hint + undo
   costs nothing. The guide's FAQ does not mention the hint cost at all.
