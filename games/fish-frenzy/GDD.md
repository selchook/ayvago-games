---
slug: fish-frenzy
title: { en: Fish Frenzy, tr: Balık Çılgınlığı }
engine: phaser
orientation: landscape
structure: endless
modes: [solo]
win: none
ends_when: The player is bitten by a bigger fish, a puffed pufferfish or a shark for the third time.
won_flag: never
levels: endless
session: 3–6 min (about 14 meals per level, roughly 40 s a level, three lives for the whole run)
score: Eaten fish (a quarter of their length, at least 5, times the level) plus a level-clear bonus.
issues: 2
---

# Fish Frenzy — game design document

## Pitch

A side-on reef full of fish of every size: eat anything clearly smaller than you, grow, and dodge
anything glowing red. Every level you shrink back to a small fish and the reef gets meaner.

## Goal

In one round: clear as many growth levels as possible and score as high as possible before the
third bite. Over many rounds: beat the best score. There is no final level and no win.

## Core loop

1. Swim towards fish smaller than you and touch them to eat them.
2. Each meal grows you and fills the GROWTH bar.
3. Keep away from red-glowing fish and sharks (a red `!` warns where a shark comes from).
4. Reach the target size: the level clears, the reef empties, you shrink back and the next level starts.

## Controls

- **Touch:** a floating joystick anywhere on the screen (`Controls` with `joystick: true`,
  `PlayScene.ts:80`); the swim speed scales with how far the stick is pushed.
- **Keyboard:** arrow keys or W A S D, eight directions. Esc / P pause (core).
- **Gamepad:** house mapping (left stick / d-pad as arrows).

## Rules and mechanics

- **Sea:** the play band is y 70–640 of a 1280×720 landscape frame (`PlayScene.ts:17-18`).
- **Player:** starts every level at a body length of 56 px (`START_SIZE`, `PlayScene.ts:19`).
  Movement eases towards the stick with acceleration 9/s; top speed is
  `max(260, 380 - (size - 56) * 0.6)` px/s, so a grown fish is slower (`PlayScene.ts:204`).
- **Eating:** a fish whose effective size is under 92% of yours is eaten on contact
  (`PlayScene.ts:275`). You grow by 11% of the eaten fish's length, capped at the level target
  (`PlayScene.ts:303`).
- **Danger:** anything over 108% of your size glows red and bites on contact (`PlayScene.ts:266`,
  `276`). Fish between 92% and 108% pass harmlessly.
- **Bite:** costs one of 3 lives (`MAX_LIVES`, `PlayScene.ts:20`), knocks you away at 700 px/s,
  shakes and flashes the screen and gives 2.2 s of blinking invulnerability (`PlayScene.ts:310-325`).
  Lives never come back.
- **Fish spawning:** at most `8 + level` non-shark fish (`PlayScene.ts:219`), one every
  `max(0.45, 1.3 - 0.08 × level)` s ±30% (`PlayScene.ts:226`). A spawned fish is "bigger"
  (118–200% of your size) with chance `min(0.5, 0.3 + 0.03 × level)`, otherwise 35–85% of your size;
  lengths are clamped to 26–300 px (`PlayScene.ts:159-162`). When fewer than three edible fish are
  around, the next spawn is forced small (`PlayScene.ts:223-224`). Fish speed is
  `150 - min(80, 0.3 × size)` px/s, +7% per level, ±20% (`PlayScene.ts:172`). Four species, same rules.
- **Level 2+:**
  - Pufferfish (18% of the small spawns) swim at 55 px/s and puff to 1.7× when you are within
    170 px, which usually makes them dangerous (`PlayScene.ts:163`, `253-259`).
  - Small fish dodge vertically when you come within 170 px (`PlayScene.ts:252`).
  - Sharks: a red `!` and "SHARK!" flash on one edge for 1.1 s, then a shark at least 230 px long
    (2.1× your size) crosses at `min(420, 250 + 18 × level)` px/s at your height ±80 px
    (`PlayScene.ts:178-194`). Interval `max(5, 15 - 1.5 × level)` s ±20%; the first one 4 s into a
    level (`PlayScene.ts:232`, `356`).
- **Level 3+:** a shark steers towards your row for 1.6 s while it approaches (`PlayScene.ts:193`, `244-247`).
- **Level clear:** collisions stop, everything flees at 700 px/s, and after 1.6 s the level goes up,
  the player shrinks back to 56 px and four small fish spawn (`PlayScene.ts:334-359`).

## How a round ends

- **Loss:** the third bite. The player turns into a fish skeleton and the round ends with the title
  "YOU GOT EATEN!" / "YEM OLDUN!", no `win` flag (`games/fish-frenzy/PlayScene.ts:330`).
- **Win:** none. This is the only `endGame` call; the game is endless and only ends in a loss.
- **Other:** quitting from the pause menu returns to the menu without a result screen.
- **Ads:** the definition has no `ads` block (`main.ts`), so no continue and no score doubling.

## Progression and difficulty

Within a run each level raises the growth target (`min(200, 120 + 16 × level)`: 136, 152, 168, 184,
then 200 from level 5 on, `PlayScene.ts:88-90`), the fish cap, the spawn rate, the share of big
fish (up to 50% at level 7), fish speed and shark speed and frequency (sharks every 5 s from
level 7). Pufferfish, fleeing fish and sharks join at level 2, chasing sharks at level 3. Nothing
carries over between runs except the best score. No Easy / Normal option.

## Scoring and records

- An eaten fish: `max(5, round(length / 4)) × level` (`PlayScene.ts:296`).
- Level clear: `150 × level + 50 × lives left` (`PlayScene.ts:336`).
- The score at the bite that ends the run is sent in GHA_END and kept as the best; higher is better.

## Modes

Solo only.

## Content

One reef scene with randomised decoration; no handcrafted levels. Levels are endless and only
change the numbers above.

## Session length

About 14 meals fill a level (each meal adds roughly 6–7% to your length; 56 → 136 px), so a level
takes 30–60 s. Most players lose their three lives somewhere between level 3 and level 6, when
sharks come every 6–10 s and half of the spawns are bigger fish: about 3–6 minutes.

## Presentation

2D, modern style (genres arcade / action / casual), landscape. Kenney fish pack tiles for fish,
pufferfish, bones, sand and coral; the shark is drawn in code (`PlayScene.ts:93-108`). Gradient
water with light rays and bubble particles, red danger glows, banners, bursts, shake and soft
flashes. Sounds from Kenney interface drops and Junkala SFX (punches, alarms, fanfare). Core music.
No platform character.

## Open questions and issues

1. The growth target stops rising at level 5 (`min(200, …)`, `games/fish-frenzy/PlayScene.ts:89`),
   while the guide's features list "A growth target that rises every level"
   (`games/fish-frenzy/guide.json`, features).
2. The string `bigger` ("BIGGER!" / "BÜYÜDÜN!") is defined but never used
   (`games/fish-frenzy/main.ts:57-58`); probably a planned growth callout.
