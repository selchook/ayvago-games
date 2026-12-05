---
slug: crypt-crawler
title: { en: Crypt Crawler, tr: Mahzen Avcısı }
engine: phaser-3d
orientation: adaptive
structure: endless
modes: [solo]
win: none
ends_when: The hero loses the last heart (5 on Normal, 7 on Easy, plus upgrades); one rewarded continue may restore half.
won_flag: never
levels: generated (endless floors of 5–9 rooms, a guardian every third floor)
session: 6–12 min (bot balance: median floor 3–5 on Normal; about 2 min per floor)
score: 200 per floor cleared (stairs taken) plus every gold coin and gem picked up.
issues: 1
---

# Crypt Crawler — game design document

## Pitch

A 3D top-down action dungeon crawler: descend a cursed crypt floor by floor, fight through rooms that
lock behind you, pick blessings at shrines, raid vaults, dash past traps and beat a guardian every
third floor. Banked gold buys lasting camp upgrades for the next run.

## Goal

Go as deep as possible in one run (score = floors cleared and gold). Across runs: bank gold and buy
the five camp upgrades, and push the best score.

## Core loop

1. Camp (from the second run on): spend banked gold on lasting upgrades, ENTER THE CRYPT.
2. Floor banner; walk into a room, the doors slam, fight every wave, the doors open, a reward chest may
   pop up.
3. Explore: smash pots, open chests, find the key for the golden vault, cross the trap room, use the
   shrine (1 of 3 blessings).
4. Clear the exit room (or the guardian) and step on the stairs: FLOOR n CLEARED card with stats, GO
   DEEPER.
5. Repeat until the hearts run out; the run's gold goes to the bank.

## Controls

- **Keyboard / mouse** (`keyHelp` in `main.ts`): WASD / arrows walk; a click or Space / Z / Enter / J
  swings toward the cursor, hold to charge a spin; Shift / X / K / right click dash (invulnerable);
  1–3 pick a blessing; Esc pauses. Hovering highlights chests, doors, pots, the altar and the stairs;
  a click opens a chest in reach.
- **Touch:** floating stick on the left half; ATTACK (sword icon; aims at the nearest enemy; hold to
  charge, a ring fills round it) and DASH buttons on the right.
- **Gamepad:** house mapping.

## Rules and mechanics

All rules are a pure simulation in `sim.ts`; the Play scene draws it and handles screens.

- **Hero:** 5 hearts on Normal, 7 on Easy (`TUNING`, `sim.ts:30`), +1 per Vigor and per Stout Heart.
  Sword 10 damage, 0.36 s cooldown, 1.3 tile range, 62° arc; the charged spin (0.62 s) hits all round
  for ×2; dash cooldown 0.95 s with invulnerability. Each hit costs one heart and gives 1 s of
  invulnerability. Swings knock enemy shots out of the air.
- **Floors** (`generate()`, `sim.ts:538`): `min(9, 5 + floor((n − 1) / 2) (+1 at 40 %))` rooms of 9 × 11
  tiles on a grid, with a start, an exit (or boss room), a shrine, from floor 2 a trap room and (with
  6+ rooms) a key-locked golden vault whose key is in a reward chest of another fight.
- **Fights:** wave budgets `(3 + 1.35 × level) × (1.15 in the exit room)`, a second wave at 45 % from
  level 2.6 and always in the exit room; elite rooms from floor 4. The level is `1 + (floor − 1) × ramp`
  (ramp 1 on Normal, 0.65 on Easy); enemy health grows 14 % per level.
- **Enemies** (`ENEMIES`, `sim.ts:72`): slime (splits from floor 3), skeleton, spearman (floor 2,
  throws), ghost (floor 2, flies), zombie (3), orc (4, charges, stuns itself on walls), vampire (5,
  blinks, orb fans). Every attack is telegraphed by a red floor marker; stunned enemies take +50 %.
- **Guardians** every third floor (`BOSS_EVERY`): Bone King (360 hp), Orc Warlord (560), Vampire Lord
  (640), cycling with +60 % health per cycle; each enrages below half health.
- **Shrine blessings** (10, per run, `UPGRADES`, `sim.ts:232`): Keen Blade (+25 % dmg, 5 levels), Quick
  Hands (+20 % speed, 4), Wind Step (−22 % dash cooldown, 3), Stout Heart (+1 heart, 4), Vampire Blade
  (a heart per 12 / 9 / 6 kills), Orbiting Blade (3), Long Reach (3), Whirlwind (2), Gold Magnet (+15 %
  gold, 2), Iron Guard (blocks a hit, refilled per cleared room, 2).
