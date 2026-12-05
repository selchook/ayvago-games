---
slug: mud-rally
title: { en: Mud Rally, tr: Çamur Rallisi }
engine: phaser-3d
orientation: adaptive
structure: campaign
modes: [solo]
win: none
ends_when: The player's lives run out (one lost per last-place finish; 3 on Normal, 4 on Easy).
won_flag: never
levels: 6 tracks in rotation, endless championship
session: 5–15 min (about 1.5 min per race including results and garage; most runs last 3–10 races)
score: All money earned in the championship (race prizes plus track coins); spending in the garage does not reduce it.
issues: 1
---

# Mud Rally — game design document

## Pitch

A 3D monster-truck championship on one-screen dirt arenas: four trucks, four laps, ramps, humps,
mud pits and puddles. Finish in the top three to earn prize money, upgrade the truck in the garage,
and keep going as the rivals get faster every race.

## Goal

Within a run, keep racing and earning while avoiding last place; the championship goes on until
the lives are gone. Over many runs, beat the best total earnings.

## Core loop

Countdown → four laps through every checkpoint, grabbing coins and nitro barrels, firing nitro on
the straights → results with prize money (last place costs a life) → garage: buy engine / tires /
shocks / nitro levels → next track, faster rivals.

## Controls

- **Touch:** steering by the shared `CarSteering` pad, chosen on the menu (`steeringOption`):
  ARROWS, WHEEL (tap to centre) or TILT. Right thumb: green GAS pedal, red BRAKE pedal (reverses
  when stopped), orange NITRO button with a can count; a thumb on NITRO also holds the gas
  (`PlayScene.ts:248-257`). A camera button under pause switches views.
- **Keyboard:** ← → / A D steer, ↑ / W gas, ↓ / S brake and reverse, Space / Z / Enter nitro, C camera,
  Esc pause (`keyHelp` in `main.ts`; shown once at GO on desktop). Garage: arrows choose, Enter /
  Space buys.
- **Gamepad:** house mapping: stick / D-pad steer and pedal, A (Space) nitro, left-stick click (C)
  camera, Start pauses.

## Rules and mechanics

- **Field:** a fenced arena 64×38 units, the whole track in view; adaptive camera (landscape looks
  across the long side, portrait rotates it a quarter turn). Two views: overhead and an in-car
  cockpit with speedometer, rev counter, a mirror, a map screen and "this way" / rival chips; the
  choice is stored (`mud-rally:camera`, default cockpit, `PlayScene.ts:236`).
- **Race:** 4 laps (`LAPS`), 4 checkpoints per lap at equal spacing; a lap crossed without all
  checkpoints does not count ("missed checkpoint" shout); driving backwards for 1.2 s shows WRONG
  WAY; jumps of more than 6 units along the track give no progress (`PlayScene.ts:822-863`).
  Intro fly-in 1.9 s, then a 3-2-1-GO countdown at 0.85 s steps.
- **Trucks** (`truck.ts`): arcade car physics with top speed, acceleration, grip, turn rate and
  shocks. Mud cuts top speed by 45% and grip by 82% (Easy takes 45% of that pull off the player);
  puddles: 0.86 top speed, 0.55 grip; rough ground 0.72 top speed. Ramps launch trucks, humps bounce
  them, walls and truck-to-truck bumps push them apart.
- **Player stats** (`PlayScene.ts:354-376`): top 13.5 × (1 + 0.075 × engine), accel 15 ×
  (1 + 0.1 × engine), grip 7 + 1.6 × tires, turn 3.1 + 0.1 × tires, shocks 0.14 × level.
- **Rivals:** red, yellow and green, driven by an AI that aims at a point ahead in its lane, slows
  for bends, steers no faster than the player's keys, detours for nitro cans and coins, and fires
  nitro on straights. Pace = BASE_TOP × skill × rubber band, skill = base − 0.035 per grid slot,
  base `min(cap, 0.86 + 0.047 × (race − 1))` (cap 1.26 from race 10), rubber band 0.9–1.12 by the
  gap to the player (`PlayScene.ts:33-55`, `:378-399`, `:677-729`). Rivals start with
  `min(3, 1 + floor((race − 1) / 2))` nitro cans.
- **Nitro:** 1.6 s boost; the player starts each race with 1 + nitro level cans; barrels add one
  (max 9).
- **Pickups:** 3 coins and 1 nitro barrel at the start, then one every 3–5 s (up to 4 coins at a time;
  at most `2 + floor(race / 3)` extra barrels per race). A coin is worth 500 × race multiplier
  (rounded to 50) for the player; rivals can take them too.
