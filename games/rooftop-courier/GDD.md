---
slug: rooftop-courier
title: { en: Rooftop Courier, tr: Çatı Kuryesi }
engine: phaser-3d
orientation: adaptive
structure: endless
modes: [solo]
win: none
ends_when: On Normal the first fall into the alley or the first late parcel; on Easy the third (3 hearts, more with upgrades).
won_flag: never
levels: endless (four districts that repeat, each round harder; a new district every 6 deliveries)
session: 1.5–4 min on Normal (one mistake ends the shift; a parcel takes 10–20 s), longer on Easy
score: 1 per metre run, flow-multiplied move points, 300–450 per delivery × streak, pickups; a Rush doubles most of it.
issues: 1
---

# Rooftop Courier — game design document

## Pitch

A 3D parkour runner with a deadline: a courier races across the rooftops of an old brick city at dusk
and must reach each parcel's glowing roof hatch before its clock runs out, jumping alleys, vaulting
walls, sliding under beams, climbing fire escapes, riding zip-lines and bouncing off awnings.

## Goal

In one shift: deliver as many parcels as possible, chaining moves into flow and Rush, without falling
or running late. Over many shifts: a higher score, plus stamps and mission rewards for ten upgrades,
bags and caps that make later shifts longer.

## Core loop

1. The courier runs forward on its own; the player steers across the roof.
2. Read the next link (gap, drop, ladder, cable, awning, ramp, bridge) and jump, slide or roll through it.
3. Every move without stalling grows the flow chain; a full meter starts a Rush.
4. Run onto the hatch under the beam of light to deliver; a new parcel and clock follow at once.
5. Every six deliveries the city moves into the next district. One mistake (Normal) ends the shift.

## Controls

- **Keyboard:** ← → or A / D steer; Space, ↑, W or Z jump (hold for a longer jump); ↓, S, X or Shift
  slide on the ground and roll when pressed at touchdown; Esc pauses (`keyHelp`, `main.ts:21-26`;
  `PlayScene.ts:193-202`). M opens the shop on the menu.
- **Touch** (`ui.ts`): drag the left thumb to steer; on the right a JUMP and a SLIDE button (house
  icons on `TouchFace`), or a tap / swipe up to jump (held while the finger stays down) and a swipe down
  to slide or roll.
- The first shift shows four tips (steer, jump, slide, vault); desktop shows the key caps once.

## Rules and mechanics

All rules are in the deterministic simulation `sim.ts` (fixed 1/60 s steps, seeded course from
`course.ts`), shared by the game, the menu's autopilot and the headless balance run.

- **Running:** speed ramps from 8.4 to 13.2 m/s over the first 2,600 m (Easy 7.6 to 11.2 over 3,800 m)
  (`defs.ts:46-49`). Rush adds 18 %. Gravity 26 m/s², jump speed 7.3 m/s with a hold for extra height,
  coyote time and a jump buffer.
- **Moves and their base points** (`sim.ts`, `move()`): gap and big gap, vault 55, slide 45, roll 25 or 70
  on a hard landing, perfect roll 110 (plus a short speed boost), zip-line 80, awning bounce 70, ladder
  climb 40, mantle 30, pigeon flock 15, delivery 40. Points × flow multiplier `1 + 0.15 × chain` (up to ×4
  at 20) × 2 in a Rush.
- **Flow and Rush:** the chain grows with every move and breaks after 2.2 s (Easy 2.8 s, plus upgrades) of
  plain running, on a stumble or on a fall. Moves also fill the flow meter; full, it starts a Rush of
  6.5 s (plus upgrades): double points, faster running, obstacles smashed.
- **Obstacles:** tripping over clutter costs 65 % of the speed, the chain and 2 s of the parcel clock
  (`sim.ts:451-464`). Rush, the 2 s respawn grace and a Shield Bubble go straight through. Running into a
  tall wall slams the courier down it; an awning below catches it.
- **Falls:** past the point of no return the courier tumbles, then a heart is lost or the shift ends
  (`sim.ts:856-868`); with a heart left it respawns on the last safe roof. A Shield Bubble saves one fall.
- **Parcels** (`sim.ts:943-994`): the hatch is at least 100 m ahead (60 m for the first, plus 10 m per
  district up to 50). Clock = 3 s + route ÷ expected speed × 1.22 (Easy 7 s and × 1.8) + upgrades + time
  banked from the last delivery (35 % of what was left, capped at 6 s, more with upgrades) + 6 s for the
  first parcel. The clock stops while falling, while a shield carries the courier and under the Express
  Ribbon. Running past the hatch reroutes the parcel to the next drop with the clock still running
  (at least 6 s). At 0 the parcel is late.
- **Pickups:** stamps (shop money, 5 points each), time bottles (+5 s, 50 points), springs (three super
  jumps, 50 points), golden pigeons (+25 stamps, 500 points), and six power-ups (`defs.ts:102-107`):
  Magnet Satchel 9 s, Paper Glider 5.5 s (slow sink), Shield Bubble (until used), Double Stamps 10 s,
  Slow-mo Watch 4.5 s (time × 0.6), Express Ribbon 6 s (the clock stops).
