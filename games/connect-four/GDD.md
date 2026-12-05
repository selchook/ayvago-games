---
slug: connect-four
title: { en: Connect Four, tr: Dört Bağla }
engine: phaser
orientation: portrait
structure: endless
modes: [vs-ai, online-2p]
win: Online only, by lining up four first; a solo run against the computer has no win and ends when the third round is lost.
ends_when: Solo, the third lost round; online, the first line of four, a full board (draw) or the opponent leaving.
won_flag: sometimes
levels: endless
session: 5–10 min solo (rounds of about 1 min; most runs last 5–8 rounds), 1–2 min online
score: Solo, 100 × rival level + 10 per move under 22 + 25 × streak per won round and 25 per draw; online, 100 + the move bonus for a win, 25 for a draw, 0 for a loss.
issues: 2
---

# Connect Four — game design document

## Pitch

The classic drop-four game on a 7 × 6 board. Solo, it is a run of rounds against a computer rival
that gets smarter with every round you win, until you have lost three; online, two players play one
game.

## Goal

- **Solo:** win as many rounds as possible, and quickly, while the rival climbs from Rookie to
  Legend; the score adds up over the run. Over many runs: beat the best score.
- **Online:** line up four before the opponent.

## Core loop

1. Wait for YOUR TURN; a chip bobs over the chosen column.
2. Pick a column and drop; the chip bounces down to the lowest free hole.
3. The rival answers (after 0.35–0.65 s of "AI THINKING").
4. A line of four or a full board ends the round; the board empties and the next round starts.

## Controls

- **Touch / mouse:** tap a column anywhere on the screen below y 110 to drop there; on desktop the
  hover chip follows the pointer (`games/connect-four/PlayScene.ts:85`–`95`).
- **Keyboard:** ← → or A / D pick a column (wrapping round), Space, Enter, ↓, S or Z drop, 1–7 drop
  straight into that column (`PlayScene.ts:96`–`109`). Esc or P pauses a solo game; online games have
  no pause.
- A full column refuses the chip with an error sound and a shake.

## Rules and mechanics

- Board 7 columns × 6 rows; 69 possible four-in-a-row windows (`ai.ts:8`).
- Red (the player solo; the host online) and yellow (the computer solo; the guest online).
- **Solo turn order:** the player opens odd rounds, the computer even rounds (`startRound`,
  `PlayScene.ts:220`).
- **The computer** (`Brain.choose`, `games/connect-four/ai.ts`): with its level's random-move chance it
  plays any legal column; otherwise it takes an instant win, blocks an instant loss, then runs
  negamax with alpha-beta and iterative deepening (centre-first move order, a window-count evaluation
  plus a bonus for the centre column), with a 90 ms time budget per move.
- **Rival ladder** (`LEVELS`, `PlayScene.ts:11`), [search depth, random-move chance]:
  Rookie [1, 45 %], Easy [2, 25 %], Medium [3, 12 %], Tough [4, 5 %], Hard [5, 0], Expert [6, 0],
  Legend [9, 0]. Each won round moves one step up (capped at Legend); losses and draws leave it.
- **Easy difficulty** (`difficulty: true` in `main.ts`; `EASY_LEVELS`, `PlayScene.ts:13`): a three-step
  ladder [1, 60 %], [1, 45 %], [2, 35 %], shown with the names Rookie, Easy and Medium. Easy runs are
  practice and stay off the leaderboard.
- **Lives (solo):** 3; a lost round costs one and resets the streak. A draw costs nothing.
- **Online:** host = red, guest = yellow; each move is sent as `{ column, move number }` and applied on
  the other side when it is their turn (`takeRemote`, `PlayScene.ts:124`); both sides run the same
  rules and reach the same verdict. Who moves first follows the core rule: the host in the first
  game, then the previous game's winner (alternating after a draw) (`net.recordResult`,
  `src/core/net.ts`).

## How a round ends

