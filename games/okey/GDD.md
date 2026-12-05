---
slug: okey
title: { en: Okey, tr: Okey }
engine: phaser
orientation: landscape
structure: match
modes: [vs-ai, online-2p, online-4p]
win: Have the single highest point total after the last hand of the match (5 hands solo; 1–21 at an online table).
ends_when: The host or solo player presses RESULTS after the last hand; online, also a two-player room's opponent leaving.
won_flag: sometimes
levels: one match of 5 hands (solo); a table's setting online
session: 15–30 min (5 hands of 3–6 min each against bots)
score: The player's match points × 100; a won hand is 2 points, 4 with seven pairs, doubled when finished by throwing the okey.
issues: 2
---

# Okey — game design document

## Pitch

Classic Turkish coffee-house Okey: draw and throw tiles, arrange 14 of them into runs and sets (or
seven pairs), and finish by throwing your last tile. Play a five-hand match against three bots, or
sit at an online table with up to three friends.

## Goal

Win the most points over the match's hands, ideally finishing with a spare okey (×2). Across matches:
a higher best (match points × 100, Normal only).

## Core loop

Draw from the middle pile or take the tile the left player just threw → rearrange the rack → throw
one tile onto your corner → when the 14 kept tiles are complete, FINISH → hand results → next hand.

## Controls

- **Touch / mouse:** tap the middle pile or the left player's tile to draw (or drag it onto the
  rack); drag tiles to rearrange; select a tile and press THROW, or drag it onto your corner; FINISH
  appears when the hand is ready (also by dragging the last tile to the table centre). Sort runs /
  Sort pairs buttons; a quick-chat button top left.
- **Keyboard:** ← → select a tile, Shift + ← → move it; 1 / Q draw from the middle, 2 / W take the left
  tile; Space / Enter draw, then throw; F finish; S / D sort runs / pairs; Tab / I player card; Enter
  presses NEXT HAND / RESULTS (`games/okey/PlayScene.ts:985-1020, 1299`). Esc or P pauses solo games.

## Rules and mechanics

Pure, seeded rules in `games/okey/logic.ts` (unit-tested in `logic.test.ts`), so every seat computes
the same table from a shared seed and only actions travel online.

- **Tiles:** 106: four colours × 1–13 × two copies plus two false jokers (`logic.ts:27-35`).
- **Deal:** a face-up indicator (never a false joker) decides the okey: same colour, next number, 13 → 1
  (`logic.ts:48-50, 61-79`). The dealer gets 15 tiles, the others 14; 48 stay in the middle pile.
  The dealer rotates from a seed-derived start each hand.
- **Wilds:** both okeys are wild; the false jokers play as the okey's own colour and number
  (`faceOf`, `logic.ts:88-92`).
