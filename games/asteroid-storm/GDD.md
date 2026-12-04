---
slug: asteroid-storm
title: { en: Asteroid Storm, tr: Göktaşı Fırtınası }
engine: phaser
orientation: portrait
structure: endless
modes: [solo]
win: none
ends_when: The ship loses its last life (3 on Normal, 5 on Easy) to a rock, a UFO or a UFO shot.
won_flag: never
levels: endless (waves of 4 to 11 large rocks)
session: 3–6 min (a wave takes 30–60 s, most runs end on waves 5–8)
score: Rocks 20 / 50 / 100 by size, UFOs 200 or 1000, plus 100 × wave for each cleared wave.
issues: 1
---

# Asteroid Storm — game design document

## Pitch

The arcade classic: a small ship in a field of drifting rocks. Turn, thrust, coast and shoot; big
rocks split into faster pieces, everything wraps around the screen edges and UFOs bring bonus points.

## Goal

In one run: clear wave after wave before the last life is lost. Over many runs: a higher score, with
extra lives every 10,000 points (5,000 on Easy) keeping good runs going.

## Core loop

1. A wave of large rocks drifts in from the edges.
2. Turn and fire; each hit splits a rock (large → two medium → two small → dust).
3. Thrust in short bursts to dodge the faster debris; hyperspace out of a tight spot.
4. Screen empty and no UFO: WAVE CLEAR! bonus, the next wave starts 2.2 s later.

## Controls

- **Keyboard:** ← → or A / D turn (4.6 rad/s), ↑ or W thrusts, Space / Z / Enter fires (hold to
  auto-fire every 0.24 s), X or Shift jumps to hyperspace. Esc or P pauses.
- **Touch:** a floating joystick on the left half points the ship where you push it (turning up to
  8 rad/s); pushed past 70 % and roughly lined up it also thrusts. A fires, B jumps to hyperspace
  (core `Controls` with `buttons: ['A', 'B']`).
- Gamepad: core mapping (stick, A fires, B hyperspace).

## Rules and mechanics

- **Ship:** thrust 520 px/s², top speed 480 px/s, drag (speed × 0.55 per second), wraps at the edges.
- **Shots:** up to six in the air (`PlayScene.ts:221`), 820 px/s plus the ship's speed, 0.85 s life
  (`:226`); they wrap too.
- **Rocks:** radius 52 / 28 / 17. A wave spawns `min(3 + floor(lvl), 11)` large rocks along the edges,
  at least 260 px from the ship (`:165`). Speed `(60 + 45 × size + 9 × lvl) × random 0.7–1.3`
  (`:184`), so smaller pieces are faster.
- **UFOs:** from wave 2 (Easy: 3). The first comes after 18 s of play in that wave, then every
  `14–22 − min(6, wave)` s (`:435`). The big red one (200 points) fires in random directions every
  1.4 s. From wave 3 a small yellow one (1,000 points) appears with chance `min(0.75, 0.2 + 0.08 × wave)`
  (`:285`); it aims at the ship with a spread that tightens each wave and fires every
  `max(0.6, 1.2 − 0.05 × wave)` s. A UFO that touches a rock destroys both without score.
- **Hyperspace:** random position, speed zeroed, 0.6 s of cover, 3 s cooldown (`:233`).
- **Death:** touching a rock (the rock still breaks and scores, `:441`), a UFO (it dies and scores,
  `:443`) or a UFO shot. The ship respawns in the centre after 1.6 s with a shield (2.5 s; Easy 3.5 s).
- **Extra life:** every 10,000 points (Easy 5,000), EXTRA LIFE! banner.
- A heartbeat tone speeds up as the rocks thin out; a red vignette pulses on the last life.

## How a round ends

- **Loss:** the last life lost: `endGame({ delay: 1200 })` at `games/asteroid-storm/PlayScene.ts:268`.
  No `win` and no title: the result screen shows the core "GAME OVER" heading.
- **Win:** none. Waves never end.
- **Other:** quitting from the pause menu. A wave does not end while a UFO is still on screen; it
  follows once the UFO is shot or flies off.
- Rewarded ads: no `ads` block in `main.ts`, so no continue and no double-score offer.

## Progression and difficulty

- Within a run, `lvl = 1 + (wave − 1) × ramp` drives rock count (cap 11 from wave 8 on Normal) and
  rock speed (+9 px/s per wave, no cap). Small UFOs get more frequent and more accurate.
- **Easy / Normal** (`difficulty: true`, `TUNING` at `PlayScene.ts:25-28`): Easy has 5 lives, rocks at
  70 % speed, half the ramp, an extra life every 5,000, UFOs from wave 3 firing 1.6× slower, a 3.5 s
  shield. Easy runs are practice: the core keeps them off the best and the platform leaderboard.
- No saved progress.

## Scoring and records

- Large rock 20, medium 50, small 100 (`PlayScene.ts:12-16`, paid at `:196`).
- Big UFO 200, small UFO 1,000 (`:302`).
- Wave clear: 100 × wave (`:457`).
- The run total is the score sent in GHA_END; the best counts Normal runs only. Higher is better.

## Modes

Solo, Easy or Normal.

## Content

Endless generated waves. Kenney Space Shooter ship, lasers, meteors (grey big/med/small), UFOs and
shield; nebula, planet and star layers drawn in `art.ts`.

## Session length

Wave 1 (4 rocks, 28 pieces in all) takes about 30 s; later waves with up to 11 big rocks take about
a minute. With 3 lives plus an extra one around 10,000 points an average player reaches wave 5–8:
3–6 minutes.

## Presentation

2D, retro style (the `retro` genre: Press Start 2P titles, Pixelify Sans body, CRT scanlines unless the platform draws its own).
Parallax nebula and stars, glow sprites with additive blending, rocks that break into cropped pieces,
dust and shock rings, a ribbon banner for waves, a hurt vignette. Junkala lasers, explosions, alarm
and portal sounds, a heartbeat tone. The menu shows the ship circling and firing at rocks
(`menu.ts`). No platform character.

## Open questions and issues

1. **The wave-clear bonus never awards an extra life on its own.** `checkExtraLife()` runs only after
   a rock or UFO is destroyed (`games/asteroid-storm/PlayScene.ts:207`, `:303`), not after the
   wave-clear bonus (`:457`). When that bonus carries the score past 10,000 (or 5,000 on Easy) the
   EXTRA LIFE arrives only on the first rock hit of the next wave, and never arrives if the ship loses its last life before that.
