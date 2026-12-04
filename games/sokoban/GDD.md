---
slug: sokoban
title: { en: Box Pusher, tr: Kutu İtici }
engine: phaser
orientation: portrait
structure: levels
modes: [solo]
win: Push every crate onto a target in all 20 levels in one sitting.
ends_when: The last crate of level 20 lands on its target; there is no loss, only quitting.
won_flag: always
levels: 20
session: 25–45 min for a full run (par totals 469 moves; a single level takes 30 s to 4 min)
score: Per level 100 + 10 × level number + up to 400 for staying near par, summed over the run.
issues: 2
---

# Box Pusher — game design document

## Pitch

Classic Sokoban in 20 handmade, solver-checked levels: walk a warehouse worker around a walled
room and push every crate onto a target, in as few moves as possible.

## Goal

In one round: clear all 20 levels in order; each level pays more the closer you stay to its par.
Over many rounds: a higher total (a full run at par every time scores 12,100).

## Core loop

1. Look at the room, plan which crate goes to which target.
2. Walk and push (push only, one crate at a time).
3. Undo or restart when a crate gets stuck.
4. Last crate on target: stars, points, next level.

## Controls

- **Touch:** a floating stick anywhere on the screen; a push takes one step, holding repeats after
  300 ms and then every 170 ms (`StickDir(this.controls, 300, 170)`, `PlayScene.ts:50-51`). Two square
  buttons at the bottom: undo (return icon) and restart (previous icon) (`PlayScene.ts:73-74`).
- **Keyboard:** arrows / WASD step; Z, U or Backspace undo; R restarts the level
  (`PlayScene.ts:172-180`). Esc / P pause.
- **Gamepad:** house mapping (d-pad as arrows).

## Rules and mechanics

- Grid maps: `#` wall, `.` goal, `$` crate, `*` crate on goal, `@` player, `+` player on goal
  (`levels.ts`). Tiles scale to fit a 680 × 800 area, at most 92 px (`PlayScene.ts:100`).
- Walking into a crate pushes it one square if the square behind is free (no wall, no crate);
  otherwise the player bumps (`PlayScene.ts:190-195`). A step takes 110 ms; up to two keyboard steps
  are queued.
- Every step counts as a move, pushes included. Undo is unlimited, restores one step and takes one
  off the move counter (`PlayScene.ts:224-239`). Restart reloads the level and its counter.
- A crate on a target changes texture with a burst and sound.
- The HUD shows LEVEL n/20 and a chip "MOVES n · PAR p", orange once over par (`PlayScene.ts:80-85`).
- No clock, no lives, no deadlock detection: a stuck crate is fixed with undo or restart.
- Look changes every five levels (four wall / floor themes, `PlayScene.ts:7-12`, `98`).

## How a round ends

- **Win:** solving level 20 ends the round after the 1.9 s star display with `win: true` and the
  default title "YOU WIN!" / "KAZANDIN!" (`games/sokoban/PlayScene.ts:266`). Reachable: every
  level is solvable (checked again for this document with a BFS solver: all 20 pars equal the
  optimal move count), but the player must solve all 20 in one sitting.
- **Loss:** none. There is no fail state.
- **Other:** quitting from the pause menu is the only other way out; it shows no result screen and
  sends no score.
- **Ads:** no `ads` block in `main.ts`; no continue, no score doubling.

## Progression and difficulty

Twenty levels in fixed order, from a three-move corridor (par 3) to rooms with up to seven crates
and pars of 44 (`levels.ts`). Pars: 3, 5, 8, 9, 12, 12, 14, 15, 16, 18, 22, 28, 29, 30, 34, 36, 36,
39, 44, 44. Every round starts at level 1 (`PlayScene.ts:44`); nothing is saved between rounds
besides the best score. No Easy / Normal option.

## Scoring and records

- Per cleared level: `100 + 10 × levelNumber + round(400 × min(1, par / moves))`
  (`PlayScene.ts:247`).
- Stars (display only): 3 at par or better, 2 up to `ceil(1.5 × par)`, 1 otherwise (`PlayScene.ts:246`).
- The run total is sent in GHA_END and kept as the best; higher is better. Maximum 12,100.

## Modes

Solo only.

## Content

20 handmade levels with pars in `games/sokoban/levels.ts`; level 15 has seven crates, the rest one to
four.

## Session length

The pars add up to 469 moves; with planning, dead ends and undos an average player needs 1–2 minutes
per early level and several minutes for levels 12–20, so a full run takes roughly 25–45 minutes.

## Presentation

2D, retro style (genre `retro`: Press Start 2P / Pixelify Sans, scanlines), portrait 720×1280.
Kenney Sokoban pack (walls, floors, crates, goal marker, four-direction worker), Kenney game-icons
for restart. Drop-in board animation, crate bursts, flash and shake on level clear, star tweens.
Junkala SFX for steps, pushes, bumps, goals and fanfare. Core music. No platform character.

## Open questions and issues

1. A score reaches the leaderboard only after all 20 levels in one sitting: there is no saved
   progress (`games/sokoban/PlayScene.ts:44`), no loss and no way to bank a partial run; quitting
   from the pause menu sends nothing. The only `endGame` call is the final win
   (`games/sokoban/PlayScene.ts:266`). Players who stop at level 12 never get a result.
2. The Turkish HUD calls PAR "HEDEF" (`games/sokoban/main.ts:44`), the same word the Turkish texts
   use for the target squares ("hedeflere", `game.json` description), so "HAMLE 9 · HEDEF 9" reads
   like a count of targets.
