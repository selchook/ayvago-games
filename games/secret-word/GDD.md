---
slug: secret-word
title: { en: Secret Word, tr: Gizli Kelime }
engine: phaser
orientation: portrait
structure: endless
modes: [solo]
win: none
ends_when: The third missed word (six wrong guesses or the word's clock running out) ends the run.
won_flag: never
levels: endless, generated (words 1–3 have 4 letters, 4–9 have 5, 10+ have 6)
session: 10–25 min (about 40–80 s per word; most players miss three words somewhere between word 8 and 25)
score: Per solved word (100 + 50 per unused guess + 1 per second left) × streak multiplier (1.25 to ×3).
issues: 0
---

# Secret Word — game design document

## Pitch

The six-guess word puzzle as an arcade run: green, amber and grey letters guide you to the hidden
word, then the next word arrives at once with a shorter clock and, later, more letters. Keep the streak
alive to push the multiplier to ×3. Turkish and English each have their own word lists.

## Goal

Solve as many words in a row as possible before losing three lives. Across runs: beat the best score.

## Core loop

Type a guess → Enter → tiles flip and colour (right place / elsewhere / absent) and the on-screen
keyboard updates → refine within six guesses before the clock empties → solved: points and the next
word; missed: the answer is shown and a life is lost.

## Controls

- **Touch / mouse:** an on-screen keyboard in the player's language (Turkish Q layout with every
  Turkish letter, or English QWERTY; `games/secret-word/logic.ts:24-27`), with Enter and Backspace
  keys, and two joker buttons above it.
- **Keyboard:** type letters, Backspace deletes, Enter guesses, 1 uses REVEAL, 2 uses DROP 5
  (`games/secret-word/PlayScene.ts:314-327`). Esc pauses (P is a letter, so `pauseOnP` is off). In
  Turkish, a plain C G I O S U may stand for Ç Ğ İ Ö Ş Ü; the game picks the matching word
  (`resolveGuess`, `logic.ts:197-219`).

## Rules and mechanics

- **Language:** chosen once per run from the UI language (`getLang()`, `PlayScene.ts:104`); each
  language has its own alphabet and word list (`src/words/tr.ts`, `src/words/en.ts`, shared with
  Letter Loop).
- **Guesses:** 6 per word (`TRIES`). A guess must fill every slot and be an accepted word; a short or
  unknown word is refused without using a try (`PlayScene.ts:369-383`).
- **Marking:** two-pass Wordle marking: exact matches first, then other letters left to right while
  copies remain, so a repeated letter lights up only as often as the answer has it (`evaluate`,
  `logic.ts:32-49`).
- **Word length:** 4 for words 1–3, 5 for words 4–9, 6 from word 10, capped by the language's
  longest list with at least 150 answers (`lengthFor`, `logic.ts:54-57, 187`).
- **Clock:** `max(60, 120 − 4 × streak)` seconds per word (`timeFor`, `logic.ts:60-62`). It pauses while
  tiles flip; the bar pulses under 15 s and ticks in the last 10 (`PlayScene.ts:680-696`).
- **Answers:** a random unused everyday word (`COMMON`, minus a skip list of inflected forms) of the
  right length; repeats only when the list is exhausted (`pickAnswer`, `logic.ts:222-229`).
- **Jokers:** start with 1, earn 1 every 3 solved words, hold at most 3 (`logic.ts:11-16`).
  REVEAL fixes one not-yet-green letter in place for the rest of the word; DROP 5 greys out up to five
  unused letters not in the answer (`PlayScene.ts:547-603`).
- **Lives:** 3 (`LIVES`). A miss (sixth wrong guess or time up) shows the answer, costs a life and
  resets the streak to 0 (`PlayScene.ts:466-511`).

## How a round ends

- **Loss:** the third miss, by running out of guesses ("OUT OF TRIES!") or time ("TIME'S UP!") →
  `this.endGame({ delay: 2600 })` (`games/secret-word/PlayScene.ts:502`). The result screen shows the
  default "GAME OVER" / "OYUN BİTTİ"; the missed-word panel with the answer stays visible behind it.
  `win` false.
- **Other:** quitting from the pause menu.
- **Win:** none; words keep coming until the lives run out.
- **Ads:** no `ads` block in `main.ts`: no rewarded continue, no 2× reward. No Easy / Normal toggle.

## Progression and difficulty

Longer words at word 4 and word 10 (a "5-LETTER WORDS!" banner), and a clock that shortens by 4 s per
word in the current streak down to 60 s at streak 15. A miss resets the streak, which restores the
long clock but also the multiplier. Nothing persists between runs except the best score.

## Scoring and records

- Solved word: `(100 + 50 × unused guesses + floor(seconds left)) × min(3, 1 + 0.25 × streak)`,
  rounded (`pointsFor`, `logic.ts:65-75`); the streak counts this word, so the first solve is ×1.25.
- The HUD shows the word number (as the level), lives, the clock and the next word's multiplier.
- The running score goes to GHA_END; higher is better.

## Modes

Solo only.

## Content

Two hand-written word lists in `src/words/`: Turkish COMMON has 745 four-, 1,234 five- and 745
six-letter words; English COMMON has 1,404 / 2,086 / 1,994 (before the skip and inflection filters).
`EXTRA` words are accepted as guesses but never chosen as answers.

## Session length

A word takes 40–80 s for an average player (two or three guesses plus flip animations). With three
lives and words getting longer, a typical run is 10–25 words: about 10–25 minutes.

## Presentation

2D, modern style on a blue backdrop: cream tiles that flip to green, amber or grey with rising flip
sounds, a bouncing wave and bursts on a solve, a multiplier banner with praise ("Great!", "Superb!",
"Amazing!"), a rose answer panel and shake on a miss. All sounds are `oga/junkala-sfx`. No platform
character.

## Open questions and issues

None found.
