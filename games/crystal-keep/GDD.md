---
slug: crystal-keep
title: { en: Crystal Keep, tr: Kristal Kale }
engine: phaser-3d
orientation: adaptive
structure: campaign
modes: [solo]
win: Clear the last map, Frozen Pass, and press FINISH on its map-clear card; FINISH after an earlier map banks the run (not a win).
ends_when: FINISH after the last map (win), FINISH after an earlier map (banked, won = false), or the keep's lives run out on a map (loss).
won_flag: sometimes
levels: 3 maps of 12, 14 and 15 waves
session: 8–12 min per map; a full three-map run about 30–40 min
score: Kills, wave-clear bonuses, early wave calls and a clear bonus per map, summed over the run.
issues: 2
---

# Crystal Keep — game design document

## Pitch

A 3D tower defence: zombies march down a winding path and UFOs fly over it towards the crystal
keep. Build and upgrade four kinds of towers, pick power cards every few waves, unleash the keep's
powers, and spend Crystal Shards from cleared maps on a permanent Talent board.

## Goal

In one round: clear maps in order (up to three) without the keep falling; clearing the last map wins,
FINISH earlier banks the run's total.
Over many rounds: unlock the later maps (a star on the previous one), earn more stars, Shards and
talents, and beat the best score (Normal only).

## Core loop

1. Map select: choose an unlocked map and the powers to equip (once the Talent board is open).
2. Build towers on grass tiles beside the path, then start the first wave.
3. Upgrade, sell and retarget towers; call later waves early for bonus gold; cast powers.
4. Every third wave and after each boss, pick one of three power cards (the game halts for it).
5. Clear the last wave: stars, Shards, then NEXT MAP or FINISH.

## Controls

- **Touch:** tap a tower card, then tap a grass tile twice to build (a ghost and range ring first);
  tap a tower for its panel (upgrade, sell, target); drag to pan, pinch to zoom; for an aimed power
  tap it, then tap the target twice; a START / CALL NOW wave button and a 1× / 2× speed chip.
- **Mouse:** pick a tower card and click a grass tile; right-click cancels; click towers or the map;
  the wheel zooms.
- **Keyboard:** arrows move a cursor, 1–4 pick a tower and the same key or Enter builds, U upgrade,
  S sell, T target, Q W E R powers, Space next wave, F speed, C card list (`keyHelp`, `main.ts:23-30`).
  Esc pauses.
- **Gamepad:** house mapping (d-pad cursor, A = Enter).

## Rules and mechanics

The rules are the pure simulation `sim.ts`, shared with the autopilot bot (`bot.ts`).

- **Towers** (`sim.ts:39-76`), three tiers each (build cost, then upgrade costs):

  | tower | cost | targets | damage / interval (tier 1 → 3) | notes |
  |---|---|---|---|---|
  | Ballista | 70 / 65 / 120 | ground + air | 13 / 0.9 s → 42 / 0.7 s | pierce, homing bolts |
  | Cannon | 90 / 80 / 145 | ground | 24 / 1.35 s → 72 / 1.15 s | blast (ignores armour), splash 0.85–1.1 |
  | Catapult | 125 / 110 / 175 | ground | 40 / 2.5 s → 115 / 2.1 s | blast, range 3.7–4.6, splash 1.2–1.45 |
  | Turret | 100 / 85 / 150 | ground + air | 6 / 0.24 s → 16 / 0.18 s | pierce, ×1.8 against flyers |

  Selling refunds 70% (Easy 80%). Each tower targets first, strongest or closest.
- **Enemies** (`sim.ts:92-100`): zombie (42 hp), runner (24, fast), brute (150, 55% armour against
  pierce, costs 2 lives), UFO (48, flies), gunship (160, flies, 40% armour, 2 lives), and the bosses
  Giant Zombie (1000) and Mothership (1100, flies, drops UFOs), which cost 10 lives if they reach the
  keep. Hit points scale by `map hpK × (1 + growth × (wave - 1) × ramp)` (half the growth for
  bosses) (`sim.ts:867-870`).
- **Economy:** 230 gold at the start (Easy 300) plus +40 on River Crossing and +90 on Frozen Pass;
  kills pay their reward +4% per wave; a cleared wave pays `15 + 3 × wave` gold. Once a wave has fully
  spawned, the next starts after a 14 s countdown (Easy 18 s); calling it early pays 2 gold per second
  left (`sim.ts:835-851`, `1031-1050`). Waves can overlap.
- **Lives:** 20 (Easy 30, +2 with a talent); a leaking enemy costs its leak value (`sim.ts:1098-1108`).
- **Keep powers** (`sim.ts:372-391`): Meteor (Q, 50 s, aimed, radius 1.3), Frost Nova (W, 60 s, aimed
  freeze for 3 s), Lightning Storm (E, 50 s, 8 jumps), Reinforcements (R, 70 s, two knights that block
  the path). The Meteor is always unlocked; two slots, three with a talent (then cooldowns ×1.3).
- **Power cards** (`cards.ts:20-44`): 23 cards (common 62%, rare 29%, epic 9%; 54/34/12 with Fortune),
  in four groups: tower boosts, economy (Gold Rush, Gold Rain, Salvage, Interest, Cheap Masonry), defence
  (Crystal Shield +5 lives, Regeneration, Frost Aura, Thorns, Weakening Curse) and power upgrades, plus
  epics such as Chain Reaction, Critical Strikes, Meteor Storm and Armour Piercer. They last for the
  current map only; one free reroll per draft (two with a talent).

