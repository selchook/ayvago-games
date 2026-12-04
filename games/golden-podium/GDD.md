---
slug: golden-podium
title: { en: Golden Podium, tr: Altın Kürsü }
engine: phaser-3d
orientation: adaptive
structure: match
modes: [vs-ai]
win: Finish the five-event cup with the most points of the four athletes (CHAMPION!).
ends_when: The podium ceremony after the fifth event, always; there is no way to fail out early.
won_flag: sometimes
levels: 5 events in a fixed order (sprint, hurdles, long jump, 50 m freestyle, archery)
session: 4–6 min (five events of 10–60 s each, plus cards, result boards and the ceremony)
score: The player's cup total, points per mark on a fixed curve plus 200/120/60 medal bonus and 150 per cup record.
issues: 1
---

# Golden Podium — game design document

## Pitch

A 3D multi-sport cup: the player's own Ayvago character takes on three rivals in five athletics and
swimming events, each with its own one- or two-button control trick, then climbs the podium in a medal
ceremony.

## Goal

In one cup: collect the most points across the five events and become CHAMPION. Over many cups: a
higher cup total (the leaderboard score), which rewards fast times, long jumps, high arrow totals and
cup records, not just medals.

## Core loop

1. An event card names the event, shows the cup record and a one-line control hint; READY starts it.
2. Compete: rhythm tapping, timed presses and aiming, with slow motion on the big moments.
3. The results board shows every athlete's mark, points, medal and record bonus and the running total.
4. After five events: the medal table, then the podium ceremony and the result screen.

## Controls

Two big round touch buttons (house icons) in the bottom corners change per event (`events/*.ts`
`buttons()`); the keys are shown as key caps on desktop (`keyHelp` in `main.ts:19-25`, `showKeyHelp`).

- **Sprint:** LEFT / RIGHT alternately (← → or A D).
- **Hurdles:** RUN (dash icon; ← → A D) and JUMP (Space, ↑, W, Enter).
- **Long jump:** RUN and JUMP; hold JUMP at the board to raise the take-off angle, release to jump.
- **50 m freestyle:** STROKE (Space, →, D, Enter) and BREATHE (↑, W, Shift).
- **Archery:** drag on the screen (touch) or arrows / WASD to aim, SHOOT (fire icon; Space, Enter, Z).
- Space starts an event from its card; Esc or P pauses. Taps on the podium skip to the result once the
  title is up.

## Rules and mechanics

- **Entrants:** the player's platform character as a rigged Kenney Mini Character, plus three male
  rivals with base form 0.08, 0.40 and 0.72 (0 = best day, 1 = off day) (`PlayScene.ts:116-128`). Each
  event shifts a rival's form by up to ±0.3 at random and turns it into a mark between the event's best
  and worst rival marks (`scoring.ts:61-75`).
- **Tap rhythm** (`events/base.ts`, `Cadence` and `stride`): running speed follows the tap rate up to a
  useful rate (sprint 6.0 taps/s, hurdles and long jump 5.0; Easy 4.8 / 4.2), plus up to 6 % for an even
  rhythm, so mashing gains nothing.
- **Starts** (sprint, hurdles, swim): ON YOUR MARKS, SET, then the gun after 1.1–2.4 s. A press before the
  gun is a false start: a warning the first time, a disqualification the second on Normal; on Easy always
  just a warning. The reaction time is shown.
- **Sprint (100 m):** pressing the same side twice is a stumble (speed × 0.86). Top speed 11.2 m/s.
  Not finishing within 40 s is a DQ.
- **Hurdles (100 m):** ten hurdles from 13 m, every 8.5 m (`events/hurdles.ts:21`). The jump must clear
  the hurdle in the middle part of the flight (30–72 % on Normal, 14–86 % on Easy); a mistimed jump knocks
  it down (speed × 0.62, Easy 0.76), no jump at all costs more (× 0.45, Easy 0.6). Top speed 8.7 m/s.
- **Long jump:** three attempts, the best counts. Run up, press JUMP at the board (beyond it plus 0.10 m,
  Easy 0.25 m, is a FOUL), hold to raise the angle at 78°/s (Easy 52°/s), release near 45°. Distance =
  0.78 × v² / g × sin 2θ; the flight plays in slow motion. Three fouls = no mark.
