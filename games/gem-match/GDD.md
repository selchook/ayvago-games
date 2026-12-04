---
slug: gem-match
title: { en: Gem Match, tr: Mücevher Eşle }
engine: phaser
orientation: portrait
structure: levels
modes: [solo]
win: Reach the target score on all 10 levels within each level's moves.
ends_when: Level 10's target is reached (win) or a level's moves run out below its target (loss).
won_flag: sometimes
levels: 10
session: 8–15 min for all ten levels (18–25 moves each, a few seconds per move with cascades)
score: 10 × cascade step per burst gem, +50 per special made, +50 per double move, +100 per combo move, +60 per unused move at each level clear.
issues: 1
---

# Gem Match — game design document

## Pitch

A swap-and-match puzzle on an 8×8 glass board: line up three or more gems, set off cascades and
special gems, and hit each level's target score before the moves run out. Two twists: a failed swap
can be followed by a second one as a single DOUBLE MOVE, and one free COMBO MOVE is allowed while a
chain is still falling.

## Goal

Clear all ten levels in one run. Over many runs, beat the best score.

## Core loop

Spot a swap → match 3+ → gems burst, fall and cascade (a free combo swap during the fall) →
specials form and fire → the progress bar fills → LEVEL CLEAR with a bonus for unused moves → a
harder target.

## Controls

- **Touch / mouse:** swipe a gem 28 px towards a neighbour, or tap two neighbouring gems in turn.
  Tapping a gem of a waiting (non-matching) swap puts it back (`PlayScene.ts:275-303`).
- **Keyboard:** arrows / WASD move a cursor (the first press only shows it), Space / Enter / Z picks
  a gem, then an arrow swaps it; X or Backspace takes back a waiting swap (`PlayScene.ts:305-332`).
  Esc or P pauses.
- **Gamepad:** house mapping (D-pad moves, A picks, Start pauses).

## Rules and mechanics

- **Board:** 8×8 cells of 84 px; 5 gem colours on levels 1–3, 6 from level 4. A new board never
  starts with a match and always has a move (`PlayScene.ts:164-180`).
- **Matching** (`findGroups`, `PlayScene.ts:695-744`): runs of 3+ in a row or column; runs sharing a
  cell merge into one group. A group whose longest run is 5+ makes a **rainbow**, an L/T shape makes
  a **bomb**, a straight 4 makes a **line gem** (horizontal or vertical as the run). The special
  appears on the moved gem's cell if it is in the group, else at the run's middle / the crossing.
- **Specials** (`expandSpecials`, `PlayScene.ts:747-814`): a line gem caught in a clear wipes its
  row or column; a bomb wipes its 3×3 square; a rainbow caught in a clear wipes every gem of the
  most common colour. Specials set each other off.
- **Rainbow swaps** (`PlayScene.ts:386-396`): swapping a rainbow with a gem clears every gem of that
  gem's colour; two rainbows clear the whole board. Costs a move like any swap.
- **Cascades:** cleared gems fall, new random gems drop in, and new matches burst as chain step 2,
  3 … (`resolve`, `PlayScene.ts:607-693`).
- **Double move:** a swap that matches nothing waits 380 ms and then slides back without costing a
  move. A second swap made in that window that creates a match counts the pair as one move and
  scores +50; if the second also fails, both go back and no move is spent
  (`PlayScene.ts:397-432`).
- **Combo move:** while the chain of a matching swap is clearing, one more swap is allowed; it plays
  as soon as both gems are at rest, must form a match with one of them or it bounces back, costs no
  move and scores +100 (`PlayScene.ts:443-506`). The line under the board says "Combo move: swap one
  more!".
- **No moves left:** the colours are reshuffled (SHUFFLE) until there is no match and at least one
  move (`PlayScene.ts:552-558`, `:845-851`). After 6 s idle, two gems pulse to show a move.
- **Levels** (`LEVELS`, `PlayScene.ts:20-23`): target / moves / colours.

