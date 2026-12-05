---
slug: brick-breaker
title: { en: Brick Breaker, tr: Tuğla Kırıcı }
engine: phaser
orientation: portrait
structure: levels
modes: [solo]
win: Clear all 10 hand-made levels.
ends_when: The player clears level 10 (win) or loses the last ball with no lives left (loss).
won_flag: sometimes
levels: 10
session: 5–10 min for a typical losing run, 15–25 min for a full clear (about 1.5–2.5 min per level)
score: Broken bricks (10 × combo up to x8, + 2 × level index), 5 per crack, 25 per capsule, plus a level-clear bonus.
issues: 1
---

# Brick Breaker — game design document

## Pitch

Classic Breakout with a finish line: bounce a ball off a paddle, smash ten designed brick walls
with multi-hit, armour and steel bricks, and catch falling capsules for a wide paddle, multiball,
slow ball or an extra life.

## Goal

Break every breakable brick in each of the ten levels without dropping all balls, and finish
level 10 ("The Core") to win. Over many rounds: a higher best score (combos and lives held raise it).

## Core loop

1. Position the paddle and launch the ball (or let it auto-launch after 4 s).
2. Angle rebounds with the paddle to send the ball into the wall; chain breaks for combo.
3. Catch capsules as they fall.
4. Clear the wall, bank the bonus, next level starts with a fresh ball on the paddle.

## Controls

- **Touch / mouse:** slide anywhere below the top bar (y > 130) and the paddle eases to the finger;
  lifting the finger launches (`PlayScene.ts:84-87`). No on-screen buttons.
- **Keyboard:** ← → or A / D move the paddle at 900 px/s; Space, ↑, W, Enter or Z launches;
  Esc or P pauses.
- **Gamepad:** house mapping (stick / d-pad moves, A launches).

## Rules and mechanics

- **Field:** portrait 720 × 1280; the field runs from x 16 to 704 and from y 146 (below the second
  HUD row); paddle at y 1150 (`PlayScene.ts:14-16`). Below the paddle a dashed red laser line marks
  the drop zone.
- **Paddle:** 150 px wide, 34 px tall. The bounce angle depends on where the ball lands: centre goes
  straight up, the edges up to ±62° (`PlayScene.ts:399-400`).
- **Ball:** radius 13. A guard keeps the vertical component at least 22% of the speed so the ball
  never loops horizontally (`PlayScene.ts:413-414`). Sub-stepped collision, 6 px per step.
- **Bricks** (`levels.ts`): 10 columns. Lowercase letter = 1 hit, uppercase = 2 hits, `K` armour =
  3 hits, `#` steel = unbreakable. Cracks show remaining hits. A level is cleared when only steel
  is left (`PlayScene.ts:259`).
- **Capsules:** a broken brick drops one with chance 0.15 while fewer than 3 are falling
  (`PlayScene.ts:258`); 8% of drops are +1 LIFE, the rest evenly W / M / S
  (`PlayScene.ts:263`). They fall at 230 px/s.
  - W (wide): paddle 225 px for 12 s.
  - S (slow): ball speed × 0.68 for 10 s.
  - M (multiball): two extra balls at ±0.45 rad from a live ball, max 12 balls.
  - + (life): +1 life, max 6.
  Wide and slow show a chip with a draining bar at the bottom right.
- **Lives:** 3. A life is lost when the last ball falls below the screen; it resets the combo and
  cancels wide and slow (`PlayScene.ts:326-341`). A new ball sits on the paddle.

## How a round ends

- **Win:** clearing level 10. After the clear banner and a 1.6 s delay, `this.level >= LEVELS.length`
  calls `endGame({ win: true })` at `games/brick-breaker/PlayScene.ts:318`. No title, so the result
  screen shows "YOU WIN!" / "KAZANDIN!". Reachable: every level has an opening into its breakable
  bricks; the player must clear all ten.
- **Loss:** the last ball falls with no lives left: `endGame()` at
  `games/brick-breaker/PlayScene.ts:338`, `win = false`, title "GAME OVER" / "OYUN BİTTİ".
- **Other:** quitting from the pause menu returns to the menu without a result screen.

Rewarded ads: no `ads` option in `main.ts`, so no continue and no 2× offer.

## Progression and difficulty

- Base ball speed per level: `min(900, 560 + 30 × levelIndex)`, i.e. 560 px/s on level 1 to
  830 px/s on level 10 (`PlayScene.ts:110`).
- Every 8th paddle hit adds 20 px/s up to 980 ("SPEED UP!") (`PlayScene.ts:402`); the bonus is
  reset when the next level loads.
- Layouts get denser and tougher: 2-hit bricks from level 2, steel from level 3, 3-hit armour from
  level 7, a steel-walled "Fortress" (9) and a fully armoured "Core" (10).
- No menu difficulty option and no saved progress: every run starts on level 1.

## Scoring and records

- Cracking a multi-hit brick: 5 (`PlayScene.ts:242`).
- Breaking a brick: `10 × min(8, combo) + 2 × levelIndex` (`PlayScene.ts:246`). The combo counts
  breaks since the ball last touched the paddle and resets on a paddle hit or a lost life; a chip
  shows it from x2.
- Catching a capsule: 25.
- Level clear: `250 + 100 × levelIndex + 50 × lives` (`PlayScene.ts:301`).

The running total is the score sent to ayvago.com, higher is better. A win does not add an
extra bonus beyond the last level clear.

## Modes

Solo only.

## Content

Ten handcrafted layouts in `levels.ts`: Rainbow, Pyramid, Checkerboard, Invader, Heart, Gates,
Diamond, Columns, Fortress, The Core (names in `main.ts` strings, TR and EN). Seven brick colours
from Kenney puzzle2 tiles, a plain and a framed variant each.

## Session length

Early walls (40–60 bricks at 560–620 px/s) take about a minute; the armoured late levels 2–3 min.
A full clear is about 15–25 min; a typical player loses on level 4–7 after 5–10 min.

## Presentation

2D, retro style (the "retro" genre: Press Start 2P / Pixelify Sans, scanlines), portrait. Kenney puzzle2 bricks, paddle and ball on a drawn synthwave backdrop
with a neon field frame (`art.ts`). Juice: bricks bounce in, shatter into four tumbling pieces,
glows and rings, combo-coloured ball trail, shake on breaks and lost lives, sliding level banners.
Audio: Junkala bleeps and impacts (combo raises the break pitch), a low-health alarm on the last
life, Kenney NES jingle on level clear; music track `level1` during play. No platform character.
The menu runs an attract-mode rally (`menu.ts`).

## Open questions and issues

1. The level loader indexes `LEVELS[this.level % LEVELS.length]` and the banner name the same way
   (`PlayScene.ts:109`, `PlayScene.ts:131`), as if the game looped after level 10, but the run always
   ends at `PlayScene.ts:318` first. The modulo is dead code; a designer may want to decide whether
   an endless loop (with the speed cap) should exist for the leaderboard, since a full clear caps
   the score.
