---
slug: tower-defense
title: { en: Tower Defense, tr: Kule Savunması }
engine: phaser
orientation: landscape
structure: levels
modes: [solo]
win: Survive all 15 waves (the last ends with a giant tank) with at least one life left.
ends_when: Wave 15 cleared (win) or lives reach 0 from enemies reaching the gate (loss).
won_flag: sometimes
levels: 15 waves on one map
session: 10–18 min for a full run (20 s before wave 1, waves of about 40–70 s, 12 s between them); lost runs end earlier
score: 10 × gold value per kill, 100 × wave number per cleared wave, plus 250 per life left on a win.
issues: 1
---

# Tower Defense — game design document

## Pitch

A classic fixed-path tower defense: a winding road crosses a grass field to your base gate, and
fifteen waves of soldiers, tanks and planes come down it. Build Turrets, Cannons and Missile towers
beside the road, upgrade them, and save the base.

## Goal

In one round: clear all 15 waves before 20 lives are lost; score through kills, cleared waves and
lives kept. Over many rounds: beat the best score.

## Core loop

1. Build phase: a countdown runs (20 s before wave 1, 12 s between waves); place or upgrade towers.
2. Call the wave early for bonus gold, or let the countdown run out.
3. Towers fire automatically at the enemy furthest along; kills pay gold.
4. The wave is cleared: a gold bonus, and the next build phase.

## Controls

- **Touch / mouse:** tap a tower card in the sidebar (Turret, Cannon, Missile), then tap a grass tile to
  build; a hover preview shows the tower and its range with a mouse. Tap a tower to select it; the
  sidebar then shows UPGRADE and SELL. The red WAVE button calls the next wave
  (`games/tower-defense/PlayScene.ts:126`–`133`, `:226`–`228`).
- **Keyboard** (`onKey`, `PlayScene.ts:285`): arrows or W A S D move a cursor; Space, Enter or Z
  build or select (again on a selected tower upgrades); 1–3 pick a tower type, X or Shift cycle it;
  U upgrades, Backspace or Delete sells, N starts the next wave. Esc or P pauses.

## Rules and mechanics

- **Map:** 13 × 8 tiles of 80 px (a 1040 × 640 field) plus a sidebar; one fixed road
  (`PATH`, `PlayScene.ts:11`) of about 31 tiles with five turns, ending at the gate at the bottom
  right. Seven bushes and rocks block building.
- **Towers** (`TOWERS`, `PlayScene.ts:35`):

  | Tower | Cost | Damage | Cooldown | Range | Targets | Notes |
  |---|---|---|---|---|---|---|
  | Turret | 50 | 9 | 0.3 s | 170 | ground + air | homing bullets |
  | Cannon | 80 | 32 | 1.15 s | 165 | ground only | 80 px splash |
  | Missile | 125 | 60 | 1.6 s | 280 | ground + air | homing, 45 px splash |

  Splash deals full damage to the target and within 20 px, 60 % to the rest of the radius.
- **Upgrades:** two, to level 3. Level 2 costs 80 % of the price, level 3 130 % (`upCost`,
  `PlayScene.ts:341`). Each level adds +60 % damage, +12 % range, −12 % cooldown and +10 % splash
  radius. The level-3 Missile gets a twin-rocket head.
- **Selling** returns 70 % of everything spent on the tower (`sellValue`).
- **Enemies** (`ENEMY`, `PlayScene.ts:24`), base health / speed (px/s) / gold / lives taken at the gate:
  soldier 30 / 62 / 5 / 1, runner 20 / 108 / 5 / 1, heavy 70 / 48 / 8 / 1, tank 200 / 40 / 16 / 2,
  heavy tank 360 / 34 / 24 / 3, plane 75 / 92 / 12 / 1 (flies straight across from the left at a random
  height, ignoring the road), giant tank (boss) 520 / 24 / 150 / 10.
- **Scaling** (`spawn`, `PlayScene.ts:423`): health ×`(1 + 0.4 × (w − 1) + 0.1 × max(0, w − 5)²)`,
  speed ×`(1 + 0.01 × w)`, where w is the wave number.
