---
slug: last-convoy
title: { en: Last Convoy, tr: Son Konvoy }
engine: phaser-3d
orientation: adaptive
structure: campaign
modes: [solo]
win: Win all 12 missions in one campaign run, the last being mission 12 (Water Tower Hill, the Titan and the last escape drive). Winning mission 12 without the rest of the campaign in that run banks the run's score with win = false.
ends_when: A mission is lost (survivor down, a freed survivor or the truck lost, convoy wrecked on the drive), Last Stand falls, or mission 12 is won (a win after the full campaign in that run, otherwise banked).
won_flag: sometimes
levels: 12 missions in 4 districts, plus endless Last Stand waves
session: 8–20 min per run (a mission is 4–7 min on foot plus a 30–60 s drive; most runs end in a loss after 1–3 missions)
score: Kills, objectives (items 200, freed survivors 500, stages 300), drive points, and per won mission 400 × n + 250 per star + a drive bonus; each mission counts once per run, at its best. Campaign and Last Stand have separate leaderboards (mode boards).
issues: 0
---

# Last Convoy — game design document

## Pitch

A 3D rescue-and-escape action game in zombie-overrun Northdale: lead one of four survivors and a
loyal dog through twelve missions, scavenge, free the trapped, hold out during repairs, topple each
district's giant, then drive the convoy through the horde to the town sign.

## Goal

