---
slug: pipe-flow
title: { en: Pipe Flow, tr: Boru Akışı }
engine: phaser
orientation: portrait
structure: levels
modes: [solo]
win: none
ends_when: The water stalls (three flow steps without filling a pipe) on the third failed level.
won_flag: never
levels: endless (generated grids, 5×5 growing to 7×9 from level 6)
session: 5–8 min (about 30–50 s per grid; most runs end around level 8–12)
score: 10 × level per filled pipe, 250 × level per cleared level, 10 × level per second left when opening the water early.
issues: 1
---

# Pipe Flow — game design document

## Pitch

A plumbing puzzle against the clock: rotate scrambled pipes to join a water tank at the top to a
drain at the bottom before the water opens, and keep turning pipes ahead of the water as it runs.

## Goal

Get the water into the drain on every grid; three failed grids end the run. Over many rounds: a
higher best score, mostly from reaching higher levels and opening the water early.

## Core loop

1. Read the grid: tank column at the top, drain column at the bottom.
2. Tap pipes to rotate them; pipes linked to the tank turn green, "CONNECTED!" when the route
   touches the drain.
3. Open the water early with FLOW NOW for a bonus, or let the countdown run out.
4. While the water travels, fix the pipes ahead of it; full pipes lock.
5. Drain reached: next, larger and faster grid.

## Controls

- **Touch / mouse:** tap (left-click) a pipe to rotate it clockwise; right-click rotates
  anticlockwise. The FLOW NOW button sits under the grid (`PlayScene.ts:78`, `PlayScene.ts:81-86`).
- **Keyboard:** arrow keys or W A S D move a yellow cursor (wrapping at the edges); Space or Z
  rotates clockwise, X anticlockwise; F or Enter opens the water; Esc or P pauses
  (`PlayScene.ts:265-282`).
- **Gamepad:** through the house key mapping (d-pad moves the cursor, A rotates).

## Rules and mechanics

- **Grid sizes** (cols × rows) by level: 5×5, 5×6, 6×7, 6×8, 7×8, then 7×9 from level 6
  (`PlayScene.ts:14`).
- **Generation** (`PlayScene.ts:93-194`): a random self-avoiding route from a top cell to a bottom
  cell, at least `rows + min(6, 1 + level)` and at most 60% of the cells long, is built from elbows
  and straights. Every other cell gets a random decoy (elbow, straight, tee or cross, weighted 3:2:2:1)
  at a random rotation. Every route pipe is then rotated 1–3 quarter turns away from its solution,
  so each grid is solvable and never starts solved.
- **Countdown ("WATER IN"):** `max(14, round(10 + 1.9 × routeLength − 1.2 × (level − 1)))` seconds
  (`PlayScene.ts:150`); ticks in the last 5 s. At zero the water opens by itself.
- **Flow:** one step every `max(0.22, 0.62 − 0.05 × (level − 1))` s (`PlayScene.ts:149`). Each step
  the water fills every unfilled pipe connected to a filled one, side branches through tees and
  crosses included. Open ends only leak (a splash, no penalty). Pipes can be rotated during the flow
  until they fill.
- **Stall:** if the source pipe does not open upward, or no new pipe fills for 3 consecutive steps,
  the level fails: "WATER BLOCKED!" and −1 life (`PlayScene.ts:352-384`, `PlayScene.ts:419-434`).
  A fresh grid of the same level follows.
- **Lives:** 3, no way to earn more.

## How a round ends

- **Loss:** a grid fails with no lives left: `endGame({ delay: 1600 })` at
  `games/pipe-flow/PlayScene.ts:429`. No `win` and no title, so `win = false` and the result screen
  shows "GAME OVER" / "OYUN BİTTİ" (after the "WATER BLOCKED!" band).
- **Win:** none. Reaching the drain (`success()`, `PlayScene.ts:397`) shows "LEVEL CLEAR!" and builds
  the next level after 2.3 s; levels never run out. The game is endless.
- **Other:** quitting from the pause menu returns to the menu without a result screen.

Rewarded ads: no `ads` option in `main.ts`, so no continue and no 2× offer.

## Progression and difficulty

Larger grids up to level 6 (more decoys, longer routes: the minimum route length grows until level
5), faster water until level 9 (0.62 s to 0.22 s per pipe), and 1.2 s less countdown per level
(floor 14 s). From level 9 only the random route length varies. Failing a grid keeps the level.
No menu difficulty, no saved progress.

## Scoring and records

- Each pipe the water fills: 10 × level, branches included (`PlayScene.ts:349`).
- Level cleared: 250 × level, plus the early bonus of 10 × level per whole second left on the
  countdown when FLOW NOW (or F / Enter) was pressed (`PlayScene.ts:329`, `PlayScene.ts:401`).

The run total is the score sent to ayvago.com, higher is better.

## Modes

Solo only.

## Content

All grids are generated (`makePath`, `PlayScene.ts:165`); no handcrafted puzzles. Pipe art: Kenney
Puzzle Pack 2 pipes in grey (unlinked), green (linked) and water-filled variants.

## Session length

A level-1 grid gives about 23 s to plan and fills in about 5 s; larger grids give 25–35 s and flow
faster. With early openings a grid takes 30–50 s including banners. Most players lose their third
grid around level 8–12: about 5–8 minutes.

## Presentation

2D portrait, modern style. Kenney pipe tiles on a dark checkered board, a drawn tank and drain
grate, a countdown bar that turns red under 30%. Juice: pop-in and rotate tweens, water fading into
pipes with rising pitch, leak splashes and puddles, screen shake and flashes, burst at the drain.
Audio: Junkala door creaks for rotation, coins on CONNECTED!, fanfare and negative stingers.
No platform character.

## Open questions and issues

1. Pressing FLOW NOW pops "EARLY BONUS +N" at once (`PlayScene.ts:330`), but the bonus is only added
   when the water reaches the drain (`PlayScene.ts:401`). If the level then fails, the shown points
   never arrive, which reads as a broken promise; either label it as pending or pay it on opening.
