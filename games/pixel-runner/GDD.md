---
slug: pixel-runner
title: { en: Pixel Runner, tr: Piksel Koşucu }
engine: phaser
orientation: landscape
structure: endless
modes: [solo]
win: none
ends_when: The runner loses the last of three hearts (enemy, spikes, a ledge face or a pit).
won_flag: never
levels: endless
session: 1–3 min (speed 6→15 m/s over about 2 min; most runs end between 400 and 1,500 m)
score: 1 per metre, 10 per coin, 50 per gem, 100 per 250 m milestone, 50 × chain per stomp.
issues: 0
---

# Pixel Runner — game design document

## Pitch

A side-on pixel-art auto-runner starring the player's own ayvago.com character: it never stops
running, and a single jump button (with hold-for-height and a double jump) carries it over pits,
spikes and enemies.

## Goal

Run as far as possible and collect coins, gems and stomp chains on the way. Over many runs, beat
the best score.

## Core loop

Run → time a jump over the next pit or spike → stomp a slime or bee for a bounce → grab the coin arc
→ pass a checkpoint flag every 250 m → the run gets faster and the course harsher.

## Controls

- **Touch:** tap anywhere to jump (the top-right 130 px corner is the pause button); keep the
  finger down for a higher jump; tap again in the air for the double jump (`PlayScene.ts:147-151`).
- **Keyboard:** Space, ↑, W or Z jumps (hold for height, key repeat ignored); ↓ or S in mid-air
  drops fast (vertical speed at least 900 px/s) (`PlayScene.ts:141-146`). Esc or P pauses.
- **Gamepad:** house mapping (A = Space jumps, Start pauses).

## Rules and mechanics

- **Field:** fixed landscape 1280×720, pixel art at 3× (one tile = 63 px = 1 metre). The runner sits
  at screen x = 300 and the camera scrolls.
- **Speed:** `380 + 560·(1 − e^(−t/75))` px/s by elapsed time: 380 at the start, ~690 after 1 min,
  ~830 after 2 min, approaching 940 (`PlayScene.ts:383`).
- **Jump** (`PlayScene.ts:51`, `:273-300`, `:398-431`): gravity 2,700 px/s²; jump −1,000 px/s,
  double jump −900; while rising with the button held gravity is ×0.8; releasing cuts the rise to
  −380 px/s. One extra jump in the air; 0.09 s of coyote time after leaving a ledge; a press up to
  0.14 s before landing is buffered.
- **Course generation** (`generate`, `PlayScene.ts:195-245`): ground ledges at three heights,
  neighbours differ by at most one step. Each ledge is preceded by a pit of 2 to
  `min(maxGap, 2 + floor(4d))` tiles, where `maxGap` is 85% of a single jump's reach at the current
  speed (max 7) and `d = min(1, metres / 2500)`. Ledges are `max(5, 9 − 4d)`…`14 − 4d` tiles long.
  From d > 0.3, 25% of pits widen and get a 3-tile floating platform with coins (and a bee 40% of
  the time). The first 26 tiles are a flat runway.
- **Hazards per ledge:** one roll: slime (30 + 25d %), else spikes (one, or two from d > 0.5 half the
  time), else a hovering bee, else nothing; a second slime on long ledges from d > 0.4. Slimes
  patrol their ledge at 40–90 px/s, bees bob ±40 px, spikes are static.
- **Stomps:** landing on a slime or bee from above kills it and bounces the runner (−650, or −900
  if the button is held), restoring the double jump. Each stomp before touching the ground scores
  50 × the chain (50, 100, 150 …). Spikes cannot be stomped (`PlayScene.ts:517-530`).
- **Damage:** touching an enemy or spikes, or running into the face of a higher ledge, costs a
  heart, bounces the runner up (−650) and gives 1.6 s of invulnerability. Falling below y = 800
  costs a heart even while invulnerable and drops the runner back in 260 px above the next ground
  ledge, clearing enemies within 4 tiles (`PlayScene.ts:313-336`).
- **Pickups:** coins (+10, one count) in arcs over 60% of pits and rows on half the ledges; 18% of
  arcs have a gem at the top (+50, five counts).
- **Milestones:** every 250 m a checkpoint flag, +100 and a chime; every 500 m also "SPEEDING UP!".
  A bar under the HUD shows progress to the next one.

## How a round ends

- **Win:** none. The course is endless and `endGame` never passes `win: true`.
- **Loss:** losing the last heart calls `die()`, which flips the runner off screen and calls
  `this.endGame({ delay: 1300 })` — `games/pixel-runner/PlayScene.ts:344`. No title: "GAME OVER" /
  "OYUN BİTTİ".
- **Other:** RETRY or MENU from the pause overlay.
- **Ads:** `ads: { continue }` is enabled (`main.ts:11`). The rewarded continue (`revive()`,
  `PlayScene.ts:351-361`) drops the runner onto the next ground ledge with 1 heart and 2.5 s of
  invulnerability, clearing nearby enemies. No double-score offer.

## Progression and difficulty

Within a run: speed rises with time (above), and the course difficulty `d` rises linearly with
distance to its maximum at 2,500 m: wider pits, shorter ledges, more slimes and spikes, double
spikes, floating platforms with bees. No Easy/Normal switch and nothing carried over between runs
except the best score.

## Scoring and records

+1 per metre (`PlayScene.ts:389`), +100 per 250 m, +10 per coin, +50 per gem, +50 × chain per stomp.
Higher is better; the final score is sent in GHA_END and kept as the best. HUD: score chip, "n m"
in the centre, a coin counter with a spinning coin on the right, three hearts, and the milestone
bar.

## Modes

Solo only.

## Content

One endless generated course (core `rng`); three enemy types; coins and five gem colours. Art: the
Kenney Pixel Platformer tiles and backgrounds (`kenney/pixel-platformer`), a code-drawn banded sky,
sun, pixel clouds and shadow (`makeSky`).

## Session length

About 1–3 minutes. The first minute covers ~570 m at 380→690 px/s; with three hearts, pits that
widen towards 2,500 m and speed near 900 px/s after two minutes, most runs end between 400 and
1,500 m.

## Presentation

2D, retro pixel art (`pixelArt: true`, genres include `retro`), fixed landscape. The runner is the
player's platform character (`loadCharacter` with the walk1, walk2, jump and hit poses, linear
filtering so the vector art stays smooth), with squash-and-stretch on jumps and landings, a spin on
the double jump, dust, a ground shadow and speed lines once the run is fast. Sounds from
`oga/junkala-sfx` (jumps, landings, coins rising in pitch, stomps, damage, falls, milestone
chimes). Core music.

## Open questions and issues

None found.