## How a round ends

- **Win:** FINISH, the only button on the map-clear card of the last map (Frozen Pass), ends the round
  with `win: true` and the title "THE CRYSTAL IS SAFE!" / "KRİSTAL GÜVENDE!"
  (`finishRun()`, `games/crystal-keep/PlayScene.ts:1879`; button at `PlayScene.ts:1852`). A run may start
  on any unlocked map, so a run that starts on Frozen Pass and clears it wins too. Per `docs/GAMES.md`
  the balance bot always clears Green Valley and River Crossing on Normal and loses about four in ten
  Frozen Pass runs.
- **Banked (not a win):** FINISH on the map-clear card of Green Valley or River Crossing
  (`PlayScene.ts:1859`) ends the round through the same line with `banked: true` and the same title: the
  run's total is sent with `won: false`, no continue is offered, the result screen is dressed like a
  win.
- **Loss:** the keep's lives reach zero (`sim.ts:1103-1106`); the keep explodes and the round ends with
  "THE KEEP HAS FALLEN" / "KALE DÜŞTÜ", `win: false` (`games/crystal-keep/PlayScene.ts:1891`). The score
  includes the maps already cleared in the run.
- **Other:** NEXT MAP returns to the map select inside the same round (only the next map can start,
  `PlayScene.ts:317`). Quitting from the pause menu ends without a result.
- **Ads:** `ads: { continue }` is enabled (`main.ts:32`). One rewarded continue: half the lives back,
  ordinary enemies past 60% of the path removed, bosses pushed back to the middle
  (`sim.ts:1311-1324`, `PlayScene.ts:1893-1909`). No score doubling.

## Progression and difficulty

- **Within a map:** waves grow (handwritten lists, `sim.ts:150`, `174`, `200`), enemy hp rises
  15.5–19% per wave, flyers arrive at wave 5 (Valley), bosses appear mid-map (Valley wave 10, River wave 7,
  Pass waves 6 and 11) and in every map's last wave. Easy (`difficulty: true`): 72% hp, 88% speed, 120% rewards, ramp 0.75 (`sim.ts:102-105`).
- **Across maps in a run:** each map has a higher hp multiplier (1.43, 1.52, 1.53) and more waves;
  towers and cards reset per map.
- **Across runs:** stars per map (3 at 85%+ lives, 2 at 50%+, else 1, `sim.ts:1290-1294`) are saved and
  unlock the next map. Crystal Shards per cleared map: `ceil((2 + map index + 2 × stars) × (Easy ½))`
  plus one per star above the old record, +25% with Shard Hunter (`meta.ts:149-152`). The Talent board
  (`meta.ts:25-38`, 73 Shards in all): Treasury I and II (+10 gold each), +2 lives, Shard Hunter;
  Frost Nova, Lightning Storm, a third power slot, Reinforcements; Focus (cooldowns ×0.92), an extra
  reroll, Fortune, four-card drafts. A reset refunds everything.

## Scoring and records

Kills score 10 / 8 / 25 / 15 / 30 / 300 / 400 (zombie, runner, brute, UFO, gunship, giant,
mothership); a cleared wave `50 + 10 × wave`; an early call 5 points per bonus gold; a cleared map
`20 × lives left + 250 × stars` (`sim.ts:941`, `986`, `848`, `1297-1299`). Maps add up in `runBase`
(`PlayScene.ts:1773-1775`). Within a run only the next map can start (`PlayScene.ts:317`), so each map
counts once. The total is sent in GHA_END whether the run is won, banked or lost; Easy runs are not
ranked. Higher is better.

## Modes

Solo only, Easy or Normal.

## Content

Three handmade maps in `sim.ts:132-202`: Green Valley (12 waves, green), River Crossing (14 waves,
autumn, three bridges) and Frozen Pass (15 waves, snow, two spawns that merge). Four towers, seven
enemy kinds, four powers, 23 cards, 12 talents.

## Session length

A map is 12–15 waves; with a 14 s countdown and 20–40 s of spawning and fighting per wave, a map takes
8–12 minutes (less at 2× speed). A full run of three maps is about 30–40 minutes.

## Presentation

3D through `@core/three` under a tilted 3/4 camera, adaptive (portrait and landscape layouts for every
card and panel). Kenney Tower Defense Kit (map tiles, towers stacked by tier, keep, props) and rigged
Mini Characters for ground enemies; a themed menu with a live autopilot battle, themed cards and
screens, UI icons rendered from the models. Lobbed shots, explosions, splash rings, hit flashes, coin
flights, camera shake, wave banners with enemy previews, one hint per new idea. Junkala and Kenney
sounds; the core's `stage1` play track plus select and boss music. No platform character.

## Open questions and issues

1. The Focus talent says "Power cooldowns −10%" (`games/crystal-keep/strings.ts:179`, `377`), but the
   code applies ×0.92, an 8% cut (`games/crystal-keep/meta.ts:132`).
2. The guide calls the third map "Snowy Pass" (`games/crystal-keep/guide.json`, about), while the game
   shows "Frozen Pass" (`games/crystal-keep/strings.ts:230`). `docs/GAMES.md:30` also still describes the
   game as portrait, but `game.json` is adaptive.
