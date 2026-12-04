---
slug: astro-crew
title: { en: Astro Crew, tr: Uzay Tayfası }
engine: phaser-3d
orientation: adaptive
structure: campaign
modes: [solo]
win: Beat the Magma King in mission 12 (Galaxy saved!); a run may start at any unlocked planet.
ends_when: The hero falls or a defended dome is destroyed (one rewarded continue per run), or mission 12 is won.
won_flag: sometimes
levels: 12 open-world planet missions (4 desert, 4 purple, 2 ice, 2 lava; 3 bosses)
session: 15–40 min (missions run 3–6 min against 210–300 s pars; a run is usually 3–8 missions with draft and base screens)
score: Alien, nest and boss kills, fixed rovers and castaways, plus 400 × mission number, 4 per second under par and 250 per star for each mission won in the run.
issues: 1
---

# Astro Crew — game design document

## Pitch

A 3D twin-stick space action roguelite: one of four animal astronauts lands on a tiny curved planet,
roams it rim to rim, holds FIRE to blast alien nests, bugs and bosses, rolls out of telegraphed
attacks, turns into a mech, and drafts power cards at every level-up. Between missions the crew's
base grows with permanent modules.

## Goal

One run: win planet after planet without falling (each win makes the next tougher) until the Magma
King falls. Across runs (saved): unlock all 12 planets and the two late crew members, three stars per
planet, and the base's 21 module ranks.

## Core loop

1. Crew screen (pick a hero) → star map (pick an unlocked planet; B opens the base) → brief.
2. On the planet: follow beams and edge arrows to the objectives; fight guards, patrols and hive
   alerts; collect XP orbs, health, ammo, thunder and crystal jars; rescue the castaway.
3. Level up → pick 1 of 3 power cards (one reroll per draft).
4. Objective done → summary with stars and crystals → base modules → star map.

## Controls

