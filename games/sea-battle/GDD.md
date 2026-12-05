---
slug: sea-battle
title: { en: Sea Battle, tr: Amiral Battı }
engine: phaser
orientation: portrait
structure: match
modes: [vs-ai, online-2p]
win: Online only, sink the friend's whole fleet first; solo runs have no win.
ends_when: Solo, the rival sinks the player's fleet a second time; online, one fleet is sunk or the opponent leaves.
won_flag: sometimes
levels: 5 rival ranks (Cadet to Admiral; 2 on Easy), then endless battles at the top rank
session: 3–5 min per battle; a solo run of 2–5 battles is 10–25 min
score: Solo, 10–50 per hit in a streak, 40 per sunk square, 300 × rank + 5 × accuracy % + 50 × streak per victory; online, a separate formula.
issues: 0
---

# Sea Battle — game design document

## Pitch

The pencil-and-paper classic (Amiral Battı) on two 10 × 10 seas: hide your five ships, then shell
the enemy sea square by square. A hit lets you fire again, so one good find can sink a whole ship
in a single turn.

## Goal

Solo: win battle after battle against rival admirals who aim better after every defeat, before two
lost battles end the run, for a high score. Online: sink the friend's fleet first.

## Core loop

1. DEPLOY YOUR FLEET: ships start in a random layout; drag, rotate or AUTO, then READY.
2. BATTLE!: the enemy sea fills the screen, your fleet shrinks to a map below it.
3. FIRE!: pick a square. Splash = miss, the turn passes; explosion = hit, fire again; SUNK! reveals the
   ship's outline and crosses it off the enemy fleet list.
4. The rival fires at your map the same way. The first fleet fully sunk loses.

## Controls

- **Deploying, touch / mouse:** drag a ship to move it (red tint where it does not fit, it snaps back),
  tap a ship to rotate it, tap open water to move the selected ship there; ROTATE, AUTO and READY buttons.
- **Deploying, keyboard:** arrows / WASD move the selected ship (jumping over others), R or Z rotates,
  Shift or Tab selects the next ship, X auto-places, Space or Enter is READY (`PlayScene.ts:86-96`).
- **Battle:** tap or click a square of the enemy sea to fire (mouse hover aims); arrows / WASD move the
  crosshair (wrapping), Space or Enter fires. Firing at a known square buzzes.
- Esc or P pauses a solo game; online games have no pause.

## Rules and mechanics

- **Fleet** (`fleet.ts:3`): Carrier 5, Battleship 4, Cruiser 3, Submarine 3, Destroyer 2, straight and
  non-overlapping. `randomFleet()` also keeps ships from touching in its first 150 attempts. Touching is
  allowed in manual placement.
- **Turns:** a hit or sink fires again; a miss passes the turn. Solo, the player fires first in odd
  battles (`PlayScene.ts:366`); online, the round's starter fires first.
- **Rival gunnery** (`fleet.ts:142-200`), rank 0–4: Cadet shoots at random and follows a hit only half
  the time; Sailor follows hits and extends lines of two; Captain adds parity hunting by the smallest
  ship left; Commodore and Admiral shoot by a probability density of every possible ship placement,
  the Admiral also on a checkerboard and with almost no noise. Easy stops at Sailor (`EASY_TOP = 1`) and
  fires 30 % of its shots at a random unknown square (`EASY_WILD`).
- **Ladder:** each victory promotes the rival one rank (capped); a defeat costs one of 2 lives and resets
  the streak. The player keeps their last layout into the next deployment.
- **Online:** both deploy at once against a 75 s clock (`PLACE_SECONDS`, `PlayScene.ts:9`); at 0 the
  fleet locks as it stands (`PlayScene.ts:277-282`). Each shot is sent to the owner, whose game answers
  hit / miss / sunk, so neither side ever holds the other's layout.
- When the CPU wins, its surviving ships surface on the enemy sea.

## How a round ends

- **Solo loss (run over):** the second lost battle: `endGame({ delay: 2600 })` at
  `games/sea-battle/PlayScene.ts:738`. No `win`, no title: "GAME OVER". Victories never end the run, so a
  solo run always ends in a loss.
- **Online:** the first fully sunk fleet: `endGame({ win, title, delay: 2400 })` at
  `games/sea-battle/PlayScene.ts:729`, `win: true` with YOU WIN! for the player who sank the other's fleet,
  YOU LOSE for the other. No draw is possible.
- **Online, opponent leaves:** the core ends the game with `win: true` and the "opponent left" title
  (`src/core/ArcadeScene.ts:77`).
- **Other:** quitting from the solo pause menu.
- Reachability: an online win is the normal outcome of a game for one of the two players; solo has no win.
- Rewarded ads: no `ads` block in `main.ts`, so no continue and no double-score offer.

## Progression and difficulty

The rival climbs one rank per victory (five ranks on Normal, two on Easy); the HUD shows the level,
the rank's name and the streak. Easy/Normal switch (`difficulty: true`); Easy runs are practice and
stay off the best and the leaderboard. Nothing is saved between runs.

## Scoring and records

- Solo, each hit: `10 × min(streak of hits, 5)` (10, 20, 30, 40, 50), the streak resetting on a miss
  (`PlayScene.ts:486`).
- Solo, each sunk ship: `40 × its length` (`PlayScene.ts:493`).
- Solo, victory: `300 × (rank + 1) + 5 × accuracy % + 50 × win streak` (`PlayScene.ts:734`).
- Online: the score is set at the end to `300 + 3 × accuracy %` on a win or `10 × hits` on a loss
  (`PlayScene.ts:728`).
- The total goes to GHA_END and the best (Normal solo runs only for the best); higher is better.

## Modes

- **Solo against the computer**, Easy or Normal, with the rank ladder above.
- **Online, two players** (`"multiplayer": true`): simultaneous deployment with a clock, then alternating
  fire with the hit-again rule; the opponent's name and the deployment clock in HUD chips.

## Content

One 10 × 10 sea and one fleet; ship sprites are drawn on canvas, layouts are random or the player's own.

## Session length

A battle takes about 40–60 player shots and as many rival shots, at 1–3 s for the player and 0.5–1 s for
the rival, plus deployment: 3–5 minutes. An average solo player wins 1–3 battles before the second loss:
10–25 minutes.

## Presentation

2D, modern style. Drawn seas with glints, canvas-drawn grey hulls, arcing shells with glow, splash rings,
explosions with fire and smoke particles (Kenney Particle Pack), shake and flashes on a sink, a
VICTORY / FLEET SUNK banner with accuracy. Junkala sounds. No platform character.

## Open questions and issues

None found.
