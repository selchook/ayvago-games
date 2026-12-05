---
slug: color-road
title: { en: Color Road, tr: Renk Yolu }
engine: phaser
orientation: portrait
structure: endless
modes: [solo]
win: none
ends_when: The ball rolls into a block of another colour (one hit, no lives).
won_flag: never
levels: endless
session: 1–3 min (a level every 12 rows, about 6–10 s each; speed caps at level 11)
score: 10 per own-colour block and 25 per gem (both × multiplier up to x5), 5 per gate, 50 × level per level-up.
issues: 0
---

# Color Road — game design document

## Pitch

A pseudo-3D rolling-ball runner: rows of coloured blocks rush at you down a synthwave road, and
your ball smashes through blocks of its own colour. Roll into any other colour and it is over.
Gates repaint the ball; split gates let you pick your next colour.

## Goal

Survive as many rows as possible and build the combo multiplier. Over many rounds: a higher best.

## Core loop

1. Read the next row (and any gate before it).
2. Steer into a lane holding your colour (or an empty lane, or a gem).
3. Smash through, extend the combo, raise the multiplier.
4. Pass a gate, take the new colour, repeat at a higher speed.

## Controls

- **Touch:** the house floating joystick anywhere on screen; analog, the further the push the faster
  the ball slides (`PlayScene.ts:93`, `PlayScene.ts:191`).
- **Keyboard:** ← → or A / D steer; Esc or P pauses.
- **Gamepad:** house mapping (stick / d-pad steer).

## Rules and mechanics

- **Road:** pseudo-3D projection, the ball fixed at depth z = 1, things spawn out to z ≈ 10
  (`PlayScene.ts:5-21`). Half road width 290 px; the ball moves sideways at up to 1150 px/s.
- **Rows** (`PlayScene.ts:133-176`): 3 lanes (levels 1–2), 4 (levels 3–5) or 5 (level 6+).
  Each row places one block of every colour the ball can have at that point, so there is always a
  safe lane. Other cells are empty (chance `max(0.08, 0.5 − 0.07 × level)`, a quarter of those
  become gems), another block of an allowed colour (25% on levels 1–2, 12% later) or a block of a
  forbidden colour.
- **Resolution:** a row is judged at the instant it crosses the ball: the lane under the ball
  centre counts (`PlayScene.ts:229`). Own colour: smashed. Empty or gem: safe, but breaks the combo
  when the row had an own-colour block. Any other colour: death.
- **Colours:** 3 (levels 1–3), 4 (levels 4–6), 5 (level 7+) from a 6-colour palette; each colour
  has a symbol (circle, square, triangle, diamond, plus) for colour-blind players (`symbols.ts`).
- **Gates:** every 3–8 rows (first after 5–7), the next gap is `rnd(max(3, 6 − floor(level / 3)), 8)`
  rows (`PlayScene.ts:153`). A gate repaints the ball to a colour it does not have now. From level 4,
  40% of gates are split: left half one colour, right half another (`PlayScene.ts:143-146`,
  `PlayScene.ts:275`).
- **Lives:** none; one wrong block ends the run.

## How a round ends

- **Loss:** the ball is in a lane with a block of another colour when the row arrives:
  `endGame({ title: t('wrong'), delay: 1100 })` at `games/color-road/PlayScene.ts:314`. No `win`,
  so `win = false`; the result screen title is "WRONG COLOUR!" / "YANLIŞ RENK!".
- **Win:** none. The game is endless; levels go up every 12 rows forever.
- **Other:** quitting from the pause menu returns to the menu without a result screen.

Rewarded ads: no `ads` option in `main.ts`, so no continue and no 2× offer.

## Progression and difficulty

- Level up every 12 passed rows (`PlayScene.ts:16`, `PlayScene.ts:263`).
- Speed `min(7.2, 3.2 + 0.4 × (level − 1))` depth units per second, capped from level 11
  (`PlayScene.ts:292`). Row spacing grows a little with speed (2.5 → 3.7) so reaction time shrinks
  less than speed rises: about 0.78 s per row at level 1 and 0.51 s at the cap.
- More lanes (narrower targets), more colours, fewer empty lanes (floor 8% from level 6), more
  frequent and split gates.
- No menu difficulty option, no saved progress.

## Scoring and records

- Own-colour block: `10 × multiplier`; gem: `25 × multiplier` (`PlayScene.ts:238`, `PlayScene.ts:252`).
- The multiplier is `min(5, 1 + floor(combo / 8))`: +1 every 8 consecutive own-colour blocks;
  shown in a chip from x2. Skipping an own-colour block (empty lane or gem) resets it
  (`PlayScene.ts:266-271`), with "COMBO LOST" when the combo was 8+.
- Gate passed: 5. Level up: `50 × new level`.

The running total is the score sent to ayvago.com, higher is better.

## Modes

Solo only.

## Content

Fully generated rows and gates (`PlayScene.ts:133-176`); no handcrafted content. Palette and symbol
textures in `symbols.ts`.

## Session length

Level 1 lasts about 9–10 s (12 rows at 0.78 s), later levels 6–7 s. Most players miss a row by
level 5–9, i.e. after 1–2 minutes; a strong run past the speed cap lasts 3 minutes or more.

## Presentation

2D pseudo-3D drawn entirely with Phaser graphics: synthwave sky with a striped sun, neon kerbs,
extruded blocks with symbols, glowing gates. Modern style. Juice: smash bursts with rising pitch
as the combo grows, squash on hits, colour flash on gate switches, shake and a shatter on death,
level banners. Audio: Junkala impacts, coin, power-up and fanfare sounds, a Kenney glass shatter.
No platform character.

## Open questions and issues

None found.
