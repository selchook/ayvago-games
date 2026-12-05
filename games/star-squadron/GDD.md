---
slug: star-squadron
title: { en: Star Squadron, tr: Yıldız Filosu }
engine: phaser-3d
orientation: adaptive
structure: endless
modes: [solo]
win: none
ends_when: The ship's hull reaches zero (after any Phoenix revive is spent).
won_flag: never
levels: 4 sectors with a boss each (4–5 waves per sector), then an endless harder loop
session: 6–15 min (a sector with its boss takes about 3–4 min; most Normal runs end in sector 2–4)
score: Kills, boss parts and bosses (× 1 + 0.25 per sector), wave-clear and flawless bonuses, 10 per credit.
issues: 0
---

# Star Squadron — game design document

## Pitch

A vertical 3D space shooter with a deck of power cards: the guns fire on their own, you fly through
bullet patterns and break bosses' weak points, and every cleared wave or boss banks a card offer you
open whenever you like while the fight slows down. Stardust from every run buys lasting talents.

## Goal

Survive as many sectors as possible and score high. Over many rounds: beat the best score (Normal
only) and fill the 12-node Talent board with Stardust.

## Core loop

1. A sector intro, then waves of enemies; auto-fire, dodge, pick up credits and power-ups.
2. A cleared wave banks a card offer; open it (the action slows to 40%) and take one of three cards.
3. Use Bomb, Shield and Overdrive on their cooldowns when cornered.
4. After 4–5 waves a boss: shoot off its turrets and pods, then the hull; warp to the next sector.
5. On death, the run turns into Stardust for the Talent board on the menu.

## Controls

- **Touch:** drag anywhere to fly (the ship flies towards the finger); power buttons bottom right;
  a card button opens the oldest offer; tap a card to take it, hold for details.
- **Mouse:** hold the button and the ship flies to the cursor; click powers, the card button and cards.
- **Keyboard:** WASD / arrows fly; J or Space bomb, K shield, L overdrive; E opens the card bar,
  1–3 (1–4 with Wide Offer) take a card, R rerolls (`keyHelp`, `main.ts`). Esc / P pause. The menu's
  Talents button also opens with T.
- **Gamepad:** house mapping (stick flies, A = Space = bomb).

## Rules and mechanics

The run is a pure 60 Hz simulation in `sim.ts`, numbers in `defs.ts`, cards in `cards.ts`.

- **Ship:** 100 hull on Normal (140 Easy), speed 8.6, fire rate 5.2 shots/s of 6.5 damage, 5% crit
  (`defs.ts:84-87`, `cards.ts:131-167`). Bullets deal 12 × (1 + 0.2 × difficulty), collisions 22.
  A hit gives 1 s of invulnerability.
- **Enemies** (`defs.ts:106-115`): scout (18 hp, 100 pts), fighter (48, 250), striker (30, 200, locks on
  and rams), gunship (150, 600), bomber (190, 700, lays mines), carrier (340, 1200, spirals and
  launches), rock (40, 80) and crystal (70, 160, many credits). Waves are built from a budget of
  `11 + 4 × wave + 5.5 × sector` out of ten formation groups (`sim.ts:1359-1498`); wedges of fighters
  and bombers join from sector 2, carriers from sector 3; the Crystal Belt has the most rocks.
- **Bosses** (`defs.ts:161-196`): Dreadnought (1500 hp, 2 turrets), Hive Mothership (1800, 4 orbiting
  pods), Star Fortress (2100, 4 turrets), Void Titan (2600, 2 turrets + 2 pods). The hull takes 25%
  damage while any part lives (`defs.ts:199`); each part is worth 800 × score multiplier. Fire
  patterns change at 66% and 33% hull.
- **Powers** (`defs.ts:204-207`, `sim.ts:436-480`): Bomb (30 s cooldown) clears enemy bullets and deals
  160 damage to everything on screen (bosses 45%, parts 80%); Shield (22 s) a 3.6 s bubble; Overdrive
  (26 s) 6 s of faster fire. Cooldowns shrink with Capacitors and the Capacitor talent.
- **Pickups:** credits (5 each, 10 points), repair (+12 hull), cell (+25 shield, +6 hull), charge (−7 s on
  all cooldowns), boost (8 s) (`sim.ts:1170-1184`).
