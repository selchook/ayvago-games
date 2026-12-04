---
slug: coaster-rush
title: { en: Coaster Rush, tr: Hız Treni }
engine: phaser-3d
orientation: adaptive
structure: endless
modes: [solo]
win: none
ends_when: The last train derails (3 on Normal, 5 on Easy) or the riders' happiness reaches zero and they ask for a refund.
won_flag: never
levels: endless (six generated areas, then the circuit repeats with taller lifts and more elements)
session: 3–6 min (rough: 40–70 s per area, most rides end in areas 3–6; balance.ts measures it headless)
score: Thrill points (speed, airtime, loops, near-misses, pickups, station stops) times riders, happiness and power-ups.
issues: 1
---

# Coaster Rush — game design document

## Pitch

Drive a roller coaster through a festive village fair: power up the chain lifts, coast down the drops,
loop the loops, skim the rooftops and stop dead in each station's glowing bay, without leaning off the
track or scaring the riders into a refund.

## Goal

In one ride: rack up thrill points for as long as the trains and the riders' nerves last. Over many
rides: a higher score, and tokens to spend in the Train Workshop on upgrades, paints and trails that
make later rides longer and richer.

## Core loop

1. Board riders at a station, then hold GO on the chain lift.
2. Coast: drops, camelback airtime, loops, helices, near-misses past the houses earn thrill points.
3. Watch the LEAN meter and the speed band: brake before corners, keep speed for loops and hills.
4. At a junction pick SAFE or THRILL; brake into the next station's bay to collect fares and new riders.
5. Repeat through six areas; the ride ends on the last derail or a refund. Spend tokens in the workshop.

## Controls

- **Keyboard:** Space, W or ↑ is GO (chain, booster, weak motor); S or ↓ brakes (X / Shift too, through
  the core `Controls`); ← / → or A / D pick the route at a junction; C switches the chase and front-seat
  camera; Esc pauses (`keyHelp`, `main.ts:23-29`; `PlayScene.ts:215-224`). M opens the workshop on the menu.
- **Touch** (`ui.ts` `TouchPad`, house icons on `TouchFace`): a green gas pedal on the right, a red brake
  pedal on the left, left / right arrows that appear at junctions, a small camera button.
- The first ride starts with a four-lesson tutorial (`PlayScene.ts:565` on, `startTutorial` at `:567`); later rides show one-line
  hints the first time a power-up or moment appears.

## Rules and mechanics

All rules live in the deterministic simulation `sim.ts` (fixed steps, seeded course), shared by the game,
the menu's autopilot and the headless balance run.

- **Physics:** gravity along the average slope under the cars, rolling friction and air drag. GO pulls
  the chain on a lift (anti-rollback dogs hold the train when released), pushes on booster strips
  (top 12.5 units/s plus upgrades) and is a weak motor elsewhere (Normal 1.5 units/s² up to 6.5; Easy 2.4
  up to 7.5). Brakes 6.5 units/s² plus upgrades. 1 unit/s is shown as 8.3 km/h.
- **Lean and derail:** sideways g over the train's grip (Normal 2.45, Easy 2.85, plus upgrades; it tightens
  2.2 % per area up to 20 %, `sim.ts` `gripNow`) fills the LEAN meter; past full for 0.5 s (Easy 0.9 s)
  the train derails (`sim.ts:331-366`). A Safety Bar forgives one derail. A derail costs a train (heart)
  and 18 happiness, and after 2.1 s a crane sets the train back past the element.
- **Rollback:** too slow for a hill or a loop (a loop needs 10.2 units/s), the train rolls back, settles
  and is launched again; a stall costs 10 happiness.
- **Happiness** (starts 70, Easy 80; `sim.ts:417-454`): drops with leans over 85 %, crushing g, harsh
  braking above 8.5 units/s, crawling below 2.2 units/s, stalls, derails and missed stations; rises with
  airtime, speed, near-misses, loops and station stops. At 0 the riders demand a refund and the ride ends.
- **Stations:** each asks for a stop inside its glowing bay (Easy bays 1.5× wider). Perfect / good / ok stops
  pay 300 / 150 / 50 plus 30 per rider (× happiness) and fares in tokens; riders swap (2 s boarding).
  Overshooting misses the station: no fares, nobody boards, 10 happiness lost.
- **Junctions:** from the second area on, each area forks into SAFE (gentle, coins) and THRILL (bigger
  elements and always a power-up); the default is SAFE.
- **Pickups:** coins (1 token), tickets (5 tokens), and six power-ups (`defs.ts:113`): Turbo 6 s,
  Token Magnet 10 s, Safety Bar (until used), Slow-mo Brakes 6 s (time × 0.62, brakes × 1.4), Golden Ticket
  10 s (all points × 2), Balloon Lift 8 s (lighter on climbs, floating pickups reachable).
