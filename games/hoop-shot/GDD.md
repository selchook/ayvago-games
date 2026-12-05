---
slug: hoop-shot
title: { en: Hoop Shot, tr: Basket Atışı }
engine: phaser
orientation: portrait
structure: endless
modes: [solo]
win: none
ends_when: A round ends below its target (the last ball plays out or the shot clock reaches zero first).
won_flag: never
levels: endless rounds of 25 balls (5 racks of 5); the rules stop tightening at round 7
session: 3–5 min (a round is 36–62 s plus banners; most players reach rounds 3–5)
score: 100 per basket (200 money ball), +50 swish, streak and perfect-rack bonuses, 20 per second left on a passed round.
issues: 1
---

# Hoop Shot — game design document

## Pitch

A five-spot three-point contest seen through the shooter's eyes: time a swinging power meter, nudge
the aim, and watch the ball rattle the rim, kiss the glass or swish through. Make the target before the
buzzer to advance.

## Goal

Each round: reach the round's target points (made baskets, money balls count 2) from 25 balls before
the shot clock runs out. The run is endless; the aim over runs is a higher score.

## Core loop

1. A banner shows `ROUND n` and `Target: n points`; the camera stands at the left corner.
2. Pick up a ball (0.32 s), hold to charge: the meter swings up and down, release in the green band.
3. Slide or press ← → to aim; the aim sways ("nerves") while charging.
4. Five balls per spot, the fifth is the MONEY BALL; the camera walks to the next spot (1.05 s).
5. After the 25th ball (or the buzzer) the round passes or the run ends.

## Controls

- **Touch / mouse:** hold anywhere (except the pause corner, x > 600 and y < 130) to charge, slide
  sideways to aim (0.014° per px, ±6°), lift to shoot (`games/hoop-shot/PlayScene.ts:183-195`).
- **Keyboard:** hold Space, ↑, W or Z to charge, release to shoot; ← → or A / D aim at 4°/s
  (`PlayScene.ts:175-182,397-399`). Esc / P pause.
- **Gamepad:** house mapping (A = Space charges, D-pad aims).

## Rules and mechanics

- **Spots** (`games/hoop-shot/sim.ts:32-40`): left corner, left wing, top of the key, right wing, right
  corner; 5 balls each; the 5th ball of every rack is a money ball worth 2 target points.
- **Shot:** launch at 52° with 13 rad/s backspin; speed = ideal speed × (1 + (meter − 0.7) × spread)
  (`sim.ts:155-165`). The meter is a triangle wave 0 → 1 → 0; the green band is ±`0.034 × 0.12 / spread`
  around 0.7 (`PlayScene.ts:476-478`). A 3D ball sim handles rim, backboard, net and floor bounces.
- **Round rules** (`PlayScene.ts:43-52`), round n, k = n − 1:
  - clock `max(36, 62 − 6k)` s: 62, 56, 50, 44, 38, 36 …
  - target `min(26, 9 + 3k)`: 9, 12, 15, 18, 21, 24, 26 … (30 points are on offer)
  - meter period `max(0.55, 1.0 − 0.09k)` s; spread `min(0.22, 0.12 + 0.025k)` (narrower green band);
    aim sway `min(2.2, 0.35 + 0.45k)`°.
- **Aiming help** (`PlayScene.ts:680-691`): the full arc for the first two spots of round 1, a short stub
  for the rest of round 1 and the first spot of round 2, nothing after. A rim marker turns green when
  the aim is within 0.6°.
- **Miss calls:** AIR BALL!, RIM OUT! (power right, aim off), SHORT! / LONG!.
- **Buzzer:** at 0 s the ball in hand is dropped and the round ends once the balls in the air land
  (`PlayScene.ts:343-349,464`).

## How a round ends

- **Loss:** `games/hoop-shot/PlayScene.ts:324` — `endGame({ title: timeLeft <= 0 ? t('timeUp') : t('out'),
  delay: 1500 })` when a round ends with points below the target. Title **TIME'S UP! / SÜRE BİTTİ!**
  if the clock ran out, otherwise **KNOCKED OUT! / ELENDİN!**; `win` false.
- **Win:** none. Passing a round (`PlayScene.ts:312-319`) shows YOU ADVANCE! and starts the next round;
  the run is endless and only ends in a loss.
- **Other:** pause menu RETRY / MENU.
- **Ads:** no `ads` option in `games/hoop-shot/main.ts`; no continue, no double.

## Progression and difficulty

Every round shortens the clock, raises the target, speeds the meter, narrows the green band and adds
aim sway; all values reach their caps by round 7 (36 s, 26 of 30 points, 0.55 s meter, spread 0.22,
2.2° sway), after which every round is the same. Nothing carries over between runs; no Easy mode.

## Scoring and records

Per make (`PlayScene.ts:503-549`): 100 (200 money ball), +50 for a swish (no rim, no board), and from the
third make in a row +25 × (streak − 2), capped at +150. A perfect rack (5/5) adds 250. A passed round
adds 20 per second left (`PlayScene.ts:313`). The run total is the GHA_END score and the best; higher
is better. Target points (the 9–26 count) only decide passing, not the score.

## Modes

Solo only.

## Content

One arena (drawn in pseudo-3D by `view.ts`), five fixed spots; rounds generated from `roundRules`.

## Session length

A round lasts its clock (62 s down to 36 s) plus about 4 s of banners. Rounds 1–3 are generous with the
aiming arc and wide green band; most players fall in rounds 3–5, so a run is 3–5 minutes.

## Presentation

2D with a hand-rolled 3D projection, modern style, fixed portrait. Arena lights, beams and varnish
reflections, crowd camera flashes, a fiery trail on a hot streak, net stretch and sway, rim glow,
swish rings, bursts, screen flashes and shake; LED shot clock in a HUD chip with rack dots. Kenney
impact sounds and `oga/junkala-sfx`. No platform character.

## Open questions and issues

1. **Difficulty wall from round 7.** The target caps at 26 of the 30 points on offer
   (`PlayScene.ts:47`) while the clock is 36 s, the meter swings every 0.55 s and the green band is at
   its narrowest (`:46-50`, `:476-478`): the player may miss at most four regular balls (or two money
   balls) every round, forever. Rounds 7+ never change, so the run ends at a wall rather than a ramp.
