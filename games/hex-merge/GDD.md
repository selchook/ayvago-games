---
slug: hex-merge
title: { en: Hex Merge, tr: Altıgen Birleştir }
engine: phaser
orientation: portrait
structure: endless
modes: [solo]
win: none
ends_when: Every hex is filled and no bomb is in hand or waiting in NEXT with the swap unused.
won_flag: never
levels: endless (level up every 12 pieces)
session: 5–12 min (about 60–150 pieces at 3–5 s each before the 37-hex board fills)
score: Each dropped piece scores its number; merges score new number × 10 × group size × chain step; Supernova 1,000 × chain + 20 per cleared hex; bombs 5 × each cleared number.
issues: 1
---

# Hex Merge — game design document

## Pitch

A Threes-meets-Triple-Town puzzle on a 37-hex honeycomb: drop numbered hexes, and when three or more
equal numbers touch they merge into the next number. Chain merges multiply the points; three 7s set
off a Supernova.

## Goal

Keep the board open as long as possible and build big chains. Across rounds: beat the best score.

## Core loop

Look at the piece in hand and the NEXT piece → optionally swap them (once per turn) → drop the piece on
an empty hex → merges and chains resolve → every 12 pieces the level rises, bigger numbers appear,
and stones and bombs join → repeat until the board is full.

## Controls

- **Touch / mouse:** tap or click an empty hex to drop; tap either tray piece to swap
  (`games/hex-merge/PlayScene.ts:112-120`). A tap that moved more than 30 px is ignored.
- **Keyboard:** arrows or W A S D move a highlight to the nearest hex in that direction; Space / Z /
  Enter drop; X or Shift swap (`PlayScene.ts:347-372`). Esc or P pauses.
- **Gamepad:** house mapping (d-pad moves, A drops, B swaps).

## Rules and mechanics

- **Board:** a flat-top hex board of radius 3 (37 cells), 60 px hexes, centred at (360, 590)
  (`PlayScene.ts:4-8, 83-89`).
- **Pieces:** values 1–7, plus BOMB and grey STONE (`PlayScene.ts:9-11`). The generator deals 1–3 on
  levels 1–2, up to 4 on levels 3–4, up to 5 from level 5, weighted 40 / 30 / 18 / 8 / 4
  (`gen`, `PlayScene.ts:129-136`). From level 2, after 8 pieces, any deal has a 5% chance to be a
  BOMB.
- **Swap:** once per turn the hand and NEXT piece trade places; a second try plays an error sound
  (`PlayScene.ts:180-191`).
- **Merge:** after a drop, the connected group of equal numbers through that hex is found; with 3 or
  more, every tile slides into the dropped hex, which becomes value + 1, and the check repeats from
  there as the next chain step (`resolve`, `PlayScene.ts:225-261`). Groups larger than 3 merge
  whole.
- **Supernova:** a merging group of 7s does not make an 8: the group and every neighbour hex are
  cleared (`PlayScene.ts:263-277`).
- **Stones:** from level 3, each level-up drops a stone on a random empty hex if at least 6 are empty
  (`PlayScene.ts:311-327`). A stone blocks its hex until a merging group touches it or a bomb hits it.
- **Bomb:** can be dropped on any hex, occupied or not, and clears it plus its six neighbours, stones
  included (`PlayScene.ts:279-291`).
- **Warning:** a low alarm sounds once when 3 or fewer hexes are empty.

## How a round ends

- **Loss, board full:** after a turn every hex is occupied and the hand is not a bomb and the NEXT piece
  is not a bomb → `this.endGame({ delay: 1800, title: t('boardFull') })`
  (`games/hex-merge/PlayScene.ts:342`, checked in `checkOver`, `:329-343`). Title "BOARD FULL!" /
  "TAHTA DOLU!", `win` false.
- **Other:** quitting from the pause menu.
- **Win:** none; the game is endless and only ends when the board fills.
- **Ads:** no `ads` block in `main.ts`: no rewarded continue, no 2× reward. No Easy / Normal toggle.

## Progression and difficulty

The level rises every 12 pieces (`PlayScene.ts:302`). Higher levels deal larger numbers (harder to
merge, as they need more build-up), add bombs from level 2 (help) and stones from level 3 (one per
level-up, the real pressure). Nothing persists between runs except the best score.

## Scoring and records

- Drop: the piece's number (`PlayScene.ts:207`).
- Merge: `new value × 10 × group size × chain step` (`PlayScene.ts:239`); three 2s make a 3 for 90.
- Supernova: `1000 × chain step + 20 × cleared hexes` (`PlayScene.ts:267`).
- Bomb: 5 × the number on each cleared tile (`PlayScene.ts:283`).
- The running score goes to GHA_END; higher is better. The MAX chip shows the highest tile built.

## Modes

Solo only.

## Content

One board; all pieces are generated. Hex tiles, slots and stones are drawn in code
(`makeHexTextures`, `PlayScene.ts:30-52`); the bomb icon is a Kenney `onebit` tile.

## Session length

An average player places roughly 60–150 pieces (5–12 levels) before the board locks up, at 3–5 s per
move: about 5–12 minutes.

## Presentation

2D, modern style on a purple background, seven bright tile colours with numbers in Press Start 2P, a
bobbing tray with NEXT and SWAP. Juice: drop puffs, merge slides and pops, chain popups with
increasing shake and pitch, a Supernova flash and burst cascade, falling-stone bounce. Sounds: Kenney
`sfx-casino` chip clicks and `sfx-impact` stone hits, `oga/junkala-sfx` power-ups, explosions and
alarms. No platform character.

## Open questions and issues

1. **Credits name the wrong audio source.** `game.json` credits only "Art & audio: Kenney (CC0)", but
   most sounds come from `oga/junkala-sfx` (Juhani Junkala) (`games/hex-merge/game.json:10`,
   `games/hex-merge/main.ts:18-30`).