- **Areas** (`defs.ts:72-103`): Village Square (wooden), Windmill Hill (steel), Wild Mouse Market (hairpins),
  Watermill River (hanging), Over the Rooftops (monorail), Splash Falls (log flume); then they repeat
  (lap 2+: one more lift level, up to three more elements, +25 % thrill rate per lap).
- **Hearts:** Normal 3 trains, Easy 5.

## How a round ends

- **Loss, derail:** the last train derails; `Sim.end('derail')` (`sim.ts:365`) sets `over`, the ride
  summary shows "No spare trains left." for 3 s, then `endGame({ title: t('rideOver'), win: false,
  delay: 0 })` at `games/coaster-rush/PlayScene.ts:269`: RIDE OVER / TUR BİTTİ.
- **Loss, refund:** happiness reaches 0: `Sim.end('refund')` (`sim.ts:454`), the summary says the riders
  asked for their money back, then the same `endGame` at `PlayScene.ts:269`.
- **Win:** none. The six areas loop forever; `win` is always false.
- **Other:** quitting from the pause menu (after 8 s of riding the tokens are still banked,
  `PlayScene.ts:210`).
- **Rewarded ads** (`main.ts:129-135`): `continue` is on: once per ride the result screen may offer
  another train (`revive()`, `PlayScene.ts:708`; `Sim.revive()`, `sim.ts:635`: one more heart, happiness at
  least 55, the train 10 units back at a gentle speed). `double` is on when the ride earned tokens: it banks
  the ride's tokens a second time (never the score).

## Progression and difficulty

- Within a ride: every area tightens the grip (up to 20 %), later areas have more elements and the wild
  mouse's hairpins, the second lap adds taller lifts and more elements; thrill pays more per lap.
- Between rides (`meta.ts`, saved in core storage): tokens buy eight upgrades in the workshop
  (`upgrades.ts`): Brakes ×3, Grip ×3, Booster ×3, Chain lift ×2, Cars ×2 (two seats each, from 3 cars),
  Magnet ×3, Safety bar at the start of every ride ×1, Comfort ×3, priced 50 to 400 tokens a level; plus six
  paints (up to 450) and five speed trails (up to 260).
- **Easy / Normal** (`difficulty: true`, `TUNING` in `defs.ts:120-123`): Easy has 5 trains, more grip, a
  slower lean meter, happier and calmer riders, a stronger motor, wider bays and a gentler ramp. Easy rides
  are practice and stay off the best and the leaderboard.

## Scoring and records

The score is `round(sim.score)`, mirrored into the HUD every frame (`PlayScene.ts:440`):
- a continuous thrill rate from speed above 4.5 units/s, airtime, high g and moderate lean, × riders ×
  happiness factor (0.5–1.5) × Golden Ticket × lap bonus;
- airtime moments, loops (40 × riders), near-misses (12 × riders), coins and tickets, station stops;
- all multiplied by 2 under the Golden Ticket.
Higher is better. Tokens (the workshop currency) are separate and never part of the score.

## Modes

Solo, Easy or Normal. No online play.

## Content

Endless seeded course (`track.ts`): each area is built from the Kenney Coaster Kit pieces with a station,
a chain lift and 5–9 weighted elements, a fork into two branches with their own stations from area 2,
houses, coins and power-ups placed with the track; the town around it from the Fantasy Town Kit
(`town.ts`). Six area definitions with their own palettes in `defs.ts`.

## Session length

An area is a station stop, a lift and 5–9 elements: roughly 40–70 s. An average Normal player derails or
runs out of happiness somewhere in areas 3–6, so 3–6 minutes (an estimate; the headless `balance.ts` run
reports exact run lengths per difficulty and skill).

## Presentation

3D (three.js through `@core/three`), modern style with a fair-themed menu (`menu.ts`: tickets, bunting, a
bulb-lit marquee, a live autopilot ride behind it). Kenney Coaster Kit trains and track, Fantasy Town Kit
village, Mini Characters riders, 3D particles, speed trails, a lean vignette and slow motion on derails.
Sound: synthesised roll, wind and chain loops (`audio.ts`), Junkala and Kenney impact and foley effects,
chosen music tracks (`music: { menu: 'select', play: 'stage1' }`). The front seat carries the
player's platform character as its 3D model (`train.ts:167`, `playerCharacter3d()`); the other riders are
Mini Characters.

## Open questions and issues

1. **The best area and the ride count are saved but never used.** `bank()` writes `m.runs++` and
   `m.best = Math.max(m.best, area + 1)` (`games/coaster-rush/PlayScene.ts:654-655`; `meta.ts:38` calls it
   "the best area reached"), but nothing reads either value: no menu, workshop or summary shows a best area
   and no unlock depends on it. Looks like a planned feature that was not finished.
