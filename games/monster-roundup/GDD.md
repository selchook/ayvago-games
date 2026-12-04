---
slug: monster-roundup
title: { en: Monster Roundup, tr: Kaçak Canavarlar }
engine: phaser-3d
orientation: adaptive
structure: campaign
modes: [solo]
win: Clear level 20 (the Big Alien boss) — or end the run on the map, which also counts as a win.
ends_when: The mech's hull hearts run out in a level, the player presses END RUN on the map, or level 20 is cleared.
won_flag: sometimes
levels: 20 handcrafted levels in 4 sectors of 5 (a three-phase boss ends each sector)
session: 10–20 min a sitting (a level takes 1.5–4 min against a par of 75–240 s; the full campaign about 1 h)
score: Captures × combo (up to ×4), snacks, crates and bosses in a level, plus par, unharmed, star, clear and sector bonuses, summed over the run.
issues: 3
---

# Monster Roundup — game design document

## Pitch

Cute monsters have broken out of a space station's containment lab. Pick one of four mechs, stun the
monsters dizzy, tow them on a tractor beam and bank them in a pod's glowing ring, room by room and boss
by boss. Catching, not killing.

## Goal

In a level: bank the quota to open the exit lift (or bank every monster to end the level at once)
before the hull hearts run out. In a run: clear levels from the map for a summed score; the campaign
ends with level 20. Across runs: unlock all levels, three stars each, hangar upgrades, mech paints.

## Core loop

1. Mech select in the bay (every run), then the station map: pick an unlocked level.
2. Intro swoop (2.3 s) down to the mech.
3. Stun (tap for quick shots, hold to charge) until a monster is dizzy; TOW it; walk into a pod's ring to
   bank it; chain captures within 6 s for a combo.
4. Quota reached → exit lift opens; all banked → level ends 1.4 s later.
5. Summary card (stars, bonuses, credits) → hangar → map.

## Controls

- **Keyboard:** WASD / arrows walk, Shift (or L) sprints on an energy bar, Space (J, Z) stuns (hold to
  charge), E (X, K) tows / drops, Q (C) uses the power, Esc pauses (`games/monster-roundup/main.ts:135-142`,
  `PlayScene.ts:1-11`). Key caps show once in play.
- **Touch:** the core floating stick on the left; STUN, TOW / DROP, POWER and a held DASH on the right
  (`hud.ts` `TouchPad`).
- **Gamepad:** house mapping (stick walks, A stuns, others per the core table).

## Rules and mechanics

From `games/monster-roundup/sim.ts` (60 Hz) and `defs.ts`:

- **Mech:** walks 4.4 m/s, sprints 7.8 m/s on 100 energy (drain 30/s, refill 24/s after 0.6 s). Tractor
  grab reach 4.6 m; each towed monster slows the mech 10 %. After a hit: 1.1 s of safety and knock-back.
- **Mechs** (`defs.ts:266-271`): Mike (twin blaster, 0.17 s between shots, more energy), Leela (charge
  beam that pierces a line, 16 m reach, faster, tows lighter), Stan (three-pellet spread, charged stun
  pulse 5 m round him, 30 % longer dizzy), George (plasma lobber with splash, charged shell, +2 hearts,
  tows one more, slower).
- **Hull:** 5 hearts on Normal, 7 on Easy per level (+ upgrades, + George). Bites, punches, spikes,
  orbs, boss attacks, lasers and turrets cost hearts (`sim.ts:994-1014`); at 0 the mech is down.
- **Monsters** (`defs.ts:113-124`): frog (hopper, 100 pts), bunny (leaper, quick bolts glance off in the
  air, 150), monkroose and dino (runners, 120 / 140; dino bites), birb (caller, spooks the room, 120),
  fish (splits into two small ones, 90), ninja (blinks away when hit, 160), cactoro (spiky, 170), yeti and
  orc (brutes that punch after a red-ring wind-up), alien (lobs orbs), mushroom king (spore clouds slow
  the mech). Each takes 2–3 daze points; dizzy for 7 s (10 on Easy), the clock runs at 35 % while towed.
  Loose monsters eat snacks and evolve: 1.3× bigger, tougher, worth more, and they attack.
- **Station:** doors, locked doors and their terminal, laser gates (2.2 s on / 1.7 s off), sweeping
  turrets (46°/s), conveyors, ice, vents, teleporters, crates and chests with powers, snacks.
- **Powers:** Freeze Field (9.5 m, instant), Shield (8 s), Triple Shot (10 s), Magnet (10 s), Decoy Snack
  (7 s).
