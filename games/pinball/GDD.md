---
slug: pinball
title: { en: Pinball, tr: Tilt }
engine: phaser
orientation: portrait
structure: endless
modes: [solo]
win: none
ends_when: The last ball drains (3 balls plus one extra ball per table cleared).
won_flag: never
levels: 5 tables in an endless tour (targets 25,000–170,000, ×1.75 on the second lap, ×2.5 on the third …)
session: 3–8 min (three balls of 1–2 min each, plus an extra ball per cleared table)
score: Every point scored on the tables (bumpers, targets, lanes, ramps, orbits, holes, spinners, jackpots, ball bonus), most of it times the AYVA multiplier (x1–x5).
issues: 0
---

# Pinball — game design document

## Pitch

A tall, scrolling pinball machine with five themed tables (Neon Nights, Deep Blue, Jungle Temple,
Fire Forge, Star Gate), each with its own ramps, orbits, bumpers, drop-target banks, upper flippers
and a trick: a saucer, a whirlpool, a cannon, a wormhole, a black hole. Reach a table's target score
to lift the ball to the next one.

## Goal

In one game: keep the ball alive and score as much as possible; reaching each table's target opens the
next table (kept for later games) and gives an extra ball. Over many games: unlock all five tables and
beat the best score. The tour never ends.

## Core loop

1. Pull and release the plunger; the ball enters the table.
2. Flip at ramps, orbits, holes and targets the blinking arrows point to; light A-Y-V-A for the
   multiplier.
3. Finish the table's missions for a JACKPOT; reach the target to move on with an extra ball.
4. A drained ball pays its ball bonus; the next ball is served until none are left.

## Controls

- **Touch:** the left / right half of the screen works that side's flippers, including the upper
  flippers (multi-touch, up to six pointers). Two round house touch buttons at the bottom, icons
  instead of words (`TouchFace`, `games/pinball/PlayScene.ts:326`–`329`): nudge (left, the shaking
  machine, `nudge` icon) and launch (right, the spring, `launch` icon; hold to charge, release to fire).
  Each is 70% opaque at rest and solid while held; the tilt meter and the plunger charge are rings on
  them, and the nudge button dims while the machine is tilted (`drawButtons`, `PlayScene.ts:1153`).
  Their touch areas are the wider zones in `zoneAt` (`PlayScene.ts:561`).
- **Keyboard** (`bindInput`, `PlayScene.ts:333`): ←, Z or A left flippers; →, / or D right flippers;
  hold Space, ↓ or S for the plunger; ↑, X or N nudge. On the table picker ↑ ↓ choose and Enter or
  Space starts. Esc or P pauses.
- A short tap still pulses a flipper for 0.1 s.

## Rules and mechanics

- **Balls:** 3 (`BALLS`); each cleared table adds an extra ball (`tableClear`, `PlayScene.ts:530`).
- **Ball save:** starts when the ball leaves the shooter lane and lasts `max(3, 8 − 0.6 × stage)` s; a
  ball lost during it comes straight back (`tuning`, `tables.ts:190`; `drain`, `PlayScene.ts:642`).