- **Waves** (`buildWave`, `PlayScene.ts:406`): `6 + 2 × w` infantry (a runner every third from wave 3,
  a heavy every fifth from wave 6), `min(8, floor((w − 1) / 2))` tanks from wave 3 (alternating with
  heavy tanks from wave 9), `floor(w / 2.5)` planes from wave 5, two extra heavy tanks in wave 10, the
  giant tank at the end of wave 15. Spawn gap `max(0.42, 0.85 − 0.03 × w)` s.
- **Economy:** 170 gold and 20 lives to start; kill gold as above; a cleared wave pays `20 + 5 × w`;
  calling a wave early pays the whole seconds left on the countdown (`startWave`, `PlayScene.ts:385`).
- **Easy** (`TUNING.easy`, `PlayScene.ts:20`): 260 gold, 30 lives, enemies with 80 % health and 85 %
  speed, and health ramping at 85 % (wave w is as tough as wave `1 + 0.85 × (w − 1)`). Easy runs are
  not ranked.

## How a round ends

- **Win:** wave 15 (with the giant tank) cleared while lives remain: `waveCleared` adds 250 per life
  left and calls `this.endGame({ win: true, title: t('victory'), delay: 1400 })` at
  `games/tower-defense/PlayScene.ts:639` ("BASE SAVED!" / "ÜS KURTULDU!"). Reachable by surviving all
  15 waves.
- **Loss:** lives reach 0 when enemies reach the gate: `this.endGame({ delay: 900 })` at
  `PlayScene.ts:519` (no `win`, no title: "GAME OVER" / "OYUN BİTTİ").
- **Ads:** no `ads` block in `games/tower-defense/main.ts`, so no continue and no 2× reward.

## Progression and difficulty

- Within a run: more and tougher enemies every wave; health grows linearly to wave 5, then
  quadratically (×3.0 at wave 6, ×7.1 at wave 10, ×16.6 at wave 15; the boss then has about 8,600 health).
  Planes from wave 5 punish a Cannon-only defence.
- Low lives (5 or fewer) pulse a red vignette and sound an alarm.
- The menu offers Easy / Normal; nothing carries between runs besides the best score.

## Scoring and records

- Kill: 10 × the enemy's gold (soldier 50 … giant tank 1,500) (`damage`, `PlayScene.ts:610`).
- Cleared wave: 100 × wave number (12,000 over the 15 waves).
- Win: 250 × lives left.
- Early-call gold is not score. The total goes to GHA_END; higher is better. The HUD shows score,
  lives and WAVE n/15 with a progress bar; gold sits in the sidebar chip.

## Modes

Solo only, Easy or Normal.

## Content

One handcrafted map (`PATH` and decoration spots in `PlayScene.ts`), 15 generated-by-formula waves,
3 towers × 3 levels, 7 enemy kinds.

## Session length

20 s before wave 1, then each wave takes about 40–70 s (spawning plus about 40 s for a soldier to walk
the 2,450 px road) and 12 s of build time, so a full run is 15–18 minutes, nearer 10–12 when waves are
called early. Lost runs usually end in the second half (waves 8–14).

## Presentation

2D, landscape (1280×720, fixed). Kenney Tower Defense (top-down) tiles for the field, towers, enemies,
shots, coins and explosions; the field, sidebar, top bar, gate and effects are painted in code
(`art.ts`), text through a cached canvas text helper (`fasttext.ts`). Juice: towers bounce in with
dust rings, rotating heads with recoil and muzzle flashes, homing rockets with trails, splash blasts,
scorch marks, wrecks, flying coins, shakes on tank and boss kills, a flashing boss warning, a red
hurt vignette, drifting cloud shadows. A live battle plays behind the menu. Sounds from
`oga/junkala-sfx` (guns, cannon, missile launch, explosions, alarms, fanfare, coins). No platform
character.

## Open questions and issues

1. **Untested late-game ramp.** Enemy health grows quadratically after wave 5
   (`games/tower-defense/PlayScene.ts:426`): ×16.6 at wave 15, so the giant tank has about 8,600 health
   and a heavy tank about 6,000. There is no balance script or autopilot for this game (unlike Crystal
   Keep), so whether wave 15 is beatable on Normal with the gold available has not been measured.
