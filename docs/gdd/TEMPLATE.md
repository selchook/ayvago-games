---
slug: example-game
title: { en: Example Game, tr: Örnek Oyun }
engine: phaser            # phaser | phaser-3d | unity
orientation: adaptive     # adaptive | portrait | landscape
structure: endless        # endless | levels | campaign | match | puzzle-set | timed | sandbox
modes: [solo]             # any of: solo, vs-ai, local-2p, online-2p, online-4p
win: none                 # one line: how the player wins, or "none" (the run only ends in a loss)
ends_when: The player loses the last of three lives.   # one line, every way a round ends
won_flag: never           # never | sometimes | always: when the result screen gets win = true
levels: endless           # a number, "generated", "endless" or e.g. "18 holes in 2 courses"
session: 2–4 min          # a typical round, and how you estimated it
score: Points for each enemy, x2 in the last wave.     # one line: what the score sent to the leaderboard counts
issues: 0                 # how many entries "Open questions and issues" lists
---

# Example Game — game design document

This is the template for the GDD every game keeps at `games/<slug>/GDD.md`. A GDD describes the game
**as the code builds it today**, not as it was planned. Every rule here should be traceable to the code,
and every end condition carries a `file:line` reference. The front matter above feeds the index
(`docs/gdd/README.md`, `node scripts/gen-gdd-index.mjs`); keep its keys and one-line values.

## Pitch

One or two sentences a player would understand: what you do and why it is fun.

## Goal

What the player is trying to achieve in one round, and over many rounds (a best score, every level,
a cup).

## Core loop

The moment-to-moment loop in a few steps (e.g. move → dodge → collect → bank).

## Controls

Touch, keyboard and, where it differs from the house mapping, gamepad. Name the on-screen buttons.

## Rules and mechanics

The things in the world and how they behave: the player, enemies, hazards, pickups, power-ups,
the opponent's AI. Numbers where the code has them (speeds, timers, lives, grid sizes).

## How a round ends

Every way a round can end, each with its `file:line`:

- **Win:** the condition, what the result screen says, `win: true` in `endGame`.
- **Loss:** the condition, what the result screen says.
- **Other:** time up, draw, an opponent leaving, quitting from the pause menu.

Say plainly when the game has no win (an endless game that only ends in a loss), and whether a
continue (rewarded ad) is offered.

## Progression and difficulty

How the game gets harder within a round (speed, spawn rates, levels) and across rounds (unlocks,
saved progress). The menu's difficulty or mode options.

## Scoring and records

What earns points, multipliers and combos; which number becomes the round's score (the one sent to
ayvago.com in GHA_END and kept as the best); whether higher or lower is better.

## Modes

Solo, against the computer (its difficulty levels), online (players, what the host does, what happens
when someone leaves).

## Content

Levels, maps, courses, word lists, puzzles: how many, handcrafted or generated, in which files.

## Session length

A typical round for an average player and how you got the estimate (timers, level counts, speeds).

## Presentation

A short note on the look (2D / 3D, retro or modern style, the asset packs), the audio, and whether
it uses the player's platform character.

## Open questions and issues

Anything the code shows that a designer should look at: a win that looks unreachable, a round that
never ends, a rule the guide describes differently, a difficulty spike, dead code for a planned
feature. Describe it and give the `file:line`; do not fix it here. Write "None found." when there are none.
