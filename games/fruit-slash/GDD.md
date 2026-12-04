---
slug: fruit-slash
title: { en: Fruit Slash, tr: Meyve Kes }
engine: phaser
orientation: portrait
structure: endless
modes: [solo]
win: none
ends_when: The blade touches a bomb, or three ordinary fruits fall uncut.
won_flag: never
levels: endless
session: 1–2 min (waves every 2.5–3 s; most runs end between waves 10 and 30)
score: 10 per fruit (ice 20, star 50), +40 for a random critical cut, plus 10 × n × (n − 2) for n ≥ 3 fruits in one swipe.
issues: 1
---

# Fruit Slash — game design document

## Pitch

Fruit is tossed up over a wooden chopping board; swipe a glowing blade through it to split it in
juicy halves. Cut several in one stroke for combos, never touch a bomb, and do not let three fruits
fall uncut.

## Goal

In one round: score as much as possible before a bomb or the third miss ends it. Over many rounds:
beat the best score.

## Core loop

1. A wave of fruit (and later bombs) is tossed up from below the screen.
2. Swipe fast through the fruit, ideally several at once near the top of their arc.
3. Avoid bombs; let nothing ordinary fall off the bottom.
4. The next wave comes sooner, fuller and faster.

## Controls

- **Touch / mouse:** press and swipe; the blade follows the finger while it is down
  (`games/fruit-slash/PlayScene.ts:82`–`97`). The blade only cuts while it moves at least 260 px/s
  (`MIN_SPEED`), so a slow drag cuts nothing (and is safe over bombs).
- **Keyboard:** arrows or W A S D move a visible blade at 1300 px/s; holding Space, Z or Enter slashes
  for up to 0.7 s (`KB_SLASH`), then it must be pressed again. While slashing, the keyboard blade cuts
  anything within 34 px extra reach, moving or not (`PlayScene.ts:201`, `:358`–`365`). Esc or P pauses.

## Rules and mechanics

- **Physics:** gravity 1500 px/s² (`G`). Each item is launched from below the screen to an apex
  200–560 px from the top (240–480 in a frenzy) and drifts up to 260 px sideways, spinning.
- **Fruits** (`art.ts:17`–`26`): melon, orange, apple, lemon, kiwi, plum, 10 points each; the star
  fruit (50) from wave 4 with a 10 % chance per wave; the ice fruit (20) from wave 5 with a 12 % chance
  per wave when no slow-motion is running.
- **Ice fruit:** slows the game to 45 % speed for 4.5 s with a blue tint (`PlayScene.ts:262`).
- **Critical:** every cut except the ice fruit has a 10 % chance of +40 (`PlayScene.ts:248`).
- **Bombs** (dark, red glow, sparking fuse): from wave 3, each slot in a wave is a bomb with chance
  `min(0.3, 0.06 + 0.018 × wave)` (`PlayScene.ts:133`); every wave has at least one fruit.
- **Waves** (`launchWave`, `PlayScene.ts:127`):
  - normal: `min(8, 1 + floor(0.55 × wave))` items, launched together (0.06 s apart);
  - stream (40 % of waves from wave 3): launched one after another across the board, 0.16–0.34 s apart;
  - FRUIT FRENZY every 6th wave: `min(12, 5 + floor(wave / 3))` fruits, no bombs, with a banner.
  - The next wave starts once at least `max(0.3, 1 − 0.03 × wave)` s have passed and either nothing is
    left in the air or the wave's duration (`max(1, 2.8 − 0.07 × wave)` + launch spread) is over.
- **Global speed:** the whole simulation runs `1 + min(0.4, 0.018 × wave)` times faster (`PlayScene.ts:339`).
- **Misses:** an ordinary fruit that falls off the bottom is a miss (a red X, a sound and a small
  shake). Star and ice fruits and bombs never count. Three X marks sit in a chip in the HUD's right slot.

## How a round ends

- **Loss, bomb:** the blade touches a bomb: everything else on screen pops, a big flash and shake, then
  `this.endGame({ title: t('boom'), delay: 1500 })` at `games/fruit-slash/PlayScene.ts:299`
  ("BOOM!" / "BOMBA!").
- **Loss, misses:** the third missed fruit: `this.endGame({ title: t('tooManyMiss'), delay: 900 })` at
  `PlayScene.ts:317` ("3 FRUIT MISSED" / "3 MEYVE KAÇTI").
- **Win:** none; neither call passes `win`. The game is endless.
- **Ads:** no `ads` block in `games/fruit-slash/main.ts`, so no continue and no 2× reward.

## Progression and difficulty

- Wave by wave: more items (up to 8 at wave 13; frenzies up to 12), more bombs (30 % from wave 14),
  shorter pauses, a faster simulation (×1.4 from wave 23).
- Waves 1–2 have no bombs; stars from wave 4, ice from wave 5.
- No difficulty option; nothing saved besides the best score.

## Scoring and records

- Each cut fruit: its points (10 / 20 / 50) + 40 on a critical.
- Combo: n ≥ 3 fruits in one stroke (a stroke ends on release or 0.26 s after its last cut) adds
  `10 × n × (n − 2)`: 30 for 3, 80 for 4, 150 for 5 (`endStroke`, `PlayScene.ts:212`).
- The running total is the score in GHA_END and the best; higher is better.

## Modes

Solo only.

## Content

Six fruit kinds plus star and ice fruit, all painted in code (`art.ts`); waves are generated.

## Session length

A wave lasts about 2.5–3 s. Most players miss three fruits or clip a bomb somewhere between waves 10
and 30, so a round lasts about 1–2 minutes.

## Presentation

2D, modern style, fixed portrait (720×1280). A wooden plank board drawn in code, fruit and halves
painted in code, a three-layer glowing blade trail, Kenney platformer bomb and particle-pack glow,
dirt and scorch sprites. Juice: halves flying apart, juice splats that fade, slash streaks, bursts,
CRITICAL popups with a white flash, combo popups with shake, a big bomb explosion. Sounds: sword and
dagger swishes, explosions and power-ups from `oga/junkala-sfx`, Kenney `sfx-impact`, `sfx-digital`
(fuse) and `sfx-interface` (freeze). No platform character.

## Open questions and issues

1. **The ramp stops at wave 23.** Item count caps at wave 13, bomb chance at wave 14
   (`games/fruit-slash/PlayScene.ts:132`–`133`) and the simulation speed at wave 23
   (`PlayScene.ts:339`); after that waves repeat at the same difficulty.
