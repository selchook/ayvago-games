---
slug: space-blaster
title: { en: Space Blaster, tr: Uzay Avcısı }
engine: phaser
orientation: portrait
structure: endless
modes: [solo]
win: none
ends_when: The ship loses its last life (3 on Normal, 5 on Easy) to an enemy, a meteor or a laser.
won_flag: never
levels: endless
session: 2–5 min (waves of 6–14 enemies, about 15–25 s each; most runs end between waves 6 and 12)
score: Points per kill: 50 / 100 / 150 per ship tier, 30 per medium and 80 per big meteor.
issues: 1
---

# Space Blaster — game design document

## Pitch

A classic vertical shooter: the red fighter fires on its own, and you fly it around the lower part
of the screen, lining up under diving enemy fleets and meteors while dodging their aimed lasers.

## Goal

Survive as many waves as possible and shoot down everything on the way. Over many runs, beat the
best score (Normal runs only).

## Core loop

Fly under a target → auto-fire shreds it → dodge aimed lasers and rammers → catch a dropped power-up
→ screen clear → next wave banner.

## Controls

- **Touch:** a floating joystick appears wherever a finger goes down (outside the pause corner);
  the ship moves at up to 600 px/s, proportional to how far the stick is pushed
  (`PlayScene.ts:81`, `:324-327`). No buttons: firing is automatic.
- **Keyboard:** arrow keys or WASD at full speed. Esc or P pauses.
- **Gamepad:** house mapping (stick / D-pad move, Start pauses).

## Rules and mechanics

- **Field:** fixed portrait 720×1280. The ship can move anywhere from 35% of the height down to
  60 px above the bottom, 40 px from each side.
- **Auto-fire:** one laser every 0.18 s (about 5.5 per second) at 950 px/s straight up
  (`PlayScene.ts:194-203`, `:332`). DOUBLE SHOT fires two lasers 44 px apart.
- **Waves** (`nextWave`, `PlayScene.ts:157-192`): with `lvl = 1 + (wave − 1) · ramp`,
  - enemies: `4 + min(10, round(2·lvl))` ships (6 at wave 1, 14 from wave 5), spawned every
    `max(180, 450 − 20·lvl)` ms from the top;
  - formation by `wave % 3`: random x (scatter), evenly stepped columns, or a sine line whose ships
    also weave ±90 px while descending;
  - tier `min(3, 1 + floor(rand(0..floor(lvl)) / 3))`: tier 2 can appear from wave 3, tier 3 from
    wave 6. A ship has HP = tier and is worth 50 × tier;
  - fall speed `(110 + 12·lvl + 0–60) · speed` px/s (no cap);
  - from wave 2, `min(6, floor(lvl))` meteors over 4 s: 40% big (4 HP, 80 pts), else medium
    (2 HP, 30 pts), drifting ±60 px/s sideways at 160–260 px/s down.
- **Enemy fire:** each ship between the top edge and 60% of the screen fires with probability
  `(0.15 + 0.03·lvl) · fire` per second, a laser aimed at the ship's current position at 320 px/s
  (240 on Easy) (`PlayScene.ts:346-352`).
- **Damage:** being hit by a laser or touching a ship or meteor costs a life (the rammed enemy dies
  without points). After a hit the ship blinks for 2 s of invulnerability
  (`PlayScene.ts:265-290`). At one life a red vignette pulses.
- **Power-ups:** each scored kill drops one with chance 8% (16% on Easy), half bolt, half shield
  (`PlayScene.ts:240-248`). Bolt: DOUBLE SHOT for 10 s. Shield: absorbs one hit within 8 s, then
  gives 1 s of invulnerability. Timers draw as bars under the lives chip.
- **Wave clear:** when nothing is pending and no enemy is left, the next wave starts after 1.2 s
  (`PlayScene.ts:359-361`). Ships and meteors that fall 100 px past the bottom are simply removed.

## How a round ends

- **Win:** none. Waves never end; no `endGame` call passes `win: true`.
- **Loss:** the last life lost in `hurt()` calls `this.endGame()` —
  `games/space-blaster/PlayScene.ts:288`. No title, so the result screen shows "GAME OVER" /
  "OYUN BİTTİ".
- **Other:** RETRY or MENU from the pause overlay.
- **Ads:** `ads: { continue }` is enabled (`main.ts:13`). The rewarded continue (`revive()`,
  `PlayScene.ts:296-311`) clears enemy shots and every enemy in the lower 70% of the screen (no
  points), and brings the ship back with 1 life, a 4 s shield and 3 s of invulnerability. No
  double-score offer.

## Progression and difficulty

- Within a run, every wave raises `lvl` by 1 (Normal): more ships until wave 5, then faster
  spawning (minimum 180 ms at wave 14), tougher tiers, more meteors (6 from wave 6), and fall speed
  and fire rate that keep growing without a cap.
- **Easy / Normal** (`difficulty: true`, `PlayScene.ts:14-17`): Easy gives 5 lives instead of 3,
  0.7× enemy and meteor speed, half the ramp (wave w plays like 1 + (w−1)/2), half the fire rate,
  240 px/s enemy lasers instead of 320, and a 16% drop chance instead of 8%. Easy runs are
  practice: no local best, no leaderboard (`scenes.ts`).
- Nothing unlocks or carries over between runs except the best score.

## Scoring and records

Score is the sum of kills: 50 / 100 / 150 for tier 1 / 2 / 3 ships, 30 for a medium and 80 for a big
meteor (`PlayScene.ts:176`, `:188`, `:219`). Rammed enemies and enemies cleared by a continue give
nothing; there are no multipliers or wave bonuses. Higher is better; the final score goes to
GHA_END and the best (Normal only). The HUD shows score, lives and "WAVE n".

## Modes

Solo only, Easy or Normal.

## Content

Endless generated waves in three rotating formations; three enemy colours × three tiers, two
meteor sizes, two power-ups. Code-drawn backdrop (nebula, two star layers, a planet, vignette,
glow and ribbon textures in `art.ts`) and a banking ship with engine flames (`BankedShip.ts`).

## Session length

About 2–5 minutes. A wave of 6–14 ships enters over 2–6 s and takes roughly 15–25 s to clear or fly
past, plus a 1.2 s break; a typical player on Normal with three lives lasts to about wave 6–12.

## Presentation

2D, retro style (genres include `retro`), fixed portrait. Kenney Space Shooter art
(`kenney/space-shooter`: ship, enemies, meteors, lasers, power-ups, shield, flames), additive glows,
rings, hull debris, rock fragments, warp streaks and a wave ribbon. Sounds from `oga/junkala-sfx`
(lasers, short explosions, power-up chimes, shield impact, damage, a fanfare per wave). Core music.
The menu shows an animated scene with the ship firing at a passing fleet (`menu.ts`). No platform
character.

## Open questions and issues

1. **Enemies can be ignored.** The guide says to "Shoot down every ship and meteor to clear the
   wave", but ships and meteors that fall 100 px past the bottom are destroyed without any penalty
   (`games/space-blaster/PlayScene.ts:354`) and the wave still counts as cleared
   (`games/space-blaster/PlayScene.ts:359-361`). A player can survive by dodging only; letting
   enemies through costs nothing but the points.
