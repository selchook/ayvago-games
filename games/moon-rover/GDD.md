---
slug: moon-rover
title: { en: Moon Rover, tr: Ay Gezgini }
engine: phaser-3d
orientation: adaptive
structure: campaign
modes: [solo]
win: Clear mission 20 (The Moon is yours!). END RUN on the mission map (Expedition over) banks the run's score with win = false.
ends_when: The rover loses its last heart in a mission (Rover wrecked), the player presses END RUN on the map, or mission 20 is cleared.
won_flag: sometimes
levels: 20 hand-built missions in 4 regions of 5
session: 10–30 min (missions have 65–150 s par times; a run usually plays 4–10 missions with hangar visits)
score: Mission points (crystals, crew, deliveries, landings and airtime capped at 5,000 per mission, generators, the alien) plus a clear bonus, stars, time under par and an unharmed bonus; each mission counts once per run, at its best (a replay adds only what beats that best).
issues: 0
---

# Moon Rover — game design document

## Pitch

A low-gravity 3D lunar rover expedition: drive Kenney's six-wheeled rover out from the base, fly off
kicker ramps and crater lips in long floaty jumps, collect crystal samples, pick up stranded
astronauts, deliver supplies to outposts and get back before the battery dies, dodging meteors,
turrets, trains and a rogue mining craft.

## Goal

One run: clear missions on the map for points and credits until you end the run, lose a mission's
last heart, or clear mission 20. Over many runs (saved): unlock all 20 missions, earn three stars on
each, buy the hangar upgrades and paint jobs, find every hidden alien.

## Core loop

1. Mission map: pick an unlocked mission (region tabs), visit the hangar, or END RUN.
2. Intro swoop from the goal to the rover; drive: GAS, BRAKE, steer, jump, judge landings.
3. Collect crystals, seat astronauts (two seats, up to four upgraded) and drop them at an outpost or
   the base, deliver crates, shut down generators (miner missions); recharge on pads.
4. Return to the base pad (or reach the rocket in an escape) → summary card with stars → hangar →
   map.

## Controls

- **Touch:** the shared `@core` car steering (`steeringOption` on the menu: ARROWS | WHEEL | TILT) on
  the left; right thumb a GAS pedal, a BRAKE pedal and a round POWER button showing the carried
  power (`padButtons`, `PlayScene.ts:38`), see-through at rest, solid while held.
- **Keyboard:** ↑ / W gas, ↓ / S brake and reverse, ← → / A D steer, Space uses the power, Esc
  pauses (`keyHelp`, `main.ts:28`; shown with `showKeyHelp` on desktop).
- **Gamepad:** RT gas, LT brake (house mapping otherwise).
- In the air GAS holds the nose a little up, BRAKE dips it, neither lets it follow the flight path.

## Rules and mechanics

Numbers from `defs.ts`; the rules are a pure 60 Hz simulation (`sim.ts`, `terrain.ts`).

- **Rover:** acceleration 8.5 m/s², top speed 13 m/s (reverse 6 / 5), brake 15, steering 2.05 rad/s,
  climbs steps up to 0.75 m; moon gravity 5.2 m/s² (`ROVER`, `GRAV`). 35% steering in the air.
- **Landings** (`LAND`): angle to the ground under 0.21 rad perfect (+150), under 0.5 good (+40),
  else rough (a bounce); over 0.8 rad (Easy 1.05) a flip, which costs half a heart on Normal and only
  time on Easy. Non-flip landings also pay 60 per second in the air. Landing and airtime points
  together stop at 5,000 per mission (`SCORE.stuntCap`, see Scoring).
- **Hearts:** 3 per mission on Normal, 5 on Easy, counted in halves (`TUNING`). Lost to meteors,
  turret bolts, trains, the miner (half each), falls into chasms or pits, flips, an empty battery
  (a whole heart and a tow back to the last checkpoint) and a missed rocket launch (a whole heart on
  Normal, the rocket waits 30 s more). Charging pads repair half a heart every 2.2 s.
- **Battery** (`BATTERY`): 100 units (Easy 135, drain ×0.8); 0.22/s while driving, +0.8/s under
  power, +1.2/s with Boost, double in solar storms; pads and the base charge 30/s.
- **Checkpoints:** charging pads, ring gates, outposts and generators.
- **Hazards:** meteor showers (red warning ring 1.7 s ahead, Easy 2.4 s; each strike leaves a crater),
  turrets (aiming or sweeping, 8 m/s bolts, line of sight), monorail trains on a schedule, force-field
  gates on a cycle, ice and dust that slide, crystal fields that slow, solar storms.
- **Set-pieces:** Rogue Miner (mission 5) and Miner on Ice (15): the `craft_miner` hunts the rover
  with telegraphed charges until its generators are shut down. Meteor Storm Escape (10, 110 s) and
  Final Launch (20, 130 s): reach the rocket before the countdown ends (Easy +25 s).
- **Powers** (one carried; `POWER_TIME`): Boost 3.6 s (×2.1 push, ×1.45 top), Shield 8 s, Magnet 10 s
  (15 m), Hover Jets 8 s (32% gravity), EMP (freezes turrets and the miner 6 s within 40 m).
- **Mission clear:** with every crate delivered and generators down, back on the base pad
  (`sim.ts:739`); in an escape, at the rocket (`sim.ts:749`).
- **Stars** (`stars()`, `sim.ts:1077`): every crystal, the whole crew, time under par. A hidden alien
  per mission is a bonus.
