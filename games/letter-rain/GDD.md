---
slug: letter-rain
title: { en: Letter Rain, tr: Harf Yağmuru }
engine: phaser
orientation: portrait
structure: endless
modes: [solo]
win: none
ends_when: A falling letter lands on a column that is already full (BOARD FULL!).
won_flag: never
levels: endless
session: 5–10 min (level n needs 4 + n words; the rain reaches its top speed at level 11)
score: Word points (letter values × length bonus × 2 per gold × 10), combo bonus, and tiles cleared by bombs and stones.
issues: 0
---

# Letter Rain — game design document

## Pitch

Letters rain onto a 7 × 9 board; link neighbouring letters into words to pop them before a column
overflows. Gold letters double a word, bombs clear their neighbours, and cracked letters turn to
stone if you wait too long. Plays in Turkish or English.

## Goal

Keep the board from filling for as long as possible while scoring big words and combos; every level
speeds up the rain. Over many rounds: beat the best score.

## Core loop

1. Watch the next letter waiting above its column with a filling ring.
2. Trace a 3–8 letter word through neighbouring tiles (8 directions, each tile once).
3. Send it: the tiles pop, stones beside it crumble, bombs in it blow up, tiles above fall.
4. Fill the level bar (4 + level words), the rain speeds up, repeat.

## Controls

- **Touch / mouse:** drag across tiles and lift to send, or tap tiles in order and press SEND (or tap the
  word bubble). Tapping the last tile again takes it back; tapping beside the tiles clears the word.
  Round buttons under the board: shuffle (left) and hint (right), each with a count badge
  (`PlayScene.ts:274-280`).
- **Keyboard:** type letters (the game finds a matching path; in Turkish C G I O S U also match
  Ç Ğ İ Ö Ş Ü), Enter sends, Backspace deletes, Space shuffles, 1 or ? gives a hint
  (`PlayScene.ts:607-630`). Esc pauses; P does not (`pauseOnP = false`) because it is a letter.
- **Gamepad:** house mapping only (no letter entry).

## Rules and mechanics

- **Board:** 7 columns × 9 rows (`PlayScene.ts:11-12`). The start board has 3–4 letters per column,
  the best of up to 24 random fills by number of spellable words, with one gold tile
  (`PlayScene.ts:362-401`).
- **Rain:** one letter every `max(0.75, 2.8 × 0.87^(level-1))` s, 0.45× that while fewer than 16 tiles
  are on the board (`PlayScene.ts:41`, `1103-1104`). The target column is weighted towards emptier
  columns; a full target column shows LOOK OUT! with an alarm (`PlayScene.ts:451-482`).
- **Letter bag:** frequency-weighted letters steered to a 40% (TR) / 38% (EN) vowel share; rare letters
  (value 5+) never twice on the board, at most 7 of one vowel or 4 of one consonant (`letters.ts:63-94`).
- **Words:** 3–8 letters from the shared word lists `src/words/tr.ts` and `src/words/en.ts`
  (COMMON + EXTRA: about 5,400 Turkish and 10,400 English words). Shorter or unknown words are rejected
  ("At least 3 letters", "Not a word") and break the combo (`PlayScene.ts:741-766`).
- **Special tiles** (`PlayScene.ts:47-53`):
  - Gold: chance `min(9%, 3% + 0.6% per level)`; doubles the word per gold tile.
  - Bomb: 1.2% at level 1, then `min(7%, 2% + 0.7% per level above 2)`, at most two on the board; a
    word through it clears all 8 neighbours, chaining into other bombs. The first bomb is forced at
    level 2.
  - Cracked: from level 3, `min(12%, 3.5% + 1.2% per level above 3)`, at most three; a timer of
    `max(10, 21 - level)` s, then it hardens into stone (`PlayScene.ts:45`, `1034-1045`). The first
    one is forced at level 3.
  - Stone: no letter; breaks when a word passes next to it.
  - Each special is introduced once with a caption.
- **Helpers:** 2 shuffles and 2 hints at the start, at most 5 of each. A level up gives +1 shuffle; a
  word of 5+ letters gives +1 hint (`PlayScene.ts:30-37`, `840-848`, `931-938`). A shuffle rearranges
  the letters (stones stay), choosing the arrangement with the most words out of 10 tries; a hint
  highlights one of the three best words for 10 s.

## How a round ends

- **Loss:** the next letter drops onto a column that is already full: the tile smashes on top, the
  board greys out and the round ends with the title "BOARD FULL!" / "TAHTA DOLDU!", no `win` flag
  (`games/letter-rain/PlayScene.ts:534`, called from `drop()` at `PlayScene.ts:485-487`).
- **Win:** none. This is the only `endGame` call; levels are endless.
- **Other:** quitting from the pause menu.
- **Ads:** no `ads` block in `main.ts`; no continue, no score doubling.

## Progression and difficulty

Level n needs `4 + n` words (5, 6, 7 …, `PlayScene.ts:43`). Each level shortens the drop interval by
13% (2.8 s at level 1, 1.4 s at level 6, 0.75 s from level 11), raises the special-tile odds and
shortens the cracked timer (20 s → 10 s at level 11). No Easy / Normal option; nothing carries over
between runs. The word list follows the game language at the start of the round.

## Scoring and records

- A word: `round(Σ letter values × length multiplier × 2^golds × 10)`; length ×1 / 1.5 / 2 / 3 / 4 for
  3 / 4 / 5 / 6 / 7–8 letters (`PlayScene.ts:696-700`, `letters.ts:167-169`). Letter values run 1–8.
- Combo: a word within 6 s of the previous one adds `min(100%, 25% × (combo - 1))` of its points
  (`PlayScene.ts:775-777`).
- Extras: 30 per stone broken, and each tile a bomb clears adds its letter value × 10 (stones 30)
  (`PlayScene.ts:796-797`).
- The total is sent in GHA_END and kept as the best; higher is better.

## Modes

Solo only, in Turkish or English (the platform / menu language).

## Content

Two letter tables with values (`letters.ts:17-24`) and the shared TR / EN word lists (3–8 letters).
Boards are generated; no handcrafted puzzles.

## Session length

Levels 1–4 need 5–8 words each with a letter every 2.8–1.8 s; most players overflow somewhere around
levels 5–8, when letters fall every 1.6–1.2 s and cracked tiles pile up: about 5–10 minutes. Strong
players with long words and bombs can go much longer.

## Presentation

2D, modern style (genres word / puzzle / arcade), portrait 720×1280. All art is generated in code
(`art.ts`: tiles per kind, column glows, buttons, chevron): a gradient sky with floating lights and
faint drifting letters, squash-on-landing tiles, bursts, bomb shockwaves, shake, banners for combos,
praise and level ups. Junkala SFX. Core music. No platform character.

## Open questions and issues

None found.
