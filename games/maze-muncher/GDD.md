---
slug: maze-muncher
title: { en: Maze Muncher, tr: Labirent Yiyici }
engine: phaser
orientation: portrait
structure: endless
modes: [solo]
win: none
ends_when: A ghost catches the muncher when no lives are left (3 lives, +1 at 10,000 points).
won_flag: never
levels: endless (one maze, refilled every level)
session: 5–10 min (about 1.5–2 min per board, most runs end on level 3–6)
score: Dots 10, pellets 50, ghosts 200–1,600 per blue spell, fruit 100–5,000, 250 × level per cleared board.
issues: 0
---

# Maze Muncher — game design document

## Pitch

A Pac-Man-style maze chase: eat every dot in the maze while four ghosts with different hunting
minds close in, then swallow a power pellet and turn the hunt around.

## Goal

Clear the board of all 146 dots and 4 power pellets, again and again as the ghosts speed up.
Over many rounds: a higher best score.

## Core loop

1. Steer through the corridors eating dots; queue the next turn before a junction.
2. Read the four ghosts and avoid being cornered.
3. Eat a power pellet, chase blue ghosts for the doubling chain.
4. Grab the fruit when it appears; clear the board, next level is faster.

## Controls

- **Touch:** the house floating stick anywhere on screen; the held direction waits as the next turn
  (`PlayScene.ts:274-288`). A "Touch and drag to steer" hint shows on touch devices.
- **Keyboard:** arrow keys or W A S D. The opposite direction reverses at once, even mid-corridor
  (`PlayScene.ts:290-295`). Esc or P pauses.
- **Gamepad:** house mapping (d-pad / stick).

## Rules and mechanics

- **Maze:** one handmade 19 × 21 board, 36 px cells (`PlayScene.ts:6-29`), with a wrap-around tunnel
  on row 9, a ghost house with a door the muncher cannot pass, and a fruit spot below it.
- **Muncher:** starts at (9,15); speed `min(8.4, 6 + 0.3 × (level − 1))` tiles/s, +0.4 while ghosts
  are blue (`PlayScene.ts:389-391`). Lives: 3, plus one extra life once at 10,000 points
  (`PlayScene.ts:432-435`).
- **Ghosts** (`PlayScene.ts:345-401`), classic target rules:
  - Red: targets the muncher; leaves the house at once. With fewer than 20 dots left it never
    scatters and is 10% faster.
  - Pink: four tiles ahead of the muncher's facing.
  - Cyan: the point mirrored through two tiles ahead of the muncher from red's position.
  - Orange: chases while more than 6 tiles away, else heads for its corner.
  - Release from the house after 0 s (red is outside), 1 s, `max(1.5, 5 − 0.5 × level)` s and
    `max(2.5, 9 − level)` s.
  - Speed `min(8.6, 5.5 + 0.38 × (level − 1))` tiles/s; 3 in the tunnel and in the house;
    eyes return home at 13.
  - Scatter/chase schedule in seconds: level 1 `[7,20,7,20,5,20,5]`, levels 2–4 `[7,20,7,20,5,40,1]`,
    level 5+ `[5,20,5,20,5,40,1]`, then chase forever. Every switch reverses the ghosts. The timer
    pauses while the ghosts are blue.
- **Power pellet:** ghosts turn blue for `max(1.5, 7 − 0.7 × level)` s (6.3 s on level 1, 1.5 s from
  level 8), reverse, wander randomly and slow to `3.4 + 0.05 × level`. They flash white in the last
  2 s. A blue ghost touched is eaten; its eyes run back to the house and it comes out normal.
- **Fruit:** after 50 and 120 items eaten in a level, for 9 s, worth
  100 / 300 / 500 / 700 / 1,000 / 2,000 / 3,000 / 5,000 by level (5,000 from level 8)
  (`PlayScene.ts:33-34`, `PlayScene.ts:431`, `PlayScene.ts:541`).
- **Death:** a non-blue ghost on the same tile or within 0.65 tiles costs a life; everyone returns to
  the start, eaten dots stay eaten (`PlayScene.ts:459-477`).

## How a round ends

- **Loss:** the muncher is caught with no lives left: after the 1.4 s death animation, `endGame()` at
  `games/maze-muncher/PlayScene.ts:473`. No `win`, so `win = false`; the title is "GAME OVER" /
  "OYUN BİTTİ".
- **Win:** none. Clearing the board (`levelClear()`, `PlayScene.ts:447`) only flashes the walls and
  refills the same maze for the next level (`PlayScene.ts:506-511`). The game is endless.
- **Other:** quitting from the pause menu returns to the menu without a result screen.

Rewarded ads: no `ads` option in `main.ts`, so no continue and no 2× offer.

## Progression and difficulty

Each level: the muncher gains 0.3 tiles/s (cap 8.4 at level 9), the ghosts 0.38 (cap 8.6 at
level 9), so the ghosts match the muncher around level 8 and are faster from level 9; the blue
spell shrinks by 0.7 s down to 1.5 s at level 8; late ghosts leave the house sooner; the scatter
phases get shorter from level 2 and level 5. From level 9 every board plays the same. No menu
difficulty, no saved progress. The fruit icons of the last six levels sit bottom right.

## Scoring and records

- Dot 10, power pellet 50 (`PlayScene.ts:416`, `PlayScene.ts:422`).
- Ghosts in one blue spell: 200, 400, 800, 1,600 (`PlayScene.ts:481`).
- Fruit: see above. Board clear: 250 × level (`PlayScene.ts:456`).

The running total is the score sent to ayvago.com, higher is better.

## Modes

Solo only, one difficulty.

## Content

One handcrafted maze in `PlayScene.ts:6-28`: 146 dots and 4 power pellets. Ghosts, eyes and scared
faces are procedural textures; fruits come from the Kenney 1-Bit pack spritesheet.

## Session length

At 6 tiles/s with ghost detours a board takes about 1.5–2 min. With three lives (four after
10,000 points) most players fall between levels 3 and 6, so a run is about 5–10 min.

## Presentation

2D top-down, retro arcade look (blue double-line walls, yellow wedge muncher, drawn ghosts); retro
genre, so Press Start 2P / Pixelify Sans and scanlines. Juice: flash on pellets, bursts and shake
when ghosts are eaten, rising pitch for chained ghosts, flashing walls on a clear, death wedge
animation. Audio: Junkala blips for the "waka", power-up and fanfare sounds, a Kenney NES jingle on
READY. No platform character.

## Open questions and issues

None found.
