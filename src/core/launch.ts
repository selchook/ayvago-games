import Phaser from 'phaser';
import '@fontsource/press-start-2p/400.css';
import '@fontsource/pixelify-sans/400.css';
import '@fontsource/pixelify-sans/700.css';
import { installTurkishI, TURKISH_I_FAMILY } from './turkish-font';
import { installStyle, isModern, MODERN_BODY, MODERN_TITLE, setStyle, styleOf } from './style';
import { playAyvagoIntro } from './intro';
import { registerStrings, loc, getLang, setLang } from './i18n';
import { sdk } from './sdk';
import { wireNet } from './net';
import { installMasterBus, isMuted, isSilenced, setMuted, setMuteReporter } from './audio';
import type { PlatformAdapter } from './ayvago/adapter';
import { GameDefinition, setCurrentGame, gameSize, gameOrientation, type Orientation } from './registry';
import { BootScene, MenuScene, PauseScene, GameOverScene, setIntroPromise } from './scenes';
import { setHostScanlines, themeHasScanlines } from './fx';
import { installKeyboardOnce } from './keyboard-once';
import { adoptPlatformBest } from './storage';
import { bindAds } from './ads';
import { renderLogo } from './menu-theme';
import { attachGamepad, padDebug, startGamepad } from './gamepad';

declare global {
  interface Window {
    __ayvago?: {
      game: Phaser.Game; def: GameDefinition; silenced: () => boolean;
      /** The orientation this run was given (an adaptive game's choice for this device). */
      orientation: Orientation;
      /** The themed logo of the title in `lang` as a PNG data URL (store art); absent without a menu theme. */
      menuLogo?: (lang: 'tr' | 'en', maxWidth?: number, size?: number) => string;
      /** The gamepad layer's state (src/core/gamepad.ts), for the test harnesses. */
      pad?: typeof padDebug;
    };
  }
}

/** Platform → game commands: pause, mute and locale changes from the Ayvago host page. */
function bindPlatform(game: Phaser.Game, adapter: PlatformAdapter): void {
  adapter.onPause(() => {
    const play = game.scene.getScene('Play') as Phaser.Scene & { pauseGame?: () => void };
    if (play?.scene.isActive()) play.pauseGame?.();
  });
  // One sound switch with the platform's toolbar button (protocol 2.5): its GHA_MUTE sets the
  // game's switch, and the game tells the platform its own state now and after every change.
  adapter.onMute((muted) => setMuted(game, muted, 'host'));
  setMuteReporter((muted) => adapter.reportMute(muted));
  adapter.reportMute(isMuted());
  adapter.onThemeChange((th) => setHostScanlines(themeHasScanlines(th.theme)));
  adapter.onLocaleChange((locale) => {
    setLang(locale.toLowerCase().startsWith('tr') ? 'tr' : 'en');
    document.documentElement.lang = getLang();
    const menu = game.scene.getScene('Menu');
    if (menu?.scene.isActive()) menu.scene.restart();
  });
}

/**
 * Keeps the FIT canvas matched to its parent after rotations and fullscreen changes.
 *
 * Phaser 3.90 can miss a resize for good. When the screen orientation `change` event comes before
 * the frame's own resize was handled, its listener refreshes with the old parent size, and the
 * last step of that refresh (`getParentBounds`) then stores the new size without applying it.
 * Every later check sees no difference, so the canvas keeps the previous size: a portrait game
 * turned sideways and back shows at a fraction of its frame until the next rotation.
 *
 * A ResizeObserver on the parent re-measures and refreshes on the next frame after every real
 * size change, whatever order the browser sends its events in.
 */
function keepCanvasFitted(game: Phaser.Game): void {
  if (typeof ResizeObserver === 'undefined') return;
  const start = (): void => {
    const scale = game.scale;
    const parent = scale.parent as HTMLElement | null;
    if (!parent) return;
    let frame = 0;
    const fit = (): void => {
      frame = 0;
      scale.getParentBounds();
      scale.refresh();
    };
    const observer = new ResizeObserver(() => {
      if (!frame) frame = requestAnimationFrame(fit);
    });
    observer.observe(parent);
    game.events.once(Phaser.Core.Events.DESTROY, () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    });
  };
  if (game.isBooted) start();
  else game.events.once(Phaser.Core.Events.BOOT, start);
}

async function fontsReady(def: GameDefinition, timeoutMs = 3000): Promise<void> {
  const theme = def.menuTheme?.font;
  const loads = Promise.all([
    // a menu theme's display face: both its subsets (Latin and Latin Extended: Turkish)
    ...(theme ? [document.fonts.load(`64px "${theme}"`, 'AaĞğŞşİıÇçÖöÜü')] : []),
    document.fonts.load('32px "Press Start 2P"', 'AĞŞİ'),
    document.fonts.load(`32px "${TURKISH_I_FAMILY}"`, 'İ'),
    document.fonts.load('32px "Pixelify Sans"', 'AĞŞİ'),
    // Canvas text never triggers a font download, so the bold face (Latin + Latin Extended) is
    // loaded here too; otherwise bold Turkish letters fall back to another font.
    document.fonts.load('bold 32px "Pixelify Sans"', 'AĞŞİ'),
    ...(isModern() ? [
      document.fonts.load(`700 32px "${MODERN_TITLE}"`, 'AĞŞİ'),
      document.fonts.load(`600 32px "${MODERN_TITLE}"`, 'AĞŞİ'),
      document.fonts.load(`800 32px "${MODERN_BODY}"`, 'AĞŞİ'),
      document.fonts.load(`700 32px "${MODERN_BODY}"`, 'AĞŞİ'),
    ] : []),
  ]).then(() => undefined);
  await Promise.race([loads, new Promise<void>((r) => setTimeout(r, timeoutMs))]);
}

