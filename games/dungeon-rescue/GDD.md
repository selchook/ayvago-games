---
slug: dungeon-rescue
title: { en: Dungeon Rescue, tr: Zindan Kurtarma }
engine: phaser-3d
orientation: adaptive
structure: campaign
modes: [solo]
win: Clear all 20 levels in one run, the last being level 20 (The Jailer Chief). Clearing level 20 without the rest of the campaign in that run, or END RUN on the map, banks the run's score with win = false.
ends_when: The hearts run out in a level, the player presses END RUN on the map, or level 20 is cleared.
won_flag: sometimes
levels: 20 handcrafted levels in 4 wings of 5 (a Jailer Chief level ends each wing)
session: 10–20 min a sitting (a level takes 1–3 min against a par of 50–150 s; the full campaign is about an hour)
score: Rescues, coins, gold chests and outwitting the Chief in a level, plus stars, unseen, par and clear bonuses; each level counts once per run, at its best (a replay adds only what beats that best).
issues: 0
---

# Dungeon Rescue — game design document

## Pitch

A 3D stealth rescue: as a knight, slip past guards' vision cones, pick cell locks and lead the freed
townsfolk out in a line. Never fight: hide in barrels, throw noises, use tricks and outwit the Jailer
Chief at the end of each wing while the alarm rings.

## Goal

In a level: free at least half of the prisoners and walk them out of the exit stairs before the hearts
run out. In a run: clear as many levels as possible from the map for a high summed score; the
campaign is won by clearing all 20 levels in that one run, level 20 last. Across runs: unlock all 20 levels, earn three stars on each, buy
upgrades, collect companions and armour looks.

## Core loop

1. On the dungeon map pick an unlocked level (wing tabs) or visit the hideout.
2. Intro sweep (2.2 s) from the exit to the knight, then play.
3. Sneak: watch cones, hide, distract, pick locks, collect coins and tricks.
4. Lead the freed (FOLLOW / WAIT) to the exit; on boss levels outwit the Chief and beat the alarm.
5. Level-clear card: stars, bonuses, coins → back to the map (next level preselected).

## Controls

- **Keyboard:** WASD / arrows walk, Shift sprints (loud), Space / E = ACT (pick locks, keys, levers,
  hide, put out torches, open chests), hold Q to aim and release to throw, F = power, C = crew
  (WAIT / FOLLOW), Esc / P pause; on the map H opens the hideout. Key caps show once on level start
  (`games/dungeon-rescue/main.ts:27-34`, `PlayScene.ts:260`).
