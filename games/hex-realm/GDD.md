---
slug: hex-realm
title: { en: Hex Realm, tr: Altıgen Diyar }
engine: phaser-3d
orientation: adaptive
structure: campaign
modes: [solo]
win: Beat a chapter boss (Grukk the troll, Morvane the mage, Lord Varek); Lord Varek ends the campaign. END THE DAY at the inn banks the journey (not a win).
ends_when: A session (journey) ends when the hero falls (loss), a boss is beaten (win), or the player chooses END THE DAY at the inn (banked, won = false).
won_flag: sometimes
levels: 6 quests on one hand-made 11 x 17 hex map, then the endless rift and New Game+ cycles
session: 6–12 min per journey (one boss chapter); the whole campaign about 20–35 min on Normal
score: The renown this journey earned (the campaign's saved renown grows across journeys; only this session's part is sent): battle XP + half the gold, quests 200–1500, bosses 400 x (1 + cycle), camps 80, rift floors.
issues: 1
---

# Hex Realm — game design document

## Pitch

A 3D action RPG in two layers: walk a hex overworld as the fog lifts, then drop into real-time arena
fights where you chain your class's three combos, roll through red warning zones and use two skills,
on the way from a bandit chief to the dark castle's lord.

## Goal

Over a campaign: finish the six quests and defeat Lord Varek, then push the endless rift and New Game+
cycles. Within a session ("journey"): get as far as possible before falling, beating a boss or
resting. Over many sessions: grow the realm's renown; each session's score is the renown that journey earned.

## Core loop

1. On the map, walk hex to hex (random encounters on wild hexes, skull-flag camps, places with
   dungeons).
2. In the village: rest, buy potions and gear, upgrade at the smithy, take quests, buy ranks at the Hall of Powers.
3. Fight: waves in rooms, combos, dodges, skills, potions; a power stone and power-up drops.
4. Spoils: gold, XP, loot in rarity beams, Sigils; after chapters, camps, rift floors and even levels a
   draft of power cards for the journey.
5. A boss chapter, a fall or END THE DAY closes the journey with a summary and the result screen.

## Controls

- **Touch:** map: tap a hex to walk, drag to look, pinch to zoom. Battle: drag on the left half for
  the stick; on the right ATTACK (sword), ROLL, two skill buttons and POTION; HERO and MAP buttons.
- **Keyboard** (`PlayScene.ts:47-50`, `main.ts:35-42`): map: arrows or WASD walk, Enter enters a
  place, + / − or the wheel zoom, M map, I hero. Battle: WASD or arrows move, J, Space, Z or Enter
  attack (hold for the heavy finisher), K, Shift or X roll, L or 1 and U or 2 skills, E, Q or R potion,
  Esc or P pause. The keys are shown once at the start of the first battle.
- **Gamepad:** the house mapping (stick moves, A attacks, B rolls).

## Rules and mechanics

- **Classes** (`defs.ts:34`, `:125-237`): Warrior (sword and shield, 150 HP), Rogue (twin daggers),
  Ranger (bow), Monk (fists), Cleric (holy staff), Wizard (staff and spells). Each has three
  combos (`defs.ts:37-40`): A, the blade chain (tap ATTACK); B, the heavy chain (tap, tap, hold: a
  charged finisher with armour while it charges, 0.35 s charge); C, the dash strike (ATTACK within
  0.45 s after a roll). Out of combat ATTACK is a single swing (`battle.ts:14-17`). Two skills per
  class (e.g. Shield Bash 7 s / Whirlwind 12 s for the Warrior, Fireball 6 s / Frost Nova 11 s for the
  Wizard). The class is chosen after PLAY on the first run and can be changed at the inn.
- **Dodge** (`defs.ts:256`): 4.4 m in 0.42 s, 0.36 s of i-frames, 0.75 s cooldown. Rolling through a
  blow inside the i-frames is a perfect dodge: a short slow motion and a critical next hit.
- **Foes** (`defs.ts:294-308`): bandit, archer, skeleton, ghoul (lunges), brute (slams), acolyte
  (heals), knight (shield; break it with the heavy finisher or hit from the side), cultist (fire);
  mini-bosses Chief Rask (farm), the Bone Warden (fort), Captain Vale (port); bosses Grukk the Mine
  Troll, Morvane the Dark, Lord Varek with phases. Every blow that can hurt is shown first as a red
  zone that fills up. Foe health scales x(1 + 0.46 per level), damage x(1 + 0.21 per level).
- **Hero growth:** XP to next level `40 + 30L + 6L²`, max level 40; eight talents (vigor, might,
  focus, precision, both skills, fortune, potion); three gear slots (weapon, armour, trinket) in five
  rarities, upgraded +1 to +5 at the smithy; bag of 12; potions heal 40% (3 on Normal, 4 on Easy,
  belts up to 6).