/**
 * Entry point for every Ayvago game: plays the boot intro, preloads the game under it,
 * then runs Menu -> Play -> GameOver with the shared platform services.
 */
export async function launch(def: GameDefinition): Promise<Phaser.Game> {
  setStyle(styleOf(def));
  installTurkishI();
  installStyle();
  setCurrentGame(def);
  if (def.strings) registerStrings(def.strings);
  // The handshake (GHA_READY) goes out first so the platform reveals the frame and the intro shows.
  const platform = sdk.init(def.meta.id);
  sdk.emit('loaded');
  document.body.style.background = def.background ?? '#0e0d12';

  // The pad works from the first frame: a press skips the intro like a key does.
  startGamepad();
  const params = new URLSearchParams(location.search);
  const intro = params.has('nointro') ? Promise.resolve() : playAyvagoIntro();
  setIntroPromise(intro);
  const [adapter] = await Promise.all([platform, fontsReady(def)]);
  if (adapter.name === 'ayvago') setLang(adapter.locale.toLowerCase().startsWith('tr') ? 'tr' : 'en');
  setHostScanlines(themeHasScanlines(adapter.config?.theme));
  // The platform's record wins over this browser's (absent = the platform does not know).
  const platformBest = adapter.config?.best;
  if (platformBest !== undefined) adoptPlatformBest(def.meta.id, platformBest);
  // Protocol 2.9: each other mode board's record (`bests`) replaces that board's stored best.
  const platformBests = adapter.config?.bests;
  for (const b of def.meta.platform?.boards?.slice(1) ?? []) {
    if (platformBests && b.id in platformBests) adoptPlatformBest(def.meta.id, platformBests[b.id], b.id);
  }
  wireNet();
  document.documentElement.lang = getLang();
  document.title = `${loc(def.meta.title)} · Ayvago Games`;

  const { width, height } = gameSize(def);
  const physics: Phaser.Types.Core.PhysicsConfig | undefined =
    def.physics === 'none' ? undefined
      : def.physics === 'matter'
        ? { default: 'matter', matter: { gravity: { x: 0, y: (def.gravityY ?? 0) / 1000 }, debug: false } }
        : { default: 'arcade', arcade: { gravity: { x: 0, y: def.gravityY ?? 0 }, debug: false } };

  installKeyboardOnce();
  guardFrames();
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    width,
    height,
    backgroundColor: def.background ?? '#0e0d12',
    // The modern style scales everything smoothly, pixel-art packs included.
    pixelArt: !!def.pixelArt && !isModern(),
    roundPixels: !!def.pixelArt && !isModern(),
    antialias: true,
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    physics,
    input: { activePointers: 3 },
    audio: { disableWebAudio: false },
    fps: { target: 60 },
    scene: [BootScene, MenuScene, ...def.scenes, PauseScene, GameOverScene],
  });
  game.sound.mute = isSilenced();
  installMasterBus(game);
  keepCanvasFitted(game);

  bindPlatform(game, adapter);
  bindAds(game);
  attachGamepad(game, def.gamepad);

  window.__ayvago = { game, def, silenced: isSilenced, pad: padDebug, orientation: gameOrientation() };
  const theme = def.menuTheme;
  if (theme) window.__ayvago.menuLogo = (lang, maxWidth = 900, size = 180) => renderLogo(theme, def.meta.title[lang], maxWidth, size).canvas.toDataURL('image/png');
  return game;
}

/**
 * One failing frame must not stop the game. Phaser asks the browser for the next frame only after
 * the current one returns, so a single uncaught error in an update, a tween callback or a render
 * froze the picture and every tap for good (a quick tap on a level card's NEXT did that while its
 * count-up still ran). The error is logged once per message and the next frame runs as usual.
 */
function guardFrames(): void {
  const proto = Phaser.Game.prototype as unknown as { step(time: number, delta: number): void; ayvagoGuard?: boolean };
  if (proto.ayvagoGuard) return;
  proto.ayvagoGuard = true;
  const step = proto.step;
  const seen = new Set<string>();
  proto.step = function (this: Phaser.Game, time: number, delta: number): void {
    try {
      step.call(this, time, delta);
    } catch (e) {
      const key = String((e as Error)?.stack ?? e);
      if (!seen.has(key)) {
        seen.add(key);
        console.error('[ayvago] a frame failed; the game goes on:', e);
      }
    }
  };
}