- **Hangar** (`UPGRADE`, `RANK`): Battery Pack (×1.2 / 1.4 / 1.6; 60, 140, 260 credits), Motor
  (×1.08–1.24; 80, 170, 300), Suspension (grip and landing tolerance; 60, 140, 260), Crew Seats
  (3, 4; 110, 240), Power Cells (power duration ×1.25–1.75; 70, 150, 270), Magnet Coil (60, 150).
  Six paint jobs unlocked at 0, 6, 14, 24, 36 and 50 stars.

## How a round ends

- **Loss, rover wrecked:** the last half heart is lost in a mission. `games/moon-rover/PlayScene.ts:548`,
  `endGame({ title: t('loseHearts'), delay: 1500 })`, no `win`: "Rover wrecked" / "Gezici hurdaya
  döndü". A rewarded **continue** is offered once per run (`ads.continue`, `canContinue`,
  `main.ts:123`): full hearts and battery at the last checkpoint, and an escape countdown topped up
  to at least 40 s (`sim.ts:1065`).
- **Banked, END RUN:** the map's END RUN button (`screens.ts:308`) → `endRun()` →
  `games/moon-rover/PlayScene.ts:209`, `endGame({ banked: true, title: t('runDone'), delay: 150 })`:
  "Expedition over" / "Sefer bitti". The player keeps the run's score; GHA_END sends `won: false`,
  no continue is offered, and the result screen is dressed like a win. Available on every map visit,
  including before the first mission of the run.
- **Win, campaign done:** after mission 20's summary, `games/moon-rover/PlayScene.ts:601`,
  `endGame({ win: true, title: t('winAll') })`: "The Moon is yours!" / "Ay artık senin!".
- **Other:** quitting from the pause menu.
- **Ads:** `continue` (above) and `double` (doubles the run's credits on the result screen, shown only
  when the run earned credits; `doubleCredits`, `PlayScene.ts:625`).

## Progression and difficulty

- **Regions** (5 missions each, `levels.ts`): Landing Plains (1–5: driving, craters, ridges,
  meteors, Rogue Miner), Crystal Canyons (6–10: turrets, gates, chasms, Meteor Storm Escape), Polar
  Ice Craters (11–15: ice, trains, a whiteout storm, Miner on Ice), the Dark Side (16–20: headlights,
  everything combined, Final Launch). Par times 65–150 s.
- Missions unlock one by one; a region tab opens when its first mission is unlocked. Saved in
  `meta.ts`: unlocked mission, stars and best time per mission, aliens found, credits, ranks, paint.
- The menu's Easy / Normal toggle (`TUNING`, `defs.ts`): 5 hearts, 35% more battery and a fifth less
  drain, longer meteor warnings and fewer meteors, slower and rarer bolts, a slower miner, landings
  forgiving to 60°, harmless flips and missed launches, +25 s on escapes. Easy runs stay off the
  leaderboard.

## Scoring and records

Points during a mission (`SCORE`, `defs.ts`): crystal 50, astronaut 300, delivery 200, hidden alien
600, perfect landing 150, good landing 40, 60 per second of airtime, generator 250.
**Stunt cap:** landing and airtime points together add at most 5,000 per mission (`SCORE.stuntCap`,
`defs.ts:210`; counted in `Sim.stuntPoints`, `sim.ts:526-537`). Past the cap a jump still plays its
ring, sound and banner, but its popup reads "MAX STUNTS" / "AZAMİ AKROBASİ" and adds nothing
(`PlayScene.ts:515-516`). The number comes from the autopilot (`bot.ts`) on all 20 missions, Normal and
Easy, four starts each: a clear inside par earns at most 2,839 stunt points (mission 20 on Easy, with
hover jets) and 1,300–2,100 on the other stunt-heavy missions (2, 10, 17, 19), so the cap leaves about
75% room over the best run and is never met in normal play; only a run that circles the same ramps for
minutes (the autopilot's lost 6–7 minute run of mission 18 reached 10,819) runs into it. On clearing
(`finishLevel`, `PlayScene.ts:569`): 1000 + 250 × region index + 300 per star + 15 per second under
par + 400 if unharmed. Within one run each mission counts once, at the player's best result for it
(`runscore.ts`, used at `PlayScene.ts:299` and `:582`): a replay adds only the points that beat the
mission's earlier best in this run, and its summary card says "Best result counts · run +N". The run's
score is the sum of those per-mission bests.
Credits (purse, saved): crystal 4, astronaut 18, delivery 12, alien 60, generator 15, clear
`35 + 12 × region`, 15 per new star. Higher is better.

## Modes

Solo only.

## Content

20 hand-built missions in `levels.ts` (one character per 4 m tile: height digits, ramps, chasms,
road, ice, dust, crystal fields, craters, pits, and every place and object), each with region,
par, hazards, set-piece and the powers on the map. Models from Kenney Space Kit 2.0 (rover with
split wheels, astronauts, the alien, turrets, trains, cargo craft, rocket, miner).

## Session length

A mission takes 1.5–3 minutes for an average player (pars 65–150 s, plus tows and detours), and a
hangar visit about 30 s. A run of 4–10 missions is 10–30 minutes; the whole campaign in one run is
about an hour. Estimate from the par table and the autopilot's runs described in `balance.ts`.

## Presentation

3D (`@core/three`), adaptive (landscape on desktops and tablets, portrait on phones). Brushed-steel
console theme (Saira Stencil One), mission-patch emblem, a chase camera that rises over cliffs,
suspension bounce, dust plumes that hang in low gravity, tyre tracks, landing rings, hit-stop and
shake, stars, Earth and sun glare (no Earth on the Dark Side), headlights and lamps in the dark.
Sounds from `oga/junkala-sfx`; the owner's own loop "Regolith Drift" on the menu and in missions.
No platform character (the hero is the rover).

## Open questions and issues

None found.