- **Bosses** (`defs.ts:169-174`): Mushroom King (L5), Cactoro (L10), Yeti (L15), Big Alien (L20); three
  phases, each a stun bar (16–30 points) to empty; attacks are drawn on the floor before they land
  (slam, leap, spike volley and ring, charge, lob, summon, blink, beam). After the third bar the boss is
  dizzy 15 s and must be towed (at 62 % speed) into its field.
- **Level end** (`sim.ts:678,1613,1618-1636`): the exit lift opens at the level's quota and ends the
  level when the mech steps in; banking every monster ends it automatically.

## How a round ends

A "round" is a run: mech select, the map, any number of levels, and the end.

- **Loss:** `games/monster-roundup/PlayScene.ts:540` — `endGame({ title: t('loseHull'), delay: 1600 })`
  when the hull reaches 0 (`die()`). Title **MECH DOWN / ROBOT DÜŞTÜ**, `win` false.
- **Win (campaign):** `PlayScene.ts:592` — `endGame({ win: true, title: t('winAll'), delay: 200 })` after
  the summary of level 20. Title **STATION SECURE / İSTASYON GÜVENDE**.
- **Win (end run):** `PlayScene.ts:217` — `endGame({ win: true, title: t('runDone'), delay: 150 })` from
  the map's END RUN button (`screens.ts:459`). Title **RUN OVER / TUR BİTTİ**, `win: true`.
- **Other:** pause menu RETRY / MENU (no result screen).
- **Ads** (`main.ts:145-149`): `continue` once per run, full hearts where the mech fell
  (`PlayScene.ts:600-613`); `double` doubles the run's credits (never the score) when it earned some.

A win is reachable by clearing level 20, or at any time by ending the run on the map.

## Progression and difficulty

- Levels unlock one by one and stay unlocked; sectors: Containment Lab, Hydroponic Gardens, Cryo Deck,
  Reactor Core, each with new families and hazards (hints on first sight). Pars rise from 75 s to 240 s.
- Hangar: six ranked upgrades (Blaster, Beam, Stasis, Hull, Thrusters, Cells; 70–360 credits a rank)
  that change behaviour (piercing / arcing bolts, two or three tows, longer dizzy, a ramming sprint, a
  power at the start). Paints unlock at 6 / 15 / 27 / 42 stars.
- Easy (menu switch, `defs.ts:72-75`): 7 hearts, 10 s dizzy, 0.85× monster speed, 0.6× evolve, slower
  wind-ups and lasers, gentler bosses. Easy runs are practice.

## Scoring and records

Per capture: the monster's points (×2.5 when evolved, ×0.6 for a split half) × combo; captures
within 6 s raise the combo to ×4 (`sim.ts:1604-1609`). Boss 2500 × combo, snack 20, crate 15. On a clear
(`PlayScene.ts:557-562`): 10 per second under par, 400 unharmed, 300 per star (all banked, no damage,
par), 500 clear, 150 × sector index. The run score is the sum over every level played in the run and is
sent in GHA_END; higher is better. Credits (5 / 12 / 80 per capture, 30 + 12 × sector per clear, 15 per
new star) buy upgrades only.

## Modes

Solo only. The menu backdrop runs a level with the autopilot.

## Content

20 handcrafted ASCII levels with monster lists, quotas and pars (`games/monster-roundup/levels.ts`);
`balance.ts` checks every level with every mech on Normal and Easy using the autopilot (`bot.ts`);
`stuck.ts` checks the mech never gets stuck.

## Session length

A level takes 1.5–4 minutes (par 75–240 s); a sitting of 4–8 levels with the hangar is 10–20 minutes;
the whole campaign is roughly an hour.

## Presentation

3D (`@core/three`), modern style with its own menu theme (`LAB_THEME`, Righteous logo font). Quaternius
Ultimate Modular Sci-Fi, Animated Mech Pack and Ultimate Monsters; per-sector palettes; sector and boss
music; confetti, sparks, pod flares, shake, hit stops, pad rumble. Junkala and Kenney sci-fi sounds.
The mechs are the pack's robots, not the player's platform character.

## Open questions and issues

1. **END RUN reports a win.** `PlayScene.ts:217` ends a run stopped on the map with `win: true` and
   "RUN OVER", so a run ended at once with 0 points sends `won: true` to ayvago.com.
2. **Level 20 alone wins.** The map lets a run start at any unlocked level (`screens.ts:468-496`) and
   clearing level 20 always ends with STATION SECURE and `win: true` (`PlayScene.ts:592`), so a returning
   player can win by replaying only the last level.
3. **Run score rewards replaying.** Unlocked levels persist and every level played adds to the run's
   score (`PlayScene.ts:557-562`), so the best scores come from long runs of replayed levels rather than
   from progress; decide whether that is what the leaderboard should measure.
