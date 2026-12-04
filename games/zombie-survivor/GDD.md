---
slug: zombie-survivor
title: { en: Zombie Survivor, tr: Zombi Hayatta Kalma }
engine: phaser
orientation: landscape
structure: endless
modes: [solo]
win: none
ends_when: The survivor's health reaches zero (5 HP on Normal, 8 on Easy).
won_flag: never
levels: endless
session: 3–6 min (waves of 12+ zombies, ~25–40 s each plus an upgrade pick; most runs end at waves 5–10)
score: Kill points (10 / 15 / 50 / 500 by zombie type) × (1 + floor(wave / 4)), plus 100 × wave per cleared wave.
issues: 1
---

# Zombie Survivor — game design document

## Pitch

A top-down arena shooter: zombies pour in from every edge, your survivor fires on their own at the
nearest one, and you keep moving, kite the horde around crates and rocks, and pick an upgrade after
every wave.

## Goal

Survive as many waves as possible, building the gun up with upgrade cards. Over many runs, beat
the best score (Normal runs only).

## Core loop

Move to keep the horde in front of you → the gun auto-fires at the nearest zombie → clear the wave
(+100 × wave) → choose one of three upgrades → next, larger wave; a giant every fifth wave.

## Controls

- **Touch:** a floating joystick on the left half moves (`PlayScene.ts:88`). Touching the right
  half fires towards that spot; dragging from there turns the aim like a second stick
  (`PlayScene.ts:89-105`). The on-screen B button (bottom right) toggles AUTO-AIM.
- **Keyboard:** WASD / arrows move; Space, Z or Enter forces firing; X or Shift toggles AUTO-AIM.
  Esc or P pauses.
- **Mouse:** holding the left button aims at the pointer and fires; releasing hands aim back.
- **Upgrade picker:** tap a card, or 1 / 2 / 3, or ← → (A / D) and Space / Enter / Z
  (`PlayScene.ts:305-312`; keys are accepted after a 350 ms delay).
- **Gamepad:** house mapping (stick moves, A fires, B toggles auto-aim, Start pauses).

## Rules and mechanics

- **Arena:** fixed landscape 1280×720 of grass with dirt patches, 5 solid props (crates or rocks)
  placed from 8 spots, and 6 decorative bushes drawn over everything (`PlayScene.ts:62-71`). Props
  block the hero, zombies and bullets.
- **Hero:** 240 px/s, collision circle 16 px. Health 5 (Normal) / 8 (Easy).
- **Aiming priority** (`PlayScene.ts:343-358`): manual aim (pointer held) > AUTO-AIM at the nearest
  on-screen zombie within 520 px > movement direction. With AUTO-AIM on and no target in range the
  gun is silent unless A is held; with AUTO-AIM off it fires the way you walk. The aim turns at
  14 rad/s.
- **Gun:** starts at one bullet every 0.32 s, 1 damage, 900 px/s. Multi-shot fans bullets 0.13 rad
  apart; pierce lets a bullet pass through extra zombies.
- **Zombies** (`PlayScene.ts:7-12`): walker 2 HP / 62 px/s / 10 pts; runner 1 HP / 125 px/s /
  15 pts (from lvl 2); brute 9 HP / 42 px/s / 50 pts (from lvl 3; more runners and brutes from
  lvl 6); boss "GIANT ZOMBIE!" 60 HP / 48 px/s / 500 pts, every fifth wave, 1.5 s after the wave
  starts, bite 2 damage. HP grows 12% per lvl (rounded up); speed +4% per lvl up to +60%, ±10%
  random, ×0.75 on Easy. They walk straight at the hero with a sine wobble, spawning just off a
  random edge, and push each other.
- **Being bitten:** −1 HP (−2 from the boss), 30 px knock-back, 1 s of grace (1.4 s on Easy). At 1 HP
  a low-health alarm sounds once (`PlayScene.ts:240-259`).
- **Medkits:** the boss always drops one; other kills with chance 3.5% (8% on Easy). +1 HP up to
  the maximum; they vanish after 9 s.