- **Cards** (`cards.ts:30-57`): 21 cards (8 common, 9 rare, 4 epic, drafted 60/31/9, or 48/37/15 with
  Lucky Stars) and 5 synergy cards unlocked by owning a pair (Storm Missiles, Laser Fan, Sniper
  Drones, Trick Shot, Siphon), offered in half of the drafts once unlocked. Most stack (max 1–5).
  Rerolls cost 40 + 30 per reroll in credits. Unopened offers are lost on death. Opening the bar
  grants 0.5 s of invulnerability at most every 4 s (`PlayScene.ts:35-37`, `541`).
- **Phoenix:** the Phoenix card or talent revives the ship once each at 40% hull with a nova
  (`sim.ts:1124-1132`).

## How a round ends

- **Loss:** the hull reaches zero (`sim.ts:1133-1137`). The wreck drifts, a run summary with the
  Stardust earned appears at 1.6 s, and at 5.1 s the round ends with the title "SHIP DOWN" / "GEMİ DÜŞTÜ", no `win`
  flag (`games/star-squadron/PlayScene.ts:337`; the override at `PlayScene.ts:784-787` banks Stardust).
- **Win:** none. After the Void Titan the four sectors loop forever, harder each pass.
- **Other:** quitting from the pause menu (Stardust is still banked if a wave was cleared,
  `PlayScene.ts:172`).
- **Ads:** no `ads` block in `main.ts`; no continue, no score doubling.

## Progression and difficulty

- **Within a run:** difficulty `d = (sector + 0.15 × wave) × ramp` raises enemy hp
  (`1 + 0.6 d + 0.07 d²`), fire rate (up to ×3.2), bullet speed (up to ×1.5), pattern density (up to
  ×2.6) and bullet damage; each completed loop multiplies hp by 1.5 and the fire/density caps by
  `1 + 0.5 × loop` (`sim.ts:309-319`). Waves get larger budgets and shorter gaps.
- **Easy** (`difficulty: true`): 140 hull, 70% enemy hp, 60% fire, 80% bullet speed, 70% density,
  ramp 0.85, softer hits, 1.5× drops; half Stardust; not ranked.
- **Across runs:** Stardust = 1 + waves cleared + 3 per boss + 1 per 80 credits (half on Easy)
  (`talents.ts:61-64`). The Talent board (`talents.ts:22-35`) has three columns of four nodes costing
  6 / 9 / 14 / 20 (147 in all): hull +15, starting shield 20, +30% credits, Phoenix; +10% damage, +10%
  fire rate, a wing drone, +8% crit; −12% cooldowns, a free reroll per offer, Lucky Stars, four-card
  offers. Saved in storage with a full refund option (`meta.ts`).

## Scoring and records

Kills `enemy score × (1 + 0.25 × sector)`, boss parts 800 × that multiplier, bosses 5000–9000 × it, a
wave clear `300 ×` it plus `500 ×` it if flawless, and 10 per credit (`sim.ts:1078`, `931`, `941`,
`1198`, `1176`). The Play scene mirrors `sim.score` (`PlayScene.ts:589`); it is sent in GHA_END,
Easy runs unranked. Higher is better.

## Modes

Solo only, Easy or Normal.

## Content

Four sectors with their own 3D scenery (Ember Moon, Crystal Belt, Orbital Yard, Nebula Rift,
`scenery.ts`), eight enemy types, four bosses, 26 cards, 12 talents. Waves are generated per run from
a seed.

## Session length

A sector is a 2.2 s intro, 4–5 waves of roughly 25–45 s, a 3 s warning, a 40–60 s boss and a 3.2 s
warp: about 3–4 minutes. On Normal an average player usually falls in sector 2–4 (6–15 minutes);
talents and Easy stretch runs well past the first loop.

## Presentation

3D through `@core/three` (`view.ts`, `fx3d.ts`), adaptive: on landscape screens the same camera sees a
field up to 3.16 times as wide and lanes and paths widen with it (`defs.ts:39-59`). Kenney Space Kit
ships and Kenney Planets; a themed menu (`STAR_THEME`: brushed-metal plates, HUD frame, squadron
badge) with a live autopilot fight behind it and a Talents button; card art drawn in code
(`art.ts`, `cardsui.ts`). Warp lines, hit flashes, slow motion on boss kills, boss bar and music, damage
numbers. Junkala SFX plus Kenney Sci-Fi and Casino sounds; the core's `level2` play track and `boss`
track. No platform character (a ship).

## Open questions and issues

None found.
