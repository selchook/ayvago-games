---
slug: simon-says
title: { en: Simon Says, tr: Simon Der Ki }
engine: phaser
orientation: portrait
structure: endless
modes: [solo]
win: none
ends_when: The player makes a third mistake (wrong pad or the answer ring runs out).
won_flag: never
levels: endless
session: 1.5–3 min (about 10–14 rounds at the playback and answer times in PlayScene.ts)
score: 5 × round per new correct note, plus 20 × round per finished round and 10 × round more for a clean round.
issues: 0
---

# Simon Says — game design document

## Pitch

The classic electronic memory toy on a round four-pad board: watch the pads light up with their
tones, then play the same tune back. Every round adds one note and the board gets faster.

## Goal

In one round: survive as many sequences as possible before the third mistake. Over many rounds:
beat the best score; longer sequences pay more because every payout is multiplied by the round number.

## Core loop

1. WATCH: the board plays the whole sequence, one flash and tone per note.
2. YOUR TURN: repeat it from the first note, each press before the centre ring empties.
3. Finish the sequence: round bonus, the sequence grows by one random pad, repeat.
4. A mistake costs a life and the same sequence replays.

## Controls

- **Touch / mouse:** tap a coloured pad on the ring (taps on the centre disc or outside the ring
  are ignored, `PlayScene.ts:91-97`). Pause button top right (core).
- **Keyboard:** ↑ / W / 1 green (top), → / D / 2 red (right), ↓ / S / 3 blue (bottom),
  ← / A / 4 yellow (left) (`PlayScene.ts:10`). Esc or P pauses.
- No on-screen touch buttons beyond the pads themselves.

## Rules and mechanics

- Four pads, each with a fixed synthesised square-wave tone (659, 440, 330, 554 Hz,
  `PlayScene.ts:9`), played through Phaser's Web Audio graph so the mute switch applies; a sampled
  tone is the fallback.
- The sequence starts empty; each round pushes one random pad (`PlayScene.ts:121`) and keeps the
  old notes.
- Playback: one note every `1.5 × step`, where `step = max(170, 520 − 24 × round)` ms
  (`PlayScene.ts:86-88`); full speed is reached in round 15. Presses during playback are ignored
  (state `show`).
- Answer timer: a ring in the centre empties over `timeMax = max(1.8, 3.2 − 0.05 × round)` seconds
  (`PlayScene.ts:145`) and refills after every correct press, so the limit is per note, not per
  sequence. At 35 % it turns red and an alarm sound plays once.
- A wrong pad (WRONG!) or an empty ring (TOO SLOW!) is a mistake (`PlayScene.ts:183-198`): one life
  lost, screen shake and red flash, then the same sequence replays after 1.3 s.
- Three lives for the whole run, never refilled.
- Every 5 rounds (rounds 6, 11, 16 ...) a SPEED UP! popup marks the tempo steps
  (`PlayScene.ts:124-127`); the tempo itself drops a little every round.
- No music during rounds (`main.ts:10`) so the pad tones stay clear.

## How a round ends

- **Loss:** the third mistake, by wrong pad or timeout: `endGame({ delay: 1200 })` at
  `games/simon-says/PlayScene.ts:195`. No `win`, no title, so the result screen shows the core
  "GAME OVER" heading.
- **Win:** none. The game is endless and only ends in a loss; `won_flag` is never true.
- **Other:** quitting from the pause menu (core) leaves without a result.
- Rewarded ads: the definition has no `ads` block, so no continue and no double-score offer.

## Progression and difficulty

- Within a run: the sequence length equals the round number; playback speeds up 24 ms per note per
  round until round 15; the per-note answer time drops 0.05 s per round from 3.15 s to the 1.8 s
  floor (round 28).
- No saved progress, no unlocks, no Easy/Normal switch (`difficulty` is not set in `main.ts`).

## Scoring and records

- Each correct press: `5 × round` points, paid only once per note per round (`paid` counter,
  `PlayScene.ts:161`): replaying after a mistake does not pay the earlier notes again.
- Finishing a sequence: `20 × round`, plus `10 × round` if the round had no mistake (PERFECT! popup
  from round 3).
- Example: a clean round 10 pays 500 + 200 + 100 = 800.
- The run's total is the score sent in GHA_END and kept as the best; higher is better.

## Modes

Solo only. No online play, no AI.

## Content

One board; the sequences are random (`Phaser.Math.Between(0, 3)` per round), nothing handcrafted.

## Session length

A run reaching round 12 spends about 40 s watching playback (sum of `n × 1.5 × step`), about 40 s
answering and about 25 s on the 1.2 s gaps and banners, plus three replays after mistakes: roughly
1.5–3 minutes for an average player who fails somewhere between rounds 8 and 15.

## Presentation

2D, retro style (the `retro` genre: Press Start 2P and Pixelify Sans), drawn entirely with Phaser graphics (dark board, four arc pads that light up and
scale, a centre disc with the round number, a progress chip `3 / 7` under the board). Sound: live
synthesised pad tones plus Junkala effects (error buzz, round and perfect jingles, a low-time alarm);
menu music only. No platform character.

## Open questions and issues

None found.
