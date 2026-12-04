---
slug: backgammon
title: { en: Backgammon, tr: Tavla }
engine: phaser
orientation: landscape
structure: match
modes: [vs-ai, online-2p]
win: Reach 5 match points first (a game is 1 point, a gammon / mars 2).
ends_when: One side reaches 5 match points, or the opponent leaves an online match.
won_flag: sometimes
levels: one match to 5 points (3–9 games)
session: 15–30 min (a game of about 25 turns each takes 3–5 min; a match is 3–9 games)
score: 10 per hit and 2 per checker borne off (by the player), 100 per game won (250 for a gammon), plus 300 + 50 × the point margin for the match.
issues: 1
---

# Backgammon — game design document

## Pitch

Turkish-style tavla: fifteen checkers each, two dice, no doubling cube. Race your checkers round the
board, hit lone enemy checkers, build points, gather everything home and bear off first. A match runs
to 5 points against a computer that sharpens after every game you take from it, or against a friend
online.

## Goal

Win the match to 5 points: bear off all fifteen checkers first in each game, ideally before the
opponent bears off any (a gammon, "mars", worth 2). Over many matches: a higher score.

## Core loop

1. The dice roll on their own at the start of each turn.
2. Tap a checker with a green ring, then a glowing target (a cyan target uses both dice on one
   checker); repeat until the dice are used.
3. Press DONE (or UNDO steps first); the opponent plays.
4. When one side has borne off all fifteen, points are awarded and the winner opens the next game.

## Controls

- **Touch / mouse:** tap a checker, then its target; tapping the selected checker again sends it to its
  first target. UNDO and DONE sit on the right-hand panel; a chat button top-left; tapping a player
  card opens their stats (`games/backgammon/PlayScene.ts:186`–`192`).
- **Keyboard** (`PlayScene.ts:193`–`200`): ← → or A / D cycle checkers or targets; Space, Enter, ↑, W
  or Z pick up, put down and confirm; ↓ or S deselect; X, Backspace or U undo; Tab or I opens the
  player card; C opens quick chat. Esc or P pauses solo; online has no pause.
- A turn with no legal move shows NO MOVES and passes after 1.3 s; a turn that bears off the last
  checker confirms itself (`PlayScene.ts:683`–`693`).

## Rules and mechanics

All rules are pure functions in `games/backgammon/rules.ts`:

- **Position:** each side counts its own points 24 → 1, bar = 25, borne off = 0; the standard start
  (2 on 24, 5 on 13, 3 on 8, 5 on 6) (`initial`, `rules.ts:15`).
- **Moves:** each die moves one checker; doubles are played four times (`diceList`). A point with two
  or more enemy checkers is closed; landing on a single enemy checker hits it to the bar. A checker on
  the bar must enter first. Bearing off needs every checker home; a die higher than needed bears off
  from the highest occupied point (`singleMoves`, `rules.ts:43`).
- **Forced use:** only moves that use as many dice as possible are legal, and if only one of two
  different dice can be played, it must be the larger (`legalSteps`, `rules.ts:104`).
- **Game result:** 1 point, or 2 when the loser has borne off nothing (mars / gammon). There is no
  triple backgammon and no doubling cube (`result`, `rules.ts:152`).
- **First game:** solo, an opening roll of one die each decides who starts (ties roll again); the
  starter then rolls fresh. Online, the core's round starter (`net.starter`) begins with no opening
  roll. After each game, its winner opens the next (`PlayScene.ts:1001`–`1006`).
- **The computer** (`chooseTurn`, `rules.ts`): enumerates every distinct end position of its turn,
  takes a winning one if there is one, otherwise the best heuristic value (pip race and checkers off;
  with contact: made points weighted toward the home board, primes, enemy checkers on the bar, own bar
  checkers, blot risk from a shot table) plus random noise.
- **Rival ladder:** Rookie, Amateur, Café Regular, Pro, Grandmaster with noise 16, 9, 5, 2, 0
  (`LEVELS`, `rules.ts`). It climbs one step after every game the player wins and never drops. **Easy**
  stops at Amateur (`EASY_TOP = 1`) and adds 8 noise; Easy matches are not ranked.
- **Online:** the mover rolls and sends the dice, then sends the whole turn as steps; the receiver
  checks it with `playTurn` and ignores an invalid turn (`PlayScene.ts:619`). Quick chat with house
  phrases both ways; solo, the computer "says" a few lines (hello, hits, slow play after 25 s).

## How a round ends

- **Win / loss:** when either side reaches 5 match points, `gameWon` calls
  `this.endGame({ win: matchWin, title: matchWin ? t('youWin') : t('youLose'), delay: 3200 })` at
  `games/backgammon/PlayScene.ts:999` ("YOU WIN!" with `win: true`, or "YOU LOSE"). The same line
  serves solo and online. Reachable by winning 3–5 games.
- **Online, opponent left:** at a two-seat platform table, `onSeatLeave` ends the match as a win for
  the one who stayed: `this.endGame({ win: true, title: t('peerLeft'), delay: 300 })` at
  `PlayScene.ts:243`; in an old-style room the core does the same at `src/core/ArcadeScene.ts:77`.
- No draw is possible. Quitting from the pause menu (solo) ends without a result screen.
- **Ads:** no `ads` block in `games/backgammon/main.ts`, so no continue and no 2× reward.

## Progression and difficulty

- Within a match the computer gets stronger after every game the player wins (up to Grandmaster on
  Normal, Amateur on Easy).
- Nothing carries over besides the best score and a recorded match result (`recordMatch`). The menu
  offers Easy / Normal.

## Scoring and records

- During play: +10 per hit and +2 per checker borne off by the player; UNDO takes them back
  (`stepPoints`, `PlayScene.ts:1026`).
- Per game won: +100 × points (+50 more for a gammon: 250).
- Match won: +300 + 50 × (my points − theirs) (`PlayScene.ts:992`).
- A lost match keeps the points earned on the way. The total goes to GHA_END; higher is better.

## Modes

- **Against the computer,** Easy or Normal, one match to 5.
- **Online, two players** (`"multiplayer": 2`: a two-seat table in the ayvago.com lobby, no bots; old
  room links still work): the same match, with quick chat; a player who leaves loses.

## Content

One board and rule set; five rival levels. Board, checkers and dice are painted in code (`art.ts`).

## Session length

A game lasts roughly 20–30 turns per side; with the dice and step animations (about 0.3 s a step) and a
few seconds of thought per player turn, a game takes 3–5 minutes. A match to 5 takes 3–9 games, so
about 15–30 minutes.

## Presentation

2D, modern style, fixed landscape (1280×720). A wooden board, checkers and dice painted in code; Kenney
game-icons for UNDO and DONE; player cards with the platform characters' front poses (the player's own
character, the peer's or a random one for the computer) and per-side stats (match points, games, gammons,
hits, pips, borne off). Juice: dice tumbles, sliding checkers, hit bursts and shakes, banners for
games and the match, confetti bursts, pulsing match dots. Sounds: Kenney `sfx-casino` (dice, chips) and
`sfx-impact` (wood), `oga/junkala-sfx` (menu, blips, power-up, fanfare, negative).

## Open questions and issues

1. **The guide's opening roll is solo only.** `guide.json` says "Before the first game each side
   throws one die and the higher number starts"; online the first game starts with `net.starter`
   and no opening roll (`games/backgammon/PlayScene.ts:221`, `:227`).
