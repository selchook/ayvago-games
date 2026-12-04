---
slug: neon-ronin
title: { en: Neon Ronin, tr: Neon Samuray }
engine: phaser-3d
orientation: adaptive
structure: campaign
modes: [solo]
win: Beat the Overlord, the 16th level's boss, or bank a run with MAP on any results screen.
ends_when: The run's last life is lost (loss), the player banks the run from a results screen (win) or the final boss falls (win).
won_flag: sometimes
levels: 16 hand-made levels in 4 districts (3 levels and a boss each)
session: 10–20 min for a run of 3–6 levels (levels have par times of 60–150 s); 40+ min for the whole campaign
score: Robots × combo multiplier, gears 10, data chips 500, bosses 5,000, per level 1,000 clear + 1,000 no-hit + 25 per second under par.
issues: 1
---

# Neon Ronin — game design document

## Pitch

A side-on 3D action platformer across the floating neon rooftops of a rain-soaked cyber city:
run, double jump, wall-jump and roll through bolts, chain eleven katana moves, fire a blaster that
overheats, and cut through robots, turrets and four giant mech bosses.

## Goal

In one round (a run): clear level after level on a shared pool of lives, earning implants and gears,
until the city's last boss falls, the lives run out or you bank the run. Over many rounds: unlock
all 16 levels, earn every level's three stars, buy all cyberware, and raise the best run score.

## Core loop

1. District map: pick an unlocked level, read its brief, optionally visit the ripperdoc (shop).
2. Play the level: platforming, combat, find the three data chips, hit the first checkpoint
   (banks an implant pick), reach the exit beacon.
3. Results: stars, score, time; PICK the banked implant (or LATER), then NEXT, RETRY or MAP.
4. Ripperdoc between levels: spend gears on cyberware ranks; the next brief.
5. Each fourth level is a boss arena; beating it gives a district card, a fresh implant and +1 life.

## Controls

- **Touch:** the house floating stick on the left half runs (its direction shapes some blows:
  up for the launcher, down to dive or drop through ledges); four `TouchFace` buttons on the right:
  JUMP, SLASH, SHOOT and ROLL with house icons (`hud.ts`). A pulsing "+1 implant" HUD chip opens the
  pause with the draft.
- **Keyboard:** A/D or ←/→ run; W, Space or ↑ jump; J or Z slash; K or X shoot; L, C or Shift roll;
  S/↓ down (drop, dive, ground slam); P or Esc pause; M opens MOVES (menu and pause). Desktop shows
  the keys at the start of play (`showKeyHelp`) and in the pause strip (`keyHelp` in `main.ts`).
- **Gamepad:** house mapping onto the same keys.
- The menu has a MOVES button (every blade move and how it unlocks) and the Easy / Normal toggle.

## Rules and mechanics

- **Simulation:** a pure 60 Hz simulation in 1 m grid cells (`sim.ts`), drawn in 3D (`view.ts`).
  Hero: run 7.4 m/s, jump 15.6, air jump 13.4, coyote 0.1 s, wall slide and wall jump, roll 0.42 s
  with 0.36 s of i-frames, 1.1 s of i-frames after a hit (`defs.ts:37-48`).
- **Health and lives** (`defs.ts:31-34`): Normal 3 lives and 4 HP, Easy 5 lives and 6 HP (foes
  weaker, slower bolts, longer tells, par +15 s). Armour ranks and the Nano Weave card add HP,
  Glass Cannon removes one; hearts found in levels add max HP for the run. A pit fall costs 1 HP
  and puts you back on the last safe ground. Losing all HP costs a life and respawns at the last
  checkpoint (`sim.ts:1262-1273`).
- **Blade moves** (`defs.ts:57-82`, `powers.ts:93-110`): Neon Cut (tap ×3), Cyclone (attack while
  sprinting), Ronin Lunge (attack after a roll), Sky Rend air string, Falcon Dive from the start;
  Rising Dragon launcher (unlocked by clearing 1-3), charged Cleave (1-4 boss), Iaido Flash (2-2),
  Ground Slam (2-4 boss), wall jump (1-2); Mirror Cut (reflect bolts) from Katana rank 1, Blade &
  Bolt finisher from Blaster rank 1.
- **Blaster:** 0.65 damage per bolt, +17 heat per shot, overheat locks it for 1.7 s (`defs.ts:116`).
- **Foes** (`defs.ts:122-133`): walker, gunner, drone, gun drone, armoured brute, gun turret,
  cannon, double turret, teleporter, boss. Foe health, tells, cooldowns and bolt speed ramp by
  district (`defs.ts:166-172`).
- **Bosses:** a mech with three phases at 66% and 33% health, faster each phase and district,
  that vents (takes 1.5× damage) after its attacks (`sim.ts:1819-1883`). Boss HP 60 / 85 / 100 / 115
  by district (`defs.ts:136`).
- **Hazards:** live cables, steam vents, laser gates on on/warn/off cycles, falling ledges,
  levers that open doors and lower bridges, explosive tanks, lootboxes.