- **Solo, loss:** the third lost round ends the run: `this.endGame({ delay: 1600 })` at
  `games/connect-four/PlayScene.ts:314`. No `win`, no title: "GAME OVER" / "OYUN BİTTİ". This is the
  only end of a solo run; winning rounds never ends it, even at Legend.
- **Online, win / loss / draw:** the game ends at the first line of four or a full board:
  `this.endGame({ win, title, draw: winner === 0, delay: 1800 })` at `PlayScene.ts:350`, with the
  title "YOU WIN!" (`win: true`), "YOU LOSE" or "DRAW" (`win: false`).
- **Online, opponent left:** the core ends the match as a win for the player who stayed:
  `endGame({ win: true, title: t('peerLeft') })` at `src/core/ArcadeScene.ts:77` ("Your opponent
  left").
- **Unreachable path:** `aiMove` calls `finishRound(0, null)` (a draw) when the computer has no legal
  column (`PlayScene.ts:245`), but a full board is already caught after every drop
  (`PlayScene.ts:275`).
- **Win reachability:** solo, never (`won_flag` stays false); online, whenever the player wins.
- **Ads:** no `ads` block in `games/connect-four/main.ts`, so no continue and no 2× reward.

## Progression and difficulty

- Within a run, every won round promotes the rival one step: on Normal a player reaches Legend after
  six wins; on Easy the ladder tops out after two.
- The rival's name, the streak and the HUD level (the rival step + 1) show in chips.
- Nothing carries over between runs besides the best score. The menu offers Easy / Normal.

## Scoring and records

- **Solo won round** (`finishRound`, `PlayScene.ts:296`–`297`): 100 × (rival step + 1, the level just
  beaten) + 10 × max(0, 22 − the player's moves this round) + 25 × the streak after this win.
- **Solo draw:** +25. **Solo loss:** nothing.
- **Online:** the score is set, not added: 100 + the move bonus for a win, 25 for a draw, 0 for a loss
  (`PlayScene.ts:338`–`342`).
- The run's total (solo) or the set value (online) goes to GHA_END; higher is better.

## Modes

- **Against the computer** (solo menu PLAY), Easy or Normal, as above.
- **Online, two players** (`"multiplayer": true`): one game per match; rematches through the core's
  result screen. There is no pause online. A player who leaves hands the other a win.

## Content

One board; no handcrafted content. The AI is in `games/connect-four/ai.ts`.

## Session length

A round takes about 15–25 moves at 1–3 s each, so about a minute. Most players beat the first three
or four rivals and lose three rounds from Tough onwards, so a solo run lasts about 5–8 rounds (5–10
minutes). An online game takes 1–2 minutes.

## Presentation

2D, modern style, fixed portrait (720×1280). Kenney boardgame chips (the red-white chip; the white
chip tinted yellow for the second side), a blue board with cut holes painted on a canvas. Juice:
bouncing chip drops, dust bursts, the winning line pulsing with bursts, shakes and flashes on wins and
losses, a big round banner, chips tumbling off the board between rounds. Sounds: Kenney `sfx-casino`
chip sounds and `oga/junkala-sfx` (menu move, blip, fanfare, negative, neutral, error). No platform
character.

## Open questions and issues

1. **The online first-mover text is only true for the first game.** `game.json` howTo and the
   guide say the host plays red "and moves first"; the code starts each online game with
   `net.myTurnFirst` (`games/connect-four/PlayScene.ts:219`), which after a rematch is the previous
   winner (alternating after a draw) (`src/core/net.ts`, `recordResult`). The guide's FAQ about turns
   and the in-game string `nextFirst` are consistent with the code; the howTo is not.
2. **The Legend's "nine moves ahead" is capped by a 90 ms budget.** `choose(…, 90)`
   (`games/connect-four/PlayScene.ts:244`, `ai.ts:99`) stops the iterative deepening when the time runs
   out, so on a slow phone Expert and Legend may search the same depth and play alike; the guide
   promises Legend "searches nine moves ahead".