- **Turn:** draw (middle pile or the previous player's last throw), then throw one tile; the dealer
  only throws on the first turn.
- **Finish:** throw the 15th tile while the other 14 form sets (3–4 of a number in different colours)
  and runs (3+ consecutive in one colour, 12-13-1 allowed), or seven pairs (`winKind`,
  `logic.ts:243-253`). When an okey is spare, the finishing throw always uses it, on every screen
  (`PlayScene.ts:548-557`, `findFinish`, `logic.ts:267-284`).
- **Points per hand:** 2, ×2 for seven pairs, ×2 for throwing the okey: 2, 4 or 8
  (`handPoints`, `logic.ts:291-293`; `endHand`, `PlayScene.ts:1102-1110`). Only the winner scores.
- **Empty pile:** drawing from an empty middle pile ends the hand with no winner (`PlayScene.ts:534-537`).
- **Bots** (`logic.ts:296-345`): value a hand by tiles in groups, near-groups, wilds and pairs. Normal
  (all online bots): low discard noise 0.2, takes a discard when it improves the hand by 1.5, always
  finishes with a spare okey. Easy (solo only): noise 2.5, edge 3, ignores a wanted discard 35% of the
  time, finishes with a spare okey only 10% of the time. Bots play after 0.65–1.15 s.
- **Turn clock:** online only, 30 s by default (a table sets 5–300 s); when it runs out the player's
  own game plays the move, and the host does so 5 s later for a throttled tab (`PlayScene.ts:45-49,
  1486-1528`). Solo has no clock; a bot may ask the player to hurry after 22 s.

## How a round ends

The round is a match of several hands.

- **Hand end:** a player finishes, or the middle pile runs out; a hand panel shows this hand's and the
  total points; the solo player (or the host) presses NEXT HAND, and RESULTS after the last hand
  (`PlayScene.ts:1285-1305`).
- **Match end (win or loss):** `this.endGame({ win, title: win ? t('matchWon') : best === 0 ?
  t('noWinner') : t('matchWonBy', { name }), delay: 300 })` (`games/okey/PlayScene.ts:1320`).
  `win: true` only when the player's total is the single highest. Titles: "YOU WON THE MATCH!",
  "Nobody finished a hand" (every total 0) or "Winner: <names>".
- **Online two-player room, opponent leaves:** the core ends with `win: true`, "Your opponent left"
  (`src/core/ArcadeScene.ts:77`). At a table (protocol 2.7) a leaving player's seat is played by a bot
  and the match goes on (`PlayScene.ts:1418-1430`).
- **Other:** quitting from the pause menu (solo only).
- **Win reachable?** Yes: win more points than each of the three bots over 5 hands. Against Normal
  bots this needs roughly two or more hand wins.
- **Ads:** no `ads` block in `main.ts`: no rewarded continue, no 2× reward.

## Progression and difficulty

No progression inside a match beyond the running totals; each hand is a fresh deal. The menu's Easy /
Normal toggle (`difficulty: true`) only weakens the solo bots; online tables always play Normal. Match
history and per-seat stats (hands won, okey finishes, pairs finishes, streak) are recorded with
`recordMatch` and shown on player cards.

## Scoring and records

The leaderboard score is the player's match points × 100 (`PlayScene.ts:1068, 1318`), so a single
match is worth 0 to 4,000 (five eight-point hands). Higher is better; Easy matches do not set the best.
Online match scores stay off the leaderboard.

## Modes

- **Solo vs 3 bots** (Ayşe, Mehmet, Zeynep), Easy / Normal, 5 hands.
- **Online room (2 players):** the two people plus two Normal bots.
- **Online table (`"multiplayer": 4`, protocol 2.7):** up to four people, bots fill empty seats and stand
  in for anyone who drops; the table sets hands per match (1–21) and seconds per turn. A returning
  player asks the host for the game so far and resumes (`main.ts:59-67`). Quick chat; the host's
  game plays bots and absent players; host hand-over is supported.

## Content

One rule set; deals are generated from a seed. Table felt, rack and tiles are painted in code
(`games/okey/art.ts`).

## Session length

With bots thinking about 1 s and 48 tiles in the pile, a hand lasts 3–6 minutes; a five-hand solo
match is about 15–30 minutes. Online length depends on the table's settings.

## Presentation

2D, modern style (card / strategy / casual genres) in landscape only: a green felt table, painted
tiles, four seats with portraits. The player's platform character is used for their own seat, and the
bots get the characters nobody chose (`PlayScene.ts:171-200`). Juice: drawn tiles arc across the
table, the okey finish gets a celebration, bursts and chips sounds, a pulsing turn ring and timer.
Sounds: Kenney `sfx-casino` and `sfx-interface`, plus `oga/junkala-sfx` fanfare and coins.

## Open questions and issues

1. **A shared first place is reported as a loss.** `finishMatch` sets `win` only when the player's
   total is the unique best; on a tie the title reads "Winner: You, Ayşe" while the result screen uses
   the loss styling and GHA_END gets `won: false` (`games/okey/PlayScene.ts:1314-1320`).
2. **Credits omit the OGA sounds.** `game.json` credits only "Audio: Kenney", but the okey-finish
   fanfare and the coins come from `oga/junkala-sfx` (`games/okey/game.json:30`,
   `games/okey/main.ts:25-26`).
