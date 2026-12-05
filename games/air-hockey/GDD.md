---
slug: air-hockey
title: { en: Air Hockey, tr: Hava Hokeyi }
engine: phaser
orientation: portrait
structure: match
modes: [vs-ai, online-2p]
win: Score 7 goals before the opponent does.
ends_when: Either side reaches 7 goals (online also when the opponent leaves).
won_flag: sometimes
levels: 1 match (first to 7), CPU levels 1–7
session: 3–5 min (first to 7 is 7–13 goals, each a 10–20 s rally plus a 3 s goal sequence)
score: Solo, 100 per goal plus 25 per CPU level above 1, power and bank bonuses, 15 per save and 1000 + 150 per goal short of 7 for the win; online, your goals.
issues: 0
---

# Air Hockey — game design document

## Pitch

A glossy neon air-hockey table in portrait. You defend the bottom goal with a mallet, the CPU (or a
friend online) defends the top one; the puck glides almost without friction and bounces hard off the
rails. First to 7 goals wins, and the CPU gets smarter every time you score.

## Goal

Win the match 7 goals to fewer, scoring as many points as possible on the way (goals against a
stronger CPU, hard shots and bank shots pay more). Over many rounds: a higher best score on Normal.

## Core loop

1. A 3-2-1 countdown serves the puck into one half (yours at the start, then the half of whoever conceded).
2. Steer the mallet into the puck; mallet speed at contact sets the shot strength.
3. Bank off the rails, defend your goal, grab the occasional power-up.
4. A goal plays a slow-motion sequence with a replay, then the next serve; repeat until someone has 7.

## Controls

- **Touch:** put a finger anywhere on the table and drag; the mallet follows the finger directly
  (capped at 6000 px/s only for the first jump) and stops at the centre line. The top-right corner
  (120 x 120 px) is left for the pause button in solo (`PlayScene.ts:213`).
- **Keyboard:** arrow keys or WASD, top speed 1050 px/s with 12000 px/s² acceleration
  (`PlayScene.ts:23`). Esc or P pauses (solo only).
- **Gamepad:** the house mapping (left stick / d-pad act as arrow keys).

## Rules and mechanics

- **Table** (`table.ts:5-11`): 720 x 1280, play area x 40–680, y 140–1236, goal mouth x 240–480,
  puck radius 28, mallet radius 46 (64 when big). Each mallet stays in its own half.
- **Puck physics** (`PlayScene.ts:13-21`): speed cap 2100 px/s, air drag 0.32 per second
  (exponential), rail restitution 0.9, mallet restitution 0.88 on top of the mallet's own velocity,
  every touch sends the puck away at at least 240 px/s. Movement is sub-stepped at 9 px. A dead puck
  on the centre line creeps to one side so play never stalls (`PlayScene.ts:835`).
- **CPU AI** (`PlayScene.ts:434-600`): skill s runs 0 at level 1 to 1 at level 7. It decides every
  0.24–0.08 s, aims with 72–8 px noise and moves at 540–1850 px/s. It sometimes hesitates (more at low
  levels), plays goalie reading bank paths off the rails, counter-shoots saves back at your goal,
  punches through blocks, sweeps pucks pinned against its back rail and attacks the side of the goal
  your mallet leaves open, or banks it when you stand in the straight line.
- **CPU level** (`PlayScene.ts:380`): `1 + your goals + floor(CPU goals / 3)`, capped at 7. The HUD
  centre chip shows LEVEL n (MATCH POINT once either side has 6).
- **Easy** (`PlayScene.ts:33-36`): skill tops out at 0.45 of the ramp (between levels 3 and 4),
  reactions 50% later, 60% more aim noise, 80% speed.
