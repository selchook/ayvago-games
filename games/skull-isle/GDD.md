---
slug: skull-isle
title: { en: Skull Isle, tr: Kurukafa Adası }
engine: phaser-3d
orientation: adaptive
structure: endless
modes: [solo]
win: none
ends_when: The hero's health reaches 0 on an island or in the water with no Second Wind left.
won_flag: never
levels: 5 islands (2 bosses) repeated in ever harder laps, with a sea voyage between each
session: 10–25 min (an island takes 2–3 min and a voyage about 45–60 s; most runs end on islands 3–6)
score: Foe kills (foe score × combo up to ×2 × lap bonus), 5 per gold coin, 300 × island number per island cleared, 2,500 per boss, plus chests, islets and sunk ships.
issues: 2
---

# Skull Isle — game design document

## Pitch

A 3D pirate roguelite in two halves: brawl through island after island of skeleton crews with sword
combos, rolls, a pistol and powder kegs, then take the helm and trade broadsides at sea on the way to
the next island. Beat the Kraken and Captain Bonebeard, then sail the islands again on a tougher lap.

## Goal

In one run: plunder as many islands as possible and beat the bosses before the hero falls. Across
runs: earn doubloons to buy lasting nodes on the Treasure Map and free Captain Barbarossa, and beat
the best score (Normal runs only).

## Core loop

Island: waves of skeletons rise from the sand → fight with combos, rolls out of red telegraphs,
special and kegs → collect gold and power-ups → island plundered → Dock Shop (crew and ship upgrades,
patch-up, repair) → after a boss island, draft one of three boons → pick a route (Calm or Stormy) →
sail: steer, set the sails, fire broadsides, salvage floating loot → dock and land on the next island.

## Controls

- **Touch:** drag on the left half to walk (or steer at sea); round the right thumb the attack (sword),
  dodge, special (star) and keg buttons, drawn with the house touch faces; at sea the attack button
  fires the cannons and a sail lever appears on the right edge.
- **Keyboard:** WASD / arrows move; J or Space attack (holding repeats every 0.17 s,
  `games/skull-isle/PlayScene.ts:327-331`); K or Shift dodge; L special; E throws a keg. At sea A/D or
  ←/→ steer, W/S or ↑/↓ set the sails, J / Space fire, K evade. Esc pauses. The desktop key help shows
  on the first island and under the pause (`keyHelp`, `main.ts:32-39`).
- **Menu:** the hero selector (H cycles) and the Treasure Map (M) sit in a row under the difficulty
  switch (`main.ts:161-175`).

## Rules and mechanics

The game is a pure, seeded 60 Hz simulation (`sim.ts`, `voyage.ts`, `defs.ts`, `upgrades.ts`) drawn by
three.js (`view.ts`, `seaview.ts`) under a Phaser HUD.

- **Heroes** (`defs.ts:88-94`): Anne (100 HP, 1.18× damage, slower swings), Henry (105 HP, +30% gold),
  Mako (90 HP, 1.2× attack speed), Sharky (92 HP, 1.16× speed, 25% faster dodge), Barbarossa (130 HP,
  +25% special charge, 10 s of Ernest the parrot on every island). Barbarossa is freed by beating the
  Kraken once or bought for 40 doubloons (`meta.ts:65-87`).
- **Combat** (`defs.ts:100-145`): base 14 damage, 5% crit. One combo chain: 3 hits (A sword, B punch,
  then a spinning finisher all round); the shop's Combo upgrade lengthens it to 4 and 5 hits. The dodge
  roll has 0.3 s of invulnerability and a 0.85 s cooldown. Hits fill the special meter: one pip fires
  a pistol shot, two pips call a cannon barrage (from the third island, or from the start with the
  Cannon Drill node). Kegs (up to 3) are thrown and explode after a fuse.
- **Telegraphs:** every attack that can hurt the player is shown first on the ground as a red circle,
  lane or cone that fills up (`sim.ts:1-11`); Easy lengthens them by 30%.
