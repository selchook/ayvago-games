---
slug: marble-maze
title: { en: Marble Maze, tr: Bilye Labirenti }
engine: phaser-3d
orientation: adaptive
structure: levels
modes: [solo]
win: Clear level 24 in the run (ALL CLEAR!); FINISH on the level select before that banks the run (not a win).
ends_when: The last marble falls (OUT OF MARBLES, loss), FINISH is pressed on the level select (RUN COMPLETE: banked, won = false; a win if this run cleared level 24), or NEXT on level 24's clear card (ALL CLEAR!, win).
won_flag: sometimes
levels: 24 handcrafted levels in 4 worlds of 6
session: 5–15 min (levels take 20–80 s par time; a full 24-level run is 20–30 min)
score: The sum over the run of each played level's best result (100 per star, 25 per gem, a time bonus and 10 × level number).
issues: 1
---

# Marble Maze — game design document

## Pitch

A 3D tilting-board maze: you never touch the glass marble, you tilt the whole board and let it roll
to the flag past holes, edges, bumpers, jump pads, rafts, gates, ice and sand. 24 hand-built levels,
three stars each.

## Goal

One run: clear levels (new or replayed) for points while keeping marbles; bank it with FINISH or win
it by clearing the last level. Over many runs: three stars on every level (saved) and a higher best score.

## Core loop

1. Pick an unlocked level on the level select (a 3D preview of it sways behind the grid).
2. Tilt the board: the marble gains speed, so brake early; collect gems, keys, press buttons.
3. Roll into the flag (locked until all keys are collected): stars, score, maybe an extra marble.
4. NEXT, AGAIN or LEVELS; a fall costs a marble and respawns at the last checkpoint.

## Controls

- **Touch, STICK (default):** a floating joystick anywhere; the drag distance sets the tilt
  (core `Controls`, `joystick: true`).
- **Touch, TILT:** the phone's motion sensors (`tilt-board.ts`), chosen with the menu's
  CONTROL: STICK | TILT switch (`menuOption: controlOption`, touch screens only); calibrated at each
  level start, a teal "recover" button re-centres it; iOS shows a TURN TILT ON button for permission.
- **Keyboard:** arrows / WASD tilt; on the level select arrows move and Enter / Space start; on the
  clear card Enter = NEXT, R = AGAIN, L or Backspace = LEVELS; C re-centres tilt; Esc / P pause
  (`PlayScene.ts:407–428`). `keyHelp` shows the keys on desktop.

## Rules and mechanics

Physics are a pure simulation in `sim.ts` (fixed 1/120 s steps, shared with the level bot `bot.ts`).
Units are board cells.

- **Marble:** radius 0.3; acceleration at full tilt 11 cells/s², soft speed cap 7.5 (Easy 8.4 and
  5.8); wall bounce 0.38; rolling friction 1.05/s on floor, 0.12 on ice (Easy 0.45), 4.2 on
  sand / snow (`TUNE`, `FRICTION`, `sim.ts:48`).
- **Holes:** a rim of 0.46 pulls the marble in; it drops when within 0.33 of the centre (Easy 0.27).
  Tiles marked `e` are holes on Normal and floor on Easy. Rolling off the edge (void) is also a fall.
- **Pieces** (legend at `sim.ts:79`): gems (optional), keys (all needed before the goal opens),
  checkpoints (respawn point), bumpers, jump pads (launch about three cells, ~0.47 s in the air),
  switches 1–3 opening gates 7–9, plank bridges, ice, sand / snow, moving platforms (rafts and
  floating stones that rest 1.3 s at each end).
- **Marbles:** 5 per run on Normal, 8 on Easy (`TUNING`, `PlayScene.ts:17`). A fall costs one
  (`PlayScene.ts:745`). A three-star clear gives one back, up to 9 (`PlayScene.ts:871`), also on
  replays.
- **Stars** (`levelClear`, `PlayScene.ts:847`): 1 for finishing, +1 for all gems, +1 for a time at or
  under par. Par per level is set in `levels.ts` (15–80 s), ×1.35 on Easy.
