---
slug: color-wheel
title: { en: Color Wheel, tr: Renk Çarkı }
engine: phaser
orientation: portrait
structure: endless
modes: [solo]
win: none
ends_when: The first dot that strikes a segment of another colour ends the run.
won_flag: never
levels: endless
session: 1–3 min (waves of 11, 14, 17 … dots at about 15 s a wave; most players fall in waves 4–8)
score: 10 per matched dot and 30 per rainbow dot, times the streak multiplier (x1–x8), plus 50 × the wave number per cleared wave.
issues: 1
---

# Color Wheel — game design document

## Pitch

A ring of coloured segments sits in the middle of the screen and coloured dots fly at it from every
side. Turn the ring so each dot strikes the segment of its own colour; one wrong colour and the ring
shatters.

## Goal

In one round: survive as many waves as possible and build the streak multiplier. Over many rounds:
beat the best score. There is no final wave.

## Core loop

1. A dot spawns at the edge of the play area and flies straight at the ring; a faint line and a mark
   on the ring edge show where it will land.
2. Turn the ring one segment at a time (or drag it) to put the matching colour there.
3. The dot hits, scores and raises the streak; every 5 hits in a row raise the multiplier.
4. Clear the wave for a bonus; the next wave is longer and faster.

## Controls

- **Touch / mouse:** tap the left half of the screen to turn the ring one segment anticlockwise, the
  right half to turn it clockwise (the step happens on pointer-down). Moving the finger more than
  26 px turns the tap into a drag: the step is undone and the ring follows the finger round the
  centre, snapping to the nearest segment on release (`games/color-wheel/PlayScene.ts:147`–`183`).
  Two curved arrows at the bottom show which way each half turns. The top-right corner is kept for
  the pause button.
- **Keyboard:** ← or A one step anticlockwise, → or D one step clockwise; Esc or P pauses.

## Rules and mechanics

- **The ring** (centre 360, 720; radius 124, band 50 px) has 4 segments in waves 1–3, 5 in waves 4–6
  and 6 from wave 7 (`nextWave`, `PlayScene.ts:190`). Each time it grows, its colours are shuffled and
  the rotation resets, with a "NEW COLOUR!" banner.
- **Colours** carry a symbol each (red circle, blue square, yellow triangle, green diamond, purple
  plus, cyan star; `games/color-wheel/symbols.ts`), on the ring and on the dots.
- **Dots** (radius 26) fly in along a fixed angle at a speed that brings every dot to the ring in the
  wave's travel time. A dot lands on the segment under its angle at the moment it arrives
  (`resolve`, `PlayScene.ts:326`).
- **Rainbow dots** (7 % of single dots from wave 3) match any segment and are worth 30 instead of 10.
- **Pairs:** from wave 5 some dots come two at once from two segment directions; their colours always
  fit one ring position (`PlayScene.ts:222`–`235`). Chance per dot `min(0.3, 0.06 × (wave − 4))`.
- **Fairness:** the wave planner spaces arrivals so that two consecutive dots needing different ring
  positions are at least 0.16 s + 0.15 s per step apart (`MIN_GAP`, `TURN_TIME`, `PlayScene.ts:12`),
  so a wave can always be matched by tapping.
- **Per wave** (`PlayScene.ts:203`–`207`):
  - dots: `8 + 3 × wave` (11, 14, 17 …);
  - travel time: `max(1.05, 2.35 − 0.13 × (wave − 1))` s;
  - base gap between arrivals: `max(0.32, 0.85 − 0.06 × (wave − 1))` s, each ×0.85–1.45 (pairs 1.9×).
- **Wrong colour:** the run ends at once (see below).

## How a round ends

- **Loss:** a non-rainbow dot strikes a segment of another colour: `lose()` calls
  `this.endGame({ title: t('wrong'), delay: 1100 })` at `games/color-wheel/PlayScene.ts:393`. No `win`;
  the result screen's title is "WRONG COLOUR!" / "YANLIŞ RENK!".
- **Win:** none. Waves never run out; the only end is the first mistake (or quitting from the pause
  menu, which shows no result screen).
- **Ads:** no `ads` block in `games/color-wheel/main.ts`, so no continue and no 2× reward.

## Progression and difficulty

- Within a round, wave by wave: more dots, shorter travel time, tighter gaps, a 5th colour at wave 4,
  a 6th at wave 7, rainbow dots from wave 3, pairs from wave 5.
- Caps: pair chance 30 % at wave 9, gap 0.32 s at wave 10, travel time 1.05 s at wave 11. After that
  only the number of dots per wave keeps growing.
- One mistake ends the run, so there are no lives to manage.
- No difficulty option and nothing saved besides the best score.

## Scoring and records

- A matched dot: 10 × multiplier; a rainbow dot: 30 × multiplier.
- Multiplier `min(8, 1 + floor(streak / 5))` (`PlayScene.ts:360`), shown in the centre of the ring
  (yellow, green from x3, pink from x5). The streak never resets during a run, because a miss ends it.
- A cleared wave: 50 × the wave number (`waveClear`, `PlayScene.ts:372`).
- The running total is the score sent in GHA_END and kept as the best; higher is better. The HUD shows
  the score and "WAVE n" in the right slot.

## Modes

Solo only.

## Content

No handcrafted waves: each wave is generated from the formulas above with the shared `rng`.

## Session length

Wave 1 takes about 15 s (11 dots roughly a second apart, plus the travel time and a 1.3 s pause after
clearing); later waves have more dots arriving faster, so each wave stays around 15–20 s. Most
players miss once the fifth colour and the pairs arrive (waves 4–8), giving rounds of about 1–3 min.

## Presentation

2D, modern style, fixed portrait (720×1280). Everything is drawn in code: the segmented ring with
symbols, dots with highlights, guide lines and impact marks, slowly turning background rays in the ring
colours. Juice: ring kick and white segment flash on each hit, bursts, combo popups, rising hit pitch
with the streak, a shatter with shake and red flash on a miss. Sounds from `oga/junkala-sfx` (menu move,
coins, power-ups, blip, fanfare, damage) and Kenney `sfx-impact` (glass). No platform character.

## Open questions and issues

1. **The ramp stops at wave 11.** Travel time, gap and pair chance all reach their caps by wave 11
   (`games/color-wheel/PlayScene.ts:203`–`206`); from then on waves only get longer (`8 + 3 × wave`
   dots). A strong player's run becomes an endurance test rather than a rising challenge.
