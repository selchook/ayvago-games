---
slug: coin-catcher
title: { en: Coin Catcher, tr: Altın Avcısı }
engine: phaser
orientation: portrait
structure: endless
modes: [solo]
win: none
ends_when: The player catches a bomb with the last of three lives.
won_flag: never
levels: endless
session: 2–4 min (about 20–30 s per level at 15 catches a level; most players lose the third life between levels 5 and 10)
score: Coin, gem and star values (5 / 10 / 20 / 50 / 25) times the combo multiplier (x1–x5).
issues: 2
---

# Coin Catcher — game design document

## Pitch

Your ayvago.com character runs along a meadow with a basket on their head while coins, gems and
bombs rain from the sky. Catch the valuables, let the bombs fall, and keep a catch streak alive for a
score multiplier up to x5.

## Goal

In one round: score as much as possible before three caught bombs end the run. Over many rounds:
beat the stored best score. There is no level target and no win.

## Core loop

1. Watch what is falling and where.
2. Run left or right to put the basket under coins and gems.
3. Step away from bombs and let them burst on the ground.
4. Keep the streak going to raise the multiplier; every 15 catches the level rises and the rain gets
   faster, denser and more dangerous.

## Controls

- **Touch:** a floating joystick anywhere on the screen (`Controls` with `joystick: true`,
  `games/coin-catcher/PlayScene.ts:88`), read as a horizontal axis only. A hint "Run with the
  joystick" shows for about 2 s at the start.
- **Keyboard:** ← → or A / D; Esc or P pauses (core). A hint "< Arrow keys >" shows at the start.
- **Speed curve:** `sign(axis) × |axis|^0.7 × 820` px/s (`PlayScene.ts:160`), so a half push already
  runs at about 500 px/s and a full push sprints at 820 px/s. The hero is clamped 70 px from each
  edge of the 720 px wide screen.

## Rules and mechanics

- **The hero** is the player's platform character (`loadCharacter`, poses `front`, `walk1`, `walk2`,
  `hit`), 135 px tall, standing on the ground at y 1168. The basket rides 165 px above the feet and
  tilts with speed. The catch zone is the basket's width (150 px) plus 6 px on each side, in a 94 px
  tall band at the rim (`PlayScene.ts:193`).
- **Falling items** (`spawn`, `PlayScene.ts:106`), picked in this order each spawn:
  - bomb: chance `min(0.4, 0.12 + 0.03 × (level − 1))`;
  - heart: 1.5 %, only while the player is missing a life;
  - star: 2.5 %;
  - gem (blue, green, red or yellow): `0.08 + 0.01 × level`;
  - otherwise a coin: bronze, bronze, silver, silver or gold (bronze and silver twice as likely as gold).
- **Values:** bronze 5, silver 10, gold 20, gem 50, star 25, heart and bomb 0.
- **Fall speed:** `min(760, 250 + 42 × (level − 1))` px/s, each item ×0.88–1.15. Stars and hearts fall
  at 75 % of that. Gems and stars sway sideways (40–90 px/s amplitude); from level 4, 40 % of bombs
  sway too.
- **Spawn interval:** `max(0.3, 0.95 − 0.07 × (level − 1))` s, ×0.8–1.2 random.
- **Catching a coin, gem or star:** adds `value × multiplier`, raises the combo by one and counts as a
  catch toward the next level. The coin sound rises in pitch with the combo (up to 20).
- **Star:** also turns on the MAGNET for 7 s (`PlayScene.ts:227`): every non-bomb item up to 520 px
  above the basket is pulled sideways toward it at up to 600 px/s. A pink ring shows round the basket
  and blinks in the last 1.5 s.
- **Heart:** +1 life (max 3), no score, no combo, no catch count (`PlayScene.ts:218`).
- **Catching a bomb:** −1 life, the combo resets to 0, a big shake, red flash and a "BOOM!" popup
  (`explode`, `PlayScene.ts:269`). A low-health alarm plays when one life is left.
