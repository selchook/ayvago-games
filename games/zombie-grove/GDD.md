---
slug: zombie-grove
title: { en: Zombie Grove, tr: Zombi Korusu }
engine: phaser-3d
orientation: adaptive
structure: timed
modes: [solo]
win: Survive the night until dawn (10 min on Normal, 7 on Easy); a run that keeps going into the endless night also counts as won.
ends_when: The hero dies before dawn (loss), the player ends the night at dawn (win), or the hero dies in the endless night after dawn (win).
won_flag: sometimes
levels: one night (10 min Normal / 7 min Easy) plus an optional endless night; meta-progression at the camp
session: 4–11 min (casual autopilot with no camp upgrades lasts about 4 min on Normal; a full night is 10 min; the endless night adds about 7–11 min)
score: 2 per second survived, each zombie's value (swarmer 4 … Rot King 3,000; ×1.5 in the endless night), plus 2,500 + up to 1,000 for health left at dawn.
issues: 2
---

# Zombie Grove — game design document

## Pitch

A 3D horde survivor at night in a forest camp: zombies shamble out of the trees from every side, you
run and hold ATTACK while your weapons aim themselves, level up from XP gems with 1-of-3 cards and
weapon evolutions, and try to see the dawn. Coins from every night buy heroes, weapons and lasting
upgrades at the camp.

## Goal

In one run: survive until dawn (a win), then choose to bank the coins or keep going into an endless,
ever harder night for 50 % more coins and score. Over many runs: earn coins to unlock heroes, weapons
and the fifteen camp upgrades, and beat the best score.

## Core loop

1. Move through the grove; hold ATTACK so the hero's weapons hit the nearest zombie ahead (the Ward
   Shields and the Sprocket robot fight on their own).
2. Kills drop XP gems (and coins, power-ups, mini-boss chests); walk over them.
3. Each level banks a 1-of-3 card offer; open it when it suits (the fight runs on in slow motion).
4. Survive horde rushes and bosses until dawn burns the horde away; bank coins at the camp.

## Controls

- **Touch:** drag anywhere for the move stick; hold the big ATTACK button bottom right (a sword-style
  face showing the first weapon, with cooldown rings); a tap gives one blow per weapon, buffered
  0.3 s. The card-offer button sits above it; hold a card for details.
- **Keyboard** (`keyHelp`, `games/zombie-grove/main.ts:151`): W A S D or arrows move; hold J, Space or
  Enter to attack; E opens the cards, 1–3 pick, R rerolls, B banishes; Esc pauses. C opens the camp
  from the menu. The keys show on desktop (`showKeyHelp`).
- Auto-aim: the nearest zombie in a 130° cone ahead, one outside the cone only when 1.8× nearer;
  a reticle marks the target.

## Rules and mechanics

- **Night** (`TUNING`, `games/zombie-grove/defs.ts:36`): Normal 600 s, cap of zombies 30 → 300, spawn
  rate 1.1 → 13 per s, zombie health +18 %/min, hero health 110, horde rushes every 70 s; mini-bosses
  at 150, 300 and 450 s (Bog Brute, Goo Mother, Fallen Knight) and the Rot King at 525 s. Easy: 420 s,
  cap 24 → 170, rate 0.9 → 5.5, zombies at 86 % speed, 80 % health, 60 % damage, hero 140 health,
  bosses at 55 % health, minis at 140 / 260 / 340 s, King at 375 s, half the coins.
- **Arena:** a seeded grove of ±46 units (hero stays within ±41) with rock ridges and a wall of trees;
  zombies spawn 15.5–19 units away, just outside the view, and path round obstacles on a flow field.
- **Zombies** (`defs.ts:85`–`94`), health / speed / bite / score: shambler 10 / 1.3 / 6 / 10, runner
  (from 70 s) 7 / 2.75 / 5 / 12, swarm (from 120 s) 3 / 2.15 / 3 / 4, spitter (from 150 s, lobs goo from
  6.5 units) 16 / 1.1 / 4 / 25, bloater (from 210 s, explodes) 14 / 1.75 / 4 / 20, hulk (from 240 s)
  95 / 0.95 / 14 / 50; bosses Bog Brute 1,100 (500 points), Goo Mother 1,300 (500), Fallen Knight
  2,100 (600), Rot King 9,500 (3,000), health × the boss factor (0.86 Normal).
