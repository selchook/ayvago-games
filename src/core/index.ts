// @core — shared Ayvago game runtime. Games import everything from here.
// Polyfills first: evaluated before any other core or game module (ES modules run in import order).
import './polyfills';
export { default as Phaser } from 'phaser';
export { launch } from './launch';
export { ArcadeScene } from './ArcadeScene';
export type { EndOptions } from './ArcadeScene';
export { Controls } from './controls';
export type { ControlsOptions } from './controls';
export { StickDir } from './stick';
export type { Dir4 } from './stick';
export { Button, Hud, HudChip, hudChip, hudText, iconButton, backdrop, HUD_CHIP_H, HUD_ROW_Y, HUD_ROW2_Y, HUD_MARGIN, HUD_GAP, hudRightEdge } from './ui';
export type { HudChipOptions, HudChipAlign } from './ui';
export { txt, COLORS, hex, FONT_TITLE, FONT_BODY } from './theme';
export { burst, shake, flash, popup, addCrt, ensurePixel } from './fx';
export { asset, kenney, loadAudio, loadSfx, ASSET_ROOT } from './assets';
export { playSfx, isMuted, type SfxConfig } from './audio';
export { playMusic, stopMusic, duckMusic, restoreMusic, TRACKS, type Track, type MusicFile, type MusicChoice } from './music';
export { t, loc, upper, getLang, registerStrings } from './i18n';
export type { Lang, Strings, Localized } from './i18n';
export { storage, getBest } from './storage';
export { sdk } from './sdk';
export { adsAvailable, showRewarded, showInterstitial, adBusy, REPLAY_INTERSTITIAL_EVERY } from './ads';
export type { AdPlacement, AdFormat } from './ads';
export { difficulty, isEasy, setDifficulty, offersDifficulty } from './difficulty';
export type { Difficulty } from './difficulty';
export { net } from './net';
export { padAxes, padConnected, padRumble, inputMode, onInputMode } from './gamepad';
export type { InputMode } from './gamepad';
export { PAD_PLAY, PAD_MENU, PAD_PAUSE } from './gamepad-map';
export type { PadButton, PadKey, PadOverrides, PadAxes } from './gamepad-map';
export {
  CHARACTER_IDS, CHARACTER_POSES, CHARACTER_PARTS, CHARACTER_FRAME, DEFAULT_CHARACTER,
  isCharacterId, playerCharacter, peerCharacter, otherCharacters, characterUrl, characterRig, loadCharacter,
} from './characters';
export type { CharacterId, CharacterPose, CharacterPart, CharacterRig } from './characters';
export type { NetHandler } from './net';
export type { TableSettings } from './ayvago/adapter';
export { playAyvagoIntro, INTRO_DURATION } from './intro';
export type { GameDefinition, GameMeta, Genre, AdsOptions, RunOutcome, Orientation, OrientationSetting, ModeBoard } from './registry';
export { currentGame, gameOrientation, isLandscape, isAdaptive, isPhone, resolveOrientation } from './registry';
export * as rng from './rng';
export { quickChat, loadQuickChat, phraseText, phraseOf, QUICK_PHRASES, QUICK_CHAT_COOLDOWN } from './quickchat';
export type { QuickChat, QuickChatOptions, QuickPhrase, SeatAnchor } from './quickchat';
export { openPlayerCard, closePlayerCard, isPlayerCardOpen, avatar, portraitKey, characterName, lifetimeStats, lifetimeRows, recordMatch } from './playercard';
export type { PlayerCardInfo, StatRow, LifetimeStats } from './playercard';
export { isModalOpen, pushModal } from './modal';
export { showKeyHelp, keyHelpDue, keyHelpShown } from './key-help';
export type { KeyHelpRow, KeyHelpHint, KeyHintOptions } from './key-help';
export {
  menuTheme, SkinButton, skinIconButton, skinImage, skinTexture, themeText, renderLogo, plankPainter, shadeColor, SKIN_PAD,
  themeLabel, labelTexture, labelFont, placeLabel, ThemeNumber, bake, canvas2d, frameBorder,
} from './menu-theme';
export type {
  MenuTheme, GameLogo, MenuPalette, MenuFrame, BorderStyle, LogoStyle, EmblemPainter, SkinPainter, SkinKind, SkinState, SkinPaint, NotesPainter, SkinButtonOptions,
  LabelStyle, OverlayStyle, HudSkin,
} from './menu-theme';
export { overlayTheme, overlayHeadingStyle, themeCard } from './overlay-theme';
export {
  labelAt, labelWidth, fitWidth, glyphAtlas, GlyphText, NUMERIC_GLYPHS, fmtParts, bakeFmt, FmtLine, wrapLines, bakePara, Para,
  bakeButton, KitButton,
} from './theme-panels';
export type { GlyphAtlas, KitButtonOptions } from './theme-panels';
export {
  CarSteering, CarPad, Tilt, tilt, TILT_FULL_LOCK, STEER_MODES, steerMode, setSteerMode, touchScreen, steeringMenu, steeringOption, STEERING_PIECES,
  RAMP_TIME, WHEEL_LOCK, STEER_CURVE, steerCurve,
} from './steering';
export { TOUCH_ICONS, TOUCH_COLORS, TOUCH_REST_ALPHA, isTouchIcon, paintTouchIcon, touchIconTexture } from './touch-icons';
export type { TouchIcon } from './touch-icons';
export { TouchFace, TOUCH_DIM_ALPHA } from './touch-button';
export type { TouchFaceOptions } from './touch-button';
export type { SteerMode, TiltResult, CarPadButton, CarPadOptions, CarSteeringOptions } from './steering';
