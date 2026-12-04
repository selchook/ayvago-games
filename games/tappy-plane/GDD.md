---
slug: tappy-plane
title: { en: Tappy Plane, tr: Pıt Pıt Uçak }
engine: phaser
orientation: portrait
structure: endless
modes: [solo]
win: none
ends_when: The plane touches a rock, the ground or the ceiling (one life).
won_flag: never
levels: endless
session: 20–60 s (1.7 s per gap at the start, 1 s at full speed; most runs end at 10–30 gaps)
score: 10 per gap passed, +25 per star, +50 / +100 / +250 medal bonuses at 10 / 25 / 50 gaps.
issues: 0
---

# Tappy Plane — game design document

## Pitch

A one-tap flier: every tap lifts a little red propeller plane, gravity pulls it back down, and you
thread it through the gap between pairs of rock spires for as long as you can.

## Goal

Pass as many gaps as possible in one flight and collect the bronze, silver and gold medals on the
way. Over many runs, beat the best score.

## Core loop

Tap to flap → read the next gap's height → fall and flap into it → pass (+10) → maybe grab the star
between gaps → repeat, a little faster and tighter each time.

## Controls

- **Touch:** tap anywhere to flap; the top-right 130×130 px corner is left to the pause button
  (`PlayScene.ts:84-87`). No on-screen buttons.
- **Keyboard:** Space, ↑, W, Z or Enter flaps; key repeat is ignored, so every flap is a new press
  (`PlayScene.ts:88-91`). Esc or P pauses.
- **Gamepad:** house mapping (A = Space flaps, Start pauses).

## Rules and mechanics

- **Field:** fixed portrait 720×1280. A 110 px ground strip at the bottom and a mirrored ceiling
  strip at the top; 74 px of each is solid (`EDGE`).
- **Get ready:** the plane bobs at 45% height with "GET READY / Tap to fly" until the first tap
  (`PlayScene.ts:72-79`, `:231-233`). The world scrolls at 140 px/s but nothing spawns.
- **Plane physics:** gravity 2,050 px/s², fall speed capped at 950 px/s; a flap sets the vertical
  speed to −700 px/s (it does not add) (`PlayScene.ts:27-28`, `:104`, `:238`). The nose tilts from
  −28° to 75° with vertical speed. Collision body: a 27 px circle.
- **Rock pairs:** one pair every 470 px (`SPACING`), 150 px wide, gap centre random between the
  edges with a 70 px margin. Rock collision uses two triangles matching the spire art
  (`PlayScene.ts:142-150`).
- **Moving gaps:** from 18 gaps on, a new pair moves with chance `min(0.7, 0.25 + 0.02·(gaps−18))`;
  it swings up and down (period ~3.5 s) with amplitude `min(room + 40, 60 + 2.5·(gaps−18))` px
  (`PlayScene.ts:119-120`, `:253`).
- **Stars:** 45% of pairs spawn a star halfway to the next pair at a random height; pickup radius
  55 px, +25 (`PlayScene.ts:128-132`, `:264-275`).
- **Passing:** once a pair's centre is 75 px behind the plane it counts as passed: +10 and the GAPS
  counter goes up (`PlayScene.ts:152-160`).
- **Medals:** at exactly 10, 25 and 50 gaps a bronze, silver or gold medal pops up with +50, +100 or
  +250 (`PlayScene.ts:22`, `:162-172`).
- **Biomes:** every 12 gaps the ground, ceiling, rock art and sky tint change: grass → dirt → snow →
  ice → grass (`PlayScene.ts:16-21`, `:174-182`).
- **Lives:** one. Any contact ends the flight.

## How a round ends

- **Win:** none. The game is endless and `endGame` never passes `win: true`.
- **Loss:** touching a rock (`PlayScene.ts:256`) or the ground / ceiling band (`PlayScene.ts:277`)
  calls `crash()`, which calls `this.endGame({ delay: 1100, title: t('crashed') })` —
  `games/tappy-plane/PlayScene.ts:196`. The result screen heading is "CRASHED!" / "ÇAKILDIN!".
- **Other:** RETRY or MENU from the pause overlay; no timer.
- **Ads:** `ads: { continue }` is enabled (`main.ts:13`). Once per run, while the platform has ads on,
  the result screen offers a rewarded continue; `revive()` (`PlayScene.ts:203-219`) puts the plane
  back at 45% height, clears the rocks from 150 px behind to 360 px ahead of it and waits in
  "Tap to fly". No double-score offer.

## Progression and difficulty

Within a run, by gaps passed:

| Parameter | Start | Ramp | Limit |
|---|---|---|---|
| Scroll speed | 280 px/s | +4.5 per gap | 470 px/s from gap 43 |
| Gap height | 400 px | −4 per gap | 265 px from gap 34 |
| Moving-gap chance | 0 | 25% at 18, +2% per gap | 70% from gap 41 |
| Moving-gap amplitude | — | 60 px at 18, +2.5 per gap | limited by the room |

No Easy/Normal switch, no unlocks; only the best score carries over.

## Scoring and records

+10 per gap, +25 per star, medal bonuses +50 / +100 / +250 at 10 / 25 / 50 gaps. The HUD shows the
score chip and "GAPS n" in the centre chip. The final score is sent in GHA_END and kept as the best;
higher is better.

## Modes

Solo only.

## Content

One endless, randomly generated course (core `rng`), four biomes cycling every 12 gaps, three
medals. All art is the Kenney Tappy Plane pack (`kenney/tappy-plane`: background, ground strips,
rock spires, red plane animation frames, puffs, star, tap hint, medals).

## Session length

About 20–60 s. At the start a gap comes every 470 / 280 ≈ 1.7 s, at full speed every 1.0 s; a new
player usually crashes within 10–30 gaps (bronze to silver).

## Presentation

2D, retro style (genres include `retro`), fixed portrait. Kenney Tappy Plane art, propeller
animation at 18 fps, smoke puffs, bursts, shake and a red flash on the crash, a white flash per
biome change. Sounds from `oga/junkala-sfx` (jumps for flaps, coins for gaps and stars, an
explosion and a falling sound for the crash, a portal sound for biomes) and a Kenney 8-bit jingle
for medals. Music: the core's `level1` track during play (`main.ts:10`). No platform character.

## Open questions and issues

None found.