- **Weapons** (8, five levels each, max 6 carried): Camp Blade (three-hit combo), Pinewood Bow,
  Ashwood Spear, Scrap Blaster, Ward Shields (orbit, automatic), Torch Toss, Sprocket the robot
  (companion, automatic), Tower Shield (stunning shove). At level 5 with its paired trinket each
  evolves: Moonsplitter (Ember Charm), Thornstorm (Four-Leaf Clover), Thunder Pike (Whetstone), Ember
  Repeater (Trail Boots), Bulwark Ring (Leather Vest), Wildfire (Hearty Stew), Scrap Sentinel
  (Lodestone), Sanctuary Wall (Herbal Tea) (`EVOLVES_WITH`, `defs.ts:141`).
- **Trinkets** (8, max 6): Trail Boots, Hearty Stew, Herbal Tea, Lodestone, Leather Vest, Whetstone,
  Ember Charm, Four-Leaf Clover.
- **Cards** (`cards.ts`): a new weapon, a level for an owned one, a trinket, or a gold evolution card;
  rarity per card: rare (2 levels) and epic (3 levels) odds `0.2 + 0.1 × luck` and
  `0.035 + 0.05 × luck`; heal and gold cards fill in when nothing else is left. Reroll and banish
  charges come from camp upgrades.
- **Power-ups** (`POWER_DROP`, `defs.ts:313`): a kill drops one at 0.65 % (a hulk 12 %), at most one per
  9 s and at least one per 50 s: Heal Stew, Gem Vacuum, Nuke Flare, Freeze Bell, Rage Tonic, Speed Boots.
  Mini-bosses drop a gold chest with 1–3 free upgrades (an evolution first when one is ready).
- **Death:** at 0 health the run ends, unless the Second Wind upgrade revives the hero once at half
  health with a blast (`hurt`, `sim.ts:889`–`905`).
- **Dawn** (`startDawn`, `dawn`, `sim.ts:1602`–`1630`): at the night's end the sun burns the horde away
  from the edges inward, gems fly home, then the night is won and a choice appears: KEEP GOING or END
  THE NIGHT.
- **Endless night** (`ENDLESS`, `defs.ts:320`): every minute the horde cap grows 15 % (up to 1.9×), the
  spawn rate 25 %, zombie health ×1.24 and bites ×1.09 compounding, speed +3 % (up to +35 %); the four
  bosses return one after another every 75 s; kills score ×1.5, coins ×1.5 and 12 bonus coins a minute.

## How a round ends

All endings go through `finish()` (`games/zombie-grove/PlayScene.ts:1006`), which shows the night's
summary and then calls
`this.endGame({ win: won, title: endless ? t('endlessOver') : won ? t('survived') : t('runOver'), delay: 0 })`
at `PlayScene.ts:1009`:

- **Win, dawn:** the night timer reaches 600 s (420 on Easy), the dawn plays, and the player picks END
  THE NIGHT (the choice waits with no time limit, `sim.hold`, `PlayScene.ts:168`): `win: true`, "YOU SURVIVED!" / "GECEYİ ATLATTIN!".
- **Win, endless night:** after KEEP GOING the run continues until the hero dies; `sim.won` stays true,
  so the result is `win: true` with "The endless night is over".
- **Loss:** the hero dies before dawn (`phase = 'dead'`, `sim.ts:909`; over 2.4 s later): `win: false`,
  "Night over" / "Gece bitti" (the summary card says YOU FELL and who did it).
- Reachability: the casual autopilot on Normal survives about 4:10 with no camp upgrades and wins 53 %
  of nights with the full camp; the good autopilot wins 46 % with no camp (balance in `docs/GAMES.md`,
  1.2 entry).
- **Ads:** no `ads` block in `games/zombie-grove/main.ts`, so no continue and no 2× reward.

## Progression and difficulty