- **Pickups:** coins and gems (gold), hearts (6 % enemy drop, 8 % pots, 50 % chests on Normal), keys.
- **Traps:** spike plates (up for the last 28 % of their cycle) and sliding saws; dashing passes them.
- **Camp** (`META`, `sim.ts:239`; saved in core storage): Vigor (+1 starting heart; 60 / 150 / 320),
  Master Smith (+10 % damage; 50 / 130 / 280), Treasure Hunter (+15 % gold; 40 / 110 / 240), Light Boots
  (−10 % dash cooldown; 45 / 120), Blessing (a random starting blessing; 180).

## How a round ends

- **Loss:** the last heart is lost (`hurtHero()`, `sim.ts:1727-1731` sets `over`, event `die`) →
  `onDeath()` banks the run's gold and calls `endGame({ delay: 1700, title: t('deathTitle') })` at
  `games/crypt-crawler/PlayScene.ts:1074`. No `win`; the result screen shows **You fell!** /
  **Düştün!**.
- **Continue:** `ads: { continue }` is enabled (`main.ts`): on a lost run, once per run and while the
  platform allows ads, the result screen offers a rewarded continue; `revive()` (`PlayScene.ts:1077`,
  `sim.ts:1736`) gives back half the max hearts (at least 1), 2.5 s of invulnerability, clears
  projectiles and pushes nearby enemies away. No 2× reward.
- **Win:** none. The crypt is endless; guardians cycle and the run only ends in death. `win: true` is
  never passed.
- **Other:** Retry / Menu from the pause overlay abandon the run without GHA_END (and see the issue
  below).

## Progression and difficulty

Within a run: more rooms per floor (5 → 9 by floor 9), bigger wave budgets and +14 % enemy health per
floor, new enemy kinds up to floor 5, spike rooms from floor 3, elites from floor 4, a guardian every
third floor with harder cycles. The hero grows through shrine blessings (one per floor). Across runs:
the camp upgrades (1,935 gold for everything). The menu has Easy / Normal (`difficulty: true`): Easy
gives 7 hearts, a heart back per floor, 70 % enemy health, slower enemies and shots, longer wind-ups,
more heart drops and a 0.65 floor ramp; Easy runs stay off the best and the leaderboard.

Balance (`balance.ts`, headless bot, no camp upgrades, per `docs/GAMES.md`): a good bot reaches a
median floor 5 on Normal and beats the first guardian in 60 % of runs; a casual bot reaches a median
floor 3 and beats it in 43 %; on Easy both reach the floor-15 cap.

## Scoring and records

`score = 200 × floors cleared + gold picked up this run` (`sim.ts:1845`), shown live in the HUD and
sent in GHA_END; higher is better. Gold multipliers (Treasure Hunter, Gold Magnet) raise the score
too, so camp upgrades make later runs score higher.

## Modes

Solo only. Easy / Normal from the menu.

## Content

Procedurally generated floors (`sim.ts`); 8 enemy kinds and 3 guardians; Kenney Mini Dungeon,
Graveyard Kit and Platformer Kit models; two floor palettes (stone, then sandstone deeper down).

## Session length

About 6–12 minutes for a Normal run: a floor of 5–7 rooms takes about 1.5–2.5 minutes, and most
players fall on floor 3–5. Easy runs last much longer.

## Presentation

3D (three.js via `@core/three`) under a tilted top-down camera; the hero is the player's platform
character as a rigged Kenney Mini Character with sword and shield (`hero.ts`). A themed crypt UI
(`theme.ts`, `screens.ts`): iron-banded stone menus, shrine, clear card and camp. Juice: hit-stop,
knockback and white flashes, damage numbers, slash arcs and trails, coins flying to the hero, doors
slamming with dust, camera shake, guardian intro banner, boss bar and music, slow motion on boss
kills, contextual one-time hints. An autopilot run plays behind the menu. Sounds from
`oga/junkala-sfx` and Kenney Impact Sounds.

## Open questions and issues

1. **A quit run's gold is lost.** The run's gold goes to the bank only in `onDeath()`
   (`PlayScene.ts:1066-1072`). Leaving a run with Retry or Menu from the pause overlay (or closing the
   tab) never banks it, although the game tells the player "Your gold goes to the bank". The `runs`
   counter also only rises when the run picked up gold.
