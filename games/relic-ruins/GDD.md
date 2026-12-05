---
slug: relic-ruins
title: { en: Relic Ruins, tr: Kadim Harabeler }
engine: phaser-3d
orientation: adaptive
structure: campaign
modes: [solo]
win: Clear all 20 ruins in one run, the last being ruin 20 (Citadel Fall). Clearing ruin 20 without the rest of the campaign in that run, or END RUN on the ruin map, banks the run's score with win = false.
ends_when: The hero runs out of hearts in a ruin (loss), the player presses END RUN on the map (banked) or ruin 20 is cleared (a win after all 20 ruins in that run, otherwise banked).
won_flag: sometimes
levels: 20 hand-made ruins in 4 realms of 5 (the 5th of each an escape)
session: 10–20 min for a run of 4–8 ruins (pars 45–130 s, plus map and camp); 30+ min for all 20
score: Coins 10, pots 20, gems 150, relic 1,000 in play; per clear 500 + 250 × realm + 300 per star + 20 per second under par + 500 no-damage; each ruin counts once per run, at its best (a replay adds only what beats that best).
issues: 0
---

# Relic Ruins — game design document

## Pitch

A torch-lit 3D exploration and puzzle adventure: in each of twenty ruins find the relic chest and
get out before your torch burns down, pushing crates onto plates, pulling levers, sliding secret
bookcases and stunning light-shy creatures with flares.

## Goal

In one round (a run): clear ruins one after another, banking score and coins, until the hearts run
out in a ruin, you end the run, or you clear the last ruin of the Crumbling Citadel; the run is a
victory only when it cleared all 20 ruins. Over many
rounds: unlock all 20 ruins, earn their three stars, buy the camp's upgrades and raise the best run.

## Core loop

1. Ruin map: choose an unlocked ruin (a live 3D preview turns above the list), or visit the camp.
2. Intro sweep from the relic to the hero, then explore by torchlight.
3. Solve the ruin's puzzle (plates, levers, keys, candles, sconces, bookcases, carts) to reach the
   relic; keep the torch alive at braziers; dodge traps and creatures.
4. Carry the relic to the exit gate (on escape ruins, outrun the collapsing floor).
5. Summary (stars, coins, time), then the camp (shop), then the map.

## Controls

