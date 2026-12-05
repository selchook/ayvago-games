---
slug: sky-jumper
title: { en: Sky Jumper, tr: Gök Zıplayıcı }
engine: phaser
orientation: portrait
structure: endless
modes: [solo]
win: none
ends_when: The hero drops below the bottom of the screen (YOU FELL!) or touches a monster any way but a stomp (CAUGHT!).
won_flag: never
levels: endless
session: 1–3 min (about 13–15 m of height per second of bouncing; most runs end between 500 and 2000 m)
score: Metres climbed, plus 20 per carrot, 100 per golden carrot, 50 per monster and 50 per 500 m mark.
issues: 0
---

# Sky Jumper — game design document

## Pitch

A Doodle Jump-style climber with the player's own Ayvago character: it bounces by itself, you only
steer left and right, wrapping round the screen edges, from grassy hills up into a starry night.

## Goal

One round: climb as high as possible and collect bonuses on the way. Many rounds: a higher best score.

## Core loop

1. Bounce off a platform automatically.
2. Steer while rising and falling to come down on the next solid platform.
3. Grab carrots, springs and jetpacks; stomp or avoid monsters.
4. Keep climbing until a miss drops you off the screen.

## Controls

- **Touch:** a floating joystick anywhere on the screen (core `Controls` with `joystick: true`);
  sideways speed scales with how far it is pushed (`PlayScene.ts:88`).
- **Keyboard:** ← → or A / D. Esc / P pause (core).
- A hint ("Steer with the joystick" or "< Arrow keys >") shows for 2.2 s at the start.

## Rules and mechanics

- **Hero:** the platform character (`loadCharacter`, poses `jump`, `fall`, `hit`), 88 px tall. Gravity
  1850 px/s², bounce speed 1060 px/s (about a 303 px / 30 m hop), max fall 1300 px/s, sideways
  speed up to 620 px/s with smoothing (`PlayScene.ts:28`). Leaving one side of the screen enters the
  other. Height is counted at 10 px per metre.
- **Start:** the ground bounces the hero back up until it has climbed 60 m (`PlayScene.ts:214`).
- **Platforms** (`generate`, `PlayScene.ts:104`): one per step, gap `110+90d` to `160+110d` px, where
  `d` rises from 0 to 1 over the first 3000 m (`PlayScene.ts:94`).
  - normal: bounce.
  - moving (wood): `12% + 38%·d` of steps; slide at 90 to `120+160d` px/s, bouncing off the sides.
  - breaking (cracked): extra decoys between steps, `15% + 30%·d` of steps; they crumble and give no
    bounce. The main path never relies on them.
  - The look changes every 700 m: grass, sand, stone, snow, cake (`BIOMES`).
- **Items on a step's platform:**
  - spring, 8%: bounce at 1750 px/s with a spin (`SPRING_V`).
  - jetpack, `1.2% + 2%·d`, only above 300 m: 2.6 s of flight at 1500 px/s, then 700 px/s; it smashes
    any monster it hits, spiked balls included (`PlayScene.ts:274`).
  - carrot, 22% (15% of them golden): +20 / +100.
- **Monsters** above 150 m, `4% + 10%·d` per step (`PlayScene.ts:133`): flyman (sways ±110 px),
  wingman (crosses the whole screen), spiked ball (static, spinning). Falling onto a flyman or wingman
  from above stomps it (+50, a 1.1× bounce); any other touch, and any touch of a spiked ball, is
  CAUGHT!.
- **Sky:** day blue to deep night over 4000 m; stars fade in from 1500 m.

## How a round ends

- **Loss, fell:** the hero drops 60 px below the bottom of the view.
  `games/sky-jumper/PlayScene.ts:315` calls `die('fell')`, which ends at `PlayScene.ts:181` with
  `endGame({ delay: 1200, title: t('fell') })`: "YOU FELL!" / "DÜŞTÜN!".
- **Loss, caught:** a monster touch that is not a stomp, `PlayScene.ts:265` → `die('ouch')` →
  `PlayScene.ts:181`: "CAUGHT!" / "YAKALANDIN!".
- **Win:** none; the climb is endless and `win: true` is never passed.
- **Other:** quitting from the pause menu.
- **Ads:** no `ads` entry in `main.ts`; no continue and no doubled reward.

## Progression and difficulty

All inside a round, ramped by height through `d` (0 at the ground, 1 at 3000 m): wider gaps (up to
270 px against a 303 px hop, so late jumps are tight but always possible), more and faster moving
platforms, more cracked decoys, more monsters. No difficulty option, no saved progress besides the
best score.

## Scoring and records

Score = metres climbed (highest point) + bonus (`PlayScene.ts:162`). Bonus: carrot 20, golden carrot
100, monster 50 (stomp or jetpack), every 500 m mark 50 with a banner. Higher is better; the HUD
shows the score and the metres in the centre chip.

## Modes

Solo only.

## Content

Endless, generated just above the camera with the core `rng` (one platform-type roll uses
`Math.random`). Art from Kenney `jumper` (backgrounds, five ground sets, items, enemies).

## Session length

A bounce takes about a second and gains 11–27 m, so 1000 m is a little over a minute. Most runs end
between 500 and 2000 m: 1–3 minutes.

## Presentation

2D, portrait 720×1280, Kenney Jumper pack art over parallax hills, a sky that darkens with height and
a starfield. Squash on every bounce, spring spin, jetpack flames, crumbling platforms, bursts and
popups, shake and a red flash on death. Sounds from `oga/junkala-sfx`. Uses the player's platform
character with its own jump, fall and hit poses.

## Open questions and issues

None found.