- **Hall of Powers** (the village's "Hall" tab, internal id `shrine`; `powers.ts:1-8`): five tracks per class (two skills, three finishers) with
  three ranks each; rank I adds power, ranks II and III change the move (Whirl pulls foes in, Cleave
  leaves a burning line ...). Paid with gold and Sigils, which are kept.
- **Power cards** (`powers.ts:169-242`): 32 cards (common to legendary, some class-only); three are
  dealt after a won chapter, camp, rift floor or even level, a richer draft after bosses and camps;
  up to 8 held; they are cleared when the journey ends (`campaign.ts:252`).
- **Map** (`hexmap.ts`): 11 x 17 pointy-top hexes, the village Meadowbrook in the south. Random
  encounters (20% per wild hex on Normal, 13% on Easy) with foe levels 1 / 3 / 6 / 10 by region
  (`hexmap.ts:264-269`); six camps of level 2–11 (`hexmap.ts:254-261`).
- **Quests** (`defs.ts:417-424`): Willow Farms (free the farmer from Chief Rask) → the Old Mine (Grukk)
  → Ravenhold Ruins, the fort (the staff, from the Bone Warden) → the wizard's spire (Morvane, sealed until the staff is found);
  the port opens after the farm (+1 potion slot); the Dark Castle needs the mine and the tower.
  Place levels: farm 2, mine 4, fort and port 7, tower 9, castle 13 (`defs.ts:464`).
- **Falling** (`campaign.ts:576-589`): the XP of the fight is kept, 20% of the gold is lost (5% on
  Easy), the hero wakes at the village inn with full health.
- **After victory:** the castle opens the endless rift (random rooms, a boss every fifth floor,
  level 12 + floor, `campaign.ts:530-540`); New Game+ at the inn resets the quests, camps and bosses
  with foes 9 levels higher per cycle (`campaign.ts:644-653`).

## How a round ends

A round is one journey. Every end goes through `summary()` (`PlayScene.ts:1368-1408`), a card with
the renown this journey earned, the level, kills and gold, and then `finishSession()`, which sets the
score to the journey's renown and calls `endGame({ win: this.summaryWin, banked: this.summaryBanked,
title })` at `games/hex-realm/PlayScene.ts:1419`.

- **Win, chapter:** a won fight in which Grukk or Morvane died (`PlayScene.ts:1335`); title
  CHAPTER COMPLETE! (BÖLÜM TAMAM!), `win: true`.
- **Win, campaign:** a won fight in which Lord Varek died; title THE REALM IS SAVED! (DİYAR
  KURTULDU!), `win: true`. The same titles follow the troll, mage and lord on rift boss floors.
- **Banked, rest (not a win):** END THE DAY at the inn (`PlayScene.ts:993`, `summary('restTitle',
  true, undefined, true)`); title JOURNEY SAVED (YOLCULUK KAYDEDİLDİ), `banked: true`: the journey's
  renown is sent with `won: false`, the result screen is dressed like a win (colour, jingle).
- **Loss:** a lost fight (`PlayScene.ts:1325`); title FALLEN IN BATTLE (SAVAŞTA DÜŞTÜN),
  `win: false`.
- **Other:** quitting from the pause menu; progress is saved after every fight anyway.

The campaign win (Lord Varek) is reachable: the headless balance (`balance.ts`) has a casual bot
beat him at about 26 minutes on Normal (all six classes 22–34 min) and 18 minutes on Easy
(`docs/GAMES.md:67`, `:81`). No rewarded ads: the definition (`main.ts:29`) has no `ads`.

## Progression and difficulty

Everything is saved per difficulty (`campaign.ts:1-3`): class, level, gear, gold, talents, quests, fog,
camps, Hall of Powers ranks, cycles, rift floor and renown; New Campaign at the inn starts over. Difficulty
rises with the map's regions and the quest chain's place levels, then with rift floors and New Game+
(+9 foe levels per cycle). Easy (`defs.ts:27-30`): foes have 75% health and 60% damage, 30% longer
wind-ups, 25% more gold and 20% more XP, fewer encounters, an extra potion, half health back after a
win and 95% of the gold kept on a fall; Easy runs are practice.

## Scoring and records

The campaign's renown is saved and never goes down (`campaign.ts:576-640`): won battles add XP + half
the gold (x1.2 with the Glory card), a lost fight its XP, quests 200 / 600 / 300 / 300 / 900 / 1500,
each boss 400 x (1 + cycle), each camp 80, each rift floor 120 x ceil(floor / 2). The score of a
session is the renown **this journey** earned: the saved renown minus what it held when the journey
began (`journeyRenown()`, `PlayScene.ts:1426-1428`; the HUD, the summary's "Renown earned" line and
GHA_END all show it), so a session never re-sends the renown of earlier sessions. Quests, camps and
bosses pay once per cycle and a cleared place cannot be entered again (`campaign.ts:513-520`); rift
floors only go up. Higher is better.

## Modes

Solo only; Easy and Normal keep separate realms.

## Content

One hand-made hex map (`hexmap.ts`), seven places, six quests, six camps, six dungeons
(`defs.ts:433-462`), 13 arena kinds built from the Quaternius village and nature kits (`arena.ts`),
six classes, 32 power cards, a short skippable training with a combo lesson on the first run.

## Session length

A journey ends at each boss, so a session is about 6–12 minutes (the bot beats the troll at about
5.7 min); the full campaign to Lord Varek is about 20–35 minutes on Normal over three or more
journeys.

## Presentation

3D (`@core/three`), modern style with a themed menu (carved stone, gilded heraldry, MedievalSharp
logo), adaptive orientation. Quaternius RPG characters and weapons, Kenney Hexagon Kit map with the
Quaternius village pack, fog of war; hit-stop, shake, damage numbers, slow-motion perfect dodges,
boss intros, loot beams by rarity; an autopilot fight behind the menu. Map and battle music, effects
from Junkala's OGA pack and Kenney. Does not use the platform character (the hero is the class's
Quaternius model).

## Open questions and issues

1. The rift's own ending is dead. `riftTitle` (THE RIFT CLOSES / YARIK KAPANDI, `strings.ts:126`,
   `:361`) is only baked (`PlayScene.ts:129`) and never shown; rift boss floors set `out.boss`
   (`campaign.ts:627-629`) and end with CHAPTER COMPLETE! or a second THE REALM IS SAVED!
   (`PlayScene.ts:1335`).
