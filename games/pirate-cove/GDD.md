---
slug: pirate-cove
title: { en: Pirate Cove, tr: Korsan Koyu }
engine: phaser-3d
orientation: adaptive
structure: campaign
modes: [solo]
win: Survive all ten waves of the voyage (the Ghost Galleon and its guards sunk in wave 10).
ends_when: The hull's five hearts run out (shipwrecked) or wave 10 is cleared (victory).
won_flag: sometimes
levels: 10 fixed waves (sink, treasure, fort, escort and two boss missions)
session: 12–18 min for a full voyage (about 1–2 min a wave); a lost run 4–10 min
score: 10 per hit and 100–2000 per sinking × combo (up to ×5), gold, fort and escort bonuses, 150 × wave per cleared wave, 250 per heart left on victory.
issues: 0
---

# Pirate Cove — game design document

## Pitch

Take the helm of a black-sailed pirate ship on a bright 3D sea of islands. Guns are on the sides, so
every fight is seamanship: bring the enemy abeam, fire a broadside, turn away from the red rings where
their balls will land, and limp back to the cove to patch the hull.

## Goal

Survive a ten-wave voyage and sink the Ghost Galleon in the last wave; score as much as possible with
combos, gold and clean mission clears.

## Core loop

1. A wave card names the mission and its goal.
2. Sail (steer, raise / lower sails), line up a broadside, fire port or starboard; chain hits within 5 s
   for a combo.
3. Collect what sunk ships leave: gold chests, repair barrels, bottles (rapid reload for 10 s).
4. Repair in the cove's green ring when hurt; complete the mission → WAVE CLEAR → next wave.

## Controls

- **Touch:** the shared car steering picked under PLAY (ARROWS, WHEEL or TILT, `menuOption: steeringOption`,
  `games/pirate-cove/main.ts:113-114`); red PORT and STARBOARD gun buttons on the right with sail buttons
  above them; tap the minimap to enlarge it.
- **Keyboard:** ← → steer, ↑ ↓ / W S sails, A or Z fire port, D or X fire starboard, Space fires the side
  with a target, M enlarges the chart, Esc pauses (`main.ts:116-123`). Key caps show at the first wave.
- **Gamepad:** house mapping.

## Rules and mechanics

From `games/pirate-cove/waves.ts` and `PlayScene.ts`:

- **Player ship:** 5 hull hearts; 1.3 s invulnerability after a hit (a volley costs one heart); 1.6 s
  reload per side; an auto-range cone of ±24° abeam (`waves.ts:33-44`).
- **Foes** (`waves.ts:66-71`): sloop (3 hp, 2 guns, 100 pts, 20 gold), brig (5 hp, 3 guns, 200, 35),
  frigate (8 hp, 4 guns, 350, 60), Ghost Galleon (30 hp, fires both sides, 2000, 200). Enemy aim leads
  the player at 85 % with ±3 spread; each wave plays `1 + 0.07 × (wave − 1)` harder (reload, speed, hp).
- **Galleon:** at half hp it summons two sloops; at a quarter it enrages (faster reload ×0.8, speed ×1.15)
  (`PlayScene.ts:1277-1290`).
- **Forts:** 8 hp × ramp, fire two balls every 5 s within 44 units (`PlayScene.ts:1512-1540`).
- **Repair:** one heart every 1.3 s inside the cove's ring; +1 heart between waves; a barrel repairs one
  (or gives 10 gold at full hull); 35 % of sunk ships drop a barrel.
- **Mission rules** (`PlayScene.ts:886-916`): sink missions end when every listed ship is sunk; treasure
  missions when all chests are collected, or when the storm breaks (lightning costs a heart and the wave
  ends with no bonus); forts when they fall; escort when the treasure ship reaches the cove (+400 + 50 per
  ally heart, +60 gold) or sinks (no bonus); boss when the galleon and every remaining foe are sunk.
- **Waves** (`waves.ts:97-108`): 1 First Blood (2 sloops), 2 Before the Storm (6 chests, 85 s), 3 Shore
  Fort, 4 Navy Patrol (2 sloops, 2 brigs), 5 Ghost Galleon, 6 Before the Storm (8 chests, 80 s), 7 Treasure
  Ship escort, 8 Twin Forts, 9 Admiral's Fleet (6 ships incl. 2 frigates), 10 Final Showdown (galleon + 2
  frigates). The light runs from day to sunset; boss waves are in dusk fog.

## How a round ends

- **Loss:** `games/pirate-cove/PlayScene.ts:1355` — 2.6 s after the hull reaches 0 (the ship sinks on
  screen), `endGame({ title: t('shipwrecked'), delay: 200 })`. Title **SHIPWRECKED / GEMİ BATTI**, `win`
  false.
- **Win:** `PlayScene.ts:541` — after wave 10's clear, `nextWave()` adds 250 per heart left and calls
  `endGame({ win: true, title: t('victory'), delay: 1200 })`. Title **MASTER OF THE SEAS! / DENİZLERİN
  HAKİMİ!**.
- Failed missions (storm, lost treasure ship) do not end the run; they only skip the wave bonus.
- `PlayScene.ts:835-851` overrides `endGame` only to hide the play UI before calling the core.
- **Other:** pause menu RETRY / MENU.
- **Ads:** no `ads` option in `games/pirate-cove/main.ts`.

A win is reachable by surviving all ten waves.

## Progression and difficulty

Ten fixed waves of rising foe counts and kinds, plus a 7 % per-wave ramp of enemy reload, speed and hull.
The menu's Easy / Normal (`difficulty: true`): Easy gives 1.25 s reload, a ±36° aim cone, 1.8 s
invulnerability, enemies with ×1.55 reload, ×0.85 speed, ×0.75 hull, wider and less leading aim, half
the ramp, a 20-hp galleon, 2 hearts repaired between waves, faster cove repair, storms 25 s later and
60 % barrel drops. Easy runs are practice. Nothing carries between runs.

## Scoring and records

Hits 10 × combo; sinkings `points × combo` (the galleon's combo capped at ×3); fort hits 10 × combo and
a fallen fort 300 × combo. The combo multiplier is `min(5, 1 + floor(combo / 3))`, reset by 5 s without a
hit or by taking damage (`PlayScene.ts:1235-1242`). Gold collected counts as points (chests 30, mission
chests 40). Wave clear `150 × wave` unless failed; escort home `400 + 50 × ally hearts`; victory `250 ×
hearts left`. The total is the GHA_END score and the best; higher is better.

## Modes

Solo only.

## Content

One archipelago with the cove (`islands.ts`), animated sea (`sea.ts`), ten handcrafted waves in
`waves.ts`.

## Session length

Waves last about 60–120 s plus a 2.6 s clear card; the full voyage takes 12–18 minutes. A player who
sinks in waves 4–6 has played 5–10 minutes.

## Presentation

3D (`@core/three`), modern style with a naval menu theme (brass plates, sea chart, ship's wheel). Kenney
Pirate Kit models, a wave-animated sea, day-to-sunset light, dusk fog for the galleon, storms with
lightning, muzzle flashes, wrecks and smoke, red landing rings, a minimap and edge arrows; stereo cannon
volleys and whistles (`cannon-sfx.ts`), Junkala and Kenney sounds, boss music. No platform character.

## Open questions and issues

None found.
