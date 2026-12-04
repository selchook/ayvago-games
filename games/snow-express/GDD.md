---
slug: snow-express
title: { en: Snow Express, tr: Kar Ekspresi }
engine: phaser-3d
orientation: adaptive
structure: levels
modes: [solo]
win: Journey, deliver every train of a level with hearts left (and, on Normal, no collision); Holiday Rush has no win.
ends_when: Journey, the level's last train is delivered (win), the hearts run out or two trains collide on Normal (loss); Rush, the hearts run out or a collision on Normal.
won_flag: sometimes
levels: 24 Journey levels in 3 chapters, plus the endless Holiday Rush on 3 boards
session: 1–2.5 min per Journey level (10–16 trains, 4–10 s apart); a casual Holiday Rush about 2.3 min on Normal, 4.5 on Easy (balance bot)
score: Journey, 1,000 per star + 100 per correct delivery + up to 500 for time under par (a failed level, 100 per delivery); Rush, 100 per train (express 150, snowplow 50) × the combo multiplier (x1–x8).
issues: 2
---

# Snow Express — game design document

## Pitch

A cozy 3D rail-switching puzzle in a snowy mountain village: trains roll out of tunnels with presents
in one colour, and you flip junction switches (and hold signals) so every train reaches the log cabin
of its colour. Twenty-four handmade levels introduce one idea at a time; Holiday Rush is an endless,
accelerating evening shift.

## Goal

- **Journey:** clear each level and earn up to three stars; stars open the next chapters. The Journey
  ends at level 24.
- **Holiday Rush:** deliver as many trains as possible with a long combo before the hearts run out;
  the Rush score leads the leaderboard.

## Core loop

1. A tunnel lamp blinks (2.4 s on Normal) and the HUD lists the upcoming trains with their colour
   and icon.
2. Set the switches (and signals) along the train's way before it reaches them; a switch with a
   train on it will not move.
3. The train runs into a cabin: right colour, presents hop in and the windows light; wrong colour,
   a heart is lost.
4. Keep trains apart at crossings; repeat until the timetable is done (Journey) or the hearts run out
   (Rush).

## Controls

- **Touch:** tap a switch or signal badge to flip it; tap the cocoa cup or snow globe in the bottom
  corners to use a power.
- **Keyboard** (`keyHelp`, `games/snow-express/main.ts:110`): 1–9 flip the numbered switch or signal;
  ← → or A / D pick one, Space or Enter flips it; Z Hot Cocoa, X Snow Globe; Esc pauses. M opens the
  Journey map from the menu. The keys are shown on desktop (`showKeyHelp`).
- **Menu:** a Journey button under the difficulty switch opens the map (chapters, levels with stars,
  Holiday Rush) (`menuOption`, `main.ts:93`).

## Rules and mechanics

- **Board:** a diorama of 8 × 12 tiles; the track graph (`graph.ts`) has straight and curved
  segments, ramps, switches, merges, crossings, tunnel and cabin leads. The simulation (`sim.ts`) is
  deterministic (seeded) and shared with the autopilot and the balance script.
- **Colours** (`defs.ts:8`): red heart, blue snowflake, green tree, yellow star, purple bell, pink
  moon.
- **Trains** (tiles per second, `TUNING`, `defs.ts:46`): 0.92 on Normal, 0.72 on Easy, × the level's
  speed factor (1.0–1.14); express trains ×1.55 (`EXPRESS`), the snowplow ×1.05. Trains have 1–3 cars
  that follow the locomotive's path; they brake for red signals and for trains ahead.
- **Mistakes** (each costs a heart and breaks the combo; `mistake`, `sim.ts:484`): a wrong cabin, a
  train that runs into a tunnel ("lost"), a train that hits a snow drift (only the snowplow clears
  drifts) (`sim.ts:416`–`439`).
- **Collisions:** two cars of different trains closer than 0.6 tiles crash, with a slow-motion beat.
  On Normal the run ends 1.8 s later; on Easy it costs a heart (`sim.ts:596`–`613`).
- **Hearts:** 3 on Normal, 5 on Easy.
- **Powers** (`defs.ts:55`–`62`): every 5 perfect deliveries in a row earn a power, alternating Hot
  Cocoa (everything at 45 % speed for 5 s) and the Snow Globe (trains stand still for 3 s); at most
  3 of each.
- **Easy** (`TUNING.easy`): slower trains, 3.6 s tunnel warnings, 5 hearts, collisions cost a heart,
  timetables 1.2× more spaced, Rush ramps at 70 %. Easy runs stay off the leaderboard.
- **Holiday Rush** (`rushSpawn`, `sim.ts:196`): one of three boards (the boards of Journey levels 16, 21
  and 14 without drifts), chosen in turn per Rush run (`RUSH[rushRuns % 3]`, `PlayScene.ts:87`).
  It opens with three cabins, adds the fourth at the 4th train and then one more every
  `7 + open colours` trains (`sim.ts:175`, `:204`). The ramp `k = minutes / 4`
  (× 0.7 on Easy) raises train speed ×`min(2.4, 1 + 0.5k)`, the express share `0.08 + 0.22k`, train
  length, and shortens the gap to `max(1.6, 6.6 − 3.6 × min(1.3, k))` s. The evening falls and the
  fairy lights come on as it goes.

## How a round ends