- **Power-ups** (solo only, `PlayScene.ts:43`, `:912-978`): none before the first goal. The first
  appears 9–14 s into live play, later ones every 13–20 s, and only while no power is running. One
  appears at a random clear spot within 150 px of the centre line and lasts 8 s. A puck touching it
  gives it to whoever touched the puck last (if nobody had, the half it sits in):
  - BIG MALLET: that mallet grows to radius 64 for 9 s.
  - FAST PUCK: pucks speed up x1.35, drag drops to 30%, the cap rises to 2700 and speed never falls
    below 620 px/s for 7 s.
  - MULTI-PUCK: a second puck is launched at 520 px/s toward the opponent of the owner; it lasts
    until the next goal.
  All powers are cleared on a goal.
- **Saves:** stopping a CPU shot faster than 750 px/s within 280 px of your goal line scores SAVE +15
  (`PlayScene.ts:670`).

## How a round ends

The only end path is `finish()` (`PlayScene.ts:423-431`), called when either side reaches 7 goals:
from `scored()` (`PlayScene.ts:385`, solo and host) and from the guest's snapshot handler
(`PlayScene.ts:1200`). It waits 1.9 s for the last goal to play out, then calls
`endGame({ win, title })` at `PlayScene.ts:430`.

- **Win:** you reach 7 goals first. `win: true`. Solo: default title YOU WIN!; online: YOU WIN!.
  Solo adds 1000 + 150 x (7 − CPU goals) before the result screen.
- **Loss:** the opponent reaches 7 first. `win: false`. Solo: default title GAME OVER; online: YOU LOSE.
- **Other:** online, the opponent leaving ends the match as a win for you with the title
  "Your opponent left" (`src/core/ArcadeScene.ts:77`). Quitting from the pause menu returns to the menu
  without a result screen. There is no draw and no time limit.

A win is reachable on both difficulties: the player must out-score a CPU that reaches level 7 after
six of your goals. No rewarded ads: the definition (`main.ts:49`) has no `ads`, so no continue and no
double.

## Progression and difficulty

Within a match the CPU climbs from level 1 to level 7, one level per goal you score and one per three
it scores, so the last goal you need is always against the hardest CPU. The menu offers Easy and
Normal (`difficulty: true`, `main.ts:53`); Easy runs are practice and do not count for the best.
Nothing is saved between matches except the best score.

## Scoring and records

Solo (`PlayScene.ts:371-376`, `:425`):

- Goal: 100 + 25 x (CPU level − 1).
- Power bonus: (puck speed − 700) / 10 on top of the goal (POWER SHOT +n callout above 15).
- Bank shot: +60 when the puck touched a rail after your last hit.
- Save: +15.
- Win: +1000 + 150 for every goal the CPU is short of 7.

The round's score (higher is better) goes to GHA_END and the local best; a lost match still reports
the points earned. Online the score is set to your goal count (`PlayScene.ts:383`) and online results
stay off the leaderboards.

## Modes

- **Solo vs CPU:** Easy or Normal, power-ups on.
- **Online 2 players:** host is red, guest blue; each sees their own goal at the bottom (the guest's
  view is mirrored). The host simulates and sends snapshots about 20 times per second; the guest
  sends its mallet. First to 7, no power-ups, no CPU levels (the chip reads FIRST TO 7). The first
  serve goes to the round's starter. A leaver hands the other player the win.

## Content

One table, drawn in code (`table.ts`). Three power-up kinds. No levels or maps.

## Session length

About 3–5 minutes: a match is 7 to 13 goals; a rally against the drag-slowed puck lasts roughly
10–20 s, and every goal adds about 1.95 s of goal show plus a 1.14 s countdown (`PlayScene.ts:39-41`).

## Presentation

2D, modern style, all art drawn in code (neon table, glowing puck with a particle trail, mallets in
red and blue). Goals bring slow motion (0.18 speed for 0.7 s), a ghost replay of the last second,
sparks, shockwave rings, screen shake and a flash; callouts for POWER SHOT, BANK SHOT, SAVE and CPU
level-ups. Sounds from Kenney sfx-impact and Junkala's OGA effects (horn, fanfare, power-up). Does not
use the platform character.

## Open questions and issues

None found.
