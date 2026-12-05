---
slug: jetpack-rush
title: { en: Jetpack Rush, tr: Jetpack Koşusu }
engine: phaser
orientation: landscape
structure: endless
modes: [solo]
win: none
ends_when: The hero touches a zapper or a missile without a shield.
won_flag: never
levels: endless
session: 1–3 min (the corridor reaches its top speed of 1050 px/s at about 2400 m)
score: One point per metre flown plus 10 per coin.
issues: 0
---

# Jetpack Rush — game design document

## Pitch

A one-button side-scroller: your ayvago.com character runs down a lab corridor with a jetpack.
Hold to climb, let go to drop, and thread electric zappers and warned missiles as the corridor
keeps speeding up.

## Goal

Fly as far as possible and pick up coins on the way; one hit ends the run. Over many rounds:
beat the best score (metres + coins × 10).

## Core loop

1. Hold to thrust up, release to fall; on the floor the hero runs by itself.
2. Read the next obstacle (fixed, paired or spinning zapper) and float through the gap.
3. When a missile warning appears, let it track you, then step off that line as it beeps fast.
4. Grab coin patterns and the occasional blue shield gem.

## Controls

- **Touch:** hold a finger anywhere (not on a button) to thrust, lift it to fall
  (`PlayScene.ts:89-91`). No on-screen buttons besides pause.
- **Keyboard:** hold Space, Z, Enter (the `A` input) or ↑ / W to thrust (`PlayScene.ts:308`).
  Esc / P pause.
- **Gamepad:** house mapping (A = Space).

## Rules and mechanics

- **Corridor:** 1280×720, ceiling at y 92, floor at y 636 (`art.ts:6-7`). The hero stays at x 270.
- **Physics:** gravity 2100 px/s², thrust 4300 px/s², vertical speed clamped to −620…+900 px/s
  (`PlayScene.ts:6-9`).
- **Speed:** `min(1050, 430 + 0.26 × metres)` px/s, 40 px = 1 m (`PlayScene.ts:318`, `10`).
- **Chunks:** the next obstacle comes after a gap of `max(260, 560 - 0.18 × m)` px ±20%
  (`PlayScene.ts:137-138`). Each chunk is chosen by one roll (`PlayScene.ts:123-131`):
  - below 60 m, or 28% of the time: a coin pattern (7 shapes: lines, blocks, diamond, heart, V);
  - from 450 m, a further 17%: a spinning zapper, length `min(340, 200 + 0.05 m)`, turning at
    `min(150, 60 + 0.03 m)` °/s;
  - from 250 m, the next 15% (32% before 450 m): a gate of two vertical zappers with one opening of
    `max(170, 260 - 0.03 m)` px and three coins in it;
  - otherwise a single zapper, vertical, flat or diagonal, length `min(380, 170 + 0.09 m)` ±15%,
    with a row of six coins around it 55% of the time.
- **Zapper hit:** the hero's centre within 34 px of the beam between the orbs (`PlayScene.ts:395`).
- **Missiles:** from 120 m (`PlayScene.ts:369`). A warning icon on the right edge follows the hero's
  height for 1.1 s, locks, flashes fast for 0.45 s, then a missile flies in at speed + 760 px/s
  along the locked line (`PlayScene.ts:211-230`, `425-437`). One missile per salvo, 1–2 from 800 m,
  1–3 from 1600 m (each extra one 0.35 s later and 120 px apart). The first salvo comes 9 s after
  120 m; after that every `max(2.4, 8 - 0.003 m)` s × 0.8–1.25 (`PlayScene.ts:219`).
- **Shield:** a blue gem, 6% chance per chunk from 150 m while no shield is held
  (`PlayScene.ts:133-136`). It absorbs one hit and leaves 1.4 s of invulnerability (`PlayScene.ts:236-244`).
- **Crash:** without a shield the hero is flung up (−520 px/s), spins and bounces while the corridor
  slows to a stop, then the round ends (`PlayScene.ts:246-266`, `310-316`).

## How a round ends

- **Loss:** a zapper or missile hit without a shield. After 1.8 s of crash animation (or 0.9 s once
  the hero lies still on the floor) the round ends with the title "CRASHED!" / "ÇARPTIN!", no `win`
  flag (`games/jetpack-rush/PlayScene.ts:315`).
- **Win:** none. This is the only `endGame` call; the run is endless.
- **Other:** quitting from the pause menu.
- **Ads:** `ads: { continue }` is enabled (`main.ts:13`). One rewarded continue per run: the hero gets
  up with 3 s of invulnerability, zappers just ahead, missiles and warnings are cleared and the next
  salvo waits at least 5 s (`PlayScene.ts:273-293`). No score doubling.

## Progression and difficulty

Everything scales with distance: corridor speed (430 → 1050 px/s at ~2400 m), shorter gaps, longer
zappers, narrower gates, faster spins, more missiles more often (a salvo every 2.4–3 s from about
1870 m). Content unlocks at 60 m (zappers), 120 m (missiles), 150 m (shields), 250 m (gates) and
450 m (spinning zappers). A banner and fanfare mark every 500 m. No Easy / Normal option and no
saved progress besides the best score.

## Scoring and records

`score = floor(metres) + 10 × coins`, set every frame while alive (`PlayScene.ts:459`). The HUD shows
metres in the centre and COINS on the right. The final score is sent in GHA_END and kept as the best;
higher is better.

## Modes

Solo only.

## Content

One generated corridor; seven handcrafted coin patterns (`PlayScene.ts:23-31`). All obstacles are
procedurally placed.

## Session length

A beginner usually crashes in the first 300–600 m (a minute or less, speed ~430–590 px/s); a good
run past 1500 m takes 2–3 minutes. Estimated from the speed formula and the distances at which
gates, spinners and double missiles arrive.

## Presentation

2D, modern style (genres arcade / action), landscape. The hero is the player's platform character
(`loadCharacter`, poses walk1/walk2/jump/fall/hit, `main.ts:17`) with a code-drawn jetpack; lab wall,
floor, orbs, missiles and the warning icon are generated textures (`art.ts`); coins and the gem are
Kenney platformer items. Flame and missile-trail particles, jittering lightning beams, flashes,
shake and milestone banners. Sounds from Junkala SFX (engine loop that follows the thrust, alarms,
explosions, coins) and a Kenney tick. Core music.

## Open questions and issues

None found.
