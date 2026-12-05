---
slug: putt-park
title: { en: Putt Park, tr: Golf Parkı }
engine: phaser-3d
orientation: adaptive
structure: levels
modes: [solo]
win: Finish the chosen round (9 or 18 holes) in its total par or fewer strokes. A finished round over par is banked (the points count, win = false).
ends_when: The last hole of the chosen course is finished (holed or stopped at the stroke limit) and its scorecard closed.
won_flag: sometimes
levels: 18 holes in 2 courses (Meadow 1–9, par 25; Castle 10–18, par 28), playable as 9 or 18
session: 6–9 min for 9 holes, 12–18 min for 18 (about 40–60 s per hole)
score: Points per hole from strokes against par (300 hole in one … 100 par … 10 worse, 0 at the stroke limit), summed over the round; each course choice has its own leaderboard (All 18 Holes, Meadow, Castle).
issues: 0
---

# Putt Park — game design document

## Pitch

3D mini golf on two floating courses, Meadow and Castle: drag back from the ball and let go, bank
off walls, climb ramps, jump gaps, thread tunnels and time the windmill's sails. Beat par for birdies
and eagles, and go for the hole in one.

## Goal

Play a 9- or 18-hole round for the most points (strokes against par, golf names); finishing at or
under the round's par makes it a win. Over many rounds:
a higher best round on the ayvago.com leaderboard of the chosen course (each choice has its own).

## Core loop

1. Pick a course (Meadow, Castle or All 18 Holes) on the in-scene course picker.
2. Hole card (name, par, stroke limit, tip) while the camera flies from the cup to the tee.
3. Look the hole over (orbit, zoom, overview), aim, set power, putt.
4. Repeat until the ball drops or the stroke limit is reached; a call (BIRDIE!, PAR, …) and points.
5. Scorecard; next hole. After the last hole the round ends.

## Controls

- **Touch:** drag back from the ball and release (the ball goes the opposite way; pull length =
  power); drag empty space to orbit the camera; pinch to zoom; on-screen camera buttons (overview,
  rotate). Tap skips the fly-over.
- **Mouse:** the same drag; wheel zooms.
- **Keyboard** (`keyHelp` in `main.ts`, shown on the first hole and on the pause screen): A / D or
  ← → aim, W / S or ↑ ↓ power, Space (or Enter) putts, Shift for fine adjustment, Q / E or Z / X turn
  the camera, V toggles the overview, Esc pauses.
- **Gamepad:** house mapping.

## Rules and mechanics

- **Holes** (`holes.ts`): 18 handmade holes as tile maps of Kenney Minigolf Kit pieces (`kit.ts`), with
  water rectangles, a windmill (holes 6 and 17), sliding gates, a sweeper and sliders (`movers.ts`).
  Pars: Meadow 2, 3, 2, 3, 2, 3, 3, 3, 4 (25); Castle 2, 3, 3, 3, 3, 3, 3, 3, 5 (28).
- **Physics** (`physics.ts`): rolling ball on slopes, walls, bumps and ramps with airborne jumps;
  max putt speed 6.2 (`bot.ts`); lip-outs; moving obstacles knock the ball.
- **Stroke limit:** `par + 4` strokes on Normal, `par + 6` on Easy (`strokeLimit()`, `scoring.ts`).
  Stopping at the limit without holing out ends the hole as "picked up" (0 points).
- **Penalties:** water or off the course: +1 stroke, the ball returns to where it was last hit
  (`onOut()`, `PlayScene.ts:870`). A penalty that reaches the limit ends the hole.
- **Easy** (`TUNING`, `scoring.ts`): cup ×1.3, a cup magnet for slow balls, the aim line traces the
  real path to the first bounce, +6 strokes.

## How a round ends

