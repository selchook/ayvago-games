---
slug: strike-alley
title: { en: Strike Alley, tr: Strike Salonu }
engine: phaser-3d
orientation: adaptive
structure: match
modes: [solo]
win: Bowl all ten frames for 150 pins or more (Great game!). A finished game under 150 is banked (Game complete): the score counts, win = false.
ends_when: The tenth frame (with its bonus balls) is finished and the player closes the summary.
won_flag: sometimes
levels: one game of 10 frames on one lane
session: 4–7 min (12–21 balls at about 15–20 s each, with walk-back, roll and replays)
score: The ten-pin total of the game (0–300): strikes 10 + next two balls, spares 10 + next ball.
issues: 0
---

# Strike Alley — game design document

## Pitch

3D ten-pin bowling in a glossy neon alley. Aim like a real bowler, by a stand board at the foul line and
a target arrow down the lane, flick the ball with spin, and watch it skid through the oil and hook on
the dry back end into pins that fall with real physics. Ten frames, real scoring, up to the perfect 300.

## Goal

Score as high as possible in one ten-frame game, ideally strikes all the way to 300; 150 or more makes
the game a win. Across games: beat the best score (Normal games only).

## Core loop

The bowler walks back to the ball return and takes the stance → pick the stand board and the target
board, set the spin → flick up (touch) or hold and release Space (keyboard) → the approach and release
→ the ball skids, hooks and hits the rack → call (strike, spare, split, gutter...), replay on strikes,
a tip for the next ball → sweep and next ball.

## Controls

- **Touch:** drag along the dots to choose the stand board and along the arrows to choose the target
  (slow drags move in finer steps), then flick up to bowl: a faster flick throws harder, a curved
  flick adds hook; the ◀ ▶ spin control steps the spin by 0.25; the LANE button switches the view; the
  tip chip applies the suggested move (`games/strike-alley/PlayScene.ts:32-37`, `controls.ts`).
- **Keyboard:** ← → (or A / D) move the board, ↑ / W switch to the target, ↓ / S back to the stand,
  Shift for half boards; hold Space or Enter while the speed meter swings and release to bowl; Z / X
  turn the spin; V lane view; H takes the tip; Esc pauses (`PlayScene.ts:1287-1332`). Space / Enter also
  skip replays. The keys are shown once on desktop and under the pause (`keyHelp`, `main.ts:113-120`).

## Rules and mechanics

- **Lane** (`sim.ts`): a 39-board lane (1.054 m wide) with gutters; the head pin 18.29 m (60 ft) from the
  foul line, seven arrows 15 ft down. Oil covers the first 12.2 m (μ 0.028), then a 1.6 m fade to the
  dry back end (μ 0.2) (`sim.ts:47-51`).
- **Ball:** 6.8 kg, released at 5.4–9.6 m/s (about 19–35 km/h) (`PlayScene.ts:25-26`), with spin from a
  big hook to a backup ball. A skid / hook / roll model opposes the contact slip with sliding friction,
  so the ball skids straight through the oil and hooks late (`sim.ts:7-13`). A ball past the lane edge
  drops into the gutter.
- **Pins:** ten rigid bodies shaped as columns of spheres along the real profile, solved with sequential
  impulses at 1/120 s in three sub-steps (pin-pin, ball-pin, floor, kickbacks, pit, hood); still pins
  sleep (`sim.ts:15-21`). The same hit can leave different pins.
- **Oil wear:** the oil line moves `oilWear` metres closer each frame (0.2 m Normal, 0.08 m Easy), so the
  ball hooks earlier; a tip warns at the start of frames 4 and 7 (`PlayScene.ts:848-851`).
- **Calls:** strike, spare, split (fresh rack only, `isSplit`), split converted, gutter, miss, count
  (`PlayScene.ts:46, 1499-1513`); a rack view shows the standing pins.
- **Tips:** after each ball a chip says how far the ball missed the pocket, or which pin to aim at for
  the spare; taking it moves the line. A fresh rack restores the line of the last first ball.
- **Easy vs Normal** (`tuning.ts`): Easy shows the ball's whole path before bowling, steers a ball
  heading close to the pocket into it (pocket assist 0.13), softens the hook to 65%, lowers aim
  sensitivity and wears the oil more slowly. The physics are the same.

## How a round ends

When the score sheet is over (ten frames, with the tenth frame's bonus balls, `scoring.ts`) the camera
moves to the deck and a Summary panel shows the card; closing it ends the round at
`games/strike-alley/PlayScene.ts:1777-1778`, the only `endGame` call:
`endGame({ win: won, banked: !won, title: t(won ? 'gameWon' : 'gameDone'), delay: 300 })` with
`won = total >= WIN_PINS`. The line is `WIN_PINS = 150` (`PlayScene.ts:43`), a solid amateur game.

- **Win, great game:** a total of 150 or more (`win: true`), title "GREAT GAME!" / "HARİKA OYUN!". GHA_END sends `won: true`. A 200+ game also plays a fanfare
  when the summary opens (`PlayScene.ts:1780`).
- **Banked, game complete:** a total under 150 (`banked: true`), title "GAME COMPLETE" / "OYUN TAMAMLANDI". The score counts and the result screen is
  dressed like a win, but GHA_END sends `won: false` and no continue is offered.
- **Loss:** none; there is no way to fail.
- **Other:** quitting from the pause menu.
- **Win reachable?** Yes: a spare in every frame with five pins or more on the first ball makes 150;
  every strike adds to that.
- **Ads:** no `ads` block in `main.ts`: no rewarded continue, no 2× reward.

## Progression and difficulty

Within a game only the oil wear changes the lane: the line that struck in frame 1 must move later on.
The menu's Easy / Normal toggle (`difficulty: true`) selects the tuning. No unlocks or saved progress
beyond the best score.

## Scoring and records

Standard ten-pin scoring (`scoring.ts:1-40`): a strike counts 10 plus the next two balls, a spare 10
plus the next ball, any other frame its pins; a strike or spare in the tenth earns bonus balls. The
running total (`setScore(this.sheet.total())`, `PlayScene.ts:1499, 2011`) is the round score in
GHA_END, 0–300; higher is better. `game.json` declares `scoring: { maxScore: 300, minDurationMs: 40000 }`
for the platform's checks. Easy games do not set the best. A 200+ game plays a fanfare.

## Modes

Solo only, Easy / Normal. No opponent or multiplayer.

## Content

One lane (lane 7) with a procedural alley, pins and ball (`alley.ts`), a pinsetter with sweep and table,
three Kenney Mini Characters spectators who cheer or groan, and the player's bowler.

## Session length

Ten frames are 12 balls for a perfect game and up to 21 balls otherwise; each ball, with the walk back,
the approach, the roll, the call and an occasional replay, takes about 15–20 s. A game lasts about 4–7
minutes.

## Presentation

3D (three.js through `@core/three`), adaptive (built for a phone held upright, landscape on desktop),
with the game's own menu theme (lane-wood neon buttons, a scorecard, a ball smashing pins). The bowler is
the player's platform character as a rigged Kenney Mini Character (`playerCharacter3d()`,
`main.ts:54`) with a full approach animation. Juice: strike replays, pin particles, callouts, crowd
reactions, an overhead screen above the pins. Sounds: Kenney `sfx-impact` and `sfx-interface` for ball
and pins, `oga/junkala-sfx` for calls and fanfare; the core's `level2` track during play.

## Open questions and issues

None found.