- **Touch:** a floating stick on the left walks; right-side icon buttons RUN (dash icon, hold), ACT (use
  icon), THROW (vase art, hold to aim), POWER (the carried trick's art) and CREW (ally icon)
  (`PlayScene.ts:122-129`).
- **Gamepad:** left stick walks, A = ACT, LB throws, Y power, X crew, B or RT sprint, Start pauses
  (`main.ts:24-25`).

## Rules and mechanics

From `games/dungeon-rescue/sim.ts` (fixed 60 Hz) and `defs.ts`:

- **Knight:** walks 3.4 m/s quietly, sprints 5.7 m/s with a 5.4 m noise ring every 0.34 s. ACT reaches
  1.75 m. Hides in barrels and crates. Carries up to 3 throwables (vase, bucket, coins) thrown 8.4 m.
- **Guards:** walk 2.05 m/s (run 4.6, alarm 2.9), a cone of ±0.6 rad and 6.5 m (longer in torchlight,
  shorter in shadow, blocked by walls, columns, banners, barrels, crates, shut doors). Suspicion fills
  while seen: "?" they investigate, "!" they chase; a touch (0.95 m) catches. They hear sprints, thrown
  things (8.4 m) and decoys (10 m); sleepers wake to noise. Vikings are heavies with wider, longer
  sight. Guards also spot followers.
- **Hearts:** Normal 3, Easy 5 per level (+ Heart upgrade, + Doctor companion). Being caught, stepping on
  raised spikes or the alarm clock running out costs a heart and sends everyone to the last campfire
  (`sim.ts:798-808,1516-1526,1596-1606`). A trapdoor fall sends the knight back without costing a heart.
- **Prisoners:** locked cells open with a key or a held lock-pick (2.4 s Normal, 1.8 s Easy; a guard's
  eye breaks it). At least `ceil(prisoners / 2)` must reach the exit (`levels.ts:622`, `sim.ts:1611-1620`).
- **Tricks (POWER, a bag of three):** smoke bomb (6 m, guards dazed 4 s), disguise (8 s, ignored unless
  sprinting), sleepy powder (2.9 m, 12 s sleep), swift shoes (8 s, ×1.3 and silent), decoy (rattles
  every 1.6 s for 8 s).
- **Hazards:** spike traps on a rhythm, trapdoors, barred gates with levers, wooden doors, torches.
- **Jailer Chief** (levels 5, 10, 15, 20): wider, sweeping cone (±0.86 rad, 8.6 m) and a lantern, calls
  guards, charges and slams by wing. Outwitted (never fought) by stealing his key ring from behind,
  luring him into a pen and pulling the lever, dropping him through a trapdoor, or (Tower) sleepy
  powder + keys + pen. Outwitting gives +1000, opens the exit gate and starts the alarm: 80 s on Normal,
  115 s on Easy (`defs.ts:161-164`, `sim.ts:1574-1594`).

## How a round ends

A "round" is a run: the map, any number of levels, and the end.

- **Loss:** `games/dungeon-rescue/PlayScene.ts:591` — `endGame({ title: t('loseHearts'), delay: 1500 })`
  when the last heart is lost in a level (`die()`). Title **Out of hearts / Canların bitti**, `win` false.
- **Win (campaign):** `PlayScene.ts:648` — `endGame({ win: true, title: t('winAll'), delay: 200 })` after
  the level-clear card of level 20 when every level 1–20 was cleared in this run
  (`runScore.clearedAll(LEVEL_COUNT)`, `PlayScene.ts:640`; each clear is recorded at `PlayScene.ts:627`,
  `runscore.ts`). Title **The dungeon is empty! / Zindan boşaldı!**.
- **Banked (final level only):** `PlayScene.ts:648` — `endGame({ banked: true, title: t('finalDone'),
  delay: 200 })` after the level-clear card of level 20 when the run did not clear every other level
  (e.g. a fresh run that went straight to the unlocked level 20). Title **Final level cleared! / Son
  bölüm geçildi!**; that level card says **Clear all 20 levels in one run to win / Zafer için 20
  bölümün hepsini tek koşuda geç** (`screens.ts:457`). The run keeps its score, GHA_END sends
  `won: false` and no continue is offered.
- **Banked (end run):** `PlayScene.ts:207` — `endGame({ banked: true, title: t('runDone'), delay: 150 })`
  when the player presses END RUN on the map (`screens.ts:311`). Title **Run over / Görev bitti**: the
  player keeps the run's score, GHA_END sends `won: false`, no continue is offered and the result
  screen is dressed like a win.
- **Other:** pause menu RETRY / MENU (no result screen).
- **Ads** (`main.ts:124-128`): `continue` revives with full hearts at the last campfire, once per run and
  not after an END RUN or the final level (`PlayScene.ts:657-669`); `double` doubles the run's coins
  (never the score), shown when the run earned coins.

A win is reachable only by clearing all 20 levels in one run (the map can skip ahead to any unlocked
level, `screens.ts:310-350`, but such a run ends banked at level 20).

## Progression and difficulty

- Levels unlock one by one and stay unlocked between runs (`PlayScene.ts:636`, `meta.ts`). Each wing
  introduces ideas: Cellblock (cones, lock-picks, hiding, distraction, steal the keys), Barracks
  (sleepers, gates and levers, smoke and disguise, followers seen, the pen), Treasury (spikes,
  trapdoors, powder and the gold chest, decoy and swift shoes, the trapdoor trick), Tower (heavies,
  many rounds, darkness and torches, everything together, the final Chief).
- Par times rise from 50 s (1-1) to 150 s (4-5).
- Hideout: two companions chosen from freed prisoners lend perks (e.g. Doctor +1 heart, faster picks,
  quieter sprint); six upgrades bought with coins (Soft Steps, Hands, Heart, Arm, Tricks, Smoke; 40–260
  coins a rank); armour looks unlocked at 12 and 30 stars.
- Easy (menu switch): 5 hearts, 0.6× suspicion, 0.85× sight and pace, 115 s alarm, 1.8 s picks, a
  gentler Chief. Easy runs are practice.

## Scoring and records

During a level (`defs.ts:349-360`): coin pile/bag 10 per coin, rescue 150, gold chest 500 + coins,
outwit 1000. On clearing (`PlayScene.ts:620-626`): 12 per second under par, 600 if never spotted, 300
per star (all rescued, never spotted, under par), 400 for the clear, 150 × wing index (0–3). Within one
run each level counts once, at the player's best result for it (`runscore.ts`, used at
`PlayScene.ts:305` and `:626`): a replay adds only the points that beat the level's earlier best in
this run, and its level-clear card says "Best result counts · run +N". The run score is the sum of those
per-level bests, sent in GHA_END; higher is better.
Coins (20 + 10 × wing per clear, 10 per new star) go to the purse, not the score.

## Modes

Solo only. The menu backdrop plays level 2 with the autopilot (`main.ts:91-120`).

## Content

20 handcrafted ASCII-grid levels with guard rounds, prisoners, tricks, par times and an autopilot route
each (`games/dungeon-rescue/levels.ts`). A headless balance script runs the autopilot through every
level on Normal and Easy (`balance.ts`).

## Session length

A level takes 1–3 minutes (par 50–150 s plus retries); a sitting of 5–8 levels is 10–20 minutes. The
whole campaign is roughly an hour for a first playthrough.

## Presentation

3D (three.js via `@core/three`), modern style with its own menu theme (`KEEP_THEME`, Grenze Gotisch
logo). Quaternius Modular Dungeon and Ultimate Animated Character Pack, owner-supplied music loop,
Junkala and Kenney sounds. Painted vision cones, torch light, confetti, smoke, shake, pad rumble, an
alarm bell. The knight is a Quaternius knight, not the player's platform character.

## Open questions and issues

None found.
