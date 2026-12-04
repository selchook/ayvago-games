---
slug: ultimate-tictactoe
title: { en: Ultimate Tic-Tac-Toe, tr: Süper XOX }
engine: phaser
orientation: portrait
structure: endless
modes: [vs-ai, online-2p]
win: Solo has none (rounds repeat until 3 lives are lost); online, three small boards in a line.
ends_when: Solo, the third lost round; online, one round (win, loss or draw) or the opponent leaving.
won_flag: sometimes
levels: endless (rival ladder of 6 levels, 3 on Easy)
session: 6–15 min solo (a round is 40–60 moves, 1.5–3 min; three lost rounds end it); 2–4 min online
score: Solo, 100 x level + 5 per move under 40 + 25 x streak per round won, 10 x level per small board, 30 per draw; online, 100 + move bonus for a win, 25 for a draw.
issues: 1
---

# Ultimate Tic-Tac-Toe — game design document

## Pitch

Nine tic-tac-toe boards inside a big one: the square you take decides which small board your opponent
must play next. Win three small boards in a line to take the round, against a computer rival that
gets stronger with every win, or a friend online.

## Goal

Solo: win as many rounds as possible against a climbing rival (Rookie to Grandmaster) before losing
three rounds. Online: win the single round. Over many rounds: a higher best score.

## Core loop

1. Find the glowing board you are sent to (or PLAY ANYWHERE).
2. Place your mark; its position sends the opponent to the matching board.
3. Three in a row wins a small board; three small boards in a line win the round.
4. Solo: next round with sides swapped and, after a win, a stronger rival.

## Controls

- **Touch / mouse:** tap an empty square on a glowing board; with a mouse, hovering shows a ghost
  mark (`PlayScene.ts:124-135`).
- **Keyboard:** arrows or WASD move the cursor, Space, Enter or Z play (`PlayScene.ts:137-141`).
  Esc or P pauses (solo).
- **Gamepad:** the house mapping (d-pad moves, A plays).

## Rules and mechanics

- **Board** (`PlayScene.ts:6-8`): a 3x3 grid of 222 px small boards with 74 px cells.
- **Sending rule** (`rules.ts:74`): after a move in cell c, the next player must play in small board
  c; if that board is closed (won or full), they may play in any open board.
- **Small boards:** three in a row claims the board; a full board without a line is closed for
  nobody and can block big lines.
- **Round result** (`rules.ts:61-72`): three claimed boards in a line win; when every board is closed
  with no line the round is a draw.
- **Sides (solo):** odd rounds you are X and move first, even rounds O and the rival opens
  (`PlayScene.ts:232`). Online, the round's starter is X.
- **Rival AI** (`rules.ts:99-113`, `PlayScene.ts:301-313`, `:433-441`): Monte Carlo tree search run in
  12 ms slices per frame. It first takes any move that wins the round outright (`tactical`), then the
  search's best move, and with a level's "slip" chance plays a random legal move instead. Levels
  (search ms / slip): Rookie 60 / 30%, Apprentice 160 / 12%, Adept 350 / 4%, Tough 650 / 0,
  Expert 1000 / 0, Grandmaster 1500 / 0. Easy uses its own ladder: 25 / 50%, 40 / 40%, 80 / 30%.
  The search stops at 950 ms of wall time (`AI_WALL_MS`), and the AI always waits at least 450 ms.
- **Lives (solo):** 3; a lost round costs one, a draw costs nothing. A win raises the rival one level
  (capped at the top of the ladder) and the streak by one; a loss resets the streak.

## How a round ends

- **Solo loss (the only solo end):** losing the third round calls `endGame({ delay: 2200 })` at
  `PlayScene.ts:411` without `win`; the result screen shows the default GAME OVER. Won and drawn
  rounds do not end the session.
- **Online win / loss / draw:** every online round ends the match after one round with
  `endGame({ win, title, draw, delay: 2200 })` at `PlayScene.ts:392`: `win: true` and YOU WIN! when
  your line completes, YOU LOSE for the opponent's, DRAW when every board closes without a line.
  The host can then call a rematch.
- **Online, opponent leaves:** the core ends the match as a win titled "Your opponent left"
  (`src/core/ArcadeScene.ts:77`).
- **Other:** quitting from the pause menu (solo).

Solo has no win state: it is endless and always ends in a loss (`win: false`), so `won_flag` is only
true for online wins. No rewarded ads: the definition (`main.ts:5`) has no `ads`.

## Progression and difficulty

Within a solo session the rival climbs one level per round you win, from Rookie (level 1) to
Grandmaster (level 6), and stays there; losses do not lower it. The menu offers Easy and Normal
(`difficulty: true`, `main.ts:9`); Easy uses a 3-level ladder of weak, careless rivals and is not
ranked. Nothing carries over between sessions except the best score.

## Scoring and records

Solo (`PlayScene.ts:356`, `:397`, `:407`):

- Each small board you claim: 10 x rival level.
- Each round you win: 100 x rival level + 5 x max(0, 40 − your moves) + 25 x streak.
- Each drawn round: 30.

The session total (higher is better) is reported in GHA_END and kept as the best. Online the score is
set to 100 + 5 per move under 40 for a win, 25 for a draw, 0 for a loss (`PlayScene.ts:386-389`);
online results stay off the leaderboards.

## Modes

- **Solo vs the rival:** Easy or Normal, endless rounds, 3 lives.
- **Online 2 players:** one round per match; moves are sent as messages (`PlayScene.ts:144`,
  `:297`); the HUD shows the opponent's name; the host offers a rematch.

## Content

One board, generated play; rules and the AI in `rules.ts`. Marks drawn in code.

## Session length

A round is about 40–60 moves, 1.5–3 minutes including the rival's thinking (up to about 1 s a move).
A solo session lasts until three rounds are lost, typically 4–7 rounds, so about 6–15 minutes.
An online match is one round, 2–4 minutes.

## Presentation

2D, modern style, portrait. Pink X and cyan O marks drawn in code, glowing allowed boards, big
marks stamped on claimed boards with bursts and shake, a line across the big grid for the round win,
green or red flashes. Status, rival and streak in HUD chips; "AI THINKING" with animated dots.
Sounds from Kenney and Junkala's OGA effects. Does not use the platform character.

## Open questions and issues

1. The top two rival levels are not stronger than Tough. The search adds at most 12 ms per frame and
   stops at 950 ms of wall time (`PlayScene.ts:12`, `:437-439`), so at 60 fps it reaches only about
   680 ms of search: Tough (650 ms) finishes its budget, while Expert (1000 ms) and Grandmaster
   (1500 ms, `rules.ts:105-106`) are both cut to roughly the same ~680 ms. The six-level ladder
   effectively tops out at level 4.