- **50 m freestyle:** dive on the gun, then STROKE when the closing ring meets the target (beat 0.5 s,
  Easy 0.6 s; three judgement windows from 0.065 to 0.19 s, Easy 0.09 to 0.24 s). Off-beat or doubled
  strokes lose speed. The AIR bar empties in 7 s (Easy 9.5 s); BREATHE refills it and skips a stroke; with
  no air the swimmer slows to 45 %. Over 60 s is a DQ.
- **Archery:** six arrows at a target 50 m away, rings 1–10. The sight sways with breathing (0.085,
  Easy 0.045); the wind (up to ±4 points, Easy ±2; the first arrow ±1) pushes the arrow about one ring per
  point; each arrow auto-releases after 15 s (Easy 20 s). Easy shows a ghost marker where the wind will
  carry the arrow.
- **Points per event** (`scoring.ts:20-28`): sprint (14.5 − s) × 225, hurdles (19 − s) × 170, long jump
  m × 125, swim (36 − s) × 78, archery total × 17, never below 0. Medal bonus 200 / 120 / 60 / 0, cup
  record bonus 150 (records 9.85 s, 12.90 s, 8.60 m, 22.70 s, 58 points). A DQ or three fouls score 0 and
  no medal. The player wins every tie, in an event and in the standings.

## How a round ends

- **Win:** after the medal table and podium, `endGame({ win: place === 0, title, delay: 300 })` at
  `games/golden-podium/PlayScene.ts:461`. When the player tops the standings, `win: true` and the title is
  CHAMPION! / ŞAMPİYON!.
- **Loss:** the same call with `win: false` and the title YOU FINISHED 2nd / 3rd / 4th
  (`placeTitle` with an ordinal). The ceremony ends 6.5 s after it starts, or earlier on a tap, Space or
  Enter once the title is shown.
- **Other:** quitting from the pause menu. There is no early loss: a DQ or foul only zeroes that event.
- Reachability: a win is reachable on Normal (rival marks are tuned so a good run wins gold: a clean
  sprint at the useful rate runs about 9.7 s against the best rival's 10.1–10.4 s). Every cup reaches the
  end screen after all five events.
- Rewarded ads: no `ads` block in `main.ts`, so no continue and no double-score offer.

## Progression and difficulty

There is no ramp inside a cup: the five events are fixed in order and the rivals keep their base form.
The Easy/Normal switch (`difficulty: true`) changes every event's tuning (`SPRINT_TUNE`, `HURDLES_TUNE`,
`LONGJUMP_TUNE`, `SWIM_TUNE`, `ARCHERY_TUNE`) and the rivals' marks (`RIVAL_FORM`, slower and shorter
on Easy). Easy runs are practice and stay off the best and the leaderboard. Nothing is saved between cups.

## Scoring and records

The score is the player's cup total, set after every event (`PlayScene.ts:348`): the sum of event points,
medal bonuses and record bonuses. A perfect cup is around 7,000; `game.json` caps the platform score at
10,000 with a 45 s minimum duration. Higher is better.

## Modes

Solo against three computer rivals, Easy or Normal. No online play.

## Content

Five handcrafted events (`events/sprint.ts`, `hurdles.ts`, `longjump.ts`, `swim.ts`, `archery.ts`), three
3D venues built in `stadium.ts` (track with stands and crowd, pool, archery range) and a podium.

## Session length

Sprint about 10–12 s, hurdles 13–16 s, long jump three attempts of about 12 s, swim 23–28 s, archery six
arrows of 5–15 s; with cards, result boards, the medal table and the 6.5 s ceremony a cup takes 4–6 minutes.

## Presentation

3D (three.js through `@core/three`), modern style with a themed menu (`theme.ts`: podium steps, laurel
garland, gold medal behind the logo; the menu shows the player's character cheering on the podium).
Kenney Racing Kit, Nature Kit and Platformer Kit props, Mini Characters athletes animated with their own
clips (sprint, jump, fall, emote), Kenney medals, 3D particles and confetti, a crowd that cheers with a
synthesised crowd loop (`crowd-audio.ts`). Sound: Junkala gun, whistle, fanfares, coins and Kenney
impacts. Uses the player's platform character in 3D.

## Open questions and issues

1. **The guide says phones play it sideways.** The FAQ in `games/golden-podium/guide.json` answers "Can I
   play on a phone?" with "Yes, held sideways" (`guide.json:101`, TR "telefonu yan tutarak" at `:102`), but
   the game is adaptive (`game.json` `"orientation": "adaptive"`): phones get the 720×1280 portrait layout
   (`games/golden-podium/layout.ts:42`, used by the portrait branches at `PlayScene.ts:191` and `:433`).