- **Touch:** a floating stick anywhere off the buttons moves; bottom right a big red FIRE button
  (held) with DODGE, SKILL (the hero's own icon) and MECH on an arc around it, ringed when ready
  (house `TouchFace` icons).
- **Keyboard:** WASD / arrows move; hold Space, Z or Enter to fire (punch up close); Shift or X roll;
  Q or J skill; E or K mech; P / Esc pause; B opens the base from the star map (`keyHelp`, `main.ts:28`).
- **Gamepad:** A fire (also RT), B roll, X skill, Y mech, Start pause.
- **Aim assist:** the nearest alien within ±35° of the facing (or 4.5 m all round), held while FIRE
  stays down, then a nest, a crate or straight ahead; standing still the gun turns to the nearest
  alien all round.

## Rules and mechanics

Data in `defs.ts` and `powers.ts`; the mission is a pure seeded 60 Hz simulation (`sim.ts`) shared by
an autopilot (`bot.ts`) used for the menu backdrop, store art and the balance check (`balance.ts`).

- **Crew** (`HERO`, `defs.ts:43`):
  - Finn the Frog, 120 HP: Bubble Blaster, 4 knock-back pellets of 7 every 0.52 s, range 8.5;
    LEAP SLAM, a shock ring on landing (7 s).
  - Barbara the Bee, 95 HP: Stinger SMG, 6 damage every 0.15 s; HIVE BURST, 16 homing stingers (8 s).
  - Fernando the Flamingo, 100 HP, unlocked after mission 4: Pink Laser, 23 damage, pierces 2;
    SUN LANCE, a long burning beam (9 s).
  - Rae the Red Panda, 110 HP, unlocked after mission 8: Ember Launcher, 13 damage with a 1.9 m
    splash; METEOR on the thickest crowd (9 s).
- **Moves** (`MOVE`): roll 0.36 s at 14 m/s, 1.6 s cooldown, invulnerable, the next shot within 1 s
  is a power shot; punch 16 damage in 1.7 m; MECH (charged by kills and the thunder pickup): a
  shockwave on arrival, cannon shells of 30 with 2.3 m splash, kicks of 46, 15% armour.
- **Aliens** (`FOE`, `BOSS`): swarming blobs (13 HP), punching blobs (34), flyers that spit and dive
  (26), brutes with a telegraphed slam (150), gold elites; bosses Dune Titan (3200 HP, mission 4),
  Hive Queen (6400, mission 8), Magma King (12500, mission 12), each with telegraphed moves and a rage
  phase. Aliens get 30% more HP per mission number and 12% more damage.
- **Nests and hives** (`NEST`): 1300 / 2000 HP; wake within 21 m, send reinforcements every 5 s while
  the hero stays within 27 m (up to 10 guards). The **hive alert** rises by itself (1/110 per s) and
  faster beside an awake nest (1/45 per s); when full a hunting wave comes; destroying a nest takes
  0.3 off and drops loot.
- **Mission kinds** (`MISSIONS`, `defs.ts:129`): clear (destroy every nest and hive), rescue (stand
  22 s beside each stranded rover to fix it), defend (protect the dome, 560 HP, through hive alerts
  every 28 s), keys (collect 6 keycards, then hold the beacon 45 s), boss (break the 2 hives round the
  lair to drop its shield, which otherwise lets only 10% of damage through; then beat the boss).
- **Castaway:** stand beside them 2.4 s: +500 points, 30% health, a crystal jar (`sim.ts:1667`).
- **Stars** (`stars()`, `sim.ts:1751`): won; won with health (and the dome) at half or more; won
  under par.
- **Power cards** (`CARDS`, `powers.ts`): 26 cards, 8 common (stack ×3), 8 rare (×2), 6 epic,
  4 legendary (Nova, Titan Core, Bullet Storm, Guardian Angel). XP to the next level `12 + 11 × (level − 1)`.
- **Base modules** (`UPGRADE`, `powers.ts:15`): Hull Dome, Armory, Lab, Thrusters, Solar Panels, Radar,
  Antenna, three ranks each (50–340 crystals); ranks II and III change behaviour (regeneration, a
  once-per-mission revive, piercing, every 6th shot ×3, two skill charges, a roll shockwave and an
  exploding decoy, half-charged mech, crystal jars from crates, a second drone).

## How a round ends

- **Loss, the hero falls:** `sim.ts:994` emits `lose` → `games/astro-crew/PlayScene.ts:902`,
  `endGame({ title: t('loseHero'), delay: 1700 })`, no `win`: "You fell!" / "Düştün!". Guardian
  Angel and Hull Dome III can each get the hero back up once first.
- **Loss, the dome falls** (defend missions): `sim.ts:1293` → same line, "The dome fell!" /
  "Kubbe düştü!".
- **Win:** mission 12's summary closes → `games/astro-crew/PlayScene.ts:728`,
  `endGame({ win: true, title: t('galaxySaved') })`: "Galaxy saved!" / "Galaksi kurtuldu!". Any
  other won mission leads to the base and the star map, never to the result screen.
- **Other:** quitting from the pause menu (the run ends without a result screen). There is no
  "end run" button: a run that keeps replaying other planets only ends in a loss or at mission 12.
- **Reachability:** a first run must clear all 12 planets in order; later runs may start at any
  unlocked planet (the map opens on the highest), so a veteran can win in a single mission.
- **Ads:** `continue` only (`main.ts:163`): once per run the lost mission resumes (`revive`,
  `PlayScene.ts:749`). No doubled reward.

## Progression and difficulty

- Within a run every mission played raises `run.depth`: alien HP +13% (Easy +7%) and damage +5% per
  mission played, packs +8% (`sim.ts:259–292`, `:435`), on top of the per-planet scaling. Level-ups
  and cards carry through the run.
- Across runs (saved in `astro-crew:meta`): unlocked planets, stars, crystals, module ranks, the
  last crew member.
- Menu Easy / Normal (`TUNING`, `defs.ts:173`): hero HP ×1.54 vs ×1.1, alien HP ×0.78, damage ×0.62,
  speed ×0.88, packs ×0.8, a slower hive alert, a dome ×1.4, more health drops. Easy runs stay off
  the leaderboard.

## Scoring and records

Run score (`run.score`): each alien's score (10 / 25 / 35 / 120), nests 400, hives 700, bosses
3000 / 5000 / 8000, a fixed rover 300, a castaway 500; per won mission `400 × n` + `4 × seconds under
par` + `250 × stars` (`PlayScene.ts:709`). Higher is better. Crystals (mission reward
`25 + 12n + 10 × stars` plus jars) buy modules and are not part of the score.

## Modes

Solo only.

## Content

12 planets (`MISSIONS`): 1 clear, 2 rescue, 3 defend, 4 boss Dune Titan (desert); 5 keys, 6 clear,
7 defend, 8 boss Hive Queen (purple); 9 rescue, 10 keys (ice); 11 clear, 12 boss Magma King (lava).
Each planet is a 124 m crater laid out in `world.ts` (the same every time): landing site, outpost,
nests, crashed ships with crates, rover wrecks, crystal fields, pools (lava burns), the boss lair.
Models: Quaternius Ultimate Space Kit (`public/assets/quaternius/space-kit`).

## Session length

A mission takes 3–6 minutes (pars 210–300 s, the third star needs to beat them), plus about a minute
of draft, summary and base screens. A run that ends at the 3rd–8th planet is 15–40 minutes; a full
campaign in one run about an hour.

## Presentation

3D (`@core/three`), adaptive (landscape on desktops and tablets, portrait on phones). A curved tiny
planet bent in the vertex shader, chunk-streamed scenery, a round minimap chip, objective beams,
edge arrows with distances, damage numbers, telegraph discs and lanes, muzzle flashes from the gun's
tip. Righteous theme with a ringed planet, glossy capsule buttons, starry violet glass cards.
`oga/junkala-sfx` sounds, the core "stage1" track. No platform character (the heroes are the kit's
animal astronauts).

## Open questions and issues

1. `docs/GAMES.md:89` describes Astro Crew as landscape (1280 × 720), but `game.json` is
   `"orientation": "adaptive"` and the game lays out both shapes.
