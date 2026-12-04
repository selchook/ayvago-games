---
slug: dots-and-boxes
title: { en: Dots and Boxes, tr: Kutu Kapmaca }
engine: phaser
orientation: portrait
structure: endless
modes: [vs-ai, online-2p]
win: Solo has none (a ladder of AI rivals until three rounds are lost); online, taking more of the 25 boxes.
ends_when: Solo, the third lost round; online, the one round of 25 boxes ends or the opponent leaves.
won_flag: sometimes
levels: 5 AI rivals (3 on Easy), the last repeats endlessly
session: 6–12 min solo (2 min a round, three lives); about 2 min online
score: Solo, 10 per box (+5 per earlier closing line in the turn) plus a win bonus per round; online, 10 per box.
issues: 2
---

# Dots and Boxes — game design document

## Pitch

The pencil-and-paper classic on a 6 × 6 grid of dots: join two dots per turn, close a box's fourth
side to claim it and move again, and outwit a ladder of computer rivals that learn the chain game.

## Goal

Solo: win as many rounds as possible against ever stronger rivals before losing three rounds, for a
high score. Online: take more of the 25 boxes than a friend.

## Core loop

1. Pick a free line (tap, or move the keyboard cursor).
2. If it closes a box, claim it and draw again; otherwise the turn passes.
3. Avoid drawing a box's third side; when only chains are left, sacrifice the shortest ones.
4. When all 25 boxes are taken the round is scored, the board clears and the next rival plays.

## Controls

- **Touch / mouse:** tap between two dots; the nearest free line within half a cell is drawn
  (`games/dots-and-boxes/PlayScene.ts:98-104,160-173`). The mouse highlights it on hover.
- **Keyboard:** arrows / WASD move a line cursor, X, Shift or Tab flips it between horizontal and
  vertical, Space, Enter or Z draws it (`PlayScene.ts:105-126`). Esc / P pause (solo only).
- **Gamepad:** house mapping (D-pad moves the cursor, A draws, B is X and flips).

## Rules and mechanics

- Board: 5 × 5 boxes, 6 × 6 dots, 60 lines (`games/dots-and-boxes/ai.ts:1-7`).
- Drawing a box's fourth side claims it (two at once if the line is shared) and gives another move
  (`PlayScene.ts:258-291`). The board is full when all 25 boxes are owned.
- Who starts: solo, the player starts odd rounds and the AI even rounds (`PlayScene.ts:214`); online,
  `net.myTurnFirst`.
- **AI rivals** (`ai.ts:98-112`), each a mix of: chance to take an available box (`take`), chance to
  play a safe line that gives no third side (`safe`), giving away as few boxes as possible (`minGive`),
  the double-dealing chain control (decline the last two boxes of a chain, `control`) and an exact
  search once few lines are left (`exact`):
  - Normal ladder: Rookie (take 0.6, safe 0.35), Easy (take 1, safe 0.8), Sly (always safe, minimises
    giveaways), Chainer (chain control, exact at ≤ 11 free lines), Master (exact at ≤ 16).
  - Easy ladder: Novice (0.45 / 0.25), Rookie (0.6 / 0.35), Apprentice (0.8 / 0.6).
- The AI waits 420–700 ms before a move, 260–420 ms for an extra move (`PlayScene.ts:233`).
- Lives: 3 in solo (`PlayScene.ts:48`); a lost round costs one.

## How a round ends

- **Solo, loss:** `games/dots-and-boxes/PlayScene.ts:346` — `endGame({ delay: 2000 })` when lives reach
  0 after a lost round. No `win`, default title **GAME OVER / OYUN BİTTİ**. This is the only way a
  solo run ends: a won round raises the rival and continues, so solo has no win. The in-game banner
  after every round shows YOU WIN! / YOU LOSE (`PlayScene.ts:326-333`), but the result screen does not.
- **Online:** `PlayScene.ts:337` — `endGame({ win, title, draw, delay: 2000 })` after the single round:
  `win: true` with **YOU WIN! / KAZANDIN!** when the player has more boxes, otherwise **YOU LOSE /
  KAYBETTİN** (a **DRAW** branch exists but cannot happen, see issues). The online result screen offers
  a rematch.
- **Online, opponent leaves:** core `src/core/ArcadeScene.ts:77` — `endGame({ win: true, title: 'Your
  opponent left' })`.
- **Other:** pause menu RETRY / MENU in solo (no result screen).
- **Ads:** no `ads` option in `games/dots-and-boxes/main.ts`, so no continue or double.

The won flag is reachable only online.

## Progression and difficulty

Each won round moves to the next rival (`PlayScene.ts:343`); after Master (or Apprentice on Easy)
the last rival repeats. Losses do not lower the rival. The menu's Easy / Normal switch
(`difficulty: true`, `main.ts:9`) picks the ladder; Easy runs are practice (no best, off the board).

## Scoring and records

- Solo, per box claimed by the player: `10 + 5 × (closing lines earlier in the same turn)`
  (`PlayScene.ts:307`), so a chain scores 10, 15, 20 ...
- Solo, per won round: `100 × rival level (1–5) + 10 × box margin + 25 × win streak`
  (`PlayScene.ts:342`). The streak resets on a lost round; drawn rounds are impossible.
- Online: score = 10 × the player's boxes (`PlayScene.ts:336`).
- The run total is the GHA_END score and the best. Higher is better.

## Modes

- **Vs AI:** the ladder above, three lives.
- **Online 2 players** (game.json `multiplayer: true`): one round of 25 boxes through an ayvago.com
  room; moves are sent as `ln` messages with a move number so chains arrive in order
  (`PlayScene.ts:128-134,184-193`). No pause online. A leaving opponent hands the other the win.

## Content

One 5 × 5 board; 5 normal + 3 easy AI rivals defined in `games/dots-and-boxes/ai.ts`.

## Session length

A round has 60 lines, about 30 of them the player's at 2–4 s each plus the AI's short delays, so
1.5–2.5 min. A typical solo run beats Rookie and Easy, then loses three times around Sly or Chainer:
about 6–12 minutes. Online is one round.

## Presentation

2D, modern style, fixed portrait. Neon look: cyan for the player (a ring mark), pink for the rival (a
cross), glowing dots (Kenney puzzle particle), line draw tweens, box pops with rising pitch along a
chain, shake on long chains, flash and bursts at the round's end. Sounds from `oga/junkala-sfx`. No
platform character.

## Open questions and issues

1. **Draws cannot happen.** The board has 25 boxes (`ai.ts:7`), an odd number, so `me === them` is
   impossible: the DRAW banner (`PlayScene.ts:333`), the online `draw` result (`PlayScene.ts:337`) and
   the guide's "a draw costs nothing" (guide.json `about`) describe a case the game never reaches.
2. **Solo never reports a win.** A solo run always ends with GAME OVER (`PlayScene.ts:346`), even after
   beating Master many times; the ladder has no final rival to beat, so the player cannot "finish" the
   game. Decide whether beating Master should be a win.
