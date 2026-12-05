---
slug: kickflip-park
title: { en: Kickflip Park, tr: Kaykay Parkı }
engine: phaser-3d
orientation: adaptive
structure: timed
modes: [solo]
win: Complete at least one park goal for the first time during the session.
ends_when: The 2:00 session clock (2:30 on Easy) runs out and the trick in progress lands or bails.
won_flag: sometimes
levels: 3 parks with 8 goals and 5 mixtapes each
session: about 2.5 min (120 s clock, up to 9 s for the last trick, a 3–4.6 s summary)
score: Sum of banked combos: each combo's trick points × trick count × landing quality (1.2 / 1 / 0.8).
issues: 2
---

# Kickflip Park — game design document

## Pitch

A free-roaming 3D skateboarding game in two-minute sessions: push, ollie, flip, grab, spin, grind and
manual through a park as your own ayvago.com character, chaining tricks into combos that only pay
once you ride away clean.

## Goal

In a session: score as much as possible and tick off park goals. Over many sessions: complete all 24
goals, find all 15 mixtapes, open the three parks and unlock the 14 board skins, and beat the best
session score.

## Core loop

Push for speed → ollie onto a ledge or ramp → flip / grab / spin → lock a grind → land and manual into
the next trick → ride away to bank the combo (bail and it is lost) → the special meter fills → fire a
special → repeat until the clock runs out.

## Controls

- **Touch:** a floating stick under the left thumb steers and pushes; a big OLLIE button (hold to
  crouch, release to pop; hold near a rail to grind); swipe on the right to flip, swipe and hold to
  grab; MANUAL and SPECIAL buttons (`ui.ts`, `PlayScene.ts` `readInput`).
- **Keyboard:** arrows / WASD steer, push, brake and spin in the air; Space hold-and-release ollies;
  J flips, K grabs (an arrow picks which), L grinds or starts a manual, J+K a special; Esc / P pause
  (`keyHelp` in `main.ts`). A flip pressed up to 0.25 s before take-off still counts.
- **Gamepad:** house mapping (stick moves, A ollies, Start pauses).
- **Menu:** a PARK & BOARD button under the difficulty switch (B on the keyboard) opens the setup
  (`GarageScene`, `garage.ts` / `setup.ts`). Until a park and board were ever chosen, PLAY opens the
  setup first.

## Rules and mechanics

- **Riding** (`defs.ts` `RIDE`, `sim.ts`): pushes up to 9.2 m/s (hard top 14 m/s), gravity 15.5 m/s²,
  ollie take-off 4.7–7.4 m/s by crouch time (full at 0.55 s), turn 2.7 → 1.6 rad/s with speed, spin
  rate 8 rad/s in the air. Steps over 0.14 m are walls; steep transitions launch into the air.
- **Tricks and points:** flips (kickflip 100, varial 200, shove-it 90, heelflip 110; repeated at once
  they become Double ×1.6 and Triple ×2.4), grabs (nose / tail 140 + 260/s, indy / melon 180 + 280/s,
  after 0.14 s), spins by half turn (180 = 100 … 1260 = 2,000), grinds (50-50, nosegrind, 5-0,
  boardslide, smith: 100–200 + 140–190/s), manuals (80 + 160/s, nose manual 110 + 180/s), park gaps
  and transfers (250–900 each, e.g. Plaza planter 500, Roofs skylight 900), specials (Comet 1,500,
  Pinwheel 1,800, Spark Slide 1,000 + 420/s, Moonwalk 900 + 380/s) (`defs.ts:110-152`, `parks.ts`).
- **Combos** (`sim.ts:955-1002`): every trick joins the combo; value = sum of trick points × number
  of tricks, with each repeat of the same trick worth 30% less. A combo banks when the skater rolls on
  for the link window (0.3 s Normal, 0.5 s Easy) without starting a manual; landing quality scales it
  (perfect ×1.2, clean ×1, sketchy ×0.8).
- **Balance:** grinds and manuals have a lean meter that grows faster the longer they last, with
  random wobble; tipping over is a bail.
- **Bails** (`sim.ts:884-940`): a crooked landing, a flip still turning at touchdown, losing balance
  or falling off a roof. The combo and the whole special meter are lost; 1.35 s of tumbling, then the
  skater stands up (or, after a fall, respawns at the last safe spot). The clock keeps running.
- **Special meter:** filled by banked combo points (5,200 on Normal, 3,600 on Easy), drains slowly
  between combos; when full, J+K / SPECIAL performs one of four specials.
