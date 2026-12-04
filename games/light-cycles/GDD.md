---
slug: light-cycles
title: { en: Light Cycles, tr: Işık Motorları }
engine: phaser
orientation: portrait
structure: levels
modes: [vs-ai, online-2p]
win: Solo, beat all five rivals in first-to-three matches (CHAMPION!); online, win three rounds first.
ends_when: Solo, the first lost match or the fifth match won; online, the first player to three round wins, or the opponent leaving.
won_flag: sometimes
levels: 5 rivals, each a first-to-three match
session: 2–5 min solo (about 1–1.5 min a match; most players beat 1–3 rivals), a full champion run 6–8 min; 1–2 min online
score: Solo, 5 × rival number per 50 cells ridden, 100 × rival number + cells ridden per won round, 500 × rival number per won match; online, 100 per round won.
issues: 2
---

# Light Cycles — game design document

## Pitch

A Tron-style duel on a neon grid: two light cycles never stop and leave solid walls of light behind
them. Cut your rival off so it crashes first. Solo, beat five ever-smarter rivals in a row to become
champion; online, duel a friend.

## Goal

- **Solo:** win five matches in a row (Rookie, Drifter, Hunter, Cutter, Ghost); a single lost match
  ends the run. Score as much as possible on the way.
- **Online:** win three rounds before the opponent.

## Core loop

1. 3-2-1-GO countdown (a first turn can be queued during it).
2. Ride and turn at right angles; both cycles move one cell per tick and leave a trail.
3. Close the rival's space; the first crash ends the round and the survivor fills a pip.
4. First to three pips takes the match; solo, the next rival comes in faster and smarter.

## Controls

- **Keyboard** (`games/light-cycles/PlayScene.ts:124`): arrows or W A S D point the cycle up, right,
  down or left on screen; Z or Q turns left and X or E turns right relative to the rider. Reversing
  is ignored. Esc or P pauses solo; online has no pause.
- **Touch:** the core floating stick anywhere on the screen (`Controls` with `joystick: true` and
  `StickDir`); every new direction pushed becomes the next turn.
- Turns queue up to three ahead (`Arena.turn`, `arena.ts:52`).

## Rules and mechanics

- **Arena:** 34 × 50 cells of 20 px (`arena.ts:2`), walled. Spawns are point-symmetric: the player
  bottom-left heading up, the rival top-right heading down (`SPAWN`, `arena.ts:10`).
- **Movement:** one cell per tick for both cycles; a cycle crashes when its next cell is a wall, an
  obstacle or any trail (its own included). If both enter the same cell, both crash
  (`Arena.step`, `arena.ts:61`). Both crashing on one tick scores nobody.
- **Speed** (cells/s, `speedFor`, `PlayScene.ts:232`):
  - Normal: `min(18, 9 + 0.7 × rival + 1.2 × (round − 1))` (rival 0–4);
  - Easy: `min(14, 8 + 0.4 × rival + 0.6 × (round − 1))`;
  - online: `min(18, 10 + 1.2 × (round − 1))`.
- **Obstacles** (pink, point-symmetric, spawn lanes kept clear; `makeObstacles`, `arena.ts:13`): solo
  from the second rival, rounds 2+, `2 + floor(rand × min(4, rival + 1))` blocks; online from round 2,
  2–4 blocks.
- **Rival brains** (`aiDir`, `arena.ts:161`), one decision per tick:
  - level 0 (Rookie): goes straight, 10 % of ticks picks any direction (even into a wall);
  - level 1 (Drifter): longest straight run ahead (12 cells look-ahead), 4 % random safe turns;
  - level 2 (Hunter): largest flood-filled area, avoids head-on cells;
  - level 3 (Cutter): roomy moves only, then the best territory (Voronoi) balance;
  - level 4 (Ghost): as Cutter, and once the riders are sealed apart it fills its own area tightly
    with a one-step look-ahead.
- **Easy** (`TUNING.easy`, `PlayScene.ts:24`): brain level `floor(rival × 0.5)` (0, 0, 1, 1, 2), and on
  6 % of ticks the rival does not think at all and rides straight on. Easy runs stay off the
  leaderboard.
- **Online:** the host runs the simulation and sends a state snapshot every tick; the guest sends
  only its turns and sees the field turned 180°, so both players start at the bottom of their screen
  (`setupNet`, `PlayScene.ts:174`).

