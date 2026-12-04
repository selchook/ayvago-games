---
slug: tile-triple
title: { en: Tile Triple, tr: Üçlü Taş }
engine: phaser
orientation: portrait
structure: endless
modes: [solo]
win: none
ends_when: The 7-slot tray fills with no triple in it (TRAY FULL!).
won_flag: never
levels: endless generated boards; the board rules stop growing at level 11
session: 5–15 min (a board takes 1–2 min; no clock, the run lasts until one bad pick too many)
score: 5 per pick, (30 + 10 × level) × combo (up to ×5) per triple, 200 × level per cleared board.
issues: 0
---

# Tile Triple — game design document

## Pitch

A layered match-three: animal tiles are stacked in a small pyramid, only uncovered tiles can be picked,
each pick goes to a seven-slot tray, and three of a kind vanish. Clear the board before the tray fills.

## Goal

Empty every board, level after level, without ever filling the tray; the run is endless and the aim is a
high score.

## Core loop

1. Look at the free tiles (covered tiles are drawn darker).
2. Pick one; it slides into the tray next to its twins (+5).
3. Three alike clear (+points, combo within 3.5 s).
4. Board empty → LEVEL CLEAR bonus, +1 undo and +1 shuffle, a bigger board.

## Controls

- **Touch / mouse:** tap a free tile; tap UNDO / SHUFFLE buttons at the bottom (they show the count left).
- **Keyboard:** arrows move a cursor between free tiles, Space / Enter / Z picks, U / X / Backspace undo,
  S / C shuffle (`games/tile-triple/PlayScene.ts:281-298`). Esc / P pause.
- **Gamepad:** house mapping (D-pad cursor, A picks, B = X undoes).

## Rules and mechanics

- **Tray:** 7 slots (`PlayScene.ts:16`); a picked tile is inserted beside tiles of its type; the first
  three alike clear (`PlayScene.ts:335-370`). If the tray holds 7 after a pick, the run is lost.
- **Free tiles:** a tile is free when no tile on a higher layer overlaps it; a blocked pick shakes the
  tile.
- **Undo:** puts the most recent tile still in the tray back on the board. 3 at the start; **Shuffle:**
  re-deals the animals among the tiles still on the board, 2 at the start. Each cleared level adds one of
  each, capped at 5 (`PlayScene.ts:478-480`).
- **Board generation** (`PlayScene.ts:117-200`), level L:
  - base `min(5 + floor(L / 3), 7)` columns × `min(5 + floor(L / 2), 7)` rows, `min(2 + floor((L − 1) / 2), 5)`
    layers, each layer half a tile inside the one below, mirrored left-right;
  - tiles kept with chance `max(0.68, 0.9 − 0.02L)`, trimmed to a multiple of 3;
  - animal types: 3 on level 1, `min(3 + L, 12)` after (14 faces exist; 12 are ever used);
  - a random removal order of free tiles is generated first and types are assigned in shuffled windows of
    1–3 triples along it, so following that order never puts more than 6 tiles in the tray: every board is
    solvable from the start (a shuffle can change that).

## How a round ends

- **Loss:** `games/tile-triple/PlayScene.ts:461` — `endGame({ title: t('trayFull'), delay: 1200 })` from
  `lose()`, called when the tray reaches 7 tiles after a pick (`PlayScene.ts:366`). Title **TRAY FULL! /
  TEPSİ DOLDU!**, `win` false.
- **Win:** none; a cleared board leads to the next level (`levelClear`, `PlayScene.ts:464-483`).
- **Other:** pause menu RETRY / MENU.
- **Ads:** no `ads` option in `games/tile-triple/main.ts`.

There is no timer; a run ends only through a full tray.

## Progression and difficulty

Boards grow in base size (7 × 7 by level 6), layers (5 by level 7), animal kinds (12 by level 9) and type
windows (3 triples interleaved from level 6), and get sparser to level 11. From level 11 every board
follows the same rules. Undos and shuffles accumulate up to 5 each. No Easy mode; nothing carries between
runs.

## Scoring and records

+5 per pick (`PlayScene.ts:349`); per triple `(30 + 10 × level) × min(combo, 5)`, where the combo rises
when triples clear within 3.5 s of each other (`PlayScene.ts:398-401`); `200 × level` for an empty board
(`PlayScene.ts:468`). The run total is the GHA_END score and the best; higher is better.

## Modes

Solo only.

## Content

Generated boards; 14 Kenney round animal faces (`ANIMALS`, `PlayScene.ts:5`) on a drawn tile face.

## Session length

A board of 30–80 tiles takes 1–2 minutes of careful picking. With free undos and shuffles, most players
lose somewhere in levels 5–10: 5–15 minutes.

## Presentation

2D, modern style, fixed portrait. Wooden tray, cream tiles with a 6 px lift per layer, tiles bouncing in
on deal, bursts in each animal's colour, shake on triples, a pick tone that climbs as the tray fills and a
warning at six tiles, flashes on clear and loss. Kenney animals, `oga/junkala-sfx` sounds. No platform
character.

## Open questions and issues

None found.