Within a run: win missions one after another and finally mission 12 to get out of Northdale; the
campaign is won only when all 12 missions are won in that one run. Across
runs: free the other survivors, unlock missions and Last Stand, earn stars, buy garage upgrades with
scrap and supplies, and push the best run score (and Last Stand's best wave).

## Core loop

1. Squad screen: pick the survivor and dog, then Campaign or Last Stand.
2. Map: pick any unlocked mission; read the briefing.
3. On foot: follow the objective arrows and minimap, fight (quiet melee or loud guns that fill the horde
   meter), complete the stages while night falls.
4. Board the convoy: the escape drive to the Northdale sign.
5. Summary (stars, scrap, supplies, who joined), a power-card draft, back to the map (garage between
   missions). Repeat until a loss or the campaign is won.

## Controls

- **Keyboard / mouse** (`keyHelp` in `main.ts`): WASD / arrows move, the mouse aims; attack with left
  click, Space, J or Z; dodge Shift, K or X; Q swaps gun / melee; R reloads; E uses; C ability; F dog;
  Esc or P pauses. Drive: ← / → steer, ↑ gas, ↓ brake, Space nitro.
- **Touch:** stick on the left; icon buttons bottom right: ATTACK (crosshair or blade), DODGE, the
  hero's ability, SWAP (round arrow reloads), DOG, and a USE hand when something is in reach. Drive:
  the shared `CarSteering` pad (ARROWS / WHEEL / TILT from the menu's `steeringOption`) with gas, brake
  and nitro.
- **Gamepad:** left stick moves and steers, A / X / RT attack, B / Y dodge, LB swap, RB use, LT dog,
  L3 ability, R3 reload, Start pauses.
- **Combos** (`COMBO`, `FINISH`, `defs.ts:115-132`): three taps → finisher A (×1.9); tap-tap-hold
  (0.35 s) → heavy finisher B (×2.8, breaks boss armour); attack within 0.4 s of a dodge → dash strike C
  (×2.1).

## Rules and mechanics

- **Survivors** (`HERO`, `defs.ts:33`): Matt (140 hp, shotgun + axe, barricade), Sam (100 hp, rifle +
  knife, flare that draws the horde), Shaun (110 hp, SMG + spear, heal pulse), Lis (125 hp, pistol +
  guitar, war cry). The first survivor comes from the platform character (`START_HERO`); the others
  are freed in missions 2, 8 and 11 and join as the AI buddy. The pug joins after mission 6.
- **Weapons:** guns have magazines, reserves, reloads, spread and noise; melee is silent with reach,
  arc and knockback per weapon feel.
- **Zombies** (`ZOMBIE`, `defs.ts:162`): basic shamblers that grab, runners, crawlers hidden under
  cars until the dog barks, long-arm pullers, chubby brutes that burst. Population cap 34 (24 on
  Easy). Night falls over 190–260 s and raises spawns and their range; the horde meter (filled by gun
  noise) calls a horde when full.
- **Bosses** (`BOSS`): Butcher (mission 3), Hulk (6), Grease (9), Titan (12): charges, slam rings and
  roars, armour broken by heavy finishers.
- **Missions** (`MISSIONS`, `defs.ts:218-235`): stage lists of collect (fuel, parts, keys, batteries),
  rescue (a hero or civilians to escort), clear, hold (repair 40 s, pump 30 s, radio 40 s), boss, and
  return to the convoy; one side goal each (chests, quiet, melee kills, unhurt, fast).
- **The drive** (`drive.ts`): `cells × 8 m` of road (60 → 110 cells) with zombies to run over,
  barricades and pickups (nitro, repair, scrap); armour 100 / 130 / 90 per vehicle (×1.5 plated).
- **Power cards** (`CARDS`, `powers.ts:58`): about 30 cards in four rarities (common to legendary, some
  hero-only, e.g. Second Wind revives once) drafted after each won mission (every 2 waves in Last
  Stand); they last for the run.
- **Garage** (`UPGRADE`, `powers.ts:28`): 10 tracks × 3 ranks (guns, melee, pouch, vest, dog, convoy
  and each hero's ability) paid in scrap and supplies, saved across runs (`meta.ts`).
- **Run depth:** each won mission in a run adds 2 % zombies and 2.5 % ramp, up to 8 missions
  (`sim.ts:298`, `sim.ts:376`).
- **Last Stand** (`STAND`, `defs.ts:240`): opens after mission 2; the convoy (900 hp) parked in Main
  Street's square, waves of `7 + 3.2 × w` zombies with a boss every 5 waves and 7 s breathers.

## How a round ends

A round is a **run**: one GHA_END when it ends, however many missions it contains.

- **Win:** the summary of mission 12 is closed after every mission 1–12 was won in this run
  (`campaignWon(run.missions, 12)`, `PlayScene.ts:894`, `runscore.ts`; a won mission enters
  `run.missions` through `bankMission()` at `PlayScene.ts:872`) → `endGame({ win: true, title:
  t('winCampaign'), delay: 200 })` at `games/last-convoy/PlayScene.ts:898`. Title **YOU GOT OUT OF
  NORTHDALE!** / **NORTHDALE'DEN ÇIKTINIZ!**. Reachable by winning all 12 missions in order in one run
  (they unlock one by one).
- **Banked (final mission only):** the summary of mission 12 is closed when the run did not win every
  other mission (e.g. a fresh run that went straight to the unlocked mission 12) → `endGame({ banked:
  true, title: t('finalDone'), delay: 200 })` at `PlayScene.ts:898`. Title **FINAL MISSION CLEARED!** /
  **SON GÖREV TAMAMLANDI!**; that summary says **Win all 12 missions in one run for the victory** /
  **Zafer için 12 görevin hepsini aynı oyunda kazan** (`screens.ts:803`). The run keeps its score,
  GHA_END sends `won: false` and no continue is offered.
- **Loss on foot** (`sim` event `lose`, `endGame` at `games/last-convoy/PlayScene.ts:1169`, no `win`):
  the survivor dies (`sim.ts:1156`, **YOU FELL** / **DÜŞTÜN**), a following survivor dies
  (`sim.ts:1426`, **A SURVIVOR WAS LOST** / **BİRİNİ KAYBETTİN**), the truck is destroyed during a hold
  (`sim.ts:1165`, **THE TRUCK FELL** / **KAMYON DÜŞTÜ**), or in Last Stand any of these
  (**STAND OVER** / **SAVUNMA BİTTİ**; Last Stand banks its scrap and best wave first).
- **Loss on the drive:** convoy armour reaches 0 (`drive.ts:372`) → `endGame({ title:
  t('loseDrive'), delay: 1500 })` at `games/last-convoy/PlayScene.ts:1196`, **CONVOY WRECKED** /
  **KONVOY HURDA**.
- **Continue:** `ads: { continue, canContinue }` (`main.ts`): once per run a lost mission (on foot or on
  the drive) may go on after a rewarded ad (`revive()`, `PlayScene.ts:939`). The Second Wind card and
  the medic card's self-revive can also save the survivor once per mission (`sim.ts:1150-1151`).
- **Other:** Retry / Menu from the pause overlay, or simply leaving from the map, abandon the run
  without GHA_END.

## Progression and difficulty

Missions 1–12 rise in starting zombies (14 → 28), trickle speed, mix (runners, arms, brutes), drive
length and road density, and bring a boss every third mission. Within a run, depth adds up to 16 %
more zombies. Across runs: survivors, the pug, mission unlocks, stars and garage ranks persist. The
menu has Easy / Normal (`difficulty: true`, `TUNING`, `defs.ts:296`): Easy halves zombie damage, slows
and weakens them, lowers counts and noise, gives more health and ammo, softer crashes and a stronger
Last Stand truck; Easy runs stay off the best and the leaderboard.

## Scoring and records

`run.score` (`sim.ts`): zombie kills (10–45, bosses 1500–4200), each stage done +300, each item +200,
each freed survivor +500, a barricade gate +400, Last Stand waves +100 × wave; per won mission the
drive's points, the drive bonus (`600 + 500 × armour share`, `drive.ts:388`), `400 × mission number`
and 250 per star (complete, side goal, armour ≥ 60 %).

**Each mission counts once per campaign run** (`runscore.ts`): the map offers every unlocked mission,
so a mission already won in the run can be played again, but the run keeps each mission's best points
(`RunState.missions`) and a replay adds only what beats that best. The mission's points are measured
from the run score when it started (`missionBase`, `PlayScene.ts:703`); when the drive is won,
`bankMission()` keeps the best and the difference (`PlayScene.ts:872`). The HUD and a loss count the
same way (`counted()`, `PlayScene.ts:933-936`, used at `:331`, `:840`, `:1168`, `:1195`), so a lost replay
adds only what beats the mission's best as well. With 12 missions the campaign run's score is bounded
by their best results (kills within a mission still grow with the time spent in it). Last Stand is
endless and scores as before. The run total is the GHA_END score and the best; higher is better.

**Two leaderboards** (mode boards, protocol 2.9; `game.json` `platform.boards`): **Campaign** /
**Kampanya** (`campaign`, the default board, which keeps the game's earlier leaderboard) and
**Last Stand** / **Son Savunma** (`laststand`). `PlayScene.endGame()` (`PlayScene.ts:133`) gives every
run its mode's board: a Last Stand run ends with `board: 'laststand'`, which GHA_END carries; campaign
runs (a single mission replayed from the map included) go to the default board and send no board.
Each board keeps its own local best (`best:last-convoy~laststand` beside `best:last-convoy`); the
menu shows the campaign's.

## Modes

Solo only (the squadmate and the dog are AI). Campaign (12 missions) or Last Stand (endless waves),
chosen on the squad screen after PLAY.

## Content

12 handmade mission definitions over four procedurally laid-out districts (`town.ts`): Main Street,
the docks, the gas station, Water Tower Hill; 4 survivors, 2 dogs, 10 weapons, 5 zombie kinds,
4 bosses, about 30 power cards, 10 garage tracks. Quaternius Zombie Apocalypse Kit and Buildings Pack
models.

## Session length

A mission takes 4–7 minutes on foot (night falls in 190–260 s) plus a 30–60 s drive and 1–2 minutes
of summary, draft and map. Typical runs end after 1–3 missions (8–20 min); the whole campaign in one
run is 70–100 minutes.

## Presentation

3D (three.js via `@core/three`) with Quaternius models, a night-falling lighting cycle, fog, decals;
the menu runs a live fight with the autopilot (`bot.ts`). A themed convoy UI (`menu.ts`, `screens.ts`,
Black Ops One logo font). Juice: hit-stop and shake on finishers, damage numbers, run-over splats,
crash banners, horde and night warnings, tutorial on mission 1. Sounds from `oga/junkala-sfx` and
Kenney audio packs. The player's platform character picks the starting survivor.

## Open questions and issues

None found.
