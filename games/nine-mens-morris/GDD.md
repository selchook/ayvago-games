---
slug: nine-mens-morris
title: { en: Nine Men's Morris, tr: Dokuz Taş }
engine: phaser
orientation: portrait
structure: match
modes: [vs-ai, online-2p]
win: Solo has none (a ladder of games until three are lost); online, leave the rival with two stones or no move.
ends_when: Solo, the third lost game; online, one game ends in a win, a loss, a 50-ply draw or the opponent leaving.
won_flag: sometimes
levels: 6 AI rivals on Normal (Rookie to Grandmaster), 3 on Easy
session: 10–30 min solo (2–4 min per game, a run of 5–10 games); 3–5 min online
score: Solo, 10 × rival level per capture, 100 × level + 15 per stone left + 25 × streak per win, 30 per draw.
issues: 1
---

# Nine Men's Morris — game design document

## Pitch

The classic mill game (dokuz taş): place nine stones each, slide them along the lines, fly when
down to three, and close mills to take the rival's stones. Solo it is a ladder of six ever stronger
computer rivals; online it is one game against a friend.

## Goal

Solo: win as many games as possible, climbing the rival ladder, before losing three. Online: win the
game. Many rounds: a higher best score.

## Core loop

1. Place a stone (first phase) or move one along a line (second phase), or fly (three stones left).
2. Close a mill (three in a row) and take a rival stone.
3. The rival answers; repeat until one side is down to two stones or cannot move.
4. Solo: next game against the next rival, colours swapped.

## Controls

- **Touch / mouse:** tap a point to place; tap your stone, then the target; after a mill, tap the
  rival stone to take. The mouse cursor follows the pointer.
- **Keyboard:** arrows / WASD move between points, Space / Enter / Z act, X drops the selection
  (`PlayScene.ts:115`). Esc / P pause (solo only).
- A prompt under the board always says the next step ("Place a stone on an empty point" ...).

## Rules and mechanics

All rules are in `rules.ts`:

- 24 points, 16 mills (`MILLS`, `rules.ts:17`), 9 stones each (`STONES`).
- **Placing:** while a player has stones in hand they place on any empty point.
- **Moving:** once both hands are empty, a stone slides to an adjacent empty point.
- **Flying:** a player with no stones in hand and exactly 3 on the board may move any stone to any
  empty point (`flying`, `rules.ts:70`); "TIME TO FLY!" pops up.
- **Mill:** closing a mill removes one rival stone; stones in a mill are protected unless all rival
  stones are in mills (`removable`, `rules.ts:64`). A move that closes two mills still takes one.
- **End of a game** (`result`, `rules.ts:140`, checked for the side to move): fewer than 3 stones
  (hand + board) loses; no legal move in the moving phase loses; 50 plies in the moving phase with no
  capture is a draw (`DRAW_PLIES`). A hint "No capture soon means a draw" appears 10 plies before.
- **Colours:** the light stones move first. Solo: the player is light in odd games and dark in even
  ones (`PlayScene.ts:221`). Online: the room's starter is light.
- **AI** (`choose`, `rules.ts:193`): iterative-deepening negamax with alpha-beta, captures searched
  first, a time budget per level, run in a Web Worker (`ai-worker.ts`, `ai-client.ts`) with a
  main-thread fallback. Evaluation: material (120 per stone), mills and open two-in-a-rows, mobility.
  A "thinking" pause of 350–550 ms.

| Level | Name | Depth | Time | Noise (chance of a random top-4 move) |
|---|---|---|---|---|
| 1 | Rookie | 1 | 80 ms | 35% |
| 2 | Apprentice | 2 | 150 ms | 12% |
| 3 | Adept | 3 | 250 ms | 4% |
| 4 | Tough | 4 | 400 ms | 0 |
| 5 | Expert | 5 | 600 ms | 0 |
| 6 | Grandmaster | 7 | 700 ms | 0 |

Easy (`EASY_LEVELS`, `rules.ts:185`): three levels, depth 1 / 1 / 2 with 65% / 50% / 35% noise,
shown with the first three names.

## How a round ends

- **Solo, the third lost game:** `games/nine-mens-morris/PlayScene.ts:525`,
  `endGame({ delay: 2400 })`, no `win`, no title: the core's "GAME OVER" / "OYUN BİTTİ". Each lost
  game costs one of 3 lives (`PlayScene.ts:517`); a won game raises the rival one level (capped at
  the last); a draw costs nothing. Solo has no win state: the ladder caps at Grandmaster and games go
  on until the lives are gone.
- **Online, one game:** `games/nine-mens-morris/PlayScene.ts:506`,
  `endGame({ win, title: draw ? 'DRAW' : win ? 'YOU WIN!' : 'YOU LOSE', draw, delay: 2400 })`.
  `win: true` for the winner.
- **Online, the opponent leaves:** the core ends with `win: true` and "Your opponent left"
  (`src/core/ArcadeScene.ts:77`).
- **Other:** quitting from the pause menu (solo).
- **Ads:** no `ads` entry in `main.ts`; no continue and no doubled reward.

## Progression and difficulty

Solo, within a run: every win promotes the rival (Rookie → Grandmaster on Normal, three steps on
Easy), and the streak bonus grows; losses take lives. The menu's Easy / Normal toggle
(`difficulty: true`) picks the ladder; Easy runs are practice and not ranked. Nothing is saved
between runs except the best.

## Scoring and records

Solo (`PlayScene.ts:460`, `:511`): each capture `10 × level`; a won game `100 × level + 15 × own
stones left + 25 × streak`; a draw 30 (level = 1 for Rookie ... 6 for Grandmaster). Online the score
is set at the end: a win `100 + 10 × captures + 15 × stones left`, a draw 25, a loss 0. Higher is
better.

## Modes

- **Against the computer:** the ladder above, 3 lives.
- **Online, 2 players** (`"multiplayer": true`): one game; moves are sent as `{ f, t, x, n }`
  (from, to, captured point, move number) and checked against the rules on arrival.

## Content

One board; no levels beyond the six AI settings.

## Session length

A game is 18 placements plus 10–40 moving plies; at 3–5 s per player move and under a second per AI
move that is 2–4 minutes. A Normal run usually wins 3–5 games before losing three: 15–30 minutes.

## Presentation

2D, modern style, portrait 720×1280. A drawn wooden board, canvas-rendered light and dark stones,
stones in hand above and below the board, a turn chip with the stone's icon. Mill glow and burst,
capture shake, tumbling stones for the loser, banners per game. Kenney `sfx-casino` chip sounds and
`oga/junkala-sfx`. No platform character.

## Open questions and issues

1. Online there is no move timer: a player who stops moving without leaving the room stalls the
   game indefinitely (`games/nine-mens-morris/PlayScene.ts:541`, `updateGame` is empty; turns are
   driven only by input and messages).
