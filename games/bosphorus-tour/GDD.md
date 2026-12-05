---
slug: bosphorus-tour
title: { en: Bosphorus Tour, tr: İstanbul Vapuru }
engine: unity
orientation: adaptive
structure: levels
modes: [solo]
win: Complete all six timetabled trips of the shift (SHIFT COMPLETE!).
ends_when: All six trips are done, a trip's clock runs out, or the hull reaches 0 %.
won_flag: sometimes
levels: 6 trips per shift (one shift per round), one daily event
session: 6–10 min (six trips, each against its own clock; an estimate without the source)
score: Passengers, docking grades, seconds left per trip, gold stars, missions and +1000 for the whole shift.
issues: 1
---

# Bosphorus Tour — game design document

## Pitch

Captain a classic white Gull Lines city ferry on real Istanbul lines (Kadıköy, Bostancı, the four
Princes' Islands, Karaköy and Eminönü), keep to the timetable, berth cleanly in the glowing ring and
carry passengers from morning to the night crossing under the city lights.

## Goal

In one round: finish a shift of six timetabled trips without missing a trip's clock or wrecking the
hull, scoring as many points as possible along the way. Over many rounds: a higher best score, rank
stars from Cadet to Legend and coins for the shipyard (paint, bunting, horns, a second "fast ferry").

## Core loop

1. Nuri Reis, the pier master, briefs the day's event and three side missions.
2. Steer to the next pier, following the arrow and the beacon in that pier's colour (an orange arrow
   points at a mission target); avoid traffic, honk small boats out of the way, pick up floating prizes.
3. Slow down inside the glowing ring: the ferry berths by itself, passengers walk off and on and the
   docking is graded (PERFECT / GOOD).
4. Between trips (all but the last) pick one of three power cards, which lasts for the rest of the shift.
5. After six trips: the shift bonus, coins and rank stars.

## Controls

From game.json `howTo` and guide.json:

- **Keyboard:** W / ↑ throttle, S / ↓ brake and reverse, A / D or ← / → steer, Space horn, Shift full
  ahead, M opens the map, Esc / P pause. Arrows + Enter or 1 / 2 / 3 pick a power card.
- **Touch:** ◀ ▶ steering arrows bottom left; throttle, brake, full ahead and horn bottom right; tap the
  corner map to open the full chart, tap a card to take it.
- **Gamepad:** stick or D-pad steers, RT throttle, LT brake, A horn, X full ahead, View map, Start
  pause; D-pad + A pick a card.

## Rules and mechanics

As documented in guide.json and the strings readable in `public/games/bosphorus-tour/Build/AyvagoWebGL.data`:

- **Passengers** wait on the piers in the colour of their stop and get off there ("{n} get off here").
- **Docking:** slowing inside the ring docks automatically; a straight, slow approach is PERFECT
  (+150), otherwise GOOD (+60). "SLOW DOWN TO DOCK!" warns when too fast.
- **Hull:** collisions damage the hull and slow the ferry; below 55 % hull full ahead is unavailable
  ("FULL AHEAD OFF · HULL < 55%"). At 0 % the round ends.
- **Clock:** each trip runs against its own timetable clock; at 0 the round ends.
- **Pickups:** tea +8 s, simit refills full ahead, lifebuoy repairs 25 % of the hull, gold star +100.
- **Traffic:** small boats (motorboats, fishing boat, rowboats, kayaks, jet ski) steer away from the
  horn; other city ferries and cargo ships must be given room.
- **Daily events** (the same for every player on a day): calm sea, morning fog (piers found by their
  beacons), a poyraz (north-easter) that makes steering harder, a wedding party, a school trip to
  Heybeliada, fireworks over Kadıköy.
- **Side missions** (three per shift, random): urgent passenger ("{stop} in {s} s"), fragile cargo (no
  knocks), kayaker rescue, race the rival ferry (it leaves when you do), tourist sightseeing ("pass
  {sight}"), "reach the show", plus achievement-style missions (stars, full house, punctual, perfect
  dockings). Each is +300.
- **Power cards:** ten cards (build ids: boiler, crowd, helm, hook, hull, lines, simit, tea, timetable,
  whistle), e.g. turns 25 % more agile, the horn clears boats from twice as far, full ahead refills
  twice as fast, +6 s on the clock at every berth, prizes picked up from twice as far.
