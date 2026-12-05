---
slug: trap-trail
title: { en: Trap Trail, tr: Tuzak Parkuru }
engine: phaser-3d
orientation: adaptive
structure: campaign
modes: [solo]
win: Clear stage 20 (Keep Summit), or end the run from the map with END RUN (also sent as a win).
ends_when: Clearing stage 20, pressing END RUN on the trail map, or losing all hearts in a stage (one rewarded continue).
won_flag: sometimes
levels: 20 hand-built stages in 4 worlds
session: 5–15 min per run (stages of 1–2 min plus shop and map; the whole trail is about 40 min)
score: Coins 10, gems 100/250/500, enemies 150–250, broken hazards 50, and per clear 500 + 250 per world + 300 per star + 25 per second under par + 750 for no hits.
issues: 2
---

# Trap Trail — game design document

## Pitch

A 3D obstacle-course platformer over floating sky islands: run, jump and dash past saws, rising
spikes, rolling logs, cannons, bombs and swinging spiked balls to the goal flag, collecting coins,
gems and three stars per stage, and spend the coins on lasting upgrades.

## Goal

Within a run: clear as many stages as possible for a growing run score without running out of
hearts. Over many runs: unlock and clear all 20 stages, find all 60 stars and buy every upgrade
(coins, upgrades, unlocks and stars are saved), and raise the best score.

## Core loop

1. On the trail map, pick an unlocked stage (or SHOP, or END RUN).
2. A 1.9 s fly-over intro, then GO!: run the course, touching numbered checkpoints.
3. Reach the goal flag: STAGE CLEAR!, a summary of stars, time, coins and bonuses.
4. The shop opens, then the map with the next stage selected.

## Controls

- **Touch:** a floating stick on the left half; a JUMP button (hold for higher) and a DASH button on
  the right (`PlayScene.ts:95-96`); map pins and buttons are tapped.
- **Keyboard** (`main.ts:110-115`, shown in the menu, the pause strip and once at the start of play):
  WASD or arrows run, Space jumps (hold for higher), Shift or X dash, Esc or P pause. On the map the
  arrows pick a stage, Enter plays, S opens the shop; Space or Enter skip the intro.
- **Gamepad:** left stick or d-pad runs, A jumps, B dashes, Start pauses; A selects and B goes back on
  the map and in the shop.

## Rules and mechanics

- **Simulation:** a fixed 60 Hz sim (`sim.ts`), drawn by `view.ts` with the Quaternius Ultimate
  Platformer Pack.
- **Hero** (`defs.ts:13-40`): run 6.4 m/s, jump 11.6 m/s (letting go early keeps 45%, short hops),
  gravity 34 (x1.25 falling), dash 15.5 m/s for 0.17 s that holds height in the air, spring bounce
  18.5, coyote time 0.1 s and jump buffer 0.13 s, 1.25 s invulnerability after a hit, steps up 0.42 m.
- **Health** (`defs.ts:62-65`, `sim.ts:93`): Normal 6 half-hearts (3 hearts), Easy 8, plus one heart
  per Extra Heart rank. Hearts are full at the start of every stage. Small hazards cost a half heart,
  big ones (gobs) a whole heart; a fall off the course costs a whole heart on Normal (half on Easy)
  and respawns at the last checkpoint (`sim.ts:358-364`). Heart and half-heart pickups heal.
- **Traps:** spinning and sliding saws, spike traps rising on a rhythm (an orange warning square),
  spiked logs rolling down lanes, cannons, bomb pipes and lit fuses, pendulums, balls circling posts,
  spinning columns, ice (slow to start and stop), moving and crumbling floes, springs, lever gates,
  keys and chests.
- **Enemies** (`sim.ts:36-40`): crab (patrols, 150 pts), skull (hops after you, 200), gob (roars, then
  charges, 2 half-hearts, 250), bee (buzzes, then swoops, 250). Landing on a head beats them.
- **Powers** (`defs.ts:94-104`): Thunder (6 s, 1.45x speed, invulnerable, breaks hazards and foes),
  Shield (until one hit), Magnet (12 s, pulls coins and gems within 6.5 m), Spring (12 s, 1.22x jumps
  and an extra air jump). Each is placed in specific stages.
- **Shop** (`defs.ts:108-134`): Extra Heart (3 ranks, 100/220/380), Double Jump (220), Dash (80/160/280:
  cooldown 0.9 → 0.45 s, two air dashes at rank 2, a dash that shields at rank 3), Magnet (60/140/240,
  a permanent 1.8–3.8 m pull), Thunder (80/160/260, +1.5 s each), Start Shield (140: start each stage
  with a shield; 300: every checkpoint renews it).