## How a round ends

A round ends at the first crash (`hostTick`, `PlayScene.ts:370`); the match ends at three round wins
(`roundOver`, `PlayScene.ts:397`); `matchOver` (`PlayScene.ts:424`) ends the game:

- **Solo, win:** the fifth match (Ghost) won: `this.endGame({ win: true, title: t('champion'),
  delay: 1600 })` at `games/light-cycles/PlayScene.ts:438` ("CHAMPION!" / "ŞAMPİYON!"). Reachable
  after 15 won rounds without losing a match.
- **Solo, loss:** any match lost: `this.endGame({ delay: 1400 })` at `PlayScene.ts:434` (no `win`, no
  title: "GAME OVER" / "OYUN BİTTİ").
- **Online, win / loss:** `this.endGame({ win: won, title: won ? t('youWin') : t('youLose'),
  delay: 1400 })` at `PlayScene.ts:431`.
- **Online, opponent left:** the core ends the match as a win: `endGame({ win: true, title:
  t('peerLeft') })` at `src/core/ArcadeScene.ts:77`.
- **Ads:** no `ads` block in `games/light-cycles/main.ts`, so no continue and no 2× reward.

## Progression and difficulty

- Within a match every round is 1.2 cells/s faster (0.6 on Easy) and, from rival 2, has obstacles.
- Each next rival is 0.7 cells/s faster (0.4 on Easy), thinks one brain level higher and brings more
  obstacles. The HUD shows ROUND n and the rival number n/5; the opponent's chip carries its name in its
  colour.
- The fastest solo round reachable is rival 5, round 5: 16.6 cells/s on Normal, 12.0 on Easy.
- Nothing carries between runs besides the best score. The menu offers Easy / Normal.

## Scoring and records

- Solo (`PlayScene.ts:369`, `:388`, `:436`): every 50 ticks survived +5 × (rival number 1–5); a won
  round +100 × rival number + the ticks ridden that round; a won match +500 × rival number.
- Online: the score is set to 100 × rounds won (300 for the winner) (`PlayScene.ts:428`).
- Higher is better; the solo total goes to GHA_END and the best.

## Modes

- **Solo against five computer rivals,** Easy or Normal.
- **Online, two players** (`"multiplayer": true`): one first-to-three match, the host simulates; no
  pause and no Easy. A player who leaves hands the other the win.

## Content

Five rivals (names `r0`–`r4` in `main.ts`, colours in `RIVAL_COLORS`), one arena with generated
symmetric obstacles; no handcrafted maps.

## Session length

A round at 9–17 cells/s over a 34 × 50 grid lasts about 5–20 s, plus a 2.4 s countdown and a 2.1 s
pause; a match of 3–5 rounds takes about 1–1.5 minutes. Most players beat the first one to three
rivals (2–5 minutes); a full champion run takes 6–8 minutes.

## Presentation

2D, retro-genre neon look in a fixed portrait (720×1280). Grid, trails (render textures with glow
layers), cycles and obstacles are drawn in code; the head glow is the Kenney particle-pack circle.
Juice: gliding heads between ticks, crash bursts, shake and flashes, de-rez flicker of a crashed trail,
a countdown with banners, pip pops, confetti bursts on a match win. Sounds from `oga/junkala-sfx`
(menu move, blips, power-up, explosion, coins, neutral, portal, fanfare, negative). No platform
character.

## Open questions and issues

1. **The guide's speed ranges are never reached.** The FAQ says the cycles ride "8 to 14 cells a
   second instead of 9 to 18"; these are the caps in `TUNING` (`games/light-cycles/PlayScene.ts:22`–`25`),
   but with five rivals and at most five rounds the fastest solo round is 16.6 cells/s on Normal and
   12.0 on Easy (`speedFor`, `PlayScene.ts:235`). The code comment (`PlayScene.ts:20`) says Easy rides
   8–12.4.
2. **Dead code for start swapping.** `startRound` always sends `sw = false` (`PlayScene.ts:251`), so
   the `swap` path in `beginRound` and `Arena.reset` (`arena.ts:36`–`39`) and the `sw` field of the
   round message are never used. The comment explains why the swap was dropped; the plumbing remains.
