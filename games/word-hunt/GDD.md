---
slug: word-hunt
title: { en: Word Hunt, tr: Kelime Avı }
engine: phaser
orientation: portrait
structure: levels
modes: [solo]
win: Find every word on all 10 levels (ALL FOUND!).
ends_when: A level's clock reaches zero (TIME'S UP!), or the tenth level is cleared (ALL FOUND!).
won_flag: sometimes
levels: 10 (grids 8×8 to 12×12, 5 to 12 words)
session: 5–20 min (each level has a 150–190 s clock; a full clear is about 15–20 min)
score: (20 + 10 per letter) × level factor × combo per word, plus 5 per second left and 150 × level per cleared level.
issues: 0
---

# Word Hunt — game design document

## Pitch

A timed word search in ten levels. Each level gives a themed list of words hidden in a letter grid;
drag across them before the clock runs out. Words come in the player's language, Turkish or English.

## Goal

One round: clear all ten levels. Many rounds: a higher best score (fast finds, combos, time left).

## Core loop

1. Read the theme and the word list under the grid.
2. Spot a word and drag from one end to the other in a straight line.
3. A correct word gets a coloured capsule and is struck off; a wrong line flashes red and resets the
   combo.
4. Clear the list: bonus, next level with a new theme and a bigger grid.

## Controls

- **Touch / mouse:** press on a letter, drag, release; the drag snaps to the nearest of 8 directions
  (`snapEnd`, `PlayScene.ts:264`). The HINT button at the bottom uses a hint.
- **Keyboard:** arrows / WASD move a cursor (clamped at the edges); Space, Enter or Z marks the first
  letter and again the last; X or Backspace cancels; H uses a hint (`PlayScene.ts:335`). Esc / P pause.
- A word may be selected forwards or backwards (`PlayScene.ts:387`).

## Rules and mechanics

- **Levels** (`LEVELS`, `PlayScene.ts:10`):

| Level | Grid | Words | Directions | Clock |
|---|---|---|---|---|
| 1 | 8×8 | 5 | 2 (→, ↓) | 150 s |
| 2 | 8×8 | 6 | 3 (+ ↘) | 150 s |
| 3 | 9×9 | 7 | 4 (+ ↗) | 165 s |
| 4 | 10×10 | 8 | 6 (+ ←, ↑) | 175 s |
| 5 | 11×11 | 9 | 8 | 185 s |
| 6 | 12×12 | 10 | 8 | 190 s |
| 7 | 12×12 | 10 | 8 | 175 s |
| 8 | 12×12 | 11 | 8 | 170 s |
| 9 | 12×12 | 11 | 8 | 160 s |
| 10 | 12×12 | 12 | 8 | 160 s |

- **Generation** (`PlayScene.ts:202`): words are picked from the theme's list in the current
  language, longest placed first; overlaps are allowed where letters agree; no chosen word contains
  another (or its reverse). The rest is filled with random letters of the language's alphabet
  (`ALPHABET`, `words.ts:75`, with Ç Ğ I İ Ö Ş Ü for Turkish). Up to 40 attempts, then the level falls
  back to two fewer words.
- **Clock:** each level has its own; time left is not carried over. The last 10 s tick in rising
  pitch.
- **Hints:** 3 at the start, +1 after levels 2, 4, 6 and 8 (`PlayScene.ts:463`). A hint circles the
  first letter of a random unfound word for about 3.8 s and costs 10 s of the clock (never below 1 s)
  (`PlayScene.ts:485`).
- **Combo:** a word found within 8 s of the previous one raises the combo; the multiplier caps at ×4.
  A wrong selection resets it.

## How a round ends

- **Win:** level 10's last word found. `games/word-hunt/PlayScene.ts:469`,
  `endGame({ win: true, title: t('allFound'), delay: 200 })`: "ALL FOUND!" / "HEPSİNİ BULDUN!".
  Reachable: it needs all ten levels cleared, each within its clock.
- **Loss:** a level's clock reaches zero. `games/word-hunt/PlayScene.ts:536`,
  `endGame({ title: t('timeUp'), delay: 1400 })`, no `win`: "TIME'S UP!" / "SÜRE BİTTİ!". The missed
  words are shown in red capsules first.
- **Other:** quitting from the pause menu.
- **Ads:** no `ads` entry in `main.ts`; no continue and no doubled reward.

## Progression and difficulty

Inside a run: bigger grids, longer lists, more directions (backwards from level 4, all eight from
level 5) and, from level 7, shorter clocks. No difficulty option and no saved progress; every run
starts at level 1.

## Scoring and records

- Each word: `(20 + 10 × letters) × (1 + 0.25 × (level − 1)) × min(combo, 4)`, rounded
  (`PlayScene.ts:414`).
- Level clear: `5 × seconds left + 150 × level` (`PlayScene.ts:446`).
- The total (higher is better) goes to GHA_END and the best. The HUD shows score, level, the clock in
  the right chip, and the theme with a time bar on the second row (the theme is replaced by the
  letters under the selection while dragging).

## Modes

Solo only.

## Content

12 themes (`THEMES`, `words.ts`): Animals, Fruits, Colours, Space, Body, Sports, Weather, Ocean, Food,
Music, Countries, Jobs, each with its own 16–20 words per language (not translations), 3–10 letters.
The theme order is shuffled per run, so a run of 10 levels uses 10 different themes.

## Session length

Early levels take an average player 1–2 minutes, the 12×12 levels 2–3 minutes. A run that ends on
level 5–7 is 6–12 minutes; a full clear about 15–20 minutes.

## Presentation

2D, modern style, portrait 720×1280. Kenney `letter-tiles` blue tiles for the grid (wood tiles on the
menu), coloured selection capsules, letter pops and bursts on a find, strike-through in the list,
white flash and confetti on a level clear, red reveal and shake on time up. Sounds from
`oga/junkala-sfx`. No platform character.

## Open questions and issues

None found.
