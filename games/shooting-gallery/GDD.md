---
slug: shooting-gallery
title: { en: Shooting Gallery, tr: Atış Poligonu }
engine: phaser
orientation: landscape
structure: timed
modes: [solo]
win: none
ends_when: A 30-second round ends with the round's points below its goal (180, then +110 per round).
won_flag: never
levels: endless (30 s rounds with a rising goal)
session: 3–5 min (30 s rounds plus about 4 s between them; most runs end in round 5–8)
score: Target points (10–60) × hit-streak multiplier up to x4, plus hit percentage × round per cleared round.
issues: 1
---

# Shooting Gallery — game design document

## Pitch

A fairground shooting stall: three rows of tin ducks and targets slide past on sticks, and you
have 30 seconds and a six-shot rifle to reach each round's points goal.

## Goal

Meet the points goal of every 30-second round to keep playing; the run ends at the first round
that falls short. Over many rounds: a higher best score.

## Core loop

1. Read the goal on the ROUND screen, wait for GO!.
2. Aim at sliding ducks and targets and shoot; chain hits for the multiplier.
3. Reload (0.9 s) in quiet moments; hit gold ducks for +3 s.
4. Reach the goal before the clock stops; the next round is faster with a higher goal.

## Controls

- **Touch:** tap a target to shoot at that spot (the crosshair jumps there); tap the wooden
  counter at the bottom (y ≥ 640) to reload (`PlayScene.ts:110-115`).
- **Mouse:** the crosshair follows the mouse; click to shoot, click the counter to reload.
- **Keyboard:** arrow keys or W A S D move the crosshair at 900 px/s; Space, Z or Enter fire;
  R, X or Shift reload; Esc or P pauses (`PlayScene.ts:278-283`).
- **Gamepad:** house mapping (stick aims, A fires, B reloads).

## Rules and mechanics

- **Stall:** 1280 × 720 landscape. Three rows (`PlayScene.ts:73-77`): back row (y 300) of round
  targets moving right at 110 px/s, middle row (y 450) of ducks moving left at 150 px/s, front water
  row (y 590) of bobbing ducks moving right at 190 px/s. New items spawn every 220–250 px.
- **Items** (`PlayScene.ts:10-23`): brown duck 10, white 15, yellow 20, target-painted ducks 30,
  gold duck 25 (7% of ducks, adds 3 s to the clock), red targets 20 / 25 / 30, bullseye 60
  (back row from round 2, chance `0.12 + 0.02 × round`, moves 1.6× faster).
- **Shooting:** a shot hits the item in the nearest row whose circle (46% of its width) contains the
  crosshair and whose visible part (above the grass or water line) is under it
  (`PlayScene.ts:191-199`). A hit flips the item and drops it; a miss leaves a hole and resets the
  streak.
- **Ammo:** 6 shots. Reload takes 0.9 s and refills progressively; an empty rifle reloads by itself
  0.25 s after the last shot, and a dry fire says "EMPTY!" and starts a reload
  (`PlayScene.ts:167-183`, `PlayScene.ts:209`).
- **Round clock:** 30 s, ticks in the last 5 s. Reaching the goal mid-round shows "ROUND CLEAR!" but
  the round keeps running until the clock hits zero.
- **Round 3+:** back-row targets pop down behind the grass every 2.5–5 s for about 1.1 s
  (`PlayScene.ts:313-316`), and some sticks turn metal (cosmetic).

## How a round ends

- **Loss:** the clock reaches zero with the round's points below the goal:
  `endGame({ title: t('timeUp'), delay: 900 })` at `games/shooting-gallery/PlayScene.ts:270`.
  No `win`, so `win = false`; the result screen title is "TIME UP" / "SÜRE BİTTİ".
- **Win:** none. A met goal (`PlayScene.ts:248-267`) adds the accuracy bonus and starts the next
  round after 2 s; rounds never run out. The game is endless.
- **Other:** quitting from the pause menu returns to the menu without a result screen.

Rewarded ads: no `ads` option in `main.ts`, so no continue and no 2× offer.

## Progression and difficulty

- Goal per round: `180 + 110 × (round − 1)`: 180, 290, 400, 510 ... (`PlayScene.ts:121-123`).
- All rows move `1 + 0.14 × (round − 1)` times faster (`PlayScene.ts:300`), with no cap.
- Bullseyes from round 2 (more each round), pop-down back row from round 3.
- The round score resets each round; the clock and rifle are refilled. No menu difficulty, no saved
  progress.

## Scoring and records

- Hit: item points × `min(4, 1 + floor(streak / 4))`: x2 from the 4th hit in a row, x3 from the 8th,
  x4 from the 12th; a miss resets the streak (`PlayScene.ts:217-219`).
- Cleared round: `round(hit% × 100) × round` accuracy bonus (`PlayScene.ts:249-251`); it counts
  toward the total score but not toward the next goal.

The run total is the score sent to ayvago.com, higher is better.

## Modes

Solo only.

## Content

One stall scene; items are random draws from the tables in `PlayScene.ts:10-23`. Art: the Kenney
Shooting Gallery pack (stall, curtains, water, ducks, targets, rifle, crosshair, bullet icons).

## Session length

Each round is 30 s plus about 4 s of banners. Round 1 (180 points) is easy; with the uncapped speed
and the goal rising by 110, most players fall short somewhere in rounds 5–8, i.e. after 3–5 minutes.

## Presentation

2D landscape, modern style. Kenney Shooting Gallery art with drifting clouds, scrolling water, a
rifle that tracks and recoils, flip-and-drop hit animation, bullet holes, bursts and small shake.
Audio: Junkala gunshots, reload and dry-fire sounds, Kenney bell and plate impacts for hits, a
ticking clock, NES jingle on a cleared round. No platform character.

## Open questions and issues

1. The row speed multiplier `1 + 0.14 × (round − 1)` has no cap (`PlayScene.ts:300`), while the goal
   rises linearly (`PlayScene.ts:122`). By round 10 everything moves 2.26× as fast and needs 1,170
   points in 30 s, and the speed keeps growing after that, so the game turns from a ramp into a wall
   that only fast streak shooting passes. A designer may want a speed cap.