All three paths are in `finish()` (`games/snow-express/PlayScene.ts:612`):

- **Journey, win:** every train of the timetable has left the board with hearts remaining
  (`checkEnd`, `sim.ts:631`). A stars card counts up the score, then
  `this.endGame({ win: true, title: t('levelDone', { n }), delay: 200 })` at `PlayScene.ts:674`
  ("LEVEL n CLEAR!"). The result screen's RETRY reads NEXT and plays the next open level. Reachable on
  every level; the casual balance bot clears chapter 1 with 2.0–2.9 stars on average.
- **Journey, loss:** hearts at 0 or a collision on Normal:
  `this.endGame({ win: false, title: crash ? t('crashEnd') : t('levelFail', { n }), delay: 700 })` at
  `PlayScene.ts:630` ("The trains crashed!" or "LEVEL n FAILED"); score = 100 per correct delivery.
- **Holiday Rush, always a loss:** hearts at 0 or a collision on Normal:
  `this.endGame({ win: false, title: crash ? t('crashEnd') : t('rushOver'), delay: 900 })` at
  `PlayScene.ts:623` ("RUSH OVER!"). Rush has no win.
- **Ads:** no `ads` block in `games/snow-express/main.ts`, so no continue and no 2× reward.

## Progression and difficulty

- **Chapters** (`CHAPTERS`, `levels.ts:217`): Snowy Village (levels 1–8, open), Frozen Lake (9–16,
  needs 14 stars), Mountain Pass (17–24, needs 32 stars). A level opens when the one before it in its
  chapter has a star (`levelOpen`, `meta.ts:45`).
- **New ideas** (level `intro` keys): switches (1, tutorial), hearts (2, tutorial), tunnels (5),
  crossings (6), signals (7), the lake and bridges (9), the passing loop (10), express trains (11), six
  cabins (14), overpasses (17), the snowplow and drifts (18), long trains (19), three tunnels (20), the
  final level (24).
- **Timetables** (`spec`, `levels.ts`): from 5 trains 10 s apart (level 1) to 16 trains 4.1 s apart
  with 30 % express trains (level 24); speed factor 1.0 → 1.14. Levels 1–2 use fixed timetables, the
  rest are seeded.
- **Stars** (`stars`, `sim.ts:679`): 3 for no lost heart, no crash and a time within par; 2 for at most
  one lost heart; 1 for a clear. Par is the last train's arrival × 1.08 + 6 s.
- **Saved** (core storage, `meta.ts`): best stars per level (Easy and Normal pooled), the mode and
  level picked, Rush runs, tutorial and key hints seen.

## Scoring and records

- **Journey clear:** `stars × 1000 + correct deliveries × 100 + clamp((par − time) × 10, 0, 500)`
  (`PlayScene.ts:634`–`636`); a failed level reports 100 per correct delivery.
- **Rush:** 100 per correct train, 150 per express, × multiplier `min(8, 1 + floor((streak − 1) / 3))`
  (x2 from the 4th delivery in a row); a snowplow arriving scores 50 (`arrive`, `sim.ts:445`). Any
  mistake or crash resets the multiplier.
- Each run sends its own score to GHA_END; higher is better, so Rush runs lead the board.

## Modes

Solo only: Journey (24 levels) and Holiday Rush (endless), each on Easy or Normal.

## Content

24 handcrafted level maps (`games/snow-express/levels.ts`) in three chapters; three Rush boards
reused from levels 16, 21 and 14; the tutorial steps for levels 1–2 in `PlayScene.ts`.

## Session length

A Journey level runs 10–16 trains 4–10 s apart plus their trip, about 1–2.5 minutes. The headless
balance (`balance.ts`, from `docs/GAMES.md`) puts a casual Rush at about 2.3 minutes on Normal
(1.5–3.3) and 4.5 on Easy. The whole Journey is roughly 40–60 minutes of play.

## Presentation

3D (`@core/three`) with 2D badges and HUD on top, adaptive (landscape on desktops and tablets,
portrait on phones; tips move beside the board in landscape). Kenney Holiday Kit and Train Kit models
recoloured by moving UVs to other Kenney colormap swatches; the track piece bent along every segment;
instanced trains, blades, levers, glows and particles (about 35 draw calls). Juice: presents hopping into
cabins and lit windows, steam, snow, tipped wagons, shakes, frost flashes, slow motion on a crash, an
evening light cycle in Rush. Themed menu, pause, result and map screens (Baloo 2, frosted ice plates, a
railway frame). Sounds: the chug, steam whistle, sleigh bells, sad trombone and Jingle Bells are
synthesised; others from Kenney Impact / Interface sounds and `oga/junkala-sfx`. No platform character.

## Open questions and issues

1. **Unused string.** `heartsEnd` ("Out of hearts" / "Canlar bitti") is defined in
   `games/snow-express/strings.ts:21` and `:68` but never used: running out of hearts shows "LEVEL n
   FAILED" or "RUSH OVER!" (`PlayScene.ts:623`, `:630`).
2. **`docs/GAMES.md` disagrees with the code on two points.** It calls the game portrait, but
   `game.json` is `"orientation": "adaptive"`; and it says Holiday Rush is "endless on three rotating
   boards", while the code picks one board per Rush run in turn (`RUSH[rushRuns % RUSH.length]`,
   `games/snow-express/PlayScene.ts:87`); the board does not change during a run.
