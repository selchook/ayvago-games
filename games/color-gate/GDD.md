---
slug: color-gate
title: { en: Color Gate, tr: Renk Kapısı }
engine: phaser
orientation: portrait
structure: endless
modes: [solo]
win: none
ends_when: The ball crashes into a wrong colour or falls off the bottom of the screen for the third time.
won_flag: never
levels: endless (a new level every 5 gates)
session: 1–3 min (2–4 s per gate, most runs end on levels 3–6)
score: 10 × level per star, plus 25 × the new level each time five gates are passed.
issues: 0
---

# Color Gate — game design document

## Pitch

A tap-to-hop climber: a glowing ball hops up through spinning neon rings and sliding bars, and may
only pass through the part that matches its own colour. Colour orbs between the gates repaint it.

## Goal

In one run: climb through as many gates as possible on three lives. Over many runs: a higher score,
which grows with the level because stars and level-ups are both multiplied by it.

## Core loop

1. Tap to hop; gravity pulls the ball back down.
2. Hold the ball below a gate with small taps until the section in your colour turns or slides into line.
3. Hop through, collecting the star in or below the gate.
4. Fly through the colour orb above it, which gives the ball a new colour; read the next gate afresh.

## Controls

- **Touch / mouse:** tap anywhere except the pause button's top-right corner (`PlayScene.ts:113-116`).
- **Keyboard:** Space, ↑, W, Enter or Z hops; key-repeat is ignored, one press per hop
  (`PlayScene.ts:117-119`). Esc or P pauses.
- No on-screen buttons.

## Rules and mechanics

- **Ball:** always centred horizontally; each hop sets the vertical speed to −650 px/s, gravity is
  1750 px/s² and the fall speed is capped at 1100 px/s (`PlayScene.ts:8-9`). The camera only climbs.
- **Colours:** cyan, magenta, yellow and purple. Every gate contains all four, so a matching section
  always comes round.
- **Gate kinds** (`PlayScene.ts:151-155`), with `lvl = 1 + floor(gatesMade / 5)`:
  - `ring` (radius 175) from the start; the first gate is always a ring;
  - `bar` (one bar of colour sliding sideways) from level 2;
  - `double` (outer ring 215 plus a mirrored inner ring 158 that turns the other way; both show the same
    colour at the top and bottom) from level 3;
  - `bars` (two bars sliding in opposite directions) and `small` (radius 125, 1.35× spin) from level 4;
  - from level 6 doubles and small rings become more frequent.
- **Speeds:** ring spin `min(220, 62 + 13 × lvl)` °/s, bar slide `min(430, 130 + 26 × lvl)` px/s, random
  direction (`PlayScene.ts:158-159`). From level 5, 40 % of rings wobble (speed pulses ±70 %).
- **Spacing:** `max(250, 340 − 9 × lvl)` px between gates (`PlayScene.ts:166`).
- **Collision:** a ring is checked where the ball crosses its top and bottom; a bar where the ball
  crosses it. Any colour but the ball's is a crash (WRONG COLOUR!). Dropping more than one ball radius
  below the screen is a fall (YOU FELL!).
- **Colour orb:** halfway between two gates; it always picks a colour different from the current one.
- **Stars:** one per gate, at the gate's centre (below a single bar).
- **Lives:** three (`MAX_LIVES`). After a crash or a fall the ball respawns 70 px below the first gate
  not yet passed, keeping its colour, and waits for a tap; the first hop then gives 1.2 s of
  invulnerability, shown by blinking (`PlayScene.ts:135`, `:418`).

## How a round ends

- **Loss:** the third crash or fall: `endGame({ title: reason, delay: 1000 })` at
  `games/color-gate/PlayScene.ts:406`. The result heading is the reason of the last death:
  WRONG COLOUR! / YANLIŞ RENK! (from `:289` ring, `:295` bar) or YOU FELL! / DÜŞTÜN! (`:276`).
  `win` is never passed.
- **Win:** none. The climb is endless.
- **Other:** quitting from the pause menu.
- Rewarded ads: no `ads` block in `main.ts`, so no continue and no double-score offer.

## Progression and difficulty

Every five gates passed raises the level (banner, fanfare, white flash). The level adds gate kinds,
spin and slide speed and shortens the spacing; spin is capped from level 13, slide from level 12 and
spacing from level 10. No Easy/Normal switch, no saved progress.

## Scoring and records

- Star: 10 × the current level (`PlayScene.ts:333`).
- Level-up: 25 × the new level (`PlayScene.ts:377`).
- Passing a gate by itself scores nothing.
- The run total is the score sent in GHA_END and kept as the best; higher is better. A STARS chip on
  the second HUD row counts stars collected.

## Modes

Solo only.

## Content

Endless generated gates: random kind (weighted by level), random colour order, start angle and
direction. All in `PlayScene.ts`; neon art in `art.ts`.

## Session length

A gate takes 2–4 s for a careful player. An average run loses its three lives somewhere in levels
3–6 (10–30 gates), so 1–3 minutes.

## Presentation

2D, modern style. A night sky with two parallax star layers, neon arcs and bars drawn in `art.ts`, a
glowing ball with a particle trail, shock rings on passes and level-ups, a glass level banner. Kenney
platformer star; Junkala hop, coin, switch, fanfare and damage sounds, a Kenney glass shatter on a
crash. No platform character.

## Open questions and issues

None found.
