---
slug: orbit-hop
title: { en: Orbit Hop, tr: Yörünge Atlayışı }
engine: phaser
orientation: portrait
structure: endless
modes: [solo]
win: none
ends_when: The ship drifts off screen, hits a planet, burns up on a shrinking orbit or is hit by a comet (one life).
won_flag: never
levels: endless (generated planets, a level every 6 planets)
session: 1–3 min (15–40 planets at roughly 3–5 s per hop)
score: 10 per new planet × planets covered by the hop, +5 for a perfect catch, +5 per star.
issues: 2
---

# Orbit Hop — game design document

## Pitch

A one-button space game about timing: your ship circles a planet; tap to fling it off along its
heading and get caught by the next planet's orbit. Miss and you are lost in space.

## Goal

Climb as far as possible through an endless column of planets in one life. Over many rounds: a higher
best score.

## Core loop

1. Circle the current planet and watch the nose line up with the next ring.
2. Tap: the ship flies straight along the tangent.
3. It is caught by the first orbit band it crosses (or crashes, or drifts away).
4. The camera eases up; new planets are generated ahead. Repeat.

## Controls

- **Touch:** tap anywhere (except the pause corner) to launch.
- **Keyboard:** Space, ↑, W or Z launch (key repeat ignored). Esc or P pauses.
- **Gamepad:** A (Space) launches.

## Rules and mechanics

- **Orbiting:** the ship travels at `250 + min(150, 14 × level)` px/s along the orbit; it keeps the
  rotation direction it had when caught (clockwise or anticlockwise).
- **Launch** (`launch()`, `PlayScene.ts:240`): straight along the tangent at `640 + min(160, 14 ×
  level)` px/s. Only possible while in orbit.
- **Capture:** entering a planet's orbit radius + 26 px (`CAPTURE`) catches the ship at that radius,
  which then eases to the orbit; the planet just left is ignored for the first 0.35 s. Hitting within
  12 px of the dotted ring is a PERFECT catch. Flights are sub-stepped in 10 px steps so a slow frame
  cannot skip a band.
- **Planets** (`addPlanet()`, `PlayScene.ts:138`): the first sits at the bottom with orbit 120. Later
  planets have orbit `max(62, 88–125 − 5 × lvl)` (lvl = 1 + planet index / 6), radius 24–50, and sit
  310–390 px (+ up to 110 px with level) above the previous one at a random x. The game keeps 5 planets
  generated ahead.
- **Shrinking (red) orbits:** from planet index 7, chance `min(0.4, 0.15 + 0.008 × idx)`. Once the
  ship is on one, the orbit closes in `max(1.6, 3.2 − 0.2 × level)` laps; the ship blinks red in the
  last 30 px; touching the planet radius + 6 px burns it up (`PlayScene.ts:362`). Re-catching a red
  orbit resets it.
- **Moving planets:** from index 12, chance `min(0.45, 0.2 + 0.008 × idx)` (if not red); they slide
  sideways with an amplitude of 30–90 px.
- **Stars:** 75 % of gaps get 1–3 stars between the two planets; touching one gives +5.
- **Comets:** from level 2, every `max(1.6, 5.5 − 0.45 × level) × 0.8–1.3` s a meteor crosses from a
  screen edge at `260–340 + 18 × level` px/s after a 1.1 s flashing warning sign. They are not spawned
  within the current planet's orbit + 70 px of height.
- **Idling:** on a normal or moving planet there is no timer; the ship may circle indefinitely.

## How a round ends

All four ends are losses; the result screen shows the cause as its title (no `win`):

- **ORBIT COLLAPSED! / YÖRÜNGE ÇÖKTÜ!** — a red orbit shrinks onto its planet: `die(t('burned'))`
  at `PlayScene.ts:362`.
- **CRASHED! / ÇARPTIN!** — the flying ship touches a planet's surface: `die(t('crashed'))` at
  `PlayScene.ts:374`.
- **COMET HIT! / KUYRUKLU YILDIZ!** — a comet touches the ship: `die(t('comet'))` at
  `PlayScene.ts:428`.
- `die()` calls `endGame({ title: reason, delay: 1200 })` at `games/orbit-hop/PlayScene.ts:474`.
- **LOST IN SPACE! / UZAYDA KAYBOLDUN!** — the ship leaves the screen sideways, below or far above
  the view: `lost()` at `PlayScene.ts:384`, which calls `endGame({ title: t('lost'), delay: 1200 })` at
  `games/orbit-hop/PlayScene.ts:485`.
- **Win:** none; the climb is endless and `win: true` is never passed.
- **Other:** Retry / Menu in the pause overlay abandon the run without GHA_END.
- **Ads:** no `ads` block in `main.ts`: no continue, no 2× reward.

## Progression and difficulty

The level is `1 + floor(planets reached / 6)` and shows as a LEVEL n banner. Each level raises orbit
and launch speed (capped at level 11), and new planets get smaller orbits (floor 62) and wider gaps.
Red orbits appear from the 8th planet, moving planets from the 13th, comets from level 2 with shorter
gaps each level (floor 1.6 s at level 9). Nothing is unlocked or saved except the best score; no
Easy / Normal switch.

## Scoring and records

- New planet: `10 × max(1, planets covered by the hop)` — a hop that skips a planet scores 20
  (DOUBLE HOP!), two 30 (TRIPLE HOP!), more 10 each (MEGA HOP! ×n). The PLANETS counter rises by 1.
- PERFECT! catch +5; star +5. Re-catching an already visited planet scores nothing.
- The total is the GHA_END score and the best; higher is better. The HUD right slot shows PLANETS.

## Modes

Solo only.

## Content

Endless procedurally generated planets (8 colours, optional ring decoration), stars and comets. No
handcrafted levels.

## Session length

About 1–3 minutes. Each hop takes about 1–4 s of aiming plus a 0.5–0.7 s flight; a typical player
loses the ship somewhere between planets 10 and 30 once red orbits and comets mix in.

## Presentation

2D modern style on a parallax starfield (two generated tile layers). Planets, rings, stars and
warning signs are drawn at run time; the ship and meteors are Kenney Space Shooter sprites. Juice:
engine flame particles (stronger in flight), bursts and a planet "bump" on capture, level banners,
comet trails, red flash, shake and explosion on death, an alarm on red orbits, catch sounds that
climb in pitch. Sounds from `oga/junkala-sfx`. Fixed portrait; no platform character.

## Open questions and issues

1. **Comets can still cross the orbit the ship is circling.** `spawnComet()` only keeps the comet's
   start height 70 px outside the current orbit (`PlayScene.ts:443-444`), but it then drifts
   vertically at up to ±60 px/s (`PlayScene.ts:447`) for the 2–3 s it takes to cross the 880 px wide
   field, i.e. up to about 170 px, and the check ignores where the ship gets caught next. The code
   comment and the guide say comets "never threaten the orbit the ship is on", where the ship cannot
   dodge; in rare cases it can be hit there.
2. **The CRASHED! ending cannot happen.** In flight every planet captures the ship at
   `orbit + CAPTURE` (`games/orbit-hop/PlayScene.ts:376`) before it can come within `r + 6` of the
   surface (`PlayScene.ts:374`), because the ship moves at most 10 px per check. The one exception,
   the planet just left during its first 0.35 s, is left along the orbit's tangent, away from the
   surface. The finale check (`scripts/finale/orbit-hop.mjs`, case `crashed`) flew straight at a
   planet's centre and was caught into orbit every time. Either drop the ending (and its strings) or
   let a fast or steep approach crash.