- **Easy / Normal:** Easy gives more time, half the collision damage and slower traffic; Easy runs are
  not ranked.

## How a round ends

No source code is in this repository, so there are no `file:line` references. From the guide and the
result titles found in the build's string table:

- **Win:** all six trips done; title **SHIFT COMPLETE! / VARDİYA TAMAM!**, +1000. Presumably
  `AyvagoRun.End(score, true)`.
- **Loss (clock):** a trip's clock reaches 0; title **MISSED THE TIMETABLE! / TARİFE KAÇTI!**.
- **Loss (hull):** the hull reaches 0 %; title **THE HULL GAVE OUT! / GÖVDE DAYANMADI!**
  (also "SHIP OUT OF SERVICE / VAPUR SERVİS DIŞI").
- **Other:** "SHIFT OVER / VARDİYA BİTTİ" appears as a generic heading; quitting from the pause menu
  abandons the round.
- **Ads:** a rewarded continue once per round when ads are on: +40 s and the hull patched to at least
  60 % ("+40 s and the hull patched up"). A rewarded ad can also double a shift's coins
  ("REWARD DOUBLED!"); coins do not affect the score.

A win is reachable by finishing six trips; how hard that is cannot be judged without the source.

## Progression and difficulty

Within a shift the time of day moves from morning through sunset to night; the event and missions
add pressure on particular trips (e.g. the school trip on trip 2). Power cards stack over the shift.
Across shifts: rank stars (Cadet → … → Legend Captain, five ranks) and coins for cosmetic shipyard
items; the fast ferry handles exactly like the classic one. Easy / Normal on the menu.

## Scoring and records

+40 per passenger, +150 PERFECT / +60 GOOD docking, a time bonus per second left at each trip's end
(the guide says 5; the power card "Time bonus +3 points a second" adds 3, read from the build: its
text sits among the card texts beside "Top speed +10%." and the build has the fields
`TimeBonusPerSecond` and `TimeBonusExtra`), +100 per gold star, +300 per mission, +1000 for completing the shift. The total is
the score sent in GHA_END (platform scoring: points, higher is better, max 60 000, at most 300 points
a second, at least 3 s a round). Easy runs are practice and never set the best.

## Modes

Solo only.

## Content

One route network: Kadıköy, Bostancı, Kınalıada, Burgazada, Heybeliada, Büyükada, Karaköy, Eminönü,
with landmarks (e.g. Fenerbahçe Lighthouse, Kaşık Island). Six daily events, ten power cards, five
ranks, a shipyard of paint, bunting, horns and a second ship. All built in the Unity project
(`public/games/bosphorus-tour/Build/`).

## Session length

Six trips, each against a clock with time added by tea pickups and cards; a full shift is estimated at
6–10 minutes, a failed one shorter. Estimate only (no source to read the trip timers).

## Presentation

3D Unity WebGL game, modern style (Fredoka / Nunito from the Ayvago Unity SDK), adaptive orientation.
Owner-supplied ferry and gull models (Tripo), Quaternius buildings and trees (CC0), Asset Store small
boats; sea, piers, islands, landmarks, other ferries, fireworks, sky, horns, music and other sounds are
procedural. Gull cries are owner recordings. Gulls and dolphins, day-to-night lighting, a corner
minimap and a full chart. The player's platform character is not used.

## Open questions and issues

1. **Written without the game's source.** This GDD comes from `games/bosphorus-tour/game.json`,
   `guide.json`, `docs/assets/LICENSES.md` and the strings readable in
   `public/games/bosphorus-tour/Build/AyvagoWebGL.data`; every rule, number and end condition must be
   checked against the Unity project.

Settled: the "+3 points a second" text is a power card on top of the base rate (see Scoring; the
guide now names it). The committed build is the 1.3.2 build (the 1.3.2 commit replaced its `.data`
and `.wasm`); only the page's `productVersion` still said `1.3.1`, because the Unity project's
PlayerSettings version had not been raised, and `public/games/bosphorus-tour/index.html` now says
`1.3.2`. Raise PlayerSettings → Version together with `game.json` on the next Unity build, which
rewrites that line.
