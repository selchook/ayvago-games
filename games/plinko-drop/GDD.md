---
slug: plinko-drop
title: { en: Plinko Drop, tr: Plinko }
engine: phaser
orientation: portrait
structure: endless
modes: [solo]
win: none
ends_when: The last ball of a board lands with the board's score below its goal (GOAL MISSED!).
won_flag: never
levels: endless (7 board layouts in rotation, goals rising to 125 % of par from board 18)
session: 4–10 min (boards of 10 balls, about 40–60 s each; most runs reach board 6–12)
score: Pocket values (5–100) × golden ball × gate × combo, peg / bumper / spinner / gold-peg points, and a star bonus per cleared board.
issues: 0
---

# Plinko Drop — game design document

## Pitch

A peg-board game where the only choice is where each ball starts: slide the dropper, let go, and
watch the ball rattle through pegs, bumpers, sliders and spinners into pockets worth 5 to 100. Reach
each board's goal with ten balls to move on.

## Goal

Clear as many boards as possible; each asks for a higher goal. Three stars on a board earn an extra
ball on the next. Over many rounds: a higher best score.

## Core loop

1. Board card: name, goal, ball count and any new ball type.
2. Aim the dropper and release a ball (several can be in flight; 0.35 s between drops).
3. Balls bounce down and land in pockets: points, combos, gate multipliers, the extra-ball pocket.
4. When the queue is empty and every ball has landed: goal met → star bonus, next board; goal missed
   → game over.

## Controls

- **Touch / mouse:** press anywhere (except the pause corner) to grab the dropper, drag to aim,
  release to drop.
- **Keyboard:** ← → (`Controls` axis, 520 px/s) move the dropper; Space, Z, Enter, ↓ or S drop.
  Esc or P pauses.
- **Gamepad:** stick / D-pad aim, A drops.

## Rules and mechanics

All rules live in `sim.ts` (Phaser-free board model).

- **Field:** 640 px wide (x 40–680), 11 peg rows from y 300, 9 pockets of ~71 px at the bottom;
  gravity 2300, max speed 1250, 5 physics sub-steps. A ball that barely moves for 0.6 s is kicked,
  and after the second kick passes through obstacles for 0.3 s (no stuck balls).
- **Boards** (`boardConfig()`, `sim.ts:89`): layout `BOARD_KINDS[(n − 1) % 7]` — Classic, Diamonds,
  Bumpers, Sliders, Spinners, Waves, Funnels; the second pass (tier 1+) adds hazards (an extra bumper,
  a third slider, faster spinners). 10 balls (+1 carried after a 3-star board).
- **Goal:** `round(par × goalShare(n) / 10) × 10`, par 520–740 per layout (a typical random-aim
  10-ball score); share 0.45 on board 1 rising 0.06 per board to 0.81 on board 7, then 0.82 + 0.04 per
  board, capped at 1.25 from board 18 (`goalShare()`, `sim.ts:77`).
- **Pockets** (`makeSlots()`, `sim.ts:108`): values 5, 10, 10, 20, 25, 25, 50, 50, 100 shuffled. Zero
  pockets: 1 from board 3, 2 from board 6, 3 from board 8 — placed beside the 100 first. An extra-ball
  pocket (adds one ball, then becomes a 10) on board 1 always, later with 60 % chance.
- **Gate:** from board 2 a pink gate glides across the pockets (step every `max(0.45, 1.5 − 0.08 ×
  n)` s): ×2, ×3 from board 5.
- **Combo:** consecutive "hot" landings (pocket ≥ 50 or in the gate) give ×1, ×1, ×1.5, ×2, ×2.5,
  ×3; a cold or zero pocket resets it.
- **Special balls:** board 1 brings the GOLDEN BALL (pocket ×2), board 2 GHOST (passes through the top
  3.5 rows), board 3 SPLIT (three shards on its first hit), board 4 HEAVY (smashes its first 3 pegs,
  +5 each). Specials per board: 1, then 2 (boards 2–3), then 3 + tier (max 4); the first ball is always
  plain.
- **Other points:** gold pegs +10 each (`min(10, 5 + floor(n / 2))` per board), all gold pegs hit +100 +
  20 × n; bumpers +3; spinner hits +2.
- **Stars:** goal ×1, ×1.4, ×1.8 (`STAR_AT`); bonus `[0, 60, 140, 260][stars] × (1 + 0.25 × (n −
  1))` rounded to 10 (`sim.ts:322`).

## How a round ends

- **Loss, goal missed:** after the last ball lands (`r.done`, `PlayScene.ts:655`) with `score < goal`,
  `finishBoard()` calls `endGame({ delay: 1700, title: t('goalMissed') })` at
  `games/plinko-drop/PlayScene.ts:252`. No `win`; the result screen shows **GOAL MISSED!** /
  **HEDEF KAÇTI!**.
- **Win:** none. A board whose goal is met always leads to the next (`PlayScene.ts:245`); `win: true` is
  never passed.
- **Other:** Retry / Menu from the pause overlay abandon the run without GHA_END.
- **Ads:** `main.ts` has no `ads` block: no continue, no 2× reward.

## Progression and difficulty

Goals climb from 45 % of a random-aim par to 125 % (board 18+), zero pockets multiply and sit next to
the jackpot, layouts get extra hazards on the second pass, and the gate speeds up. Against this, the
player gets better tools: more special balls per board, higher gate multipliers, more gold pegs and
bigger star bonuses. Nothing carries across runs except the best score; no Easy / Normal switch.

## Scoring and records

The running total of every board (pocket points, peg / bumper / spinner / gold points, star bonuses)
is the GHA_END score and the best; higher is better. A pocket pays `value × (2 for gold) × gate ×
combo`; a 100 pocket worth 200+ triggers JACKPOT!. The board's own score (for its goal) is shown on
the GOAL bar with three star marks.

## Modes

Solo only.

## Content

Seven procedurally laid-out board kinds (`buildLayout()`, `sim.ts:136`) in rotation; pocket order,
gate position and the special-ball queue are random per board. Ball, peg and background textures are
painted at run time (`textures.ts`).

## Session length

About 4–10 minutes. A board is 10–11 balls dropped every 1–3 s plus 2–5 s of fall time, about 40–60 s
with its banners. Boards 1–7 ask for less than a random-aim par, so most players lose around boards
8–12, where the goal passes the par.

## Presentation

2D modern style, a dark violet board with a coloured accent per layout, glowing pegs that light on
contact, ball trails, a dropper rail and a NEXT queue chip. Juice: pegs and pockets drop in row by
row, bursts and popups on landings, JACKPOT and ALL GOLD banners, a clear card with stars, red flash
and shake on a missed goal. Sounds from `oga/junkala-sfx`. Fixed portrait; no platform character.

## Open questions and issues

None found.
