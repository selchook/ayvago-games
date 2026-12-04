---
slug: water-sort
title: { en: Water Sort, tr: Su Sıralama }
engine: phaser
orientation: portrait
structure: endless
modes: [solo]
win: none
ends_when: A level's clock runs out, or no useful pour is left after both helps (undos and the extra tube) are spent.
won_flag: never
levels: endless generated levels; 10 colours from level 14, the clock stops shrinking at level 20
session: 5–15 min (53 s for level 1 up to about 110 s a level; most runs end between levels 8 and 16)
score: Per cleared level (100 + 50 × level + 5 per second left + 30 per move under par) × multiplier (up to ×5 for clean clears).
issues: 0
---

# Water Sort — game design document

## Pitch

A pouring puzzle against the clock: pour coloured water between glass tubes until every tube holds four
layers of one colour. Each colour also carries a white symbol, so it can be solved by shape alone.

## Goal

Clear level after level before the clock runs out; clean clears (no undo, no extra tube) build a score
multiplier. The run is endless; the aim is a high score.

## Core loop

1. A new set of tubes appears with the level's clock, PAR and multiplier on the HUD.
2. Lift a tube, pour it onto a matching top or into an empty tube.
3. A tube with four layers of one colour is corked.
4. All sorted → LEVEL CLEAR with bonuses → next level with one more colour every second level.

## Controls

- **Touch / mouse:** tap a tube to lift it, tap another to pour; tap empty space to put it back. UNDO and
  + TUBE buttons at the bottom (`games/water-sort/PlayScene.ts:78-87`).
- **Keyboard:** arrows / WASD move a yellow frame between tubes, Space / Enter lift and pour, Z / U /
  Backspace undo, X / T add the extra tube (`PlayScene.ts:88-105`). Esc / P pause.
- **Gamepad:** house mapping (D-pad frame, A pours, B = X adds the tube).

## Rules and mechanics

From `games/water-sort/logic.ts`:

- Tubes hold 4 layers (`CAP`). A pour moves the whole single-colour run from the top of the source, as
  much as fits, onto an empty tube or a matching top (`logic.ts:22-36`).
- **Levels** (`logic.ts:121-123`): `min(10, 3 + floor(level / 2))` colours (3 on level 1, 10 from level 14)
  plus 2 empty tubes.
- **Generation** (`logic.ts:130-148`): shuffle the layers into the tubes; reject starts with a run of 3+ on
  top or fewer than 1.5 × colours required pours; accept the first a DFS solver (60 000-node budget)
  solves. After 40 failed tries a reverse-pour scramble of the solved state is used, which is always
  solvable.
- **Par** = `ceil(lower bound × 1.3) + 2` pours (`PlayScene.ts:118`).
- **Clock** = `colours × max(8, 13 − 0.25 × level) + 15` s (`PlayScene.ts:119`): 53 s on level 1, about
  110 s on level 14, 95 s from level 20. Under 10 s it ticks and shows HURRY UP!.
- **Helps per level:** 3 undos and 1 extra empty tube; both refill every level (`PlayScene.ts:116`).
- **Stuck** (`PlayScene.ts:357-365`): when no useful pour exists, the game prompts "No moves left! Undo or
  add a tube." while a help is left; with none left the run ends.

## How a round ends

Both endings go through `fail()` → `games/water-sort/PlayScene.ts:474` `endGame({ title, delay: 1100 })`,
`win` false:

- **Time up:** `PlayScene.ts:505-508` — the level's clock reaches 0; title **TIME'S UP! / SÜRE BİTTİ!**.
- **Stuck:** `PlayScene.ts:364` — no useful pour, no undos left and the extra tube used; title **STUCK! /
  SIKIŞTIN!**.
- **Win:** none; a solved level leads to the next (`levelClear`, `PlayScene.ts:428-467`).
- **Other:** pause menu RETRY / MENU.
- **Ads:** no `ads` option in `games/water-sort/main.ts`.

## Progression and difficulty

One more colour every second level up to 10 (12 tubes) at level 14; the time per colour shrinks from
12.75 s to 8 s by level 20, after which levels stay the same size and length. Every level is solvable at
the start. No Easy mode; nothing carries between runs except the best score.

## Scoring and records

Per cleared level (`PlayScene.ts:428-437`): `(100 + 50 × level + 5 × seconds left + 30 × max(0, par −
moves)) × multiplier`. The multiplier rises by one (to ×5) after a clean clear (no undo, no extra tube)
and drops to ×1 after a helped one. The run total is the GHA_END score and the best; higher is better.

## Modes

Solo only.

## Content

Generated levels (`logic.ts`, no Phaser, testable in node); tubes, liquid and symbols drawn in `art.ts`.

## Session length

Levels 1–6 take 30–60 s each; from level 10 a level uses most of its 90–110 s. Most players run out of
time or helps between levels 8 and 16: 5–15 minutes.

## Presentation

2D, modern style, fixed portrait. Gradient backdrop with rising bubbles, glass tubes with a pouring
stream, corks popping on finished tubes, bursts and shake on clears, a red flash and tilting tubes on a
loss, a time bar chip. Sounds from `oga/junkala-sfx` and Kenney interface drops. No platform character.

## Open questions and issues

None found.
