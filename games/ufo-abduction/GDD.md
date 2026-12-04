---
slug: ufo-abduction
title: { en: UFO Abduction, tr: UFO Kaçırma }
engine: phaser
orientation: portrait
structure: endless
modes: [solo]
win: none
ends_when: The saucer takes its third hit from a missile or a plane.
won_flag: never
levels: endless (quota of 5 + 2 × level animals per level)
session: 2–5 min (levels of 30–60 s, most runs end on levels 4–6)
score: Animal value (×3 golden) × combo up to ×5 per abduction, plus 100 × level per completed level.
issues: 0
---

# UFO Abduction — game design document

## Pitch

Fly a flying saucer over a farm at night and lift animals into it with a tractor beam, while the
farmers fire homing missiles and send planes after you.

## Goal

In one run: meet each level's animal quota and survive as many levels as possible. Over many runs:
a higher score, driven by heavy animals, golden animals and quick combos.

## Core loop

1. Fly over an animal walking on the ground.
2. Hold the beam: the saucer slows, energy drains, the animal rises.
3. It reaches the ship: points, combo if quick; let go to recharge.
4. Dodge the missiles and planes announced by warnings; fill the quota to level up.

## Controls

- **Touch:** a floating joystick on the left half flies the saucer; hold the A button on the right to
  beam (core `Controls` with `joystick: true, buttons: ['A']`, `PlayScene.ts:129`).
- **Keyboard:** arrows or WASD fly; hold Space, Z or Enter to beam. Esc or P pauses.
- Gamepad: the stick and A through the core mapping.

## Rules and mechanics

- **Saucer:** moves in a band between y 190 and 700 on a 720×1280 board, 470 px/s, 250 px/s while
  beaming (`PlayScene.ts:301`). Three hit points, shown as lives; the sprite shows damage.
- **Beam and energy:** beaming drains `15 + level` energy per second (`PlayScene.ts:292`); otherwise
  it recharges 22 per second (`:298`). At 0 the beam is OVERHEATED and locked until the bar is back
  to 30 (`:287`). The beam is a cone from the saucer to the ground.
- **Animals:** nine kinds with points and weight (`PlayScene.ts:8-18`): chick 10, chicken 15, pig 25,
  cow 40 from level 1; rabbit 20 and duck 15 from level 2; goat 30 and horse 45 from level 3; elephant
  90 from level 4. They walk at `45–85 + 7 × level` px/s, turn at random and leave the field at the
  edges. Up to `min(4 + level, 9)` are on the field at once (`:342`).
- **Lifting:** an animal in the beam rises at `470 / weight` px/s and is pulled toward the centre
  (`:360`); it is abducted when it reaches the saucer. If the beam slips off, or the saucer is hit,
  it falls back and walks on.
- **Golden animals:** from level 2, 8 % of spawns (`:162`); triple points and a full energy refill.
- **Combo:** each abduction within 2.5 s of the last raises the multiplier by one, up to ×5 (`:207`).
- **Missiles:** a red warning sign flashes on the ground within ±260 px of the saucer, then a missile
  launches 0.95 s later at `330 + 22 × level` px/s (`:253`). It homes in (turn rate `0.9 + 0.18 × level`
  rad/s) only while it is below the saucer, and fizzles after 5 s. Interval
  `max(0.9, 3.4 − 0.32 × level)` s ±30 % (`:389`); from level 4 a 30 % chance of a second missile.
- **Planes:** from level 2, after a yellow arrow flashes at the edge, a plane crosses at the saucer's
  height ±110 px at `520 + 35 × level` px/s (`:273`); interval `max(2.2, 8 − 0.7 × level)` s ±25 % (`:393`).
- **Hits:** a missile or plane hit costs one hit point and gives 1.8 s of invulnerability (`:176`).
- **Level up:** at the quota `5 + 2 × level` (7, 9, 11 ...) (`:138-139`): +100 × level, all missiles are
  cleared, the next missile waits 2.5 s, and one hit point is repaired (REPAIRED +1) if damaged (`:237`).

## How a round ends

- **Loss:** the saucer's third hit: `endGame({ delay: 1200 })` at `games/ufo-abduction/PlayScene.ts:193`.
  No `win` and no title, so the result screen shows the core "GAME OVER" heading.
- **Win:** none. Levels never end; the run only ends in a loss.
- **Other:** quitting from the pause menu.
- Rewarded ads: no `ads` block in `main.ts`, so no continue and no double-score offer.

## Progression and difficulty

Each level raises the quota by 2, the animal count and walking speed, the beam's drain, missile
speed, turn rate and frequency (floor 0.9 s at level 8), and plane speed and frequency (floor 2.2 s at
level 9). New animals arrive on levels 2, 3 and 4, planes on level 2, double missiles on level 4.
The level-up repair keeps a skilled player alive. No Easy/Normal switch, no saved progress.

## Scoring and records

- Abduction: `animal points × (3 if golden) × combo` (`PlayScene.ts:209`). A cow at ×5 is 200; a golden
  elephant at ×5 is 1350.
- Level complete: 100 × the level just finished (`:225`).
- The run total is the score sent in GHA_END and kept as the best; higher is better.

## Modes

Solo only.

## Content

Endless generated levels; random animal spawns, missile and plane timing. Nine Kenney animals.

## Session length

Level 1 needs 7 animals at roughly 4–6 s each, later quotas of 9–13 take 45–60 s with hazards in the
way. An average player loses the third hit around levels 4–6 (the repair on every level-up stretches
runs), so 2–5 minutes.

## Presentation

2D, modern style. A drawn night sky with moon, hills and barn; Kenney Alien UFO saucer (with damage
frames), Animals (round), Tappy Plane planes and smoke, Platformer grass. A drawn missile, warning
sign and arrow. Junkala laser, coin, alarm, missile and explosion sounds, an NES jingle on level-up.
HUD chips for CAUGHT x/quota and ENERGY. No platform character.

## Open questions and issues

None found.