After the last hole's scorecard is closed, `games/putt-park/PlayScene.ts:360-361`:
`endGame({ win: won, banked: !won, title: t('roundOver'), delay: 300, board: this.board })` with
`won = roundStrokes() <= roundPar()` (`PlayScene.ts:370-378`): the strokes of every hole, a picked-up
hole counting its stroke limit, against the round's total par (Meadow 25, Castle 28, all 18 53). Both
outcomes show **ROUND OVER** / **TUR BİTTİ**, a neutral title. A round always ends: every hole ends,
holed or at the stroke limit.

- **Win, at or under par:** `win: true`; the result screen shows the title in the win colour and plays
  the win jingle; GHA_END sends `won: true`.
- **Banked, over par:** `banked: true`; the points count and the result screen is dressed like a win,
  but GHA_END sends `won: false` and no continue is offered.
- **Loss:** none. There is no failure state.
- **Hole ends** (not round ends): holed (`onSunk()` → `finishHole(true)`, `PlayScene.ts:867`), stroke
  limit after a stop (`PlayScene.ts:841`) or after a penalty (`PlayScene.ts:894`).
- **Other:** Retry / Menu from the pause overlay abandon the round without GHA_END.
- **Ads:** `main.ts` has no `ads` block: no continue, no 2× reward.

## Progression and difficulty

Each hole adds one idea (`holes.ts` comments): Meadow — straight lane, dogleg with water, bumps,
ramp, island green, windmill, banked bend, gap jump, finale; Castle — gatehouse, twin tunnels, moat,
sliding gates, sweeper, ramparts, diamond hall, castle mill, King's Court (par 5). The Castle course
is the harder nine. The menu's Easy / Normal switch (`difficulty: true`) changes cup size, magnet,
preview and limit; Easy rounds stay off the best and the leaderboard. Nothing else is saved.

## Scoring and records

Per hole (`POINTS`, `scoring.ts`): hole in one 300, albatross 250, eagle 200, birdie 150, par 100,
bogey 60, double bogey 30, worse 10, picked up 0. The round's total is the GHA_END score and the best;
higher is better. Whether the round is a win depends on strokes, not points: at or under the round's
par (see How a round ends). `game.json` declares `maxScore: 5400` (18 × 300) and
`minDurationMs: 30000` for the platform.

**Three leaderboards** (mode boards, protocol 2.9; `game.json` `platform.boards`), since an 18-hole
round (max 5400) always outscores a perfect nine (max 2700) and the Castle nine is harder than the
Meadow nine: **All 18 Holes** / **18 Delik** (`all18`, the default board, which keeps the game's
earlier leaderboard), **Meadow Course** / **Çayır Parkuru** (`meadow`) and **Castle Course** / **Kale
Parkuru** (`castle`). `startRound()` sets the round's board from the choice (`BOARDS`,
`PlayScene.ts:42`, `:222`) and the round ends with it (`PlayScene.ts:361`); GHA_END carries `meadow`
or `castle`, an All 18 round sends no board. Each board keeps its own local best
(`best:putt-park~meadow`, `best:putt-park~castle` beside `best:putt-park`); the menu shows All 18's.

## Modes

Solo only: Meadow Course (9), Castle Course (9) or All 18 Holes, chosen after PLAY in the Play scene.

## Content

18 handcrafted holes in `games/putt-park/holes.ts` (two nines), built from Kenney Minigolf Kit models
and dressed with Nature Kit decor; two visual themes (meadow, castle) in `course3d.ts`.

## Session length

About 40–60 s per hole (fly-over, 2–4 putts with aiming, call and scorecard), so 6–9 minutes for a
nine and 12–18 minutes for all 18.

## Presentation

3D (three.js through `@core/three`), Kenney Minigolf Kit and Nature Kit GLB models, clouds, shadows,
a menu fly-over of the windmill hole and a putting-green menu theme (`theme.ts`). Juice: fly-over
intro, aim dots and a power band, rolling sound, splashes and puffs, a cup ring, confetti, fanfare and
applause for eagles and holes in one, calls and point pops, trees that step aside from the camera.
Kenney Impact / Interface sounds plus `oga/junkala-sfx`. Adaptive layout; no platform character.

## Open questions and issues

None found.
