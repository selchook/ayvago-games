---
slug: block-drop
title: { en: Block Drop, tr: Blok Düşür }
engine: phaser
orientation: portrait
structure: endless
modes: [solo]
win: none
ends_when: A new piece cannot spawn, or a piece locks entirely above the visible well (top-out).
won_flag: never
levels: endless
session: 4–10 min (about 10 lines per level; casual players top out around levels 4–8)
score: Line clears (100 / 300 / 500 / 800 × level), back-to-back quads ×1.5, combos 50 × combo × level, 1 point per soft-dropped row and 2 per hard-dropped row.
issues: 2
---

# Block Drop — game design document

## Pitch

A modern-rules falling-block puzzle: seven kinds of pieces drop into a 10 × 20 well, you slide and
rotate them into place, and every full row disappears. Clear four rows at once for a QUAD and keep
going as the pieces fall faster every 10 lines.

## Goal

In one round: clear as many lines and score as much as possible before the stack reaches the top.
Over many rounds: beat the best score. There is no final level.

## Core loop

1. A piece appears at the top; the ghost and a lane of light show where it will land.
2. Move, rotate, hold or soft-drop it; hard-drop when it is placed.
3. Full rows flash and clear; the stack above drops.
4. The next piece comes from a 7-bag; every 10 lines the level and the speed rise.

## Controls

- **Keyboard** (`games/block-drop/PlayScene.ts:199`): ← → or A / D move (auto-repeat after 0.17 s,
  then every 0.05 s), ↓ or S soft-drop (every 0.035 s), ↑, W or X rotate clockwise, Z or Q
  anticlockwise, Space hard-drop, C or Shift hold. Esc or P pauses.
- **Touch buttons** (`buildButtons`, `PlayScene.ts:159`): six under the well: left, right, down
  (held, with auto-repeat), HOLD, hard drop, rotate clockwise. Tapping the HOLD box in the side panel
  also holds.
- **Board gestures** (`bindGestures`, `PlayScene.ts:217`): drag sideways to move (one column per 37 px),
  drag down to soft-drop, tap to rotate, flick down (< 260 ms, > 110 px) to hard-drop, flick up
  (< 300 ms, > 90 px) to hold.
- **Gamepad** (core default map): D-pad / left stick move, A = Space (hard drop), B = X (rotate),
  LB = Q and RT = Z (rotate back), left-stick click = C (hold), Start pauses.

## Rules and mechanics

- **Well:** 10 columns × 22 rows, the top 2 hidden spawn rows (`PlayScene.ts:5`).
- **Pieces:** I, J, L, O, S, T, Z from a shuffled 7-bag (`fromBag`); the NEXT panel shows three ahead.
- **Spawn:** column 3, dropped one row at once when there is room (`spawn`, `PlayScene.ts:260`).
- **Rotation:** SRS wall kicks with the I piece's own table (`KICKS`, `KICKS_I`); a failed rotation
  plays an error sound.
- **Gravity:** `max(0.03, (0.8 − 0.007 × (level − 1))^(level − 1))` s per row (`gravity`,
  `PlayScene.ts:599`): 1 s at level 1, about 0.043 s at level 11, capped at 0.03 s from level 12.
- **Lock delay:** 0.5 s on the ground (the piece pulses); moving or rotating resets it up to 15 times
  (`touchLock`, `PlayScene.ts:359`).
- **Hold:** swap the falling piece with the stored one, once per piece (greyed out until the next lock).
- **Line clear:** 0.28 s animation with beams and shards, then the rows collapse with a bounce.
- **Danger:** when the stack is 16 or more rows high an alarm sounds once and the top of the well
  glows red until it drops to 13 rows or lower (`checkDanger`, `PlayScene.ts:497`).

## How a round ends

Both paths call `gameOver()`, which ends the round with
`this.endGame({ delay: 900 })` at `games/block-drop/PlayScene.ts:513` (no `win`, no title: the result
screen shows "GAME OVER" / "OYUN BİTTİ"):

- **Loss, block-out:** the next piece does not fit at its spawn position (`PlayScene.ts:265`–`268`).
- **Loss, lock-out:** a piece locks with every cell in the two hidden rows (`PlayScene.ts:386`).
- **Win:** none. The game is endless and ends only in a top-out (or by quitting from the pause menu).
- **Ads:** no `ads` block in `games/block-drop/main.ts`, so no continue and no 2× reward.

## Progression and difficulty

- Level = `floor(lines / 10) + 1` (`PlayScene.ts:460`). Each level speeds up gravity, shows "LEVEL UP!",
  flashes and moves the backdrop and well rim to the next of five colour themes (`art.ts:40`).
- Gravity is the only thing that ramps; it reaches its fastest at level 12 (0.03 s a row, a piece
  crosses the well in about 0.6 s). Lock delay stays 0.5 s, so very high levels remain playable.
- No difficulty option, no saved progress besides the best score.

## Scoring and records

- One piece clearing 1 / 2 / 3 / 4 rows: 100 / 300 / 500 / 800 × level (`scoreLines`,
  `PlayScene.ts:423`), shown as SINGLE / DOUBLE / TRIPLE / QUAD.
- Back to back: a QUAD right after a QUAD scores ×1.5.
- Combo: consecutive pieces that each clear lines add 50 × combo × level (the combo is 0 on the first
  clear, 1 on the second …); a piece that clears nothing resets it.
- Soft drop: 1 point per row; hard drop: 2 points per row.
- The running total is the score in GHA_END and the best; higher is better. The HUD shows score,
  level and a LINES chip in the side panel.

## Modes

Solo only.

## Content

One well; no puzzles or handcrafted levels. Five colour themes cycle with the level.

## Session length

Level 1 drops a row per second and players hard-drop most pieces, so a level of 10 lines takes about
1 minute early on. Casual players usually top out between levels 4 and 8 (gravity 0.4–0.15 s a
row), so a round lasts about 4–10 minutes; good players go much longer.

## Presentation

2D, modern style with retro hints, fixed portrait (720×1280). Kenney puzzle-pack glossy squares
(grey tinted for J and L, a purple cube for T) and a star particle; the backdrop, well, rim, glass
panels, beams, shards and buttons are painted in code (`art.ts`). Juice: ghost piece with outline,
light lanes, hard-drop trails and dust, line beams and tumbling shards, ribbons for QUAD / combos,
shake and flashes, a red danger glow, colour themes per level. Sounds from `oga/junkala-sfx`; music
slot `play: 'stage2'`. No platform character.

## Open questions and issues

1. **A touch button shows a word.** The HOLD button draws the text `t('hold')` instead of an icon
   (`games/block-drop/PlayScene.ts:182`), against the house rule "touch buttons are icons, not
   words". The game predates the rule, which only applies to older games with the owner's approval.
2. **Speed stops ramping at level 12.** `gravity()` is clamped at 0.03 s a row
   (`games/block-drop/PlayScene.ts:600`) and lock delay never shortens (`PlayScene.ts:644`), so from
   level 12 the game gets no harder; a skilled player can play for a very long time.