- **Combo counter:** hits in a row without being hurt multiply kill scores by `1 + min(combo, 60)/60`
  (`sim.ts:1036`); taking damage resets it.
- **Foes** (`defs.ts:162-174`): skeleton, runner, thrower (skulls), brute (poise, 210 HP), tentacles
  from the water, sharks in the shallows, Kraken arms and head (1,150 HP), Captain Bonebeard (1,150
  HP, his ship's cannons first), hunter sharks for swimmers. Elites (2.5× gold) appear from island 4.
- **Islands** (`defs.ts:197-203`): Sandy Cove (3 waves, sharks), Skeleton Docks (3 waves, tentacles,
  barrels), Kraken Bay (2 waves + the Kraken), Cursed Village (3 waves, brutes, barrels, cannon fire),
  Bone Reef (2 waves + Captain Bonebeard, sharks, tentacles, rising tide pools). After the fifth the
  list repeats; island k plays at level k and lap `floor(k/5)` (`defs.ts:206-207`).
- **Waves** (`sim.ts:380-400`): a threat budget of `(7 + 4.5 × k + 2.5 × wave) × count × (1 + 0.25 × lap)`;
  on-screen cap `5 + 1.2 × k + 1.5 × wave` (3–20). Foe HP `(1 + 0.3k)(1 + 0.35 lap)`, damage
  `(1 + 0.22k)(1 + 0.15 lap)` (`sim.ts:405-412`). A chest after wave 2 and sometimes after others.
- **Power-ups** (`defs.ts:210-214`): rum 8 s, parrot 15 s, shield 12 s / 3 hits, double gold 15 s, fury
  10 s, keg, fish (+25 HP). Brutes and elites drop one 40% of the time, sharks always a fish.
- **Hidden islets:** gulls mark an islet offshore with a treasure chest; the hero swims there (slower,
  no attacks) while hunter sharks circle; a current pushes far swimmers back (`defs.ts:259-260`).
- **Dock Shop** (`upgrades.ts:9-40`): crew upgrades HP (5 levels), damage (5), combo (2), dodge (3),
  charge (3), magnet (3), crit (3); ship upgrades hull (4), cannon (4), sails (3), salvage net (3),
  figurehead (3), strong swimmer (3); a patch-up (40% HP, once) and the shipwright (50% hull, once).
- **Boons** (`upgrades.ts:76-78`): after every boss island, pick 1 of 3 from ten: Vampire Cutlass,
  Thunder Combo, Ironclad, Cursed Gold, Powder Master, Ernest, Rum Runner, Quickdraw, Whirlwind,
  Second Wind (`sim.ts:1999-2025`).
- **Voyages** (`voyage.ts`, `defs.ts:221-258`): a 265-unit (calm) or 300-unit (stormy) sea lane at
  about 6.2 units/s; three sail settings; auto-aimed broadsides from the side facing the nearest foe;
  a quick evade. Rowboats, sloops, Kraken tentacles, sharks and rocks; a ghost ship (640 HP) on stormy
  legs to island 4 and later (`voyage.ts:148`). Sea power-ups: wind, chain shot, mermaid (hull repair),
  fire, spyglass. The hull carries over between legs; boarding the ship restores 35% HP
  (`sim.ts:2041-2049`).
- **Sinking:** a sunk ship costs 25% of the run's gold (10% Easy), the hero swims to the beach among
  sharks and loses 15% of max HP (5% Easy); the ship is salvaged at 40% hull (`sim.ts:2072-2105`).
- **Second Wind:** the boon or the Treasure Map node revives once at 40% HP (`sim.ts:984-989`).
- **First run:** a short training island (`PlayScene.ts:212-213`).

## How a round ends

- **Loss:** the hero's HP reaches 0 with no Second Wind → phase `dead` → after 2.4 s `sim.over`
  (`sim.ts:535`) → the scene banks the doubloons, shows a parchment summary (islands, foes, gold, what
  felled the hero, doubloons earned) and calls `this.endGame({ win: false, title: t('defeated'),
  delay: 0 })` (`games/skull-isle/PlayScene.ts:1281`, from `finish()` at `:616`). Title "DEFEATED" /
  "YENİLDİN".
- **Other:** quitting from the pause menu; doubloons are still banked if at least one island was
  cleared (`PlayScene.ts:259-262`). Sinking at sea does not end the run.
- **Win:** none. The run is endless; `win: true` is never passed. Beating Captain Bonebeard on island 5
  only starts lap 2.
- **Ads:** no `ads` block in `main.ts`: no rewarded continue, no 2× reward.

## Progression and difficulty

- Within a run: every island raises the level (budget, cap, foe HP and damage, elites, shark and
  barrel rates); every lap of five adds +35% foe HP, +15% damage and +25% foes, and raises the
  rewards. The player grows through the shop, boons and power-ups.
- Across runs (`meta.ts`, stored locally): doubloons = gold / 40 + kills / 15 + 3 per island + 8 per
  boss + hidden treasure (halved in Easy, `upgrades.ts:167-171`). The Treasure Map has two trails of
  five nodes (8–26 doubloons each): Hardy, Whetstone, Nimble, Gunpowder, Second Wind; Sea Legs, Lucky
  Coin, Loot Hook, Powder Monkey, Cannon Drill (`upgrades.ts:84-96`).
- **Easy / Normal** (`difficulty: true`, `defs.ts:66-69`): Easy has 25% more HP, 10% slower and 12%
  fewer foes, 30% longer telegraphs, 14% less damage, a 1.7× magnet, 30% sturdier hull, gentler seas
  and sinkings, and half the doubloons.

## Scoring and records

Kill: foe score (50–3,500) × combo multiplier × (1 + 0.5 × lap) (`sim.ts:1047`); gold coin: 5
(`sim.ts:312`); island plundered: `300 × (k + 1) × (1 + 0.5 × lap)` (`sim.ts:590`); boss:
`2500 × (1 + lap)` (`sim.ts:1066`); chests 100 / 400 and sea kills add more. The sim's score is the
round score in GHA_END; higher is better; Easy runs do not set the best.

## Modes

Solo only, Easy / Normal. The menu backdrop is the autopilot (`bot.ts`) raiding Sandy Cove live.

## Content

Five handcrafted island definitions with generated layouts (`island.ts`), two bosses, a ghost ship,
seven crew and six ship upgrades, ten boons, ten Treasure Map nodes, five heroes, a training island.
3D art from the Quaternius Pirate Kit and a few Kenney Pirate Kit models (`kit.ts`).

## Session length

An island of two or three waves takes about 2–3 minutes, a voyage 45–60 s. A new player usually falls
on island 3 (the Kraken) to 6; a stronger, upgraded player reaches the second lap. A run is about
10–25 minutes (the headless `balance.ts` reports run lengths per skill).

## Presentation

3D (three.js through `@core/three`) with an adaptive HUD for landscape and portrait, the game's own
pirate menu theme (wood, rope, parchment, Pirata One logo font). Juice: hit-stop, slow motion on boss
kills and death, damage numbers, shake, flashes, telegraph rings, screen-edge arrows to off-screen
foes. Sounds from `oga/junkala-sfx` and Kenney `sfx-impact`, `sfx-foley`, `sfx-interface`; the owner's
two shanties as menu and sea music. Uses its own five pirates, not the player's platform character.

## Open questions and issues

1. **One combo per hero, against the action-combat rule.** Every hero swings the same single chain
   (A, B, then a spin finisher, lengthened by the Combo upgrade, `defs.ts:137-145`); there is no
   charged (hold) finisher and no dodge-attack, and holding ATTACK just repeats taps
   (`PlayScene.ts:327-331`). The new-game skill §7g asks for three distinct combos per character.
2. **Progression thinner than §7g.** The boon draft has 10 boons with no rarities or reroll
   (`upgrades.ts:77-78`, `sim.ts:2002-2009`), and most Treasure Map nodes and shop levels change numbers
   only (`upgrades.ts:138-165`), where §7g asks for 20+ draft cards and behaviour-changing ranks.
