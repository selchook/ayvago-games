# Changelog

## 0.4.2 (2026-12-06)

- **A new loader.** The template's loader shows the game's themed logo in the player's language
  (the studio's `ayvago/logo-en.png` / `logo-tr.png`; the title as text when there is none), a
  progress bar with the percentage (`%42` / `42%`), Yükleniyor / Loading then Başlatılıyor /
  Starting, a note after 7 s that the first load takes longest, and on a failure the reason with
  a Tekrar dene / Try again button. It follows `?lang`, then the platform's locale.
- **Ayvago → Build WebGL…** sets the template variables `AYVAGO_TITLE_EN` and `AYVAGO_TITLE_TR`
  from the studio's `game.json`.
- **Release rules** in the contract (§7.1), `CLAUDE.md` and the skill: build only through the
  package's menu, keep the package and its template current, one version in Unity and
  `game.json`, the template owns the loader and the canvas size, doubled faces in generated
  models are lifted.

## 0.4.1 (2026-12-03)

- **No more black frozen frame after a resize on desktop.** The template caps the canvas's
  drawing buffer at 1920 × 1200 pixels in all: the device pixel ratio Unity reads is worked out
  from the canvas's size each time Unity sizes the buffer. Uncapped, a maximised or fullscreen
  window on a large high-DPI screen asked the GPU for tens of megapixels, until the WebGL
  context was lost. Update the template in a game with **Ayvago → Install WebGL Template**.
- If the WebGL context is lost anyway, the page says so (TR / EN) and reloads on a tap.

## 0.4.0 (2026-11-30)

- **16 more touch icons**, for the actions action and sports games need: `Attack` (a sword),
  `Dodge` (an arrow swerving aside), `Dash`, `Slide` (under a bar), `Special` (a sparkle), `Bomb`
  (bomb, keg, throw), `Swap` (swap, reload), `Use` (a hand: interact), `Ally` (crew, companion),
  `Left`, `Right`, `Breathe`, `Stroke` (swim), `Manual` (skateboard), `Stun` and `Drop`. Each has
  its colour in `AyvagoTouchIcons.Color()`; the sprites are in `Runtime/Resources/AyvagoTouchIcons/`.

## 0.3.0 (2026-11-28)

- **Icon touch buttons.** `AyvagoTouchButton.Create(parent, AyvagoTouchIcon.Gas, size, position)`
  draws a touch button in the house style: a symbol, never a word, on a solid disc (or a rounded
  pedal) in the icon's colour with a white ring, 70% opaque at rest and solid, slightly smaller,
  while held. It handles multi-touch and thumbs sliding from button to button (`Held`,
  `TakePress()`, `Pressed` / `Released`, `SetAvailable()`, `SetColor()`).
- `AyvagoTouchIcon`: Gas, Brake, Boost, Lights, Map, Collect, Recover, Camera, Jump, Fire, Horn.
  The sprites are in `Runtime/Resources/AyvagoTouchIcons/`, drawn by the studio from the same
  code as the Phaser games' icons (`src/core/touch-icons.ts`, `tools/build-touch-icons.mjs`).
  `AyvagoTouchIcons.Color()` gives each its colour, `RestAlpha` is 0.7.
- The contract (§5.2), the skill and `CLAUDE.md` make it a rule: touch buttons show icons, not
  words.

## 0.2.1 (2026-11-28)

- **`AyvagoRun.End` sends every run, like the Phaser games.** Short or long, won or lost, a run
  that reaches the result screen sends GHA_END with its score and `won`, as the studio's result
  screen does. The platform judges the run: it rejects a run shorter than `minDurationMs` itself.
  - Before: a short unfinished run sent GHA_GAMEPLAY_STOP instead of an END, and an unfinished
    time trial (`ScoreOrder.Asc`) was sent without a score.
  - `AyvagoRun.MinDurationMs` and `AyvagoRunResult.TooShort` are obsolete (a compiler warning
    only; they no longer change anything). `Scored` is always true.
  - Ayvago games score points (`desc`); a game about speed turns time into points.
  - A new best needs a Normal run with a score above 0, as on the Phaser result screen.
- The package check's Unity stubs gain `Tooltip`, `RequireComponent` and the texture importer API
  that 0.2.0's `AyvagoGameLogo` and logo importer use.

## 0.2.0 (2026-11-28)

- **Game logo in the player's language.** `AyvagoGameLogo` shows the studio's themed logo
  (`logo-en.png` / `logo-tr.png`, drawn from `games/<slug>/logo.ts` and the game's `title.en` /
  `title.tr`) and swaps it on `AyvagoStrings.LocaleChanged`. `AyvagoGameLogo.Create(parent, maxSize)`
  fits each logo in `maxSize` and takes the wider width and the taller height, so both titles show
  at their largest and a language change never moves the menu.
- **Ayvago → Import Game Logos** copies both PNGs from the studio into
  `Assets/Ayvago/Resources/AyvagoLogo/` as sprites (uncompressed, no mipmaps).
  **Build WebGL…** runs it first, so every build carries the studio's current logos.
- **Intro on portrait phones.** `AyvagoBootIntro` scales the lockup down to 90 % of the screen's
  width on narrow screens, the same clamp as the studio's `src/core/intro.ts`; the choreography and
  the landscape layout are unchanged.
- **Contract.** §5.3 "Readable on phones" (minimum text sizes in the portrait layout) and §5.12
  graphics start on HIGH on every device.

## 0.1.0 (2026-11-27)

The first version of the package, for platform protocol 2.8 (adapter 2.8.0).

- **Bridge.** `AyvagoSDK`:
  - the config: embedded, locale, ads, best, character, theme, touch, phone, orientation and the
    URL flags;
  - the events: pause, resume, mute, locale and theme;
  - the platform calls;
  - ads that hold the game while they run;
  - a logging stub in the Editor.
- **Runs.** `AyvagoRun` enforces the leaderboard rules: one GHA_SESSION_START and one GHA_END per
  run, the rewarded continue, the best score by order, Easy runs as practice, and
  `minDurationMs`.
- **Settings and text.** `AyvagoAudio` (the one sound switch), `AyvagoStrings` (TR/EN with the
  studio's core strings), `AyvagoDevice` (the phone and orientation rule) and `AyvagoDifficulty`.
- **UI.** `AyvagoKeyHelp` (menu, first play, pause strip) and `AyvagoHudChip` (frosted glass or
  retro box). Both are built from generated sprites.
- **Test hooks.** `AyvagoTestHooks`: the state and the commands.
- **Brand intro.** `AyvagoBootIntro`, owner-supplied. Since the original, it has:
  - the namespace `Ayvago`;
  - next-scene-by-build-index;
  - `?nointro`;
  - the intro test state;
  - both input backends.
- **WebGL.** The Ayvago WebGL template, with the adapter bundled from the studio.
- **Editor.** The Ayvago menu:
  - install the template;
  - apply the player settings;
  - build WebGL into the studio;
  - set up the Claude Code files.
- **Fonts.** Fredoka, Nunito, Press Start 2P, Pixelify Sans and Ayvago Pixel TR as TTF, with a
  Turkish character set for TextMeshPro.