- **Difficulty per stage** (tables cleared in this game, or the picked table's index): gravity
  `1250 × (1 + 0.04 × k)`, flipper kick `min(1200, 880 + 35 × k)`, moving guard speed `1 + 0.1 × k`,
  with k capped at 12.
- **Tables** (`TABLES`, `tables.ts:56`), target on the first lap and missions:

  | # | Table | Target | Missions |
  |---|---|---|---|
  | 1 | Neon Nights | 25,000 | 3 ramps, 2 orbits |
  | 2 | Deep Blue | 50,000 | 4 ramps, 3 vortex (whirlpool) |
  | 3 | Jungle Temple | 80,000 | 3 saucer, 2 target banks (moving guard) |
  | 4 | Fire Forge | 120,000 | 50 spinner, 40 bumpers, 2 cannon (moving guard) |
  | 5 | Star Gate | 170,000 | 5 ramps, 2 wormhole, 3 black hole |

  After Star Gate the tour restarts at Neon Nights in the next round with targets
  `× (1 + 0.75 × (round − 1))` (`targetOf`, `tables.ts:185`).
- **Missions and jackpot:** when all of a table's missions are done, a JACKPOT pays a quarter of the
  target (rounded to 1,000) and the missions restart 50 % longer each time (`need`, `jackpot`,
  `PlayScene.ts:435`, `:505`).
- **Holes:** saucer (holds, kicks out), cannon (fires straight up), vortex (pulls and flings), wormhole
  (teleports); value 1,500 / 1,000 / 2,500 / 3,000 × `(1 + floor(stage / 2))`.
- **A-Y-V-A lanes** at the top: 250 per new letter (50 when lit); all four raise the multiplier by one,
  up to x5, for the rest of the game, and pay 2,500.
- **Nudge:** shakes the ball loose (0.45 s cooldown); the tilt meter rises 1 per nudge and drains
  0.25 a second; at 1.4 DANGER! shows, at 2.4 the machine TILTs: flippers die until the ball drains,
  no ball save, no ball bonus (`nudge`, `tilt`, `PlayScene.ts:587`–`612`).
- **Anti-stall:** a ball resting for 1.5 s anywhere but a flipper, the plunger or a hole is shoved.
- **Table picker:** once a second table is unlocked, each game starts with a picker of the unlocked
  tables; starting on table i sets the stage to i (`choosePick`, `PlayScene.ts:390`).

## How a round ends

- **Loss (the only end):** the last ball drains: `this.endGame({ delay: 1600 })` at
  `games/pinball/PlayScene.ts:663` (no `win`, no title: "GAME OVER" / "OYUN BİTTİ").
- **Win:** none. Clearing all five tables starts the tour again with higher targets; there is no final
  table and the result screen never gets `win: true`.
- **Ads:** no `ads` block in `games/pinball/main.ts`, so no continue and no 2× reward.

## Progression and difficulty

- Within a game: each cleared table raises the stage (heavier ball, harder kick, shorter ball save,
  faster guard, bumper value +20 and hole value up every two stages), up to stage 12; each lap raises
  the targets by 75 % of the first lap's.
- Across games: unlocked tables can be picked as the starting table. A table is open when it was
  cleared on this browser (`localStorage` key `ayvago.pinball.tables`, `PlayScene.ts:19`) or when
  the best score reaches the targets of the tables before it together: table 2 at 25,000, table 3 at
  75,000, table 4 at 155,000, table 5 at 275,000 (`bestUnlocked`, `PlayScene.ts:38`). The best comes
  from ayvago.com (GHA_START `best`), so the tables are open on every device the player uses.
- No difficulty option.

## Scoring and records

Points (most × the multiplier through `award`, `PlayScene.ts:671`): bumper 100 + 20 × stage, sling 30,
drop target 500, a cleared bank 5,000, lane letter 250 / 50, AYVA 2,500, ramp 2,500 (× 2, × 3 … for
ramps within 7 s of each other), orbit 2,000, holes as above, spinner 100 per spin, a hit combo bonus of
50 × combo at every fifth hit within 1.1 s of each other, jackpots, and the end-of-ball bonus (2,000 per
ramp, 1,500 per orbit, 1,000 per hole, 50 per bumper, 10 per spin, × the multiplier; lost to a tilt).
Everything counts toward the table target too. The total goes to GHA_END; higher is better. The score
shows on a dot-matrix display instead of the core HUD.

## Modes

Solo only.

## Content

Five handcrafted tables in `games/pinball/tables.ts` on a common frame (`table.ts`), painted in code
(`art.ts`), with their own themes, motifs and feature names.

## Session length

A ball lasts about 1–2 minutes for an average player; three balls plus one or two extra balls from
cleared tables give a game of about 3–8 minutes. Clearing Neon Nights (25,000) is within reach in the
first game; the later targets need jackpots and the multiplier.

## Presentation

2D, retro-genre arcade look in a fixed portrait (720×1280) on a table taller than the screen; the
camera scrolls with the ball. Everything is painted in code: tables with neon plastics, bumpers, ramps
with a riding ball, spinners, a dot-matrix display, lamps and arrows that blink at mission shots. Juice:
bumper rings and bursts, flashes and shakes on jackpots and table clears, a ball trail and glow, fades
between tables. Sounds from `oga/junkala-sfx` (impacts, blips, fanfares, coins, power-ups, reload,
negative). No platform character.

## Open questions and issues

None found.
