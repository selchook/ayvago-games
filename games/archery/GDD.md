---
slug: archery
title: { en: Archery, tr: Okçuluk }
engine: phaser
orientation: landscape
structure: endless
modes: [solo]
win: none
ends_when: The player fails a round (the round's points can no longer be reached with the arrows left, or five arrows fall short).
won_flag: never
levels: endless
session: 2–4 min (about 25–30 s a round; an average player clears 4–6 rounds)
score: Ring points (1–10) per arrow, +5 per X, plus 20 × round and 5 per point over the target on each cleared round.
issues: 1
---

# Archery — game design document

## Pitch

The player's own Ayvago character stands on a grassy range with a bow and five arrows. Drag back, let
go and watch the arrow arc through the wind into a ten-ring target that moves farther away, shrinks
and finally slides up and down a rail.

## Goal

In one round: score at least the round's target ("points to pass") with five arrows. A run is a chain
of rounds that ends at the first failed round, so the goal over many runs is a higher total score
(the best is kept locally and on ayvago.com).

## Core loop

1. A banner shows `ROUND n` and `n points to pass` (plus `Moving target` from round 4); the wind chip
   shows the round's wind.
2. Draw the bow (drag back, or hold Space) while setting the angle; a dotted guide shows the first
   stretch of the flight and a gauge shows power.
3. Release; the arrow flies with gravity and wind and sticks in a ring, the grass, or leaves the screen.
4. After each arrow the game checks whether the target is still reachable; after the fifth arrow it
   passes or fails the round. A pass gives a bonus and starts the next round.

## Controls

- **Touch / mouse:** press anywhere (except the 140 × 140 px pause corner, top right) and drag back,
  away from the target. Direction sets the angle (clamped between 75° up and 25° down), drag length
  sets power (full at 260 px). Lift to shoot; a pull under 12 % power cancels
  (`games/archery/PlayScene.ts:123-146`). There are no on-screen buttons besides pause.
- **Keyboard:** ↑ / ← (W / A) raise the bow and ↓ / → (S / D) lower it at 55°/s; hold Space, Z or
  Enter to draw (full power after 1.1 s) and release to shoot (`PlayScene.ts:325-336`). Esc / P pause.
- **Gamepad:** house mapping (A = Space draws, D-pad aims, Start pauses).

## Rules and mechanics

- **Arrow flight** (`PlayScene.ts:365-420`): launch speed 600–1750 px/s by power, gravity 900 px/s²,
  the wind adds a horizontal acceleration every step. 14 px = 1 m.
- **Target hit:** when the arrow crosses the target's x, the vertical distance to the centre decides the
  ring: the face is split into ten equal rings, 10 in the middle down to 1 at the edge. An arrow within
  half a ring width of the centre is an **X** (10 points + 5 bonus). Arrows that hit the grass or fly
  off the side score 0 and show `MISS`.
- **Round parameters** (`PlayScene.ts:153-189`, round r):
  - Points to pass: `min(40, r ≤ 4 ? 20 + 3r : 32 + 2(r − 4))` → 23, 26, 29, 32, 34, 36, 38, 40, then 40.
  - Distance: target x = `min(1150, 600 + 80(r − 1))` → 28 m in round 1, 67 m from round 8.
  - Target radius: `max(34, 64 − 4(r − 1))` px → 64 px in round 1, 34 px from round 9.
  - Movement from round 4: amplitude `min(130, 34(r − 3))` px, speed `min(2.4, 0.9 + 0.22(r − 4))` rad/s,
    a sine swing on a rail (fast in the middle, slow at the ends).
  - Wind: none in round 1; from round 2 a random direction and strength `min(260, 30 + 28r)` × 60–100 %,
    shown as m/s (`wind / 40`, so up to 6.5 m/s) and by a flag under the wind chip. Each arrow varies
    the round's wind by ±20 % (`PlayScene.ts:191-199`).
  - The dotted aiming guide covers `max(0.16, 0.5 − 0.04r)` s of flight, so it shortens every round
    until round 9. The guide ignores wind.
- **Early fail** (`PlayScene.ts:275-282`): after every arrow, if `round points + arrows left × 10` is
  below the target, the round fails at once.
- No lives, no power-ups.

## How a round ends

- **Win:** none. There is no `endGame({ win: true })`; the run is endless and only ends in a loss.
- **Loss:** `games/archery/PlayScene.ts:306` — `endGame({ title: t('roundFail'), delay: 900 })`, title
  **ROUND FAILED / TURU GEÇEMEDİN**, `win` not set (false). Reached from `failRound()` either when the
  target becomes unreachable mid-round (`PlayScene.ts:278`) or when the fifth arrow lands short
  (`PlayScene.ts:281`).
- **Other:** the pause menu's RETRY restarts and MENU leaves without a result screen (core
  `src/core/scenes.ts:445-454`).
- **Ads:** `launch()` has no `ads` option (`games/archery/main.ts`), so no continue and no 2× reward.

How far a player gets is the whole measure: every run ends with ROUND FAILED.

## Progression and difficulty

Within a run every round is farther, smaller, windier and (from round 4) moving; the target score rises
to 40 of a possible 50. All parameters stop growing by round 11 (movement speed is the last to cap), so
from there each round is the same, very hard, challenge. Nothing carries between runs except the best
score. No Easy/Normal switch and no menu options.

## Scoring and records

- Each arrow: ring value 1–10; an X adds 5 (`PlayScene.ts:250-273`).
- Each cleared round: `20 × round + 5 × (round points − target)` (`PlayScene.ts:286`).
- The run's total score is the score sent in GHA_END and kept as the best. Higher is better.
- Example: a perfect round 1 (five X) = 50 + 25 + 20 + 135 = 230.

## Modes

Solo only.

## Content

One range, procedurally parametrised rounds (no level files). Backdrop: drawn sky and hills
(`games/archery/art.ts`), Kenney shooting-gallery clouds and trees.

## Session length

A round takes roughly 25–30 s (1.3 s banner, five arrows at about 3 s aim + 1 s flight + 0.75–1 s
result, 1.8 s pass banner). Early rounds are easy; the wind from round 2 and the movement from round 4
stop most players around rounds 4–6, giving 2–4 minutes.

## Presentation

2D, modern style (Fredoka / Nunito, no scanlines), fixed landscape. The player's platform character
stands side-on in its `hold1` pose and draws the string with its own `arm` / `hand` parts; it hops on a
pass and tints red on a fail. Juice: camera shake on release and hits, ring ripple, bursts, a gold flash
and coin sound on a 10, arrow trail and ground shadow, string thrum, an off-screen marker when the arrow
leaves the top. Sounds from Kenney interface/impact packs and `oga/junkala-sfx`.

## Open questions and issues

1. **Difficulty plateau / wall.** From round 8 the target stays at 40 of 50 points (an 8 average per
   arrow, `PlayScene.ts:159`) while the face shrinks to 34 px radius (`:163`, each ring about 3.3 px
   wide), it swings up to ±130 px at up to 2.4 rad/s (`:164-165`), the wind varies ±20 % per arrow
   (`:193`) and the aiming guide is at its shortest (`:502`). Rounds 11+ are identical, so the run
   effectively ends at a skill wall rather than ramping further; worth checking that rounds 8–10 are
   clearable in playtests and whether the score should reward reaching them more.
