---
slug: neon-pong
title: { en: Neon Pong, tr: Neon Pong }
engine: phaser
orientation: portrait
structure: match
modes: [vs-ai, online-2p]
win: Solo, win all five first-to-7 matches against a sharpening CPU (CHAMPION!); online, reach 7 first.
ends_when: Solo, the CPU reaches 7 in any match or the fifth match is won; online, either side reaches 7 or the opponent leaves.
won_flag: sometimes
levels: 5 matches (rounds) of first to 7
session: 6–12 min solo (a match is 1.5–2.5 min; five for the full ladder); about 2 min online
score: Solo, 5 + rally per return, 100 × round + 10 × rally per point won, 500 × round + 100 per CPU point short of 7 per match; online, the points won (0–7).
issues: 0
---

# Neon Pong — game design document

## Pitch

Classic Pong stood on its end in neon: slide your paddle at the bottom of a tall table, angle the ball
off the paddle's edge, curve it with spin, and beat a CPU that gets sharper every match. Or play a friend
online.

## Goal

Solo: win five matches in a row (first to 7 each) to become CHAMPION; losing any match ends the run.
Score points for long rallies and lopsided wins. Online: be first to 7.

## Core loop

1. Serve from the centre (random angle ±28°) towards whoever lost the last point.
2. Slide under the ball; where it hits the paddle sets the return angle (up to 52°), paddle motion adds
   spin that curves the ball.
3. Each return speeds the ball 4.5 % up to the round's cap; get it past the CPU to score.
4. First to 7 wins the match; the next match starts against a stronger CPU.

## Controls

- **Touch:** put a finger anywhere below y 130 and slide; the paddle follows
  (`games/neon-pong/PlayScene.ts:124-126`).
- **Mouse:** the paddle follows the pointer without clicking.
- **Keyboard:** ← → / A D slide at 820 px/s (`PlayScene.ts:183-194`). Esc / P pause (solo).
- **Gamepad:** house mapping (stick / D-pad).

## Rules and mechanics

- Table 720 wide between walls at x 24 and 696; player paddle at y 1110, CPU at y 210, paddles 170 × 40,
  ball radius 17 (`PlayScene.ts:4-5`). A ball past y 120 is the player's point, past y 1210 the CPU's.
- **Ball speed** (`PlayScene.ts:142-158,259-266`): serve at `500 + 40 × round` px/s, ×1.045 per paddle
  hit, capped at `850 + 80 × round` (×0.85 on Easy).
- **Spin:** paddle velocity / 1400 (clamped ±1) adds a sideways curve of 1100 px/s² × spin; it decays
  (e^−1.8t) and flips at half strength off a wall (`PlayScene.ts:225-247`).
- **CPU** (`PlayScene.ts:8-14,160-163,205-213`): per round, max speed 320 → 650 px/s, aim error ±175 → ±112
  px, reaction 0.4 → 0.1 s, and it starts tracking once the ball is within 560 → 1000 px. It predicts wall
  bounces but not spin; otherwise it drifts toward the ball's side.
- **Easy** (`PlayScene.ts:20-23`): the CPU climbs the table at half pace (tiers 1, 1, 2, 2, 3), 75 % speed,
  1.4× error, 1.6× reaction delay, 0.85× vision; the ball is 15 % slower.

## How a round ends

- **Solo, loss:** `games/neon-pong/PlayScene.ts:312` — `endGame({ delay: 900 })` when the CPU reaches 7 in
  any match. Default title **GAME OVER / OYUN BİTTİ**, `win` false.
- **Solo, win:** `PlayScene.ts:323` — `endGame({ win: true, title: t('champion'), delay: 1500 })` after
  winning match 5. Title **CHAMPION! / ŞAMPİYON!**.
- **Online:** `PlayScene.ts:447` — `endGame({ win, title: win ? YOU WIN! : YOU LOSE })` when either side
  reaches 7 (`finishOnline`, called from `:414` on the host and `:463` on the guest).
- **Online, opponent leaves:** core `src/core/ArcadeScene.ts:77`, `win: true`, "Your opponent left".
- **Other:** pause menu RETRY / MENU (solo).
- **Ads:** no `ads` option in `games/neon-pong/main.ts`.

A solo win is reachable: five match wins against the strongest CPU tier (650 px/s, ±112 px error).

## Progression and difficulty

Each solo match raises the CPU tier and the ball's serve and top speeds. The ladder ends after five
matches. The menu's Easy / Normal switch (`difficulty: true`) applies to solo only; Easy runs are
practice. Nothing carries between runs.

## Scoring and records

Solo (`PlayScene.ts:269-273,297,318-319`): each player return `5 + rally`; each point won
`100 × round + 10 × rally`; each match won `500 × round + 100 × (7 − CPU points)`. The total is the
GHA_END score and the best; higher is better. Online the score is set to the player's points, 0–7
(`PlayScene.ts:433`).

## Modes

- **Vs AI:** the five-match ladder.
- **Online 2 players** (`multiplayer: true`): one first-to-7 match at speed tier 2. The host simulates the
  ball and scoring and sends snapshots about 20 times a second; the guest sees the field mirrored with
  its own paddle at the bottom, predicts the ball between snapshots and blends; the remote paddle gets
  18 px of hit slack (`PlayScene.ts:25-30`). The round's starter serves first. No pause online.

## Content

One table; five CPU tiers in the `AI` table (`PlayScene.ts:8-14`).

## Session length

A first-to-7 match takes about 1.5–2.5 minutes (serves every 1 s, rallies of a few seconds). A run that
loses in match 2 or 3 is 3–6 minutes; the full ladder about 10–12 minutes.

## Presentation

2D, modern style, fixed portrait. Neon grid and glowing walls, Kenney puzzle paddles and ball with additive
glows, a spark trail that turns pink with spin, hit bursts and paddle squash, flashes and shake on
points, pitch rising with the rally. Sounds from `oga/junkala-sfx`. No platform character.

## Open questions and issues

None found.