- **Districts:** Brick Row, Market Rooftops, Construction Site, Old Factory, then around again
  (`defs.ts:52`); course hardness `0.12 + 0.2 × district + metres / 3800`, capped at 1 (`course.ts:127-129`).
- **Hearts:** Normal 0 (the shift ends on the first failure), Easy 3, plus 1 per Extra Heart upgrade on Easy
  only (`sim.ts:221`).

## How a round ends

- **Loss, fall:** the courier falls with no heart left: `finish('fell')` at `sim.ts:866`.
- **Loss, late parcel:** a parcel's clock reaches 0 with no heart left: `finish('late')` at `sim.ts:991`.
- Both show the shift summary ("You fell into the alley" / "The parcel was late", deliveries, distance,
  stamps, district, best chain, finished missions) for 3.2 s, then `endGame({ title: t('runOver'), win: false,
  delay: 0 })` at `games/rooftop-courier/PlayScene.ts:245`: SHIFT OVER / MESAİ BİTTİ.
- **Win:** none. The districts repeat forever; `win` is always false.
- **Other:** quitting from the pause menu (after 8 s the stamps and missions are still banked,
  `PlayScene.ts:188`).
- **Rewarded ads** (`main.ts:148-154`): `continue` is on: once per shift the courier comes back on the last
  safe roof with one heart and a fresh parcel if the old one was late (`PlayScene.ts:716-728`,
  `sim.ts:889-893`). `double` is on when the shift earned stamps: it banks them a second time (never the score).

## Progression and difficulty

- Within a shift: running speed ramps up over 2.6 km; every district makes gaps wider and roofs busier
  and the parcels farther; the second lap of districts is harder again.
- Between shifts (`meta.ts`, core storage): stamps buy ten upgrades (`upgrades.ts`: parcel time, delivery
  bonus time, power-up duration, magnet, starting shield, jump, Rush length, stamp value, flow window,
  extra heart on Easy; 100–700 stamps a level, most with three levels) and cosmetics (five bags up to 400,
  five caps up to 260). Three missions at a time (`meta.ts:34-44`, 23 in rotation, later rounds ask 50 %
  more and pay 30 % more) pay 20–60 stamps when a shift completes them.
- **Easy / Normal** (`difficulty: true`, `TUNING` in `defs.ts:46-49`): Easy has 3 hearts, slower running,
  longer clocks, 15 % narrower gaps, 30 % less clutter, a jump assist that pulls short jumps onto the roof,
  more reach for ledges and cables, a longer flow window and a bigger delivery zone. Easy shifts are
  practice and stay off the best and the leaderboard.

## Scoring and records

The score is `round(sim.score)`, mirrored into the HUD (`PlayScene.ts:433`):
- 1 point per metre (2 in a Rush) (`sim.ts:288-290`);
- move points × flow × Rush (above);
- delivery: `(300 + 150 if at least 40 % of the clock was left) × streak multiplier (1 + 0.25 per on-time
  delivery in a row, up to ×3) × 2 in a Rush` (`sim.ts:1001`);
- pickups: stamp 5 each, bottle and spring 50, golden pigeon 500, power-up 100.
Higher is better. Stamps (the shop currency) are separate from the score.

## Modes

Solo, Easy or Normal. No online play.

## Content

Endless seeded city (`course.ts`): blocks from templates, each a building with its link from the one before
(plain gap, drop, fire-escape ladder, scaffolding, awning, zip-line, beam or plank bridge, kicker ramp) and
roof dressing (low walls, tall clutter, beams and cables, stamps, bottles, springs, pigeons). Four district
themes with their own palettes; 23 missions in `meta.ts`.

## Session length

A parcel is 100–150 m at 9–13 m/s: 10–20 s. On Normal one mistake ends the shift, so an average player
delivers 4–12 parcels: 1.5–4 minutes. Easy shifts with three hearts last several times longer.

## Presentation

3D (three.js through `@core/three`), modern style with a courier-themed menu (`menu.ts`: street signs,
airmail stripes, a postage stamp, a live autopilot run behind it). Kenney Retro Urban Kit, City Kit
Commercial and Industrial buildings, Mini Characters pigeons and people; the courier is the player's
platform character as a 3D model (`playerCharacter3d()` in `view.ts`) with the bought bag and cap. Dusk
lighting that darkens by district, speed lines, slow motion on falls. Sound: Kenney footsteps and impacts,
foley woosh, Junkala effects, synthesised wind and zip-line loops.

## Open questions and issues

1. **A continued shift can complete the new missions with stats from before the continue.** At the first
   end, `bankRun()` pays the finished missions and swaps in the next ones (`games/rooftop-courier/meta.ts:115-130`,
   mutating the scene's `meta`). `revive()` resets the shift's stamps but not `sim.stats`
   (`games/rooftop-courier/PlayScene.ts:716-728`), so at the second end the newly assigned missions are
   judged on the whole shift's stats (`missionProgress`, `meta.ts:97-103`) and can pay out for work done
   before the rewarded continue.