| Level | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| Target | 600 | 900 | 1,200 | 1,100 | 1,400 | 1,700 | 2,000 | 2,300 | 2,600 | 3,000 |
| Moves | 18 | 18 | 20 | 20 | 20 | 22 | 22 | 23 | 24 | 25 |
| Colours | 5 | 5 | 5 | 6 | 6 | 6 | 6 | 6 | 6 | 6 |

- **Level clear:** checked after each move's chain ends: when the level's points reach the target,
  LEVEL CLEAR, +60 per unused move, and after 1.7 s the next level with a new colour theme. Special
  gems still on the board carry over to the same cells (`PlayScene.ts:159-179`, `:563-581`).

## How a round ends

- **Win:** clearing level 10 calls `this.endGame({ win: true, delay: 200 })` —
  `games/gem-match/PlayScene.ts:577`. No title, so the result screen shows "YOU WIN!" /
  "KAZANDIN!". Reachable: level 10 needs 3,000 points in 25 moves (120 per move), which cascades,
  specials and +100 combo moves make realistic for a practised player.
- **Loss:** a move that leaves 0 moves with the level below its target shows "OUT OF MOVES" on the
  board and calls `this.endGame({ delay: 1400 })` — `games/gem-match/PlayScene.ts:549`. No title:
  "GAME OVER" / "OYUN BİTTİ".
- **Other:** RETRY or MENU from the pause overlay.
- **Ads:** no `ads` field in `main.ts`: no rewarded continue and no double-score offer.

## Progression and difficulty

Fixed ten-level ladder: targets rise from 600 to 3,000, moves only from 18 to 25, so the points
needed per move grow from ~33 to 120; a sixth colour on level 4 makes matches and cascades rarer
(level 4's target drops to 1,100 to soften it). Carried-over specials help the next level. No
Easy/Normal switch, no saved level progress (every run starts at level 1).

## Scoring and records

Per burst gem 10 × chain step; +50 per special created; +50 per double move; +100 per combo move
(all these count towards the level target); +60 per unused move at level clear (score only). The
total over all levels is the score sent to GHA_END and kept as best, on a win or a loss. Higher is
better. HUD: score chip, level chip "n/10", TARGET and MOVES chips (moves turn red at 3 or fewer)
and a glossy progress bar.

## Modes

Solo only.

## Content

Ten handcrafted level parameters (`LEVELS`); boards are random. Five colour themes cycle by level
(amethyst, ocean, emerald, sunset, ruby; `art.ts`). Gems from the Kenney Puzzle pack
(`kenney/puzzle`: glossy elements and a star particle); backdrop, frosted board, glass panels,
progress bar, rings, beams and shards are painted on canvas in `art.ts`.

## Session length

About 8–15 minutes for a full run: ~215 moves in all at a few seconds each including cascades,
plus banners. A failed run ends earlier, often around levels 6–9.

## Presentation

2D, modern style (genres `puzzle`, `casual`), fixed portrait. Glass-and-light look: themed gradient
backdrop with bokeh orbs, frosted board, gem glints, bursts, glows, shockwaves, crystal shards,
row/column beams, bomb rings, rainbow rays, NICE / GREAT / AWESOME chain popups, shakes and flashes.
Sounds from `oga/junkala-sfx` (swap, select, error, rising-pitch match, power-ups, laser for lines,
explosion for bombs, bling for rainbows, landing, shuffle, low-moves alarm, fanfare). Core music.
No platform character.

## Open questions and issues

1. **A rainbow swap can clear a second colour.** The guide says swapping a rainbow with a gem
   clears every gem of that colour. In the code the rainbow's own cell is in the forced clear set
   (`games/gem-match/PlayScene.ts:393`), so `expandSpecials` also fires it as a caught rainbow
   (`games/gem-match/PlayScene.ts:793-799`), which clears the most common colour on the board as
   well (counted before anything is removed, so it is a second colour whenever the swapped colour
   is not the most common). Decide whether that bonus is intended and align guide or code.