- **Cyberware** (`powers.ts:18-25`): six tracks (Katana, Blaster, Boots, Armour, Gear Magnet,
  Heat Sink), three ranks each, 40–380 gears per rank, kept forever. Ranks change behaviour (dash
  finisher, neon wave, twin and piercing bolts, air dash, shield ...).
- **Implants** (`powers.ts:41-87`): 25 cards, common to legendary (weights 56 / 28 / 12 / 4). A
  level's first checkpoint banks one pick (one of three, one reroll), taken on the results screen
  or from the pause; a boss gives another. They last for the district: after a boss the set
  restarts with the boss's card (`PlayScene.ts:513-516`).

## How a round ends

A round is one run (Play scene) from the map through as many levels as the player clears.

- **Loss:** the hero dies with no lives left (`sim.ts:1265-1268` emits `gameOver`):
  `endGame({ title: t('flatlined'), delay: 900 })` at `games/neon-ronin/PlayScene.ts:683`. `win = false`,
  title "FLATLINED" / "SİSTEM ÇÖKTÜ". PLAY AGAIN reopens the brief of the level that was lost with a
  fresh run.
- **Win, banked:** MAP on any results screen: `endGame({ win: true, title: t('runBanked'), delay: 200 })`
  at `games/neon-ronin/PlayScene.ts:499`. Title "RUN BANKED" / "KOŞU KAYDEDİLDİ". Reachable after the
  first cleared level.
- **Win, campaign:** NEXT after the last boss (level 4-4, the Overlord):
  `endGame({ win: true, title: t('cityFree'), delay: 200 })` at `games/neon-ronin/PlayScene.ts:512`.
  Title "CITY LIBERATED" / "ŞEHİR KURTARILDI". Reachable: all 16 levels are hand-made and checked by
  the autopilot balance script (`balance.ts`); a single run must get there from its start level.
- **Other:** quitting from the pause menu returns to the menu without a result screen (the level's
  gears are banked on shutdown, `PlayScene.ts:180`).

Rewarded ads: `ads: { continue }` is on (`main.ts:167`): a lost run may go on once from its last
checkpoint with one life (`PlayScene.ts:543-552`, `sim.ts:1290-1295`). No 2× offer.

## Progression and difficulty

- Within a run: districts ramp foe health (×1 to ×1.6), tells (×1 to ×0.82), attack cooldowns and
  bolt speed; later levels add brutes, turrets, teleporters and lasers; par times rise from 60 to
  150 s. Lives carry from level to level; a boss gives +1 (cap: base lives + 2).
- Across runs (`meta.ts`): unlocked levels, stars, best times and scores per level, gears,
  cyberware ranks, unlocked abilities and the moves already used are saved locally. A run can start
  at any unlocked level.
- Menu: Easy / Normal. Easy runs are practice (off the leaderboards, no local best).

## Scoring and records

- Robot kills: the foe's value (100–450, halved for spawned foes) × combo multiplier
  `1 + 0.25 × min(4, floor(combo / 5))` (×2 at 20 hits; the chain breaks after 2.5 s without a hit).
- Gears 10 each, data chips 500, a boss 5,000 (`defs.ts:139`).
- Level clear: 1,000, + 1,000 with no hits, + 25 per second under par (`sim.ts:2102-2105`).
- The run score sums each level's best total within the run (a RETRY only adds the improvement,
  `PlayScene.ts:462-466`). That total is sent to ayvago.com; higher is better.
- Stars per level (finish, all three chips or no hits on a boss, par time) are local only.

## Modes

Solo only, Easy or Normal. The menu backdrop runs the autopilot (`bot.ts`) on level 1-2.

## Content

16 hand-made levels built from ASCII segments in `levels.ts` (4 districts: Neon Docks, Circuit
Market, Smog Stacks, Zenith Spire; bosses MK-1 Warden, MK-2 Enforcer, MK-3 Ravager, Overlord),
3 data chips per normal level, tutorial prompts in district 1 and when new hazards appear. 25 implant
cards, 6 cyberware tracks, 11 blade moves. All text TR and EN in `strings.ts`.

## Session length

A level takes 1–2.5 min (par 60–150 s), plus brief, results and shop screens. A typical player
plays a run of 3–6 levels, 10–20 minutes, before losing it or banking. The whole campaign is
40 minutes or more.

## Presentation

3D through `@core/three`: the Quaternius Cyberpunk Game Kit (hero, robots, props) on floating
rooftops, rain particles, neon signs, a damage vignette, finisher name callouts, damage numbers and
pre-baked labels. The game's own neon menu theme (`menu.ts`) with a live rooftop behind it.
Junkala and Kenney sounds for every blade move, music tracks per level type and a boss track.
The hero is the kit's own character, not the player's platform character.

## Open questions and issues

1. MAP on any results screen ends the round with `win: true` and "RUN BANKED"
   (`PlayScene.ts:495-500`), even after the first level of the campaign. GHA_END then reports a won
   run, and the result screen and jingle celebrate it like the city's liberation. A designer may
   want banking to report `win: false` (or only count as a win after a district), so the platform's
   win flag means the same as "CITY LIBERATED".