- **Unlocks:** a level opens when the previous one has ever been cleared. Stars and best times are
  saved in storage (`marble-maze:progress`); the select screen starts on the first level without
  stars.

## How a round ends

- **Loss, out of marbles:** `games/marble-maze/PlayScene.ts:792`,
  `endGame({ win: false, title: t('noMarbles'), delay: 300 })`: "OUT OF MARBLES" / "BİLYE KALMADI".
  The run's score so far is still submitted.
- **Banked, FINISH (not a win):** the level select shows a "FINISH · score" button once the run has
  any points (`PlayScene.ts:269`); it calls `finishRun()` → `games/marble-maze/PlayScene.ts:960`,
  `endGame({ win: won, banked: !won, title: t('runDone') })`: "RUN COMPLETE" / "TUR BİTTİ". The run's
  score is sent with `won: false`, no continue, the result screen dressed like a win. If this run has
  already cleared level 24 (`runBest` holds it, `PlayScene.ts:959`), FINISH is a win instead.
- **Win, last level:** NEXT on level 24's clear card (labelled ALL CLEAR!) calls `finishRun(true)`
  (`PlayScene.ts:925`) → same line with `win: true`, title "ALL CLEAR!" / "HEPSİ BİTTİ!".
- **Other:** quitting from the pause menu. A level has no time limit, so a level never ends by
  itself.
- A win needs level 24 cleared; a run may start on any unlocked level, so a player with level 24
  unlocked can go straight to it. **Ads:** no `ads` entry in `main.ts`; no
  continue and no doubled reward.

## Progression and difficulty

Four worlds, one new idea at a time:

| World | Levels | Ideas |
|---|---|---|
| Wood Workshop | 1–6 | walls, holes, plank bridges, checkpoints |
| Lily Garden | 7–12 | bumpers, jump pads, stepping stones, rafts |
| Ice Cave | 13–18 | button gates, ice, snow |
| Sky Ruins | 19–24 | keys, sand, floating stones, wind pads, two 80 s finales |

Levels with a new idea show a one-line tip at the start. The menu's Easy / Normal toggle: slower,
softer marble, smaller hole pull, `e` holes filled, grippier ice, 8 marbles, par ×1.35; Easy runs are
practice and stay off the leaderboard. Saved progress: stars and best time per level.

## Scoring and records

Per clear (`PlayScene.ts:858`): `100 × stars + 25 × gems + 5 × max(0, ceil(1.5 × par − time)) +
10 × level number`. The run keeps each level's best result, and the score is their sum
(`PlayScene.ts:863`), so replaying never lowers it and each level counts once: a better replay adds
only the difference, and the score's maximum is 24 levels' best. It is sent whether the run is won,
banked or lost. Higher is better. The
HUD shows score, marbles, the level as "world-level", gems, keys (when the level has any), the time
and the par.

## Modes

Solo only.

## Content

24 handcrafted ASCII maps with optional movers and tips in `levels.ts`, 6 per world, each with a
TR / EN name. Board and pieces are procedural meshes (`board.ts`, `look.ts`); gems, keys, flags and
scenery from the Kenney Platformer and Nature kits.

## Session length

Pars are 15–80 s and an average player needs about 1.5× par plus falls, so a level takes 30–90 s.
A run that clears 5–10 levels before FINISH or losing the marbles is 5–15 minutes; all 24 is about
20–30 minutes.

## Presentation

3D (`@core/three`), adaptive: portrait 720×1280 on phones, landscape 1280×720 elsewhere (the level
select puts the grid left and the 3D preview right). Lacquered wood menu theme (`theme.ts`,
Grandstander), a visibly tilting board, a glass marble with an environment map, world palettes and
fog, a synthesised rolling rumble (`rollsound.ts`), confetti and a spiral into the cup at the goal,
water splashes in the garden. Kenney impact sounds and `oga/junkala-sfx`. No platform character.

## Open questions and issues

1. `docs/GAMES.md:24` describes Marble Maze as portrait; `game.json` is `"orientation": "adaptive"`
   and the code lays out both shapes (`isLandscape()` throughout `PlayScene.ts`).
