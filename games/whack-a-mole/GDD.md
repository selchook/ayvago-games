---
slug: whack-a-mole
title: { en: Whack-a-Mole, tr: Köstebek Avı }
engine: phaser
orientation: portrait
structure: endless
modes: [solo]
win: none
ends_when: A 30 s round ends below its hit target (TIME'S UP), or the player hits a third bomb (GAME OVER).
won_flag: never
levels: endless 30 s rounds; the target rises to 50 by round 14, then holds
session: 2–5 min (4–8 rounds of 30 s plus about 3 s of banners each)
score: 10 per animal and 50 per golden animal times a streak multiplier up to x4, −20 per bomb, plus a round-clear bonus.
issues: 0
---

# Whack-a-Mole — game design document

## Pitch

The fairground game on a sunny meadow: nine holes, fourteen Kenney animals popping up for a moment,
and bombs with sparking fuses you must not touch. Hit the round's target in 30 seconds to move on.

## Goal

Clear as many 30-second rounds as possible; each round asks for four more hits than the last up to
round 8, then two more up to a target of 50 from round 14. Over many rounds the goal is a higher best
score.

## Core loop

1. Round banner: ROUND n and TARGET, then GO! after 1.3 s.
2. Hit animals as they pop up, skip the bombs, keep the streak going for a multiplier.
3. The round runs its full 30 s; at zero the target is checked.
4. Target met: ROUND CLEAR! with a bonus, 1.7 s pause, next round. Target missed: the game ends.

## Controls

- **Touch / mouse:** tap a hole or the animal above it (hit box 210 px wide, from 175 px above the
  hole to 70 px below). The mallet swings wherever you tap; the pause button corner is excluded.
- **Keyboard:** each hole has a key in grid layout: Q W E / A S D / Z X C, the numpad 7 8 9 / 4 5 6 /
  1 2 3 and the number keys 1–9 (top-left = 1). Or move a yellow ring with the arrow keys and hit with
  Space / Enter. Key repeats are ignored. Esc or P pauses. Key letters are drawn next to the holes on
  non-touch devices.
- **Gamepad:** house mapping (D-pad moves the ring, A hits).

## Rules and mechanics

- **Board:** 3 × 3 holes at x 150 / 360 / 570, y 520 / 760 / 1000 (`PlayScene.ts:20-21`).
- **Round:** 30 s (`ROUND_TIME`, `PlayScene.ts:22`); target `10 + 4 × (round − 1)` hits up to round 8
  (38), then `min(50, 38 + 2 × (round − 8))` (`quotaFor`, `PlayScene.ts:25-30`, used at
  `PlayScene.ts:175`): 40, 42 … 50 from round 14. The round always runs to zero, even after the target is reached; the last 5 s
  tick with a rising pitch.
- **Spawning** (`pop()`, `PlayScene.ts:217`): every `max(0.32, 0.95 − 0.09 × (round − 1)) × 0.8–1.2` s
  one critter pops; from round 4 a second one pops with 25 % chance. At most
  `min(4, 1 + ceil(round / 2))` holes are occupied at once.
- **Kinds:** bomb with chance `min(0.3, 0.1 + 0.035 × (round − 1))`; otherwise a golden animal with
  8 % chance, else a normal animal (14 Kenney round animals, all equal).
- **Time up:** `max(0.5, 1.25 − 0.1 × (round − 1))` s × 0.85–1.15, × 0.7 for gold and × 1.4 for bombs
  (`PlayScene.ts:248`).
- **Hit:** an animal adds to the target count and scores; a bomb explodes: −1 life, −20 points,
  combo reset (`explode()`, `PlayScene.ts:321`).
- **Streak:** every hit adds to the combo; multiplier `min(4, 1 + floor(combo / 5))`
  (`PlayScene.ts:295`). Tapping an empty hole or letting an animal duck away unhit resets it; a bomb
  that hides by itself does not.
- **Lives:** 3 (`MAX_LIVES`), shown as HUD hearts, never restored.

## How a round ends

- **Loss, time up:** the 30 s run out with `hits < quota` → `endRound()` calls
  `endGame({ title: t('timeUp'), delay: 700 })` at `games/whack-a-mole/PlayScene.ts:212`. No `win`;
  the result screen shows **TIME'S UP!** / **SÜRE DOLDU!**.
- **Loss, bombs:** the third bomb is hit → `endGame({ delay: 900 })` at
  `games/whack-a-mole/PlayScene.ts:344`. No `win`, no title: **GAME OVER** / **OYUN BİTTİ**.
- **Win:** none. A cleared round always starts the next one (`PlayScene.ts:209`); `win: true` is never
  passed.
- **Other:** Retry / Menu in the pause overlay abandon the run without GHA_END.
- **Ads:** no `ads` block in `main.ts`: no continue and no 2× reward.

## Progression and difficulty

Within a run every round raises the target and tightens every knob: target +4 a round up to round 8,
then +2 a round up to 50 (round 14); spawn interval (floor 0.32 s from round 8, `PlayScene.ts:369`),
up time (floor 0.5 s from round 9), holes open at once (4 from round 5), bomb share (30 % from
round 7), double pops from round 4. From round 14 nothing changes: the hardest round asks for 50 of
the roughly 75 animals that pop up in its 30 s (about 94 spawn events × 1.25 pops, 70 % of them
animals), so a third is left as a margin for misses. A simulation of the spawn loop with a bot that
never touches bombs clears it every time when the bot reacts in 0.22 s (74 hits) or 0.32 s (70
hits), and 99 % of the time at 0.4 s reaction with 0.28 s between taps and 6 % whiffs (61 hits); a
slower player (0.5 s, 0.42 s, 10 % whiffs: 41 hits) ends around rounds 9–12. The run ends at the
player's skill, by a short round or the third bomb. Nothing carries across runs except the best score.
There is no Easy / Normal switch.

## Scoring and records

- Animal 10, golden animal 50, times the streak multiplier (x2 from the 5th hit in a row, x3 from the
  10th, x4 from the 15th).
- Bomb −20 (the score never goes below 0).
- Round clear bonus `50 × round + 20 × lives left` (`PlayScene.ts:199`).
- The final total is the score sent in GHA_END and kept as the best; higher is better.

## Modes

Solo only.

## Content

One meadow scene, 9 holes, 14 animal sprites, a bomb sprite. Rounds are generated from the formulas
above; there are no handcrafted levels.

## Session length

About 2–5 minutes. Rounds 1–5 (targets 10–26) are comfortable for most players; round 6–8 (targets
30–38 at up times near 0.6 s, with a quarter of pops being bombs) is where a typical run ends. Strong
players go on to rounds 9–14 (targets 40–50) and beyond, where only the three lives end the run. Each
round costs 30 s plus about 3 s of banners.

## Presentation

2D, modern art style with Kenney animals (round set), Kenney foliage and particle sprites, a mallet
drawn at run time; the result and HUD follow the house style (lives as hearts, a target bar chip,
time in the right slot). Juice: squash-and-stretch on hits, sparks and leaves, a soft screen flash,
shake and smoke on bombs, a whistle on GO!, rising ticks in the last 5 s. Sounds from
`oga/junkala-sfx`. Fixed portrait; it does not use the player's platform character.

## Open questions and issues

None found.