- **Finishing:** when three rivals have finished and the player has not, the race ends 2.2 s later
  with the player last; a race also ends after 300 s, with estimated times for unfinished trucks
  (`PlayScene.ts:650-657`, `:910-967`).
- **Prizes:** $10,000 / $6,000 / $3,000 / $0 for places 1–4, × (1 + 0.15 × (race − 1)).
- **Garage** (`panels.ts`): engine, tires, shocks, nitro, 5 levels each; price
  `base × 1.6^level` with bases 4,000 / 3,000 / 2,500 / 2,000 (all 20 levels cost about $181,700).
- **Tracks** (`tracks.ts`): Dust Bowl, Crossroads Eight (a figure eight), Snake Bend, Hairpin Hill,
  Kidney Run, Zigzag Valley, in rotation; each places ramps, humps, mud and puddles along the lap.

## How a round ends

- **Win:** none. The championship never ends in a win; no `endGame` call passes `win: true`.
- **Loss:** finishing 4th costs a life; when the results panel closes with no lives left,
  `this.endGame({ title: t('champOver'), delay: 200 })` — `games/mud-rally/PlayScene.ts:962`. The
  result screen shows "CHAMPIONSHIP OVER" / "ŞAMPİYONA BİTTİ".
- **Other:** RETRY or MENU from the pause overlay. A race cannot hang: the 300 s cap and the 2.2 s
  late-finish rule always reach the results.
- **Ads:** no `ads` field in `main.ts`: no rewarded continue and no double-score offer.

## Progression and difficulty

- Within a run: rivals' base pace rises 4.7% of BASE_TOP per race to a cap of 1.26 at race 10
  (Normal), their grip `min(13, 8 + 0.35 × race)`, nitro cans and barrels rise, prizes grow 15% per
  race. The player answers with garage upgrades (engine 5 gives top 1.375 × BASE_TOP).
- **Easy / Normal** (`difficulty: true`, `PlayScene.ts:33-55`): Easy gives 4 lives, rival base 0.8
  rising 0.03 per race to a 1.08 cap, a softer rubber band (0.86–1.04), slower AI cornering, one
  rival nitro can and less frequent firing, no rival detours for nitro, and 45% less mud pull.
  Easy runs are practice (no best, no leaderboard).
- Nothing carries over between runs except the best score and the camera / hint flags in storage.

## Scoring and records

Score = total money earned in the run: race prizes plus coins (`PlayScene.ts:938-941`,
`:1078-1082`). Garage spending uses the separate bank and never lowers the score. Higher is better;
sent to GHA_END and kept as best (Normal only). HUD: score chip (money), race number in the level
chip, lives, "LAP n/4 · place" in the centre, a nitro chip with the can count (hidden when the touch
pad shows its own count).

## Modes

Solo only, against three AI rivals; Easy or Normal.

## Content

Six handcrafted track layouts (Catmull–Rom loops with placed features) in `tracks.ts`; procedural
terrain and arena dressing (`terrain.ts`, `scenery.ts`) seeded per race. 3D models: Kenney Toy Car
Kit trucks, Racing Kit barriers, fences, grandstands, lights, start arch, tents and flags, Nature Kit
trees, rocks, cacti and bushes, Platformer Kit coin and barrel, Mini Characters as spectators.

## Session length

A race is about 1 minute (a lap of ~150 units at 12–15 units/s, four laps), plus ~10 s of intro and
countdown and 10–20 s of results and garage, so ~1.5 min. A typical run lasts 3–10 races, 5–15 min.
Rival pace stops rising at race 10, so a player with a maxed truck who keeps finishing in the top
three can race on indefinitely.

## Presentation

3D through `@core/three` (`World3D`), modern style with its own menu theme (`MUD_THEME`: muddy steel
plates, tyre tread, chequered flags, a monster truck behind the logo). Shadows, fog, dust and mud
particles, nitro glow, skid marks, mud caking on the paint (washed off by puddles), mud splats on the
windscreen in the cockpit, camera shake on landings, FOV kick on nitro, speed lines, cheering crowd.
Sounds from `oga/junkala-sfx` (engine loop with pitch, beeps, nitro, impacts, jumps, landings,
splashes, coins, laps, fanfare). Core music. Spectators are Mini Characters; the player's platform
character is not used.

## Open questions and issues

1. **Default camera differs from the guide.** The guide says "Watch from above or switch to the
   in-car view", implying the overhead view first, but a new player starts in the cockpit:
   `storage.get(CAM_KEY, 'cockpit')` (`games/mud-rally/PlayScene.ts:236`). Either the guide or the
   default should change.