- **Mixtapes:** five hidden per park, saved once found.
- **Goals:** eight per park, e.g. Maple Plaza: score 5,000 / 18,000 / 45,000, a 2,000 combo, all 5
  tapes, a 1.6 s long-rail grind, a 2.5 s manual, the planter gap; Timber Yard adds vert height
  2.2 m, a 540 spin, the funbox air; Skyline Roofs adds three rails in one combo, the skylight gap,
  a special (`parks.ts:347-535`). Score and combo goals are 30% lower on Easy. A goal is saved the
  moment it is reached.
- **Session end:** at 0:00 the trick in progress may still land (up to 9 s); then a summary card
  shows the new goals, opened parks and boards.

## How a round ends

- **Win / loss:** the only end is the session clock. When the summary has shown,
  `this.endGame({ title: t('sessionOver'), win: this.newGoals.length > 0, delay: 0 })` —
  `games/kickflip-park/PlayScene.ts:350`. The result heading is "SESSION OVER" / "SEANS BİTTİ" either
  way; `win` is true only if a goal was completed for the first time in this session. The first
  sessions win easily (5,000 points in Plaza); once a park's eight goals are all done, sessions
  there can only end with `win: false`, and after all 24 goals every session does.
- **Other:** the overridden `endGame` (`PlayScene.ts:766-771`) banks the session (score, goals,
  tapes) if the round is ended from outside during play, or closes the setup if it had not begun.
  RETRY or MENU from the pause overlay.
- **Ads:** no `ads` field in `main.ts`: no rewarded continue and no double-score offer.

## Progression and difficulty

- **Parks** (`parks.ts`, `meta.ts`): Maple Plaza (benches, stairs, rails) is open; Timber Yard
  (half-pipe, bowl, funbox) opens with 3 Plaza goals; Skyline Roofs (gaps between buildings, long
  rails, kickers) with 3 Yard goals. Goal targets rise park by park (score goals up to 110,000).
- **Boards** (`boards.ts`): 14 skins of two board models, unlocked by best session score (15,000 …
  200,000), goals done (10, 24), tapes (a full park, all 15) or opening a park. Cosmetic only.
- **Easy / Normal** (`difficulty: true`, `defs.ts` `TUNING`): Easy gives 150 s instead of 120, wider
  landing tolerance and flip grace, calmer grinds and manuals, a stronger rail snap, a longer link
  window, a faster special meter, stronger spin assist and 30% lower score / combo goals. Easy
  sessions stay off the leaderboard but their goals count.
- Progress (goals, tapes, best per park, board, tutorial) is saved under `kickflip-park:meta`.

## Scoring and records

The session score is the sum of banked combos (`sim.ts:992`), shown in the score chip. Higher is
better; it is sent in GHA_END and kept as the game's best (Normal only), and stored per park and
overall for the board unlocks. HUD: score, clock, goals chip, tapes chip, the live combo line, the
special meter and the balance meter.

## Modes

Solo only, Easy or Normal; three parks chosen in the setup.

## Content

Three handcrafted parks built from Kenney Mini Skate pieces with City Kit Suburban, Industrial,
Commercial and Roads and Nature Kit dressing (`parks.ts`, `park.ts`), 24 goals, 15 mixtapes, 14 board
skins of the game's own black and blue board models. Mini Characters stand round the parks as a
crowd (`kit.ts` `CROWD_KEYS`); an autopilot (`bot.ts`) skates behind the menu.

## Session length

About 2.5 minutes: the 120 s clock (150 s on Easy), up to 9 s for the last trick, and a 3–4.6 s
summary before the result screen. The first session adds four short tutorial lessons.

## Presentation

3D through `@core/three`, modern style with its own menu theme (`KICKFLIP_THEME`: die-cut stickers
on grip tape, taped corners, a flying deck behind the logo). The skater is the player's platform
character in 3D (`loadCharacter3d` / `playerCharacter3d`, `kit.ts`, `view.ts`). Hit-stop and slow
motion on big moments, board trails, grind sparks, speed lines, praise words by combo size, goal
toasts, a crowd that roars. Sounds from Kenney Impact and Foley packs and `oga/junkala-sfx`.
Core music.

## Open questions and issues

1. **`win` stops being reachable.** `win` is `newGoals.length > 0`
   (`games/kickflip-park/PlayScene.ts:350`), so once every goal of a park is done (and after all 24
   goals, in every park) a session can never report a win to the platform, however well it is
   skated. Decide whether a finished park should count a personal best or a three-star score as a
   win instead.
2. **Dead board catalogue.** Fifteen Kenney Mini Skate boards from version 1.1 are kept in
   `KENNEY_BOARDS` but switched off by `KENNEY_BOARDS_ON = false`
   (`games/kickflip-park/boards.ts:127`, `:132-148`); `boardart.ts` (their deck graphics) and the
   Kenney branch of `boardmodel.ts` exist only for them. Either bring them back or remove them.