- **Within a night:** the cap, spawn rate and zombie health rise with time; new kinds join at their
  minute; horde rushes ring the hero; mini-bosses and the King arrive on schedule. The hero grows
  through cards, evolutions, chests and power-ups.
- **Across nights (the camp, core storage via `meta.ts`):** coins = pickups + `kills / 30 + seconds / 20
  + 8 per boss + 40 for a won night + 12 per endless minute`, × difficulty, Greed, the Curse and the
  hero (`runBonus`, `meta.ts:207`). They buy:
  - fifteen upgrades (`UPGRADES`, `meta.ts:20`): Might, Vitality, Thick Hide, Swiftness, Keen Eye, Wide
    Reach, Quick Hands, Camp Lore, Lodestone, Greed, Reroll, Banish, Drill (weapon starts at level 2),
    Second Wind (one revive) and the free, opt-in Blood Moon Curse (0–3: more and tougher zombies,
    +25 % coins per step);
  - five locked weapons (Blaster 120, Wards 160, Torch 220, Shield 260, Robot 320; the blade, bow and
    spear are always in the drafts);
  - heroes: Survivor (the platform character, Camp Blade), Ranger 220, Worker 260, Soldier 300, Knight
    380, Scout 450 (or last 5 minutes), Medic 600 (or reach level 20 in a night), Mech 900 (or see a
    dawn), each with its own start weapon and twist (`HEROES`, `defs.ts:289`).
- The menu offers Easy / Normal; the hero is chosen at the camp only.

## Scoring and records

- +2 per second of night survived (`sim.ts:523`); each kill adds the zombie's score (×1.5 in the endless
  night, `sim.ts:950`); dawn adds 2,500 + 1,000 × the health fraction left (`sim.ts:1606`).
- The scene mirrors `sim.score` (`PlayScene.ts:744`); it goes to GHA_END; higher is better. Easy runs
  stay off the leaderboard. Coins are separate and only feed the camp.

## Modes

Solo only, Easy or Normal; the Blood Moon Curse is an optional harder setting bought at the camp.

## Content

One seeded grove with a fixed camp (tents, watchtowers, a rope bridge, fences, a campfire); 6 zombie
kinds, 3 mini-bosses, the Rot King; 8 weapons with 8 evolutions, 8 trinkets, 6 power-ups, 8 heroes,
15 upgrades. Rules in `sim.ts` (pure, seeded), autopilot in `bot.ts`, balance runs in `balance.ts`.

## Session length

A full night is 10 minutes on Normal (7 on Easy). New players without camp upgrades typically fall
around 4 minutes (the casual autopilot averages 4:10); a won night is 10 minutes plus the dawn, and the
endless night adds about 7–11 minutes for a strong build.

## Presentation

3D (`@core/three`), adaptive (landscape on desktops and tablets, portrait on phones). Kenney Mini Forest
and Mini Characters 2.0: the hero as a rigged Mini Character with layered clips (the Survivor is the
player's platform character), zombies as tinted, instanced, pose-sampled body parts (56–65 draw calls
with 250–330 zombies), health bars on hurt zombies, rim lights and auras on hulks and bosses. Juice:
sword trails, shock rings, hit-stop, camera nudges, dissolves with ember edges, burning dawn, coins and
chests with a slot-machine reveal. Themed menu, camp, chest, pause and result screens (Rubik Wet Paint,
mossy boards, a bramble frame). Sounds from `oga/junkala-sfx` and Kenney `sfx-impact`, `sfx-foley` and
`sfx-casino`.

## Open questions and issues

1. **A first win needs camp progress.** With no upgrades the casual autopilot lasts about 4:10 of the
   600 s Normal night (`TUNING.normal`, `games/zombie-grove/defs.ts:43`; `docs/GAMES.md` 1.2 balance),
   and even the good autopilot wins under half of its nights. For a new player the dawn is a long-term
   goal reached through the camp rather than within a run.
2. **The result title of a lost night is mild.** A death before dawn shows "Night over" / "Gece bitti"
   (`t('runOver')`, `PlayScene.ts:1009`), the same tone as a finished night, while the summary card just
   before says YOU FELL (`t('youFell')`, `PlayScene.ts:967`); a designer may want the two to agree.
