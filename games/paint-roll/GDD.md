---
slug: paint-roll
title: { en: Paint Roll, tr: Boya Yuvarla }
engine: phaser
orientation: portrait
structure: puzzle-set
modes: [solo]
win: Clear a set of five levels (or level 60).
ends_when: The fifth level of the set is cleared (SET COMPLETE!) or level 60 is cleared (ALL PAINTED!); there is no loss.
won_flag: always
levels: 60 generated levels, played in sets of 5
session: 3–8 min (five levels of 30–90 s each)
score: Per cleared level 100 per star + 20 x level number + 2 per second left on the bonus clock, summed over the set.
issues: 0
---

# Paint Roll — game design document

## Pitch

A sliding maze puzzle: the paint ball rolls until it hits a wall and colours every tile it crosses.
Plan the order of rolls so every floor tile gets painted, ideally within par for three stars.

## Goal

Within a round: clear five levels in a row (a SET) for the highest total. Over many rounds: unlock
all 60 levels, collect 180 stars and raise the best score.

## Core loop

1. Pick a level on CHOOSE LEVEL (inside the Play scene, after PLAY).
2. Roll the ball up, down, left or right; it slides to the next wall, painting its path.
3. Undo or restart freely until every floor tile is painted.
4. LEVEL CLEAR! panel with stars and points; the next level follows until the set has five.

## Controls

- **Touch:** a floating stick anywhere on the screen; a flick rolls the ball (`PlayScene.ts:85`).
  Bottom buttons UNDO, RESTART, LEVELS; tapping a level tile on the select screen starts it.
- **Keyboard** (`PlayScene.ts:315-335`): arrows or WASD roll; Z or Backspace undo; R or X restart;
  L opens the level list. On the select screen the arrows move the focus (±1 and ±4) and Enter, Space
  or Z start the level. Esc or P pauses.
- **Gamepad:** the house mapping (d-pad rolls, A starts a level on the select screen).

## Rules and mechanics

- **Maze size** (`logic.ts:37-39`): interior `min(9, 4 + ceil(level / 3))` wide and
  `min(12, 5 + floor(level / 2))` tall before cropping; level 1 is 5 x 5, the maximum 9 x 12 is
  reached at level 14 (9 wide from level 13, 12 tall from level 14).
- **Generation** (`logic.ts:54-141`): each level is seeded by its number, so it is the same maze
  every time. A random walk of slides carves 50–64% of the interior from a random start, locking the
  stop cells so the walk replays exactly (at most 14 + 2 x level slides). The walk is replayed to
  verify it paints everything, and par is the shorter of the walk and a breadth-first solver's
  optimum (capped at 40,000 states, `logic.ts:159`). Every level is solvable.
- **Rolling:** the ball cannot stop mid-corridor; a roll with no free cell does nothing. Rolls made
  while sliding are queued.
- **Undo:** unlimited, restores position, paint and move count (`PlayScene.ts:398-410`).
  **Restart:** back to the start with 0 moves, but the bonus clock keeps running
  (`PlayScene.ts:412-420`).
- **Bonus clock** (`PlayScene.ts:262`): `20 + 0.6 x floor tiles + 2.5 x par` seconds; it only
  lowers the time bonus and never ends the level.
- **Stars** (`PlayScene.ts:430`): 3 at or under par, 2 up to `max(1, ceil(par / 4))` over par, 1
  otherwise. The best stars per level and the highest unlocked level are saved
  (`paint-roll:stars`, `paint-roll:max`).
- **Set:** five cleared levels; pips in a HUD chip fill one per clear. LEVELS mid-set keeps the set
  and the score; the next level picked continues it.

## How a round ends

Both ends are in `levelClear()`, 2.1 s after the clear panel (`PlayScene.ts:470-474`):

- **Win, last level:** clearing level 60 calls `endGame({ win: true, title: t('allClear') })` at
  `PlayScene.ts:472`. Title: ALL PAINTED! (HEPSİ BOYANDI!).
- **Win, set done:** the fifth clear of the set calls `endGame({ win: true, title: t('setDone') })`
  at `PlayScene.ts:473`. Title: SET COMPLETE! (SERİ TAMAM!).
- **Loss:** none; the bonus clock cannot fail a level.
- **Other:** leaving through the pause menu ends the run without a result screen or GHA_END; the
  stars and unlocks already earned are saved.

Every finished round is a win, reachable by any player who completes five puzzles. No rewarded ads:
the definition (`main.ts:8`) has no `ads`.

## Progression and difficulty

Mazes grow with the level number (wider every 3 levels, taller every 2, full size from level 14) and the
generator allows longer walks (14 + 2 x level slides), so par rises from a handful of rolls to well
over 20. Levels unlock one at a time by clearing the previous one. No difficulty option. Saved across
sessions: highest unlocked level, best stars per level, best score.

## Scoring and records

Per cleared level (`PlayScene.ts:430-432`): `stars x 100 + level x 20 + ceil(seconds left) x 2`.
The round score is the sum over the set (higher is better), sent in GHA_END and kept as the best. A
set started at a high level scores more than one on the first mazes.

## Modes

Solo only.

## Content

60 procedurally generated, seeded levels (`logic.ts`), 20 per page on the select screen; paint
colours cycle through the palette in `symbols.ts`.

## Session length

About 3–8 minutes: five levels, each 30–90 s for an average player (early mazes take seconds, late
ones a few minutes with undos).

## Presentation

2D, modern style, portrait. Purple maze walls, a white ball with a coloured trail, tiles that pop in
paint colour, a ripple across the board, burst, flash and shake on a clear, stars that pop with
rising notes. Sounds from Junkala's OGA effects, icons from Kenney. Does not use the platform
character.

## Open questions and issues

None found.
