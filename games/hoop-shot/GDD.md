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
levels: endless rounds of 25 balls (5 racks of 5); the rules stop tightening at round 8
session: 3–6 min (a round is 46–62 s plus banners; most players reach rounds 4–6, a good shooter keeps going)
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
  sideways to aim (0.014° per px, ±6°), lift to shoot (`games/hoop-shot/PlayScene.ts:188-200`).
- **Keyboard:** hold Space, ↑, W or Z to charge, release to shoot; ← → or A / D aim at 4°/s
  (`PlayScene.ts:180-187,402-404`). Esc / P pause.
- **Gamepad:** house mapping (A = Space charges, D-pad aims).

## Rules and mechanics

- **Spots** (`games/hoop-shot/sim.ts:32-40`): left corner, left wing, top of the key, right wing, right
  corner; 5 balls each; the 5th ball of every rack is a money ball worth 2 target points.
- **Shot:** launch at 52° with 13 rad/s backspin; speed = ideal speed × (1 + (meter − 0.7) × spread)
  (`sim.ts:155-165`). The meter is a triangle wave 0 → 1 → 0; the green band is ±`0.034 × 0.12 / spread`
  around 0.7 (`PlayScene.ts:481-483`). A 3D ball sim handles rim, backboard, net and floor bounces.
- **Round rules** (`PlayScene.ts:42-57`), round n, k = n − 1. Rounds 1–3 tighten fast; from round 4
  the clock, target and meter move one notch a round until round 8, then hold:
  - clock `k ≤ 2 ? 62 − 6k : max(46, 50 − (k − 2))` s: 62, 56, 50, 49, 48, 47, then 46 from round 7
  - target `k ≤ 2 ? 9 + 3k : min(19, 15 + (k − 2))`: 9, 12, 15, 16, 17, 18, then 19 from round 7
    (30 points are on offer)
  - meter period `k ≤ 2 ? 1.0 − 0.09k : max(0.72, 0.82 − 0.02(k − 2))` s: 1.0, 0.91, 0.82, 0.80, 0.78,
    0.76, 0.74, then 0.72 from round 8
  - spread `min(0.17, 0.12 + 0.025k)`: 0.12, 0.145, then 0.17 from round 3 (the green band narrows
    with it); aim sway `min(1.25, 0.35 + 0.45k)`°: 0.35, 0.8, then 1.25 from round 3.
- **Aiming help** (`PlayScene.ts:685-696`): the full arc for the first two spots of round 1, a short stub
  for the rest of round 1 and the first spot of round 2, nothing after. A rim marker turns green when
  the aim is within 0.6°.
- **Miss calls:** AIR BALL!, RIM OUT! (power right, aim off), SHORT! / LONG!.
- **Buzzer:** at 0 s the ball in hand is dropped and the round ends once the balls in the air land
  (`PlayScene.ts:348-354,469`).

## How a round ends

- **Loss:** `games/hoop-shot/PlayScene.ts:329` — `endGame({ title: timeLeft <= 0 ? t('timeUp') : t('out'),
  delay: 1500 })` when a round ends with points below the target. Title **TIME'S UP! / SÜRE BİTTİ!**
  if the clock ran out, otherwise **KNOCKED OUT! / ELENDİN!**; `win` false.
- **Win:** none. Passing a round (`PlayScene.ts:317-324`) shows YOU ADVANCE! and starts the next round;
  the run is endless and only ends in a loss.
- **Other:** pause menu RETRY / MENU.
- **Ads:** no `ads` option in `games/hoop-shot/main.ts`; no continue, no double.

## Progression and difficulty

Rounds 1–3 shorten the clock, raise the target, speed the meter, narrow the green band and add aim
sway quickly; the band and the sway stop at round 3 (spread 0.17, 1.25°). From round 4 the clock loses
a second, the target gains a point and the meter gets 0.02 s faster each round until the caps: 46 s
and 19 of 30 points from round 7, a 0.72 s meter from round 8, after which every round is the same.

The caps keep that round clearable (checked by playing whole rounds through `sim.ts` with the game's
clock, pickup and camera times, the meter, frame steps and the sway): a near-perfect shooter (8 ms
timing error, waits for a green moment when the sway is small) averages 28.2 of 30 and always passes;
a skilled one (16 ms) averages 23 and passes 95 %; a competent one (25 ms, aims at the green middle)
averages 14 and passes about 9 %. The green band is ±17 ms at the cap. The old caps (36 s, 26 points,
0.55 s meter, ±10 ms band, 2.2° sway, reached by rounds 5–7) left a perfect shooter about 13 of 30
points, so rounds 5+ could not be passed. Nothing carries over between runs; no Easy mode.

## Scoring and records

Per make (`PlayScene.ts:508-554`): 100 (200 money ball), +50 for a swish (no rim, no board), and from the
third make in a row +25 × (streak − 2), capped at +150. A perfect rack (5/5) adds 250. A passed round
adds 20 per second left (`PlayScene.ts:318`). The run total is the GHA_END score and the best; higher
is better. Target points (the 9–26 count) only decide passing, not the score.

## Modes

Solo only.

## Content

One arena (drawn in pseudo-3D by `view.ts`), five fixed spots; rounds generated from `roundRules`.

## Session length

A round lasts its clock (62 s down to 46 s) plus about 4 s of banners. Rounds 1–3 are generous with the
aiming arc and wide green band; most players fall in rounds 4–6, so a run is 3–6 minutes. A skilled
shooter can keep going, since the rounds stop getting harder at round 8.

## Presentation

2D with a hand-rolled 3D projection, modern style, fixed portrait. Arena lights, beams and varnish
reflections, crowd camera flashes, a fiery trail on a hot streak, net stretch and sway, rim glow,
swish rings, bursts, screen flashes and shake; LED shot clock in a HUD chip with rack dots. Kenney
impact sounds and `oga/junkala-sfx`. No platform character.

## Open questions and issues

1. **The green band sits at the short edge of the make window.** With the aim dead on, `sim.ts` puts
   the ball in for launch speeds from 0.3 % under to 1.2 % over the ideal speed (shorter balls catch
   the front rim; longer ones still drop or bank in), while the green band is ±0.41 % around the ideal
   (`PlayScene.ts:481-483`, `sim.ts:155-158`). So the lowest part of the green misses and a release
   just above the green still scores. Centring the band (about +0.45 % on the ideal speed) would make
   it honest but every round easier; left to the owner.