- **A bomb landing on the grass** bursts harmlessly (a small shake only).
- **A coin or gem landing on the grass** resets the combo (with a "COMBO 0" popup and a sound when
  the combo was at least 5). Missed stars and hearts do not break the combo (`PlayScene.ts:259`).
- **Bomb rain** (`bombRain`, `PlayScene.ts:138`): from level 3, every `max(9, 18 − level)` s a
  "BOMB RAIN!" banner shows and 0.7 s later six items fall in an evenly spaced row: five bombs and
  one gold coin in the single safe gap.

## How a round ends

- **Loss:** the third caught bomb (lives reach 0; hearts can restore lives, so it may take more) ends
  the run: `this.endGame({ delay: 1000 })` at `games/coin-catcher/PlayScene.ts:291`. No `win`, no
  title, so the result screen shows the core's "GAME OVER" / "OYUN BİTTİ".
- **Win:** none. This is an endless game; the only way a round ends is the loss above (or quitting
  from the pause menu, which does not reach the result screen).
- **Ads:** the game's definition (`games/coin-catcher/main.ts`) has no `ads` block, so neither a
  rewarded continue nor a 2× reward is offered.

## Progression and difficulty

- A new level every 15 catches (`CATCHES_PER_LEVEL`, `PlayScene.ts:20`), with a "LEVEL n" banner and
  fanfare. Hearts do not count as catches.
- Per level: fall speed +42 px/s, spawn interval −0.07 s, bomb chance +3 points, gem chance +1 point.
- Bomb rain from level 3 (every 15 s at level 3, down to every 9 s from level 9); swaying bombs from
  level 4.
- Caps: spawn interval reaches 0.3 s at level 11, bomb chance 40 % at level 11, fall speed 760 px/s at
  level 13; bomb rain interval 9 s from level 9. From level 13 nothing ramps any more.
- No difficulty option, no saved progress besides the best score.

## Scoring and records

- Each catch scores `value × multiplier`. The multiplier is `min(5, 1 + floor(combo / 5))`
  (`PlayScene.ts:95`): x2 after 5 catches in a row, x5 from 20. It shows in a COMBO chip on the second
  HUD row (right) when above x1.
- The round's score (sent in GHA_END and kept as the best) is the running total; higher is better.
- HUD: score, three hearts, level (core `Hud`), the combo chip.

## Modes

Solo only. No AI, no online play, no difficulty choice.

## Content

One meadow scene (Kenney platformer background and grass). No handcrafted levels; the level number
only drives the formulas above.

## Session length

At level 1 an item falls about every 0.95 s and roughly 85 % of items are catchable, so a player who
catches most things levels up about every 18–25 s. Bombs are only dangerous when caught; most players
lose lives once bomb rains and 30–40 % bomb rates arrive (levels 5–10). Estimate: 2–4 minutes; a
strong player can go much longer because the ramp stops at level 13.

## Presentation

2D, modern style, fixed portrait (720×1280). Kenney platformer-pack art (coloured grass backdrop,
coins, gems, star, bomb tile, hearts) and particle-pack sparks and smoke; the basket is drawn in code.
Juice: spinning coins, basket squash on each catch, spark bursts, smoke and fire bursts for bombs,
screen shake, soft red and pink flashes, popups. Sounds from `oga/junkala-sfx` (coin, bling,
power-ups, explosions, screams, low-health alarm, fanfare). Uses the player's platform character as
the hero, including the menu backdrop where they walk back and forth.

## Open questions and issues

1. **The difficulty stops ramping at level 13.** Spawn interval and bomb chance cap at level 11
   (`games/coin-catcher/PlayScene.ts:109`, `:177`), fall speed at level 13 (`PlayScene.ts:131`) and the
   bomb rain interval at level 9 (`PlayScene.ts:181`). After that the run is a fixed-difficulty
   endurance test with no new pressure; a strong player's run can last a very long time.
2. **The guide's end rule is not exact.** `guide.json` howToPlay says "The run ends when the third
   bomb lands in your basket", but hearts give lives back (`PlayScene.ts:218`), so a run can survive
   more than three caught bombs; the run ends when lives reach 0 (`PlayScene.ts:288`).