- **Waves** (`PlayScene.ts:139-148`, `:373-391`): wave w spawns `8 + round(4·lvl)` zombies (12 at
  wave 1) at intervals of `max(0.18, 1 − 0.07·lvl)` × 0.6–1.4 s. When the last one dies: +100 × wave,
  "WAVE CLEAR", then after 1.3 s the upgrade picker; the next wave starts 0.8 s after a pick.
- **Upgrades** (`PlayScene.ts:267-327`): 3 random cards from 6, physics paused while choosing:
  FIRE RATE (×0.8 interval, floor 0.08 s; dropped from the pool at ≤ 0.1 s, i.e. after 6 picks),
  DAMAGE (+1), MULTI-SHOT (+1 bullet, max 5), PIERCING (+1), RUN SPEED (×1.12), MAX HP +1 (also a
  full heal). The hero sprite switches to a machine gun at 3 bullets or a silenced pistol at
  3 damage.

## How a round ends

- **Win:** none. Waves never end; `endGame` never passes `win: true`.
- **Loss:** health reaching 0 in `hurt()` calls `this.endGame({ delay: 1000 })` —
  `games/zombie-survivor/PlayScene.ts:257`. The overridden `endGame` (`PlayScene.ts:261-264`)
  clears banners and upgrade cards, then calls the core. No title: "GAME OVER" / "OYUN BİTTİ".
- **Other:** RETRY or MENU from the pause overlay. Zombies cannot bite while the upgrade picker is
  open.
- **Ads:** no `ads` field in `main.ts`: no rewarded continue and no double-score offer.

## Progression and difficulty

- Within a run, `lvl = 1 + (wave − 1) · ramp` drives zombie count (+4 per wave), spawn interval
  (down to 0.18 s at lvl 12), the type mix, HP (+12% per lvl) and speed (+4% per lvl up to +60% at
  lvl 15). The player's power grows one card per wave, so late waves are a race between the two.
- **Easy / Normal** (`difficulty: true`, `PlayScene.ts:20-23`): Easy has 8 HP instead of 5,
  zombies 25% slower, half the ramp, medkits from 8% of kills and 1.4 s of grace. Easy runs are
  practice (no best, no leaderboard).
- Nothing carries over between runs except the best score.

## Scoring and records

Each kill gives the type's points × `(1 + floor(wave / 4))`: ×1 in waves 1–3, ×2 in 4–7, ×3 in
8–11 and so on (`PlayScene.ts:211`). Each cleared wave adds 100 × the wave number
(`PlayScene.ts:383`). Higher is better; the final score goes to GHA_END and the best. The HUD shows
score, health (current / max) and "WAVE n", plus an AUTO-AIM ON/OFF line at the bottom.

## Modes

Solo only, Easy or Normal.

## Content

One arena with random prop placement each run; four zombie types; six upgrades. Art from the
Kenney Top-down Shooter pack (`kenney/topdown-shooter`: survivor with three guns, zombie, ground
tiles, crate, rock, bushes); the bullet and medkit are drawn in code.

## Session length

About 3–6 minutes. Wave 1 is 12 zombies arriving over ~12 s; by wave 5 it is 28 zombies plus the
giant. With a 1.3 s clear banner and an upgrade choice between waves, waves take ~25–40 s, and an
average player falls somewhere around waves 5–10.

## Presentation

2D, retro style (genres include `retro`), fixed landscape. Blood bursts, fading blood pools, white
hit flashes, knock-back, screen shake on brutes, bosses and bites, a red flash on damage, a green
flash per upgrade. Sounds from `oga/junkala-sfx` (single-shot weapons, hits, soft explosions as
splats, alien death screams for brutes and the boss, a human death scream, alarms for waves and the
boss, power-up chimes). Core music. No platform character (the survivor sprite is fixed).

## Open questions and issues

1. **Bare HUD text.** The AUTO-AIM ON/OFF readout is a plain text line at the bottom of the screen
   (`games/zombie-survivor/PlayScene.ts:115`, updated at `:124`), not a `hudChip()`; the house rule
   puts every always-visible HUD readout in a chip.
