---
slug: luna-survey
title: { en: Luna Survey, tr: Ay Keşfi }
engine: unity
orientation: adaptive
structure: campaign
modes: [solo]
win: Finish all five sample missions before the battery runs out.
ends_when: The fifth mission is completed (win) or the battery reaches zero (loss, one rewarded recharge allowed).
won_flag: sometimes
levels: 5 missions on one procedural lunar map
session: 10–15 min (the win bonus counts seconds under 15 minutes; the far missions are long drives)
score: Delivered samples (basalt 100, anorthosite 175, ice core 400, meteorite 500), mission bonuses, and 4 per second under 15 min on a win.
issues: 1
---

# Luna Survey — game design document

## Pitch

A 3D lunar research mission: drive R-1, the rover of Selene-1 base, in one-sixth gravity across a
cratered plain, find glowing samples with the radar, collect them and bring them home before the
battery dies.

## Goal

Complete the base's five missions in one battery-managed run, as fast as possible for the time
bonus. Over many rounds: a higher best score ("Research points") on Normal.

## Core loop

1. Base control radios the mission; a panel at the top left lists what to bring and how many.
2. Follow the diamond marker, the radar ring and the light beam to the target sample.
3. Stop next to it and hold collect until the bar fills; it flies into the three-slot cargo bay.
4. Drive into the orange delivery zone at the base: samples are unloaded and the battery recharges.
5. MISSION COMPLETE, the next mission starts; repeat until all five are done or the battery is empty.

## Controls

From `guide.json` and `game.json` (`howTo`):

- **Keyboard:** W/S or ↑/↓ gas and brake (hold brake to reverse), A/D or ←/→ steer, hold Shift or N
  for nitro, hold Space or E to collect, M map, L headlights, hold R to recover a flipped rover, Esc
  pause, right mouse button to look around.
- **Touch:** the shared car steering choice on the menu (ARROWS, WHEEL or TILT) for the left thumb;
  icon buttons on the right: gas and brake pedals, a bolt for nitro, a tray arrow to collect, and
  lights, map and recover.
- **Gamepad:** left stick or d-pad steers, RT gas, LT brake, RB nitro, A collect, X lights, hold Y
  recover, Select map, Start pause.

## Rules and mechanics

As described by the guide and description (not verified against code):

- **Rover:** four-wheeled, lunar gravity (one sixth of Earth's), working suspension, slides in hard
  turns at speed; dust and tyre tracks persist.
- **Battery:** drains while driving, twice as fast while nitro is held; the base's delivery zone
  recharges it. Empty battery ends the round (BATTERY DEPLETED / BATTERY EMPTY appear in the build's
  strings).
- **Cargo bay:** holds three samples; extra samples stay aboard and count toward a later mission that
  needs them.
- **Samples:** basalt on the plains, anorthosite on crater rims, an ice core on the floor of the dark
  (shadowed) crater, a meteorite fragment in a distant fresh impact crater to the northwest. The dark
  crater needs the headlights; the ice cores glow blue.
- **Nitro barrels:** orange barrels refill nitro; the far missions place the most.
- **Recover:** holding R (or Y) sets a flipped rover back on its wheels.
- **Map:** a procedural lunar surface with nearly a hundred craters, hills and boulder fields;
  radar, a lunar map overlay and guide markers point to the next target.

## How a round ends

There is no source in this repository, so no `file:line` references can be given; the round flow is
taken from the guide and from strings visible in `public/games/luna-survey/Build/AyvagoWebGL.data`
(YOU WIN!, GAME OVER, MISSION COMPLETE, BATTERY DEPLETED, and `ContinueBattery`, `CanContinue`).
The run is reported through the Unity SDK's `AyvagoRun` (`docs/unity/AYVAGO_UNITY_SDK.md` §6).

- **Win:** all five missions completed; `won = true` in GHA_END; a time bonus of 4 points per second
  under 15 minutes is added. Title presumably YOU WIN!.
- **Loss:** the battery reaches zero; the rover stops and the round ends (title presumably
  BATTERY DEPLETED / GAME OVER).
- **Continue:** per the guide's FAQ, once per round a rewarded ad on ayvago.com recharges the battery
  to 60% and the run continues (one GHA_END with `continues: 1`).
- **Other:** quitting from the pause menu.

A win is reachable in principle (five missions on one map); how far a player must drive and how
tight the battery is cannot be checked here.

## Progression and difficulty

Within a run the missions move from basalt near the base to the far ice-core and meteorite craters,
so later missions need longer drives, headlights and more battery planning. Easy and Normal are
offered; on Easy the battery drains at half speed and the run is practice (no leaderboard). No saved
progress besides the best score is described.

## Scoring and records

From the guide's FAQ: delivered samples score basalt 100, anorthosite 175, ice core 400, meteorite
500; each finished mission adds a bonus (amount not documented); a win adds 4 points per second under
15 minutes (at most 3,600). Higher is better. Platform scoring in `game.json`: metric points,
descending, `maxScore` 20,000, `maxPerSecond` 150, `minDurationMs` 3,000, not accumulated.

## Modes

Solo only (`players` 1–1 in the generated manifest).

## Content

One procedurally generated lunar map with Selene-1 base and five missions using four sample types.
Terrain, rocks, base, sky, samples, every sound and the music are generated in code; the rover model
was supplied by the owner (`game.json` credits). Themed logo in `games/luna-survey/logo.ts`.

## Session length

About 10–15 minutes: five missions with return trips to the base, the last two the longest; the win
bonus is tuned around 15 minutes.

## Presentation

3D (Unity 6, URP, WebGL), modern style with Fredoka and Nunito from the Ayvago Unity SDK, adaptive
orientation (landscape on desktops and tablets, portrait on phones). Low-gravity dust, tyre tracks,
headlights, radio messages from base control. All audio generated procedurally. Does not use the
platform character.

## Open questions and issues

1. This GDD was written without the game's source (`"engine": "unity"`; only `game.json`,
   `guide.json`, `logo.ts` and the WebGL build are in this repository) and must be checked against the
   Unity project: the mission list and sample counts per mission, the mission bonus amounts, the exact
   battery drain and recharge numbers, the result titles and whether `won` is sent only on the fifth
   mission.