- **Touch:** the house floating stick walks; two round buttons on the right: ACT (house USE icon)
  and FLARE (the game's flare art) (`PlayScene.ts:111-112`).
- **Keyboard:** W A S D or arrows walk; Space or E for ACT (use, grab and push / pull, roll);
  F or Shift throws a flare; Space or Enter skips the intro sweep; Esc or P pauses. Desktop shows
  the keys at the start (`showKeyHelp`) and in the pause strip (`keyHelp`, `main.ts:22`).
- **Gamepad:** listed in `game.json`; the house mapping onto the same keys.

## Rules and mechanics

- **Hero** (`defs.ts:18-39`): walks at 4.6 m/s on a 2 m grid; pushes a crate one cell after leaning
  into it 0.22 s (statues slower); a roll at 9.5 m/s for 0.36 s; 1.25 s of invulnerability after a hit.
- **Hearts** (`defs.ts:59-62`): Normal 6 half-hearts (3 hearts), Easy 10. A pit fall or the torch
  going out costs 2 half-hearts on Normal (1 on Easy); a bear trap, a creature or a falling brick 1.
  Hearts are full at the start of every ruin (each ruin is a new simulation, `PlayScene.ts:185`).
- **Torch:** 100 units burning 1.55/s on Normal (1.05 on Easy) × the realm's hunger (0.85 to 1.22);
  the light radius shrinks from 8.5 m to 2.6 m as it burns. Lit sconces and braziers refill it
  (30/s within 2.6 m); a brazier is also the checkpoint. When it dies there are 2.5 s (4 on Easy) to
  reach a light before losing a heart and waking at the last brazier.
- **Puzzles:** crates, heavy statues and rail carts; pressure plates and levers open door groups;
  keys open locks; candles open sealed doors for 17 s (25 on Easy); marked puzzle sconces; sliding
  secret bookcases; trapdoors on a rhythm; cracked floors that fall away.
- **Creatures** (`sim.ts:1140-1236`): shades (slowed by light), wisps (fly, kept at bay by light),
  guardian statues (move only when unseen, outside the light). A flare stuns everything within 9 m
  for 4 s and lights the room (max 3 carried).
- **Powers:** flare, lantern oil (+60 torch), swift boots (×1.4 speed, 10 s), compass (16 s),
  ghost step (7 s) (`defs.ts:107-122`).
- **Escape ruins** (5, 10, 15, 20): taking the relic starts a collapse that eats the floor toward
  the exit.
- **Camp** (`defs.ts:127-150`): six upgrade tracks bought with coins and kept forever: Reservoir
  (+20 torch per rank), Wick (−12% burn per rank), Heart (+1 heart per rank, 2 ranks), Stride
  (faster walk and push), Long Powers (+25% duration), Flare (start each ruin with flares).

## How a round ends

A round is one run from the ruin map.

- **Loss:** the hero's hearts reach zero in a ruin: `endGame({ title: t('loseHearts'), delay: 1500 })` at
  `games/relic-ruins/PlayScene.ts:431`. `win = false`, title "OUT OF HEARTS" / "CANIN BİTTİ".
- **Banked, ended run:** END RUN on the map: `endGame({ banked: true, title: t('runDone'), delay: 150 })`
  at `games/relic-ruins/PlayScene.ts:174`. Title "RUN OVER" / "MACERA BİTTİ". The player keeps the
  run's score; GHA_END sends `won: false`, no continue is offered and the result screen is dressed like
  a win. The button is always on the map (`screens.ts:297`), so it is reachable at once, even before
  any ruin.
- **Win, all ruins:** continuing from the summary of ruin 20 when every ruin 1–20 was cleared in this
  run (`runScore.clearedAll(LEVEL_COUNT)`, `PlayScene.ts:477`; each clear is recorded at
  `PlayScene.ts:465`, `runscore.ts`): `endGame({ win: true, title: t('winAll'), delay: 200 })` at
  `games/relic-ruins/PlayScene.ts:485`. Title "EVERY RUIN EXPLORED!" / "BÜTÜN HARABELER!". Reachable:
  the ruins are hand-made with an autopilot route each (`levels.ts`, `bot.ts`) and unlock one by one.
- **Banked, final ruin only:** continuing from the summary of ruin 20 when the run did not clear every
  other ruin (e.g. a fresh run that went straight to the unlocked ruin 20, `screens.ts:296-337`):
  `endGame({ banked: true, title: t('finalDone'), delay: 200 })` at `PlayScene.ts:485`. Title
  "FINAL RUIN CLEARED!" / "SON HARABE GEÇİLDİ!"; that summary says "Clear all 20 ruins in one run to
  win" / "Zafer için 20 harabenin hepsini tek macerada geç" (`screens.ts:438`). The run keeps its
  score, GHA_END sends `won: false` and no continue is offered.
- **Other:** quitting from the pause menu returns to the menu without a result screen.

Rewarded ads (`main.ts:114-118`): `continue` once per run (full hearts and torch at the last
brazier, `PlayScene.ts:493-502`), and `double`, which pays the run's coins again (never the score),
shown when the run earned coins.

## Progression and difficulty

- Within a run, each ruin brings the next idea of its realm: crates, plates, levers and keys in the
  Overgrown Courtyard (1–5); bookcases, candles and flooded halls in the Sunken Library (6–10); bear
  traps, trapdoors and marked sconces in the Shadow Halls (11–15); cracked floors, carts and raised
  walks in the Crumbling Citadel (16–20). The torch burns faster each realm. A one-time hint
  introduces each new idea; ruin 1 has a tutorial.
- Across runs (`meta.ts`): unlocked ruins, stars and best times, coins, upgrade ranks and hints
  seen are saved. The map offers every unlocked ruin.
- Menu: Easy / Normal. Easy runs are practice (off the leaderboards, no local best).

## Scoring and records

- In play: coin 10, pot 20, gem 150, the relic 1,000 (`defs.ts:155-166`).
- On a clear (`PlayScene.ts:451-464`): 500 + 250 × realm index (0–3) + 300 per star earned this time
  (finish, all gems, under par) + 20 per second under par + 500 for no damage.
- Within one run each ruin counts once, at the player's best result for it (`runscore.ts`, used at
  `PlayScene.ts:253` and `:464`): a replay adds only the points that beat the ruin's earlier best in
  this run, and its summary says "Best result counts · run +N" ("En iyi sonuç sayılır · maceraya +N").
- The run's total, the sum of those per-ruin bests, is sent to ayvago.com; higher is better. Coins
  are a separate currency for the camp: picked-up coins plus 12 + 6 × realm per clear and 10 per new star.

## Modes

Solo only, Easy or Normal. The menu backdrop runs the autopilot through a ruin.

## Content

Twenty handcrafted ruins written as ASCII grids with height maps in `levels.ts` (names in
`strings.ts`, e.g. The Gate, Reading Room, Trapdoor Hall, Citadel Fall), each with a par time
(45–130 s), hidden gems, and an autopilot route. Four realm moods (`defs.ts:79-104`).

## Session length

A ruin takes about 1–2.5 minutes (pars 45–130 s, first tries slower), plus the summary, camp and map.
A typical run clears 4–8 ruins in 10–20 minutes; all 20 take 30 minutes or more.

## Presentation

3D through `@core/three`: the Quaternius Ultimate Modular Ruins and Ultimate Platformer packs, a
real-time torch light that shrinks as it burns, motes, confetti, sparks and screen shake. The game's
own menu theme (`menu.ts`, Cinzel logo font). Junkala and Kenney impact and foley sounds; gamepad
rumble on big moments. The hero is the kit's character, not the player's platform character.

## Open questions and issues

None found.