- **Coins:** picked-up coins go to the purse at once (banked on death too); a clear pays 10 + 5 x
  world index coins and 10 per new star (`defs.ts:153-155`).

## How a round ends

- **Win, trail conquered:** clearing stage 20 and closing its summary calls
  `endGame({ win: true, title: t('winTrail') })` at `PlayScene.ts:410`. Title: TRAIL CONQUERED!
  (PARKUR FETHEDİLDİ!).
- **Win, end run:** END RUN on the trail map calls `endGame({ win: true, title: t('runDone') })` at
  `PlayScene.ts:154`. Title: RUN COMPLETE! (TUR TAMAM!). Available at any time on the map, even
  before the first stage.
- **Loss:** the hero's hearts reach 0 in a stage; `die()` calls
  `endGame({ title: t('loseHearts') })` at `PlayScene.ts:361`, `win: false`. Title: OUT OF HEARTS!
  (KALPLER TÜKENDİ!).
- **Continue:** `ads.continue` is on (`main.ts:104-108`): once per run, after a rewarded ad, the hero
  returns to the last checkpoint with full hearts (`PlayScene.ts:419-431`). `ads.double` is on too:
  it doubles the run's coins (never the score) when the run earned coins.
- **Other:** quitting from the pause menu leaves without a result.

A win is reachable two ways: the hard one needs stage 20 unlocked and cleared (all 19 earlier stages
cleared at some point, across runs if needed); the easy one is pressing END RUN.

## Progression and difficulty

Each world teaches its traps one at a time and mixes them in its fifth stage; later stages are longer
with faster traps and wider gaps (`levels.ts:1-4`). Worlds: Meadow Isles (1–5), Canyon Fort (6–10),
Frost Peaks (11–15), Storm Keep (16–20). Clearing a stage unlocks the next; unlocks, best stars and
times, coins and upgrade ranks are saved (`meta.ts`). Easy (`defs.ts:62-65`): 4 hearts, traps at 80%
pace, 35% longer gaps between shots, 50% longer spike warnings, half-heart falls, looser coyote and
buffer times; Easy runs are practice.

## Scoring and records

During play (`sim.ts:615`, `:655-656`, `PlayScene.ts:309`): coin 10, gem 100 / 250 / 500, enemy 150–250,
a hazard broken by Thunder 50. Per cleared stage (`PlayScene.ts:388-394`): 500 + 250 x world index
(0–3) + 300 per star collected this time + 25 per second under par (par = course length / 3.4 + 8 +
4 per checkpoint, `builder.ts:154`) + 750 if the stage had no hits and no falls. The run score sums
every stage played in the run, is reported in GHA_END on any ending and kept as the best.

## Modes

Solo only. Easy or Normal on the menu.

## Content

20 hand-built stages (`levels.ts`, built from segments in `builder.ts`), each with three stars, gems,
at least one checkpoint and, from 1-3 on, a key and a chest. Stage names in `strings.ts:10-29`.

## Session length

A stage takes about 1–2 minutes (its par is the course length / 3.4 m/s + 8 s + 4 s per checkpoint); with summary, shop and map a run of a few
stages lasts 5–15 minutes. Clearing the whole trail in one run is about 40 minutes.

## Presentation

3D (`@core/three`), modern style with a themed menu (`menu.ts`, Baloo 2 logo), adaptive orientation.
Quaternius platformer models on sky islands with four world looks (sky, fog, light). Confetti on the
goal, sparks, glints, camera shake, hit-stop and pad rumble; banners and toasts for powers. An
autopilot (`bot.ts`) runs Saw Meadow behind the menu. Sounds from Junkala's OGA effects and Kenney
impact and foley. Does not use the platform character.

## Open questions and issues

1. END RUN reports a win. `endRun()` (`PlayScene.ts:151-155`) sends `win: true` whatever the run did,
   and the button is on the map from the start (`screens.ts:286`), so a run ended before any stage
   is a "win" with score 0 and the platform's `won` flag says little.
2. The run score has no ceiling and can be farmed. Any unlocked stage can be replayed within the same
   run (`PlayScene.ts:122-127`, `:158`), and every clear adds the full clear bonus again
   (`PlayScene.ts:388-394`), so replaying an easy stage over and over raises the score without limit
   and only the player's patience ends the run.
