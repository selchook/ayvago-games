// Crystal Keep: a 3D tower defense on the Kenney Tower Defense Kit. The Play scene runs a map
// select, then one map at a time (rules in sim.ts), drawn by three.js under a Phaser HUD.
import Phaser from 'phaser';
import {
  ArcadeScene, txt, t, storage, isEasy, playMusic, hudChip, HudChip,
  HUD_MARGIN, HUD_ROW2_Y, pushModal, upper, SkinButton, skinImage, skinTexture, themeLabel, FmtLine, GlyphText, Para,
  labelAt, fitWidth, showKeyHelp, type KeyHelpHint,
} from '@core';
import { World3D, THREE } from '@core/three';
import { Sim, MAPS, ENEMIES, TOWER_KINDS, METEOR, POWERS, POWER_IDS, type Tower, type TowerKind, type SimEvent, type EnemyKind, type Enemy, type PowerId, type CardId } from './sim';
import { Board, Markers, buildTower, animateTower, weaponY, GRASS_Y, PATH_Y, PALETTE_LOOK, type TowerView } from './board';
import { EnemyView, FLY_Y } from './enemies';
import { Fx } from './fx3d';
import { kitMat } from './kit';
import { Thumbs, mapThumb, enemyThumb, shardIcon } from './thumbs';
import { BuildDock, TowerCard, WaveButton, drawStar, UI_DEPTH, isPower, POWER_COLOR, type ArmKind, type PowerState } from './ui';
import { Bot } from './bot';
import { rollDraft, glowTowers, CARD, RARITY_COLOR } from './cards';
import { DraftScreen, CardTray, CardList, type CardFace } from './cardsui';
import { TalentBoard } from './talentsui';
import { loadMeta, saveMeta, talentFx, slots, powerUnlocked, toggleLoadout, shardsFor, owns, type Meta, type TalentId } from './meta';
import { powerArt } from './art';
import * as SCR from './screens';

import { lockTexture } from './talentsui';
import { STONE, SLATE, EMERALD, LABEL_STROKE } from './theme';
import { pop, bannerStyle, subStyle, COUNT, BOSS_TAG, BOSS_NAME } from './callouts';

type Phase = 'select' | 'play' | 'clear';

/** A lightning bolt drawn over the field for a moment (world points, projected every frame). */
interface Bolt { pts: { x: number; y: number; z: number }[]; t: number; max: number; seed: number }

const PROGRESS_KEY = 'crystal-keep:progress';
interface Progress { stars: number[] }

/** Hints shown once per session. */
const seenHints = new Set<string>();

const FOV = 34;
const TILT = THREE.MathUtils.degToRad(52);
/**
 * The play screen per orientation (the game is adaptive: landscape 1280 × 720 on desktops and
 * tablets, portrait 720 × 1280 on phones, decided once at boot).
 * - Portrait: the map's rows run down the screen; the wave bar (CALL WAVE and the speed) along the
 *   bottom, the build dock (or a tower's card) above it.
 * - Landscape: the camera turns a quarter (`yaw`), so the long map runs across the wide screen from
 *   the portal on the left to the keep on the right, its tiles as large as in portrait; the build
 *   dock (or a tower's card) in the bottom-left corner, CALL WAVE and the speed beside it.
 */
interface PlayLayout {
  land: boolean;
  /** The camera's turn in play: 0 (rows down the screen) or a quarter (rows across). */
  yaw: number;
  /** The wave bar's row, CALL WAVE's centre and width; the dock's and the tower card's centres. */
  barY: number; waveX: number; waveW: number;
  dock: { x: number; y: number }; panel: { x: number; y: number };
  /** The first-time keys' lift over the bottom panels. */
  keyHelpBottom: number;
  /** The room between the HUD and the bottom panels where the map shows (focus and build checks). */
  view: { x0: number; x1: number; y0: number; y1: number };
}
const DOCK_W = 696, SPEED_W = 136;
const playLayout = (width: number, height: number): PlayLayout => {
  if (width > height) {
    const dockX = HUD_MARGIN + DOCK_W / 2, waveL = HUD_MARGIN + DOCK_W + 14, waveR = width - HUD_MARGIN - SPEED_W - 14;
    return {
      land: true, yaw: -Math.PI / 2,
      barY: height - 80, waveX: (waveL + waveR) / 2, waveW: waveR - waveL,
      dock: { x: dockX, y: height - 80 }, panel: { x: dockX, y: height - 139 },
      keyHelpBottom: 170,
      view: { x0: 60, x1: width - 60, y0: 180, y1: height - 180 },
    };
  }
  return {
    land: false, yaw: 0,
    barY: 1214, waveX: (HUD_MARGIN + (width - HUD_MARGIN - SPEED_W - 14)) / 2, waveW: width - 2 * HUD_MARGIN - SPEED_W - 14,
    dock: { x: width / 2, y: 1082 }, panel: { x: width / 2, y: 1030 },
    // (the dock's tip line starts at y 960)
    keyHelpBottom: 330,
    view: { x0: 60, x1: 660, y0: 230, y1: 900 },
  };
};
/** A press that moves less than this (game pixels) is a tap; more is a drag that pans the map. */
const TAP_SLOP_TOUCH = 18;
const TAP_SLOP_MOUSE = 8;

interface TowerVis extends TowerView { id: number; buildT: number; tier: number; kind: TowerKind }

export class PlayScene extends ArcadeScene {
  world!: World3D;
  sim: Sim | null = null;
  phase: Phase = 'select';
  mapIx = 0;
  tune = isEasy() ? 'easy' : 'normal';
  speed = 1;
  /** Score of the maps already cleared in this run. */
  runBase = 0;
  mapsCleared = 0;

  private board: Board | null = null;
  private enemiesV!: EnemyView;
  private fx!: Fx;
  private markers!: Markers;
  private towersV = new Map<number, TowerVis>();
  private hemi!: THREE.HemisphereLight;
  private sun!: THREE.DirectionalLight;
  private time3 = 0;
  private frameN = 0;

  // camera
  private cam = { x: 0, z: 0, zoom: 1, tx: 0, tz: 0, tzoom: 1, D0: 20, yaw: 0 };
  /** The play screen's layout for this run's orientation (set in create). */
  private L!: PlayLayout;
  private shakeT = 0;
  private shakeAmp = 0;
  private drag: { x: number; y: number; moved: boolean; ui: boolean; right: boolean } | null = null;
  private pinch: { d: number; zoom: number } | null = null;

  // selection and building
  /** The selected build tile (tile first, or a touch preview waiting for its confirming tap). */
  private sel: { c: number; r: number } | null = null;
  private selTower: Tower | null = null;
  /** The dock card that is picked: a tower to place or the meteor to aim. */
  private armed: ArmKind | null = null;
  /** Picked with nothing selected: stays armed after a build, for placing several in a row. */
  private stayArmed = false;
  /** Touch / keyboard aim of the meteor (the mouse aims by hovering). */
  private aim: { x: number; z: number } | null = null;
  private sellArmed = false;
  private cursor = { c: 0, r: 0 };
  private cursorOn = false;
  /** The last pointer was a mouse (it can hover); taps on touch screens never hover. */
  private mouse = false;
  /** Mouse hover: the tile and the ground point under the cursor (null over the UI). */
  private hover: { c: number; r: number } | null = null;
  private hoverPt: { x: number; z: number } | null = null;
  private overUi = false;
  /** Held while something is selected, so Esc closes it instead of pausing. */
  private modalRelease: (() => void) | null = null;

  // UI
  private goldChip!: HudChip;
  private speedChip!: HudChip;
  private bossChip!: HudChip;
  private bossBar!: Phaser.GameObjects.Graphics;
  private bars!: Phaser.GameObjects.Graphics;
  private dock!: BuildDock;
  private vignette!: Phaser.GameObjects.Graphics;
  private bossCam: { t: number; back: { tx: number; tz: number; tzoom: number } } | null = null;
  private towerCard!: TowerCard;
  private waveBtn!: WaveButton;
  private hint!: Phaser.GameObjects.Text;
  private hintQueue: string[] = [];
  private hintT = 0;
  /** A wave banner covers the hint's spot: the hint hides and its time stands still until it goes. */
  private hintCovered = false;
  private selectUi: Phaser.GameObjects.GameObject[] = [];
  private clearUi: Phaser.GameObjects.GameObject[] = [];
  private focus = 0;
  private lastGold = -1;
  private bossOn = false;
  private lowWarned = false;
  private seenKinds = new Set<EnemyKind>();

  // powers, cards and talents
  meta!: Meta;
  private draft: DraftScreen | null = null;
  /** The first-time keys along the bottom (desktop, once): the map goes on under them. */
  private keyHint: KeyHelpHint | null = null;
  /** A taken card is flying from the draft to the tray. */
  private cardFlying = false;
  private draftWait = 0;
  private cardList: CardList | null = null;
  private talentBoard: TalentBoard | null = null;
  private tray!: CardTray;
  private bolts: Bolt[] = [];
  private boltG!: Phaser.GameObjects.Graphics;
  private powerWasReady: Partial<Record<PowerId, boolean>> = {};
  /** Draft overlays and the like hold the core modal (Esc closes them instead of pausing). */
  private overlayRelease: (() => void) | null = null;
  private loadoutUi: Phaser.GameObjects.Container | null = null;
  private seenPowers = new Set<PowerId>();
  private lastHitSfx = 0;

  // test hooks
  private bot: Bot | null = null;
  /** UI icons rendered from the 3D models, made a few frames after the scene starts. */
  private thumbs!: Thumbs;

  createGame(): void {
    this.tune = isEasy() ? 'easy' : 'normal';
    this.keyHint = null;
    this.sim = null;
    this.board = null;
    this.phase = 'select';
    this.speed = 1;
    this.runBase = 0;
    this.mapsCleared = 0;
    this.towersV = new Map();
    this.sel = null;
    this.selTower = null;
    this.armed = null;
    this.stayArmed = false;
    this.aim = null;
    this.sellArmed = false;
    this.cursorOn = false;
    this.mouse = !this.sys.game.device.input.touch;
    this.hover = null;
    this.hoverPt = null;
    this.overUi = false;
    this.modalRelease = null;
    this.bossCam = null;
    this.drag = null;
    this.pinch = null;
    this.hintQueue = [];
    this.hintT = 0;
    this.selectUi = [];
    this.clearUi = [];
    this.lastGold = -1;
    this.bossOn = false;
    this.lowWarned = false;
    this.seenKinds = new Set();
    this.bot = null;
    this.meta = loadMeta();
    this.draft = null;
    this.cardFlying = false;
    this.draftWait = 0;
    this.cardList = null;
    this.talentBoard = null;
    this.bolts = [];
    this.powerWasReady = {};
    this.overlayRelease = null;
    this.loadoutUi = null;
    this.seenPowers = new Set();
    this.lastHitSfx = 0;
    this.shakeT = 0;
    this.time3 = 0;
    this.frameN = 0;
    this.bannerBox = null;
    this.hintCovered = false;

    // the 3D world
    this.world = new World3D(this, { fov: FOV, near: 0.5, far: 140, background: PALETTE_LOOK.green.sky });
    this.sun = this.world.addLights({ extent: 13, dir: [-0.45, 1, 0.5], intensity: 2.3, ambient: 1.5 });
    this.sun.shadow.mapSize.set(2048, 2048);
    this.hemi = this.world.scene.children.find((o) => (o as THREE.HemisphereLight).isHemisphereLight) as THREE.HemisphereLight;
    this.thumbs = new Thumbs(this, this.world.renderer);
    this.enemiesV = new EnemyView(this, this.world.scene);
    this.enemiesV.onCrash = (x, z, big) => {
      this.fx.boom(x, z, big ? 1.6 : 0.6, big);
      this.sfxAt(big ? 'bigBoom' : 'crash', this.screen(x, 0, z).x, { volume: big ? 0.9 : 0.5 });
      if (big) this.shake3(0.3, 0.5);
    };
    this.fx = new Fx(this, this.world.scene);
    this.markers = new Markers(this, this.world.scene, kitMat(this));

    // HUD: score / wave / lives come from the core HUD; gold, speed and the boss bar are chips
    const { width } = this.scale;
    const L = this.L = playLayout(width, this.scale.height);
    const BAR_Y = L.barY;
    this.goldChip = hudChip(this, HUD_MARGIN, HUD_ROW2_Y, { icon: 'ck-coin', iconSize: 30, text: '0', color: '#ffd23f', minWidth: 110 });
    this.bossBar = this.add.graphics();
    this.bossBar.setData('chipWidth', 150);
    // the boss bar has a row of its own, under the gold and the card tray
    this.bossChip = hudChip(this, width / 2, HUD_ROW2_Y + 60, { align: 'center', text: '', size: 20, color: '#ff9a7a', items: [this.bossBar] }).setVisible(false);
    this.tray = new CardTray(this, this.goldChip.right, () => this.openCardList());
    // the speed readout: a drawn fast-forward icon (no emoji-prone glyphs) and 1× / 2×
    const ff = this.add.graphics();
    ff.fillStyle(0xffffff, 0.9).fillTriangle(-16, -11, -16, 11, 0, 0).fillTriangle(0, -11, 0, 11, 16, 0);
    ff.setData('chipWidth', 32);
    this.speedChip = hudChip(this, width - HUD_MARGIN, BAR_Y, { align: 'right', text: '1×', size: 34, height: 92, minWidth: 136, items: [ff] }).setDepth(UI_DEPTH);
    const speedHit = this.add.zone(width - HUD_MARGIN - 70, BAR_Y, 150, 100).setScrollFactor(0).setDepth(UI_DEPTH + 1).setInteractive({ useHandCursor: true });
    speedHit.on('pointerup', () => this.toggleSpeed());
    this.bars = this.add.graphics().setDepth(40).setScrollFactor(0);
    this.boltG = this.add.graphics().setDepth(45).setScrollFactor(0);
    this.hint = txt(this, width / 2, 262, '', { size: 25, color: '#f4ecff', stroke: LABEL_STROKE, strokeThickness: 7, wrap: 640 }).setDepth(9400).setScrollFactor(0).setAlpha(0);

    this.waveBtn = new WaveButton(this, L.waveX, BAR_Y, L.waveW, 92, () => this.callWave());
    this.dock = new BuildDock(this, L.dock.x, L.dock.y, (k) => { this.pickKind(k); this.syncModal(); });
    this.towerCard = new TowerCard(this, L.panel.x, L.panel.y, () => this.upgradeSelected(), () => this.sellSelected(), () => { this.deselect(); this.syncModal(); }, () => this.cycleMode());
    this.vignette = this.redEdges();

    this.setupInput();
    this.showSelect();
    this.warmShaders();
  }

  /**
   * The world's shaders compile in the background (KHR_parallel_shader_compile where the GPU has
   * it) while the first frames show the sky; then the field appears. Without this the first frame
   * waits for every shader at once.
   */
  private warmShaders(): void {
    const cam = this.world.camera;
    const probe = new THREE.PerspectiveCamera();
    cam.layers.disableAll();
    let done = false;
    const show = () => { if (!done) { done = true; cam.layers.set(0); } };
    this.world.renderer.compileAsync(this.world.scene, probe).then(show, show);
    this.time.delayedCall(2500, show);
  }

  // ------------------------------------------------------------------ map select

  private progress(): Progress {
    const p = storage.get<Progress>(PROGRESS_KEY, { stars: [] });
    return { stars: MAPS.map((_, i) => p.stars?.[i] ?? 0) };
  }

  private unlocked(i: number): boolean {
    return i === 0 || this.progress().stars[i - 1] > 0;
  }

  /** Maps that can start from the select screen: any unlocked one, or the next one inside a run. */
  private selectable(i: number): boolean {
    return this.mapsCleared > 0 ? i === this.mapIx + 1 : this.unlocked(i);
  }

  /** The talent board and the loadout show once the player has cleared a map (or owns shards). */
  private metaOpen(): boolean {
    return this.meta.earned > 0 || this.meta.shards > 0 || this.meta.talents.length > 0;
  }

  private inputKind(): 'mouse' | 'touch' | 'keys' {
    return this.cursorOn ? 'keys' : this.mouse ? 'mouse' : 'touch';
  }

  private showSelect(): void {
    this.phase = 'select';
    playMusic(this, 'select');
    this.setPlayUi(false);
    for (const o of this.selectUi) o.destroy();
    this.selectUi = [];
    const add = <O extends Phaser.GameObjects.GameObject>(o: O): O => { this.selectUi.push(o); return o; };
    const { width } = this.scale;
    const prog = this.progress();
    const meta = this.metaOpen();
    this.focus = Math.max(0, Math.min(this.focus, MAPS.length - 1));
    if (!this.selectable(this.focus)) this.focus = MAPS.findIndex((_, i) => this.selectable(i));
    if (this.focus < 0) this.focus = 0;
    // the menu theme's pieces and labels (screens.ts), painted under the Ayvago intro
    // portrait: one column (the title, the talents row, the maps, the powers, PLAY); landscape: the
    // title and the talents row on top, the maps on the left of the powers' board, PLAY under them
    const land = this.L.land;
    const title = add(themeLabel(this, width / 2, land ? 66 : 196, t('chooseMap'), SCR.TITLE).setScrollFactor(0).setDepth(UI_DEPTH));
    title.setScale(Math.min(1, 640 / title.width));
    if (meta) this.talentRow(add);
    const cw = SCR.MAP_TILE.w, ch = SCR.MAP_TILE.h, y = land ? 368 : meta ? 600 : 900;
    const mapsX = land && meta ? 460 : width / 2;
    MAPS.forEach((def, i) => {
      const x = mapsX + (i - 1) * (cw + 12);
      const box = this.add.container(x, y).setScrollFactor(0).setDepth(UI_DEPTH);
      const open = this.selectable(i);
      const bg = skinImage(this, 0, 0, 'board', cw, ch, open ? 'up' : 'off');
      const img = this.add.image(0, -66, this.textures.exists(mapThumb(i)) ? mapThumb(i) : '__WHITE').setDisplaySize(186, 186).setAlpha(open ? 1 : 0.35);
      if (!this.textures.exists(mapThumb(i))) img.setTint(0x22304f);
      img.setData('thumb', mapThumb(i));
      box.setData('img', img);
      const name = themeLabel(this, 0, 50, upper(t('m_' + def.id)), SCR.MAP_NAME);
      name.setScale(Math.min(1, (cw - 18) / name.width));
      const waves = themeLabel(this, 0, 84, t('wavesN', { n: def.waves.length }), SCR.MAP_SUB);
      const stars = this.add.graphics();
      for (let k = 0; k < 3; k++) drawStar(stars, (k - 1) * 40, 124, 15, prog.stars[i] > k);
      box.add([bg, img, name, waves, stars]);
      if (!open) {
        // inside a run the maps already played say so; others are still locked
        const done = this.mapsCleared > 0 && i <= this.mapIx;
        if (done) box.add(themeLabel(this, 0, -66, t('mapDone'), SCR.DONE));
        else {
          const lock = new Para(this, 0, 0, t('locked'), SCR.LOCK, SCR.LOCK_W, 0.5);
          lock.setY(-66 - lock.textHeight / 2);
          box.add(lock);
        }
      } else if (this.mapsCleared > 0) {
        box.add(themeLabel(this, 0, -ch / 2 + 24, t('mapNext'), SCR.NEXT_TAG));
      }
      box.setData('bg', bg).setData('open', open);
      box.setSize(cw, ch).setInteractive({ useHandCursor: open });
      box.on('pointerup', () => {
        if (this.talentBoard) return;
        if (!open) { this.sfx('error', { volume: 0.5 }); return; }
        if (this.focus === i) this.startMap(i);
        else { this.focus = i; this.sfx('move', { volume: 0.5 }); this.drawSelect(); this.previewMap(i); }
      });
      add(box);
    });
    if (meta) this.loadoutRow(add);
    add(new SkinButton(this, land ? mapsX : width / 2, land ? 590 : meta ? 1124 : 1166, t('playMap'), () => { if (!this.talentBoard) this.startMap(this.focus); },
      { width: SCR.PLAY_BTN.w, height: SCR.PLAY_BTN.h, size: SCR.BTN.play, variant: 'primary', baked: true }).setScrollFactor(0).setDepth(UI_DEPTH));
    const touch = this.sys.game.device.input.touch;
    const hint = add(themeLabel(this, width / 2, land ? 676 : 1240, touch ? t('selectTouch') : meta ? t('selectKeys2') : t('selectKeys'), SCR.HINT).setScrollFactor(0).setDepth(UI_DEPTH));
    hint.setScale(Math.min(1, 660 / hint.width));
    this.drawSelect();
    this.previewMap(this.focus);
  }

  /** The shard counter and the TALENTS button (with a NEW badge until the board was opened). */
  private talentRow(add: <O extends Phaser.GameObjects.GameObject>(o: O) => O): void {
    const { width } = this.scale;
    const y = this.L.land ? 146 : 282;
    const chip = add(this.add.container(width / 2 - 150, y).setScrollFactor(0).setDepth(UI_DEPTH));
    const w = SCR.SHARD_CHIP.w;
    const count = new GlyphText(this, -w / 2 + 72, 0, String(this.meta.shards), SCR.SHARDS, 0);
    chip.add([skinImage(this, 0, 0, 'plate', w, SCR.SHARD_CHIP.h, 'up', SLATE), this.add.image(-w / 2 + 40, 0, shardIcon()).setDisplaySize(52, 52), count]);
    if (count.textWidth > w - 86) count.setScale((w - 86) / count.textWidth);
    chip.setData('shardText', count);
    const btn = add(new SkinButton(this, width / 2 + 100, y, t('talents'), () => this.openTalents(),
      { width: SCR.TALENTS_BTN.w, height: SCR.TALENTS_BTN.h, size: SCR.BTN.talents, color: STONE, baked: true }).setScrollFactor(0).setDepth(UI_DEPTH));
    if (!this.meta.seenBoard) {
      const badge = this.add.container(width / 2 + 210, y - 36).setScrollFactor(0).setDepth(UI_DEPTH + 1);
      badge.add([this.add.image(0, 0, SCR.badgeTexture(this)), themeLabel(this, 0, 0, t('newBadge'), SCR.BADGE)]);
      add(badge);
      this.tweens.add({ targets: badge, scale: 1.15, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      this.tweens.add({ targets: btn, scale: 1.05, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
  }

  /** The powers for the next map: tap (or Q W E R) to equip; locked ones point to the talent board. */
  private loadoutRow(add: <O extends Phaser.GameObjects.GameObject>(o: O) => O): void {
    const { width } = this.scale;
    const m = this.meta;
    const c = add(this.add.container(0, 0).setScrollFactor(0).setDepth(UI_DEPTH));
    this.loadoutUi = c;
    // portrait: a row of four under the maps; landscape: two by two on a board right of the maps
    const land = this.L.land, tw = SCR.POWER_TILE;
    const bx = land ? 1010 : width / 2, by = land ? 368 : 920;
    const y0 = land ? by - (tw + 14) / 2 + 12 : 930;
    c.add(skinImage(this, bx, by, 'board', SCR.LOADOUT.w, SCR.LOADOUT.h));
    c.add(new FmtLine(this, bx, by - SCR.LOADOUT.h / 2 + 30, SCR.POWERS_HEAD).set('powersTitle', { n: m.loadout.length, m: slots(m) }));
    POWER_IDS.forEach((id, i) => {
      const x = land ? bx + (i % 2 ? 1 : -1) * (tw + 14) / 2 : width / 2 + (i - 1.5) * (tw + 14);
      const y = land ? y0 + Math.floor(i / 2) * (tw + 14) : y0;
      const unlocked = powerUnlocked(m, id), on = m.loadout.includes(id);
      const tile = on ? skinImage(this, x, y, 'plate', tw, tw, 'on', POWER_COLOR[id]) : skinImage(this, x, y, 'plate', tw, tw, unlocked ? 'up' : 'off', STONE);
      const art = this.add.image(x, y - 12, this.textures.exists(powerArt(id)) ? powerArt(id) : '__WHITE').setDisplaySize(82, 82).setAlpha(unlocked ? (on ? 1 : 0.6) : 0.22);
      const name = themeLabel(this, x, y + 44, upper(t('p_' + id)), SCR.powerName(on));
      name.setScale(Math.min(1, (tw - 12) / name.width));
      const key = themeLabel(this, x - tw / 2 + 17, y - tw / 2 + 17, POWERS[id].key, SCR.POWER_KEY);
      c.add([tile, art, name, key]);
      if (on) {
        const ck = this.add.graphics().fillStyle(EMERALD, 1).fillCircle(x + tw / 2 - 16, y - tw / 2 + 16, 14).lineStyle(4, 0xffffff, 1);
        ck.beginPath(); ck.moveTo(x + tw / 2 - 23, y - tw / 2 + 16); ck.lineTo(x + tw / 2 - 18, y - tw / 2 + 22); ck.lineTo(x + tw / 2 - 9, y - tw / 2 + 10); ck.strokePath();
        c.add(ck);
      }
      if (!unlocked) c.add(this.add.image(x, y - 14, lockTexture(this)));
      const hit = this.add.zone(x, y, tw, tw).setInteractive({ useHandCursor: true });
      hit.on('pointerup', () => { if (!this.talentBoard) this.toggleLoadout(id); });
      c.add(hit);
    });
    if (m.loadout.length >= 3) c.add(themeLabel(this, bx, land ? by + SCR.LOADOUT.h / 2 - 26 : y0 + 86, t('threeSlower'), SCR.SLOWER));
  }

  private toggleLoadout(id: PowerId): void {
    const m = this.meta;
    if (!powerUnlocked(m, id)) {
      this.sfx('error', { volume: 0.4 });
      pop(this, this.L.land ? 1010 : this.scale.width / 2, this.L.land ? 170 : 840, t('powerLocked'), '#ffc27a', 24, true);
      return;
    }
    if (!toggleLoadout(m, id)) {
      this.sfx('error', { volume: 0.4 });
      if (!m.loadout.includes(id)) pop(this, this.L.land ? 1010 : this.scale.width / 2, this.L.land ? 170 : 840, t('slotsFull'), '#ffc27a', 24, true);
      return;
    }
    this.sfx(m.loadout.includes(id) ? 'arm' : 'move', { volume: 0.55 });
    this.showSelect();
  }

  /** Opens the talent board over the map select. */
  openTalents(focus?: TalentId): void {
    if (this.talentBoard || this.phase !== 'select') return;
    this.meta.seenBoard = true;
    saveMeta(this.meta);
    this.thumbs.flush();
    this.holdOverlay(true);
    this.talentBoard = new TalentBoard(this, this.meta, {
      input: this.inputKind(), focus,
      sfx: (k, v) => this.sfx(k, { volume: v ?? 0.5 }),
      onChange: () => {},
      onClose: () => { this.talentBoard = null; this.holdOverlay(false); this.showSelect(); },
    });
    this.sfx('arm', { volume: 0.55 });
  }

  /** Holds the core modal while an overlay (draft, card list, talent board) is open. */
  private holdOverlay(on: boolean): void {
    if (on && !this.overlayRelease) this.overlayRelease = pushModal(this);
    else if (!on && this.overlayRelease) { this.overlayRelease(); this.overlayRelease = null; }
  }

  private drawSelect(): void {
    const boxes = this.selectUi.filter((q) => q.getData?.('bg'));
    boxes.forEach((o, i) => {
      const bg = o.getData('bg') as Phaser.GameObjects.Image;
      const on = i === this.focus;
      const open = o.getData('open') as boolean;
      bg.setTexture(skinTexture(this, 'board', SCR.MAP_TILE.w, SCR.MAP_TILE.h, !open ? 'off' : on ? 'on' : 'up'));
      (o as Phaser.GameObjects.Container).setScale(on ? 1.04 : 1);
    });
  }

  /** Shows a map in 3D behind the select cards. */
  private previewMap(i: number): void {
    this.loadBoard(i);
    const m = this.board!.map;
    this.cam.D0 = this.fitMap(m.W + 1.2, m.H + 2.5);
    this.cam.zoom = this.cam.tzoom = 0.82;
    this.cam.x = this.cam.tx = 0;
    this.cam.z = this.cam.tz = 1.5;
  }

  private loadBoard(i: number): void {
    if (this.board && this.board.map.def === MAPS[i] && this.phase === 'select') return;
    this.clearTowers();
    this.board?.dispose();
    this.sim = new Sim(i, this.tune as 'easy' | 'normal');
    this.board = new Board(this, this.world.scene, this.sim.map);
    const look = PALETTE_LOOK[this.board.palette];
    (this.world.scene.background as THREE.Color).setHex(look.sky);
    this.world.scene.fog = new THREE.Fog(look.fog, 34, 80);
    this.hemi.color.setHex(look.hemi);
    this.sun.color.setHex(look.sun);
  }

  /** A new simulation of map i with the equipped powers and the owned talents. */
  private newSim(i: number): Sim {
    return new Sim(i, this.tune as 'easy' | 'normal', { powers: this.meta.loadout, talents: talentFx(this.meta.talents) });
  }

  private startMap(i: number): void {
    if (!this.selectable(i) || this.talentBoard) return;
    this.loadoutUi = null;
    this.thumbs.flush();
    this.dock.syncIcons();
    for (const o of this.selectUi) o.destroy();
    this.selectUi = [];
    for (const o of this.clearUi) o.destroy();
    this.clearUi = [];
    this.mapIx = i;
    this.phase = 'select'; // loadBoard reuses the previewed board
    this.loadBoard(i);
    this.sim = this.newSim(i);
    this.dock.setPowers(this.sim.powers);
    this.powerWasReady = {};
    this.draft = null;
    this.draftWait = 0;
    this.bolts = [];
    this.phase = 'play';
    this.speed = 1;
    this.speedChip.setText('1×');
    this.bossOn = false;
    this.lowWarned = false;
    this.deselect();
    const m = this.sim.map;
    this.cam.D0 = this.fitMap(m.W + 0.7, m.H + 2);
    this.cam.yaw = this.L.yaw;
    // the camera sweeps from the spawn down to the field
    const s = m.spawns[0];
    this.cam.zoom = 1.25;
    this.cam.tzoom = 1;
    if (this.L.land) {
      // landscape: from the portal on the left to the whole field, a little above the dock
      this.cam.z = this.board!.Z(s.r) + 2;
      this.cam.x = this.cam.tx = -1.2;
      this.cam.tz = 0;
    } else {
      this.cam.x = this.cam.tx = 0;
      this.cam.z = this.board!.Z(s.r) + 2;
      // the field settles with the keep clear of the build dock
      this.cam.tz = Math.max(0.9, this.board!.Z(m.keep.r) - 4.3);
    }
    this.cursor = { c: Math.floor(m.W / 2), r: Math.floor(m.H / 2) };
    this.setPlayUi(true);
    playMusic(this, 'stage1');
    this.sfx('portal', { volume: 0.6 });
    const ty = this.L.land ? 250 : 420;
    const title = labelAt(this, this.scale.width / 2, ty, upper(t('m_' + m.def.id)), bannerStyle('#ffffff', 56)).setScrollFactor(0).setDepth(9500);
    fitWidth(title, this.scale.width - 60);
    const ts = title.scale;
    title.setScale(ts * 0.3);
    this.tweens.add({ targets: title, scale: ts, duration: 420, ease: 'Back.easeOut' });
    this.tweens.add({ targets: title, alpha: 0, y: ty - 40, delay: 1600, duration: 500, onComplete: () => title.destroy() });
    const touch = this.sys.game.device.input.touch;
    this.time.delayedCall(900, () => {
      // a power that is new to the player gets its own hint
      const fresh = this.sim?.powers.find((p) => p !== 'meteor' && !this.seenPowers.has(p) && !seenHints.has('h_power_' + p));
      if (fresh) { this.seenPowers.add(fresh); seenHints.add('h_power_' + fresh); this.hintQueue.push('h_power:' + fresh); }
      this.showHint(touch ? 'h_build_touch' : 'h_build_mouse');
      // desktop, once: the keys and what they do for the first seconds of the map, above the build dock
      if (!this.keyHint && this.phase === 'play' && !this.isOver) this.keyHint = showKeyHelp(this, { bottom: this.L.keyHelpBottom });
      // (the first-time keys already list the keyboard controls)
      if (touch || !this.keyHint) this.queueHint(touch ? 'h_pan' : 'h_build_keys');
      else seenHints.add('h_build_keys');
      this.queueHint('h_start');
    });
  }

  private setPlayUi(on: boolean): void {
    if (on) this.dock.open();
    else this.dock.close();
    this.waveBtn.setVisible(on);
    this.speedChip.setVisible(on);
    this.goldChip.setVisible(on);
    this.tray.setVisible(on);
    this.hud.setVisible(true);
    this.hud.setCenter(on && this.sim ? t('waveOf', { n: 0, m: this.sim.totalWaves }) : '');
    if (!on) {
      this.towerCard.close();
      this.bossChip.setVisible(false);
      this.hideMarkers();
    }
    this.bars.clear();
  }

  // ------------------------------------------------------------------ camera

  private fitDistance(width: number): number {
    const v = THREE.MathUtils.degToRad(FOV / 2);
    const h = Math.atan(Math.tan(v) * (this.scale.width / this.scale.height));
    return width / 2 / Math.tan(h);
  }

  /** The distance that fits the map across the screen: its width (portrait) or its length (landscape, turned a quarter). */
  private fitMap(across: number, along: number): number {
    return this.fitDistance(this.L.land ? along : across);
  }

  /** Looks at (x, z) with the look point `down` units towards the bottom of the screen (the camera's turn applied). */
  private lookAt(x: number, z: number, down: number): void {
    if (this.L.land) { this.cam.tx = x - down; this.cam.tz = z; }
    else { this.cam.tx = x; this.cam.tz = z + down; }
  }

  private clampCam(): void {
    if (!this.board) return;
    const { W, H } = this.board.map;
    const D = this.cam.D0 / this.cam.tzoom;
    const v = THREE.MathUtils.degToRad(FOV / 2);
    const hw = D * Math.tan(v) * (this.scale.width / this.scale.height);
    const hd = (D * Math.tan(v)) / Math.sin(TILT);
    // the map's extent across the screen and up it (landscape: turned a quarter, its rows across);
    // `side` and `down` are the look point along the screen's right and down
    const land = this.L.land;
    const across = land ? H : W, deep = land ? W : H;
    let side = land ? this.cam.tz : this.cam.tx, down = land ? -this.cam.tx : this.cam.tz;
    const mx = Math.max(0, across / 2 - hw + 0.4);
    side = Phaser.Math.Clamp(side, -mx, mx);
    const zMin = -deep / 2 + hd * 0.62 - 0.6, zMax = deep / 2 - hd * 0.62 + 2.2;
    down = zMin > zMax ? (zMin + zMax) / 2 : Phaser.Math.Clamp(down, zMin, zMax);
    if (land) { this.cam.tz = side; this.cam.tx = -down; }
    else { this.cam.tx = side; this.cam.tz = down; }
  }

  private updateCamera(dt: number): void {
    const c = this.cam;
    if (this.bossCam) {
      this.bossCam.t -= dt;
      if (this.bossCam.t <= 0) { Object.assign(c, { tx: this.bossCam.back.tx, tz: this.bossCam.back.tz, tzoom: this.bossCam.back.tzoom }); this.bossCam = null; }
    }
    if (this.phase === 'select') c.yaw += dt * 0.12;
    else c.yaw += (this.L.yaw - c.yaw) * Math.min(1, dt * 3);
    if (this.phase === 'play' && !this.isOver) this.clampCam();
    const k = Math.min(1, dt * 7);
    c.x += (c.tx - c.x) * k;
    c.z += (c.tz - c.z) * Math.min(1, dt * (this.phase === 'play' && this.sim?.wave === 0 && this.elapsed < 3 ? 2.2 : 7));
    c.zoom += (c.tzoom - c.zoom) * Math.min(1, dt * 4);
    const D = c.D0 / c.zoom;
    const cam = this.world.camera;
    const sx = this.shakeT > 0 ? (Math.random() - 0.5) * this.shakeAmp : 0;
    const sy = this.shakeT > 0 ? (Math.random() - 0.5) * this.shakeAmp : 0;
    this.shakeT = Math.max(0, this.shakeT - dt);
    const tilt = this.phase === 'select' ? THREE.MathUtils.degToRad(48) : TILT;
    cam.position.set(c.x + Math.sin(c.yaw) * Math.cos(tilt) * D + sx, Math.sin(tilt) * D + sy, c.z + Math.cos(c.yaw) * Math.cos(tilt) * D);
    cam.lookAt(c.x + sx * 0.5, 0, c.z);
    this.world.followSun(new THREE.Vector3(c.x, 0, c.z));
  }

  private shake3(amp: number, t: number): void {
    this.shakeAmp = Math.max(this.shakeT > 0 ? this.shakeAmp : 0, amp);
    this.shakeT = Math.max(this.shakeT, t);
  }

  /** Game pixels of a world point. */
  private screen(x: number, y: number, z: number): { x: number; y: number } {
    const p = this.world.toScreen(new THREE.Vector3(x, y, z));
    return { x: p.x, y: p.y };
  }

  private raycaster = new THREE.Raycaster();
  private groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -GRASS_Y);

  /** The point on the field under a screen point (game pixels). */
  private groundAt(px: number, py: number): { x: number; z: number } | null {
    if (!this.board) return null;
    const ndc = new THREE.Vector2((px / this.scale.width) * 2 - 1, -(py / this.scale.height) * 2 + 1);
    this.raycaster.setFromCamera(ndc, this.world.camera);
    const hit = new THREE.Vector3();
    if (!this.raycaster.ray.intersectPlane(this.groundPlane, hit)) return null;
    return { x: hit.x, z: hit.z };
  }

  private cellAt(px: number, py: number): { c: number; r: number } | null {
    const hit = this.groundAt(px, py);
    if (!hit || !this.board) return null;
    const { W, H } = this.board.map;
    const c = Math.round(hit.x + (W - 1) / 2), r = Math.round(hit.z + (H - 1) / 2);
    if (c < 0 || r < 0 || c >= W || r >= H) return null;
    return { c, r };
  }

  // ------------------------------------------------------------------ input

  /**
   * One pointer flow for mouse and touch. A press that stays within the tap slop is a tap on the
   * map when it is released; one that moves further pans the map and never builds. The mouse also
   * hovers: an armed card's ghost follows it and a click builds at once. Touch has no hover, so a
   * tap shows the ghost and a second tap on the same tile (or on the card) confirms.
   */
  private setupInput(): void {
    this.input.addPointer(1);
    this.input.mouse?.disableContextMenu();
    this.input.on('pointerdown', (p: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]) => {
      this.mouse = !p.wasTouch;
      const p1 = this.input.pointer1, p2 = this.input.pointer2;
      if (p1.isDown && p2.isDown) {
        this.pinch = { d: Phaser.Math.Distance.Between(p1.x, p1.y, p2.x, p2.y), zoom: this.cam.tzoom };
        if (this.drag) this.drag.moved = true;
        return;
      }
      this.drag = { x: p.x, y: p.y, moved: false, ui: over.length > 0, right: p.rightButtonDown() };
    });
    this.input.on('pointermove', (p: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]) => {
      if (this.phase !== 'play' || !this.board) return;
      if (!p.wasTouch) {
        this.mouse = true;
        this.overUi = over.length > 0;
        this.updateHover(p.x, p.y);
      }
      const p1 = this.input.pointer1, p2 = this.input.pointer2;
      if (this.pinch && p1.isDown && p2.isDown) {
        const d = Phaser.Math.Distance.Between(p1.x, p1.y, p2.x, p2.y);
        this.cam.tzoom = Phaser.Math.Clamp(this.pinch.zoom * (d / Math.max(20, this.pinch.d)), 0.9, 2.4);
        return;
      }
      const dr = this.drag;
      if (!dr || dr.ui || !p.isDown) return;
      const slop = p.wasTouch ? TAP_SLOP_TOUCH : TAP_SLOP_MOUSE;
      if (!dr.moved && Phaser.Math.Distance.Between(dr.x, dr.y, p.x, p.y) < slop) return;
      if (!dr.moved) this.seenHint('h_pan');
      dr.moved = true;
      const D = this.cam.D0 / this.cam.zoom;
      const upp = (2 * D * Math.tan(THREE.MathUtils.degToRad(FOV / 2))) / this.scale.height;
      // the map follows the finger (landscape: the screen's right is +z, its down is -x)
      const dsx = (p.x - p.prevPosition.x) * upp, dsy = ((p.y - p.prevPosition.y) * upp) / Math.sin(TILT);
      if (this.L.land) { this.cam.tz -= dsx; this.cam.tx += dsy; }
      else { this.cam.tx -= dsx; this.cam.tz -= dsy; }
      this.cam.x = this.cam.tx;
      this.cam.z = this.cam.tz;
      this.bossCam = null;
    });
    this.input.on('pointerup', (p: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]) => {
      const dr = this.drag;
      if (!this.input.pointer1.isDown && !this.input.pointer2.isDown) this.pinch = null;
      this.drag = null;
      if (!dr || dr.moved || dr.ui || over.length || this.phase !== 'play' || this.isOver) return;
      // the right button (or a right click without a drag) cancels whatever is picked
      if (dr.right || p.button === 2) this.deselect();
      else {
        this.mouse = !p.wasTouch;
        this.tapMap(p.x, p.y);
      }
      this.syncModal();
    });
    this.input.on('gameout', () => { this.hover = null; this.hoverPt = null; });
    this.input.on('wheel', (_p: Phaser.Input.Pointer, _o: unknown, _dx: number, dy: number) => {
      if (this.phase !== 'play') return;
      this.cam.tzoom = Phaser.Math.Clamp(this.cam.tzoom * (dy > 0 ? 0.9 : 1.1), 0.9, 2.4);
    });
    this.input.keyboard?.on('keydown', (ev: KeyboardEvent) => { this.onKey(ev); this.syncModal(); });
  }

  private updateHover(px: number, py: number): void {
    if (this.overUi || this.isOver) { this.hover = null; this.hoverPt = null; return; }
    this.hover = this.cellAt(px, py);
    this.hoverPt = this.groundAt(px, py);
  }

  /** A tap or click on the map (not a drag, not on the UI). */
  private tapMap(px: number, py: number): void {
    if (isPower(this.armed)) {
      const pw = this.armed;
      const pt = this.groundAt(px, py);
      if (!pt) return;
      if (this.mouse) { this.castPower(pw, pt.x, pt.z); return; }
      // touch: the first tap aims, a second tap near the same spot casts
      if (this.aim) {
        const s = this.screen(this.aim.x, GRASS_Y, this.aim.z);
        if (Phaser.Math.Distance.Between(s.x, s.y, px, py) < 70) { this.castPower(pw, this.aim.x, this.aim.z); return; }
      }
      this.aim = pt;
      this.sfx('move', { volume: 0.4 });
      return;
    }
    const cell = this.cellAt(px, py);
    this.cursorOn = false;
    if (!cell) { this.deselect(); return; }
    this.tapCell(cell.c, cell.r, this.mouse);
  }

  /** A tile was tapped, clicked (`direct`: a mouse click builds at once) or chosen with Enter. */
  private tapCell(c: number, r: number, direct = false): void {
    const sim = this.sim!;
    const tw = sim.towerAt(c, r);
    if (tw) { this.selectTower(tw); return; }
    if (this.armed && !isPower(this.armed)) {
      if (!sim.canBuild(c, r)) { this.denied(c, r); return; }
      if (direct || (this.sel && this.sel.c === c && this.sel.r === r)) { this.tryBuild(c, r); return; }
      // touch: this tap shows the ghost here, the next one on the same tile builds
      this.sel = { c, r };
      this.cursor = { c, r };
      this.sfx('move', { volume: 0.45 });
      this.showHint('h_build_touch2');
      return;
    }
    if (sim.canBuild(c, r)) {
      if (this.sel && this.sel.c === c && this.sel.r === r && !this.selTower) { this.deselect(); return; }
      this.selectBuild(c, r);
      return;
    }
    this.deselect();
    this.denied(c, r);
  }

  private onKey(ev: KeyboardEvent): void {
    if (this.isOver) return;
    const code = ev.code;
    if (this.phase === 'select') {
      if (this.talentBoard) { this.cursorOn = true; this.talentBoard.key(code); return; }
      const step = code === 'ArrowLeft' ? -1 : code === 'ArrowRight' ? 1 : 0;
      const pw = (['KeyQ', 'KeyW', 'KeyE', 'KeyR'] as const).indexOf(code as 'KeyQ');
      if (step) {
        let f = this.focus;
        for (let k = 0; k < MAPS.length; k++) { f = (f + step + MAPS.length) % MAPS.length; if (this.selectable(f)) break; }
        if (f !== this.focus) { this.focus = f; this.sfx('move', { volume: 0.5 }); this.drawSelect(); this.previewMap(f); }
      } else if (code === 'Enter' || code === 'Space') this.startMap(this.focus);
      else if (code === 'KeyT' && this.metaOpen()) { this.cursorOn = true; this.openTalents(); }
      else if (pw >= 0 && this.metaOpen()) this.toggleLoadout(POWER_IDS[pw]);
      return;
    }
    if (this.phase === 'clear') {
      if (code === 'Enter' || code === 'Space') (this.clearUi.find((o) => o.getData?.('primary')) as SkinButton | undefined)?.press();
      return;
    }
    if (!this.sim) return;
    // overlays first: the draft, the card list
    if (this.draft) { this.cursorOn = true; this.draft.key(code); return; }
    if (this.cardList) { if (code === 'Escape' || code === 'KeyC' || code === 'Enter' || code === 'Space') this.cardList.close(); return; }
    const m = this.sim.map;
    // the cursor moves the way the arrow points on the screen (landscape: the map is turned a
    // quarter, its rows run across and its columns up)
    const move: Record<string, [number, number]> = this.L.land
      ? { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [1, 0], ArrowDown: [-1, 0] }
      : { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    if (move[code]) {
      if (this.cursorOn) {
        this.cursor.c = Phaser.Math.Clamp(this.cursor.c + move[code][0], 0, m.W - 1);
        this.cursor.r = Phaser.Math.Clamp(this.cursor.r + move[code][1], 0, m.H - 1);
      }
      this.cursorOn = true;
      this.mouse = false;
      if (this.selTower) { this.selTower = null; this.sellArmed = false; this.towerCard.close(); this.dock.open(); }
      // an armed card's ghost (or the meteor's aim) rides on the cursor
      this.sel = this.armed && !isPower(this.armed) ? { ...this.cursor } : null;
      if (isPower(this.armed) && this.board) this.aim = { x: this.board.X(this.cursor.c), z: this.board.Z(this.cursor.r) };
      this.focusCell(this.cursor.c, this.cursor.r);
      ev.preventDefault?.();
      return;
    }
    // powers: their own keys (Q W E R) or 5–7 for the dock slots
    const byKey = POWER_IDS.find((p) => 'Key' + POWERS[p].key === code);
    const slot = ['Digit5', 'Digit6', 'Digit7', 'Numpad5', 'Numpad6', 'Numpad7'].indexOf(code);
    const power = byKey && this.sim.powers.includes(byKey) ? byKey : slot >= 0 ? this.sim.powers[slot % 3] : undefined;
    if (power) {
      this.pickKind(power);
      if (this.armed === power && this.cursorOn && this.board) this.aim = { x: this.board.X(this.cursor.c), z: this.board.Z(this.cursor.r) };
      return;
    }
    if (code === 'KeyC') { this.openCardList(); return; }
    const num = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Numpad1', 'Numpad2', 'Numpad3', 'Numpad4'].indexOf(code);
    if (num >= 0) {
      const kind = TOWER_KINDS[num % 4];
      // with the keyboard cursor out, the tower goes on the cursor's tile
      if (this.cursorOn && !this.sel && !this.selTower && this.sim.canBuild(this.cursor.c, this.cursor.r)) this.sel = { ...this.cursor };
      this.pickKind(kind);
      return;
    }
    switch (code) {
      case 'Escape': case 'Backspace': case 'KeyX':
        this.deselect();
        this.cursorOn = false;
        break;
      case 'KeyP':
        // P still pauses while something is picked (Esc only closes it)
        if (this.modalRelease) { this.deselect(); this.cursorOn = false; this.syncModal(); this.time.delayedCall(10, () => this.pauseGame()); }
        break;
      case 'Enter':
        if (isPower(this.armed)) { if (this.aim) this.castPower(this.armed, this.aim.x, this.aim.z); }
        else if (this.armed && this.sel) this.tryBuild(this.sel.c, this.sel.r);
        else if (this.cursorOn) this.tapCell(this.cursor.c, this.cursor.r);
        break;
      case 'Space': this.callWave(); break;
      case 'KeyF': this.toggleSpeed(); break;
      case 'KeyT': {
        if (!this.selTower && this.cursorOn) { const tw = this.sim.towerAt(this.cursor.c, this.cursor.r); if (tw) this.selectTower(tw); }
        this.cycleMode();
        break;
      }
      case 'KeyU': {
        if (!this.selTower && this.cursorOn) { const tw = this.sim.towerAt(this.cursor.c, this.cursor.r); if (tw) this.selectTower(tw); }
        this.upgradeSelected();
        break;
      }
      case 'KeyS': {
        if (!this.selTower && this.cursorOn) { const tw = this.sim.towerAt(this.cursor.c, this.cursor.r); if (tw) this.selectTower(tw); }
        this.sellSelected();
        break;
      }
    }
  }

  /** Esc closes a selection instead of pausing: hold a core modal while anything is picked. */
  private syncModal(): void {
    const want = this.phase === 'play' && !this.isOver && !!(this.armed || this.sel || this.selTower || this.cursorOn);
    if (want && !this.modalRelease) this.modalRelease = pushModal(this);
    else if (!want && this.modalRelease) { this.modalRelease(); this.modalRelease = null; }
  }

  /** Keeps a cell in view (above the bottom panels). */
  private focusCell(c: number, r: number): void {
    if (!this.board) return;
    const x = this.board.X(c), z = this.board.Z(r);
    const s = this.screen(x, GRASS_Y, z);
    const V = this.L.view;
    if (s.y > V.y1 || s.y < V.y0 || s.x < V.x0 || s.x > V.x1) this.lookAt(x, z, 1.8);
  }

  // ------------------------------------------------------------------ building

  private denied(c: number, r: number): void {
    if (!this.board) return;
    const s = this.screen(this.board.X(c), GRASS_Y, this.board.Z(r));
    pop(this, s.x, s.y - 30, t('cantBuild'), '#ffb0a0', 22, true);
    this.sfx('error', { volume: 0.35 });
  }

  /** Tile first: the tile is selected and the dock's cards glow until one is picked. */
  private selectBuild(c: number, r: number): void {
    this.sel = { c, r };
    this.selTower = null;
    this.sellArmed = false;
    this.cursor = { c, r };
    this.towerCard.close();
    this.dock.open();
    this.sfx('move', { volume: 0.4 });
    this.focusCell(c, r);
  }

  /** A dock card was picked (tap, click or key). */
  private pickKind(kind: ArmKind): void {
    const sim = this.sim;
    if (!sim || this.phase !== 'play' || this.isOver) return;
    if (this.selTower) { this.selTower = null; this.sellArmed = false; this.sel = null; this.towerCard.close(); this.dock.open(); }
    if (isPower(kind)) {
      if (this.armed === kind) {
        if (this.aim) this.castPower(kind, this.aim.x, this.aim.z);
        else this.disarm();
        return;
      }
      if (!sim.powerReady(kind)) {
        this.dock.shake(kind);
        const c = this.dock.card(kind);
        if (c) pop(this, this.dock.x + c.box.x, this.dock.y - 96, sim.wave === 0 ? t('powersFirst') : t('powerWait', { name: t('p_' + kind), n: Math.ceil(sim.cd[kind]) }), '#ffc27a', 22, true);
        this.sfx('error', { volume: 0.4 });
        return;
      }
      // Lightning and Reinforcements go at once; the Meteor and Frost Nova are aimed
      if (!POWERS[kind].aimed) { this.castPower(kind); return; }
      this.armed = kind;
      this.stayArmed = false;
      this.sel = null;
      this.aim = null;
      this.sfx('arm', { volume: 0.55 });
      return;
    }
    if (this.armed === kind) {
      // the armed card again: builds on the selected tile, or puts the card down
      if (this.sel) this.tryBuild(this.sel.c, this.sel.r);
      else this.disarm();
      return;
    }
    this.armed = kind;
    this.stayArmed = !this.sel;
    this.aim = null;
    this.sfx('arm', { volume: 0.5 });
    if (sim.gold < sim.buildCost(kind)) this.noGold(kind);
  }

  private disarm(): void {
    if (this.armed) this.sfx('move', { volume: 0.3 });
    this.armed = null;
    this.stayArmed = false;
    this.aim = null;
    this.sel = null;
  }

  private tryBuild(c: number, r: number): void {
    const sim = this.sim!;
    const kind = this.armed as TowerKind;
    if (!kind || isPower(kind)) return;
    if (!sim.canBuild(c, r)) { this.denied(c, r); return; }
    if (sim.gold < sim.buildCost(kind)) { this.noGold(kind); return; }
    const tw = sim.build(kind, c, r);
    if (!tw) return;
    this.addTowerView(tw, true);
    this.seenHint('h_build_touch');
    this.seenHint('h_build_touch2');
    this.seenHint('h_build_mouse');
    this.seenHint('h_build_keys');
    this.queueHint(this.sys.game.device.input.touch ? 'h_upgrade' : 'h_upgrade_mouse');
    this.sel = null;
    this.cursor = { c, r };
    if (!this.stayArmed) this.disarm();
  }

  private noGold(kind?: ArmKind): void {
    const s = this.goldChip;
    pop(this, s.x + 80, s.y + 40, t('notEnough'), '#ff8a7a', 22, true);
    this.sfx('error', { volume: 0.4 });
    this.tweens.add({ targets: s, scale: 1.15, duration: 90, yoyo: true });
    if (kind) this.dock.shake(kind);
  }

  private selectTower(tw: Tower): void {
    this.armed = null;
    this.stayArmed = false;
    this.aim = null;
    this.sel = { c: tw.c, r: tw.r };
    this.selTower = tw;
    this.sellArmed = false;
    this.cursor = { c: tw.c, r: tw.r };
    this.dock.close();
    this.towerCard.open();
    this.sfx('move', { volume: 0.4 });
    this.focusCell(tw.c, tw.r);
    this.queueHint('h_target');
  }

  /** Clears every selection: the tile, the tower card and an armed card. */
  private deselect(): void {
    this.sel = null;
    this.selTower = null;
    this.armed = null;
    this.stayArmed = false;
    this.aim = null;
    this.sellArmed = false;
    this.towerCard.close();
    if (this.phase === 'play' && !this.isOver) this.dock.open();
    this.hideMarkers();
  }

  private hideMarkers(): void {
    this.markers.hideRing();
    this.markers.hideRing2();
    this.markers.hideTile();
    this.markers.cursor.visible = false;
    this.markers.showGhost(null, 0, 0, 0);
  }

  /** Draws the ghost, rings and highlights for the current selection and the mouse hover. */
  private updateMarkers(sim: Sim): void {
    const b = this.board!;
    const mk = this.markers;
    const hovering = this.mouse && !this.overUi && !this.drag?.moved;
    let ghost = false, ring = false, tile = false, ring2 = false;
    const cur = this.sel ?? (this.cursorOn ? this.cursor : null);
    mk.cursor.visible = !!cur && !this.isOver;
    if (cur) mk.cursor.position.set(b.X(cur.c), sim.map.buildable(cur.c, cur.r) ? GRASS_Y : PATH_Y, b.Z(cur.r));
    if (isPower(this.armed)) {
      const pt = hovering && this.hoverPt ? this.hoverPt : this.aim;
      const col = this.armed === 'frost' ? 0x7fd0ff : 0xff7a2a;
      if (pt) { mk.showRing(pt.x, pt.z, sim.powerRadius(this.armed), sim.powerReady(this.armed) ? col : 0x9a9a9a); ring = true; }
    } else if (this.armed) {
      const cell = hovering && this.hover ? this.hover : this.sel;
      if (cell) {
        const x = b.X(cell.c), z = b.Z(cell.r);
        if (sim.map.buildable(cell.c, cell.r) && !sim.towerAt(cell.c, cell.r)) {
          const ok = sim.gold >= sim.buildCost(this.armed);
          mk.showGhost(this.armed, 0, x, z);
          mk.tintGhost(ok);
          mk.showRing(x, z, sim.towerStats(this.armed, 0).range, ok ? 0x7dffa0 : 0xff6a5a);
          mk.showTile(x, z, GRASS_Y, ok ? 0x7dffa0 : 0xff6a5a);
          ghost = ring = tile = true;
        } else {
          // a tower answers a click with its card (blue); anything else is blocked (red)
          const tw = sim.towerAt(cell.c, cell.r);
          mk.showTile(x, z, sim.map.buildable(cell.c, cell.r) ? GRASS_Y : PATH_Y, tw ? 0x9fd8ff : 0xff5a4a);
          tile = true;
        }
      }
    } else if (this.selTower) {
      mk.showRing(this.selTower.x, this.selTower.z, sim.towerStats(this.selTower.kind, this.selTower.tier).range, 0x9fd8ff);
      ring = true;
    } else if (this.sel) {
      // tile first: a soft preview of the cheapest tower's reach
      mk.showRing(b.X(this.sel.c), b.Z(this.sel.r), sim.towerStats('ballista', 0).range, 0xffffff);
      ring = true;
    }
    // the mouse alone: the tile under it lights up, a tower shows its reach
    if (hovering && this.hover && !this.armed) {
      const h = this.hover;
      const tw = sim.towerAt(h.c, h.r);
      if (tw) {
        mk.showTile(tw.x, tw.z, GRASS_Y, 0x9fd8ff);
        tile = true;
        if (tw !== this.selTower) { mk.showRing2(tw.x, tw.z, sim.towerStats(tw.kind, tw.tier).range, 0x9fd8ff); ring2 = true; }
      } else if (sim.map.buildable(h.c, h.r)) {
        mk.showTile(b.X(h.c), b.Z(h.r), GRASS_Y, 0xffffff);
        tile = true;
      }
    }
    if (!ghost) mk.showGhost(null, 0, 0, 0);
    if (!ring) mk.hideRing();
    if (!tile) mk.hideTile();
    if (!ring2) mk.hideRing2();
    // the pointer: a hand over things that answer a click
    const canvas = this.game.canvas;
    const want = hovering && this.hover && (this.armed || sim.towerAt(this.hover.c, this.hover.r) || sim.map.buildable(this.hover.c, this.hover.r)) ? 'pointer' : '';
    if (canvas.style.cursor !== want && !this.overUi) canvas.style.cursor = want;
  }

  private cycleMode(): void {
    const tw = this.selTower, sim = this.sim;
    if (!tw || !sim) return;
    const mode = sim.cycleMode(tw);
    this.seenHint('h_target');
    this.sfx('arm', { volume: 0.45 });
    const s = this.screen(tw.x, weaponY(tw.kind, tw.tier) + 0.6, tw.z);
    pop(this, s.x, s.y, t('tmd_' + mode), '#9fd8ff', 22, true);
    this.tweens.add({ targets: this.towerCard.mode, scale: 1.08, duration: 80, yoyo: true });
  }

  /** Casts a power (aimed ones at x, z) with its sound and effects; the sim does the rest. */
  private castPower(id: PowerId, x = 0, z = 0): void {
    const sim = this.sim!;
    if (!sim.castPower(id, x, z)) {
      this.dock.shake(id);
      this.sfx('error', { volume: 0.4 });
      if (id === 'lightning' && sim.powerReady(id)) { const c = this.dock.card(id); if (c) pop(this, this.dock.x + c.box.x, this.dock.y - 96, t('noTarget'), '#ffc27a', 22, true); }
      return;
    }
    if (this.armed === id) { this.armed = null; this.aim = null; }
    const c = this.dock.card(id);
    if (c) this.tweens.add({ targets: c.box, scale: 1.12, duration: 90, yoyo: true });
    if (id === 'meteor') { this.seenHint('h_meteor'); this.seenHint('h_meteor_touch'); }
    this.seenHint('h_power:' + id);
  }

  private upgradeSelected(): void {
    const tw = this.selTower, sim = this.sim;
    if (!tw || !sim) return;
    const cost = sim.upgradeCost(tw);
    if (cost === null) return;
    if (sim.gold < cost) { this.noGold(); return; }
    sim.upgrade(tw);
    this.seenHint('h_upgrade');
    this.seenHint('h_upgrade_mouse');
    this.addTowerView(tw, true);
    this.markers.showRing(tw.x, tw.z, sim.towerStats(tw.kind, tw.tier).range, 0x9fd8ff);
    this.sfx('upgrade', { volume: 0.7 });
    const s = this.screen(tw.x, weaponY(tw.kind, tw.tier) + 0.6, tw.z);
    pop(this, s.x, s.y, t('upgraded', { n: tw.tier + 1 }), '#9dffb8', 26);
    this.fx.spark(tw.x, weaponY(tw.kind, tw.tier), tw.z, 0xfff3a0, 18, 3);
    this.fx.ring(tw.x, GRASS_Y + 0.05, tw.z, 1.1, 0x9dffb8, 0.5);
  }

  private sellSelected(): void {
    const tw = this.selTower, sim = this.sim;
    if (!tw || !sim) return;
    if (!this.sellArmed) { this.sellArmed = true; this.sfx('move', { volume: 0.5 }); return; }
    const g = sim.sell(tw);
    const v = this.towersV.get(tw.id);
    if (v) {
      this.towersV.delete(tw.id);
      this.tweens.add({ targets: v.root.scale, x: 0.01, y: 0.01, z: 0.01, duration: 260, ease: 'Back.easeIn', onComplete: () => this.world.scene.remove(v.root) });
    }
    this.fx.dustRing(tw.x, GRASS_Y, tw.z, 14);
    const s = this.screen(tw.x, 0.6, tw.z);
    pop(this, s.x, s.y, t('sold', { n: g }), '#ffd23f', 26);
    this.flyCoins(s.x, s.y, 4);
    this.sfx('sell', { volume: 0.7 });
    this.deselect();
  }

  private addTowerView(tw: Tower, animate: boolean): void {
    const old = this.towersV.get(tw.id);
    if (old) this.world.scene.remove(old.root);
    const v = buildTower(tw.kind, tw.tier, kitMat(this, this.board?.palette === 'autumn' ? 'autumn' : 'green'), !animate) as TowerVis;
    v.id = tw.id;
    v.kind = tw.kind;
    v.tier = tw.tier;
    v.buildT = animate ? 0 : 1;
    v.yaw = old?.yaw ?? tw.aim;
    v.root.position.set(tw.x, GRASS_Y, tw.z);
    this.world.scene.add(v.root);
    this.towersV.set(tw.id, v);
    if (animate) {
      // the parts drop in one after another, each landing with dust (driven by tick())
      v.parts.forEach((p) => { p.userData.y = p.position.y; p.userData.landed = false; p.visible = false; });
      this.sfx('build', { volume: 0.6 });
    }
  }

  /** Tower build animation: parts fall in turn and bounce into place. */
  private animateBuild(v: TowerVis, dt: number): void {
    if (v.buildT >= 1) return;
    const step = 0.11, fall = 0.28;
    const total = (v.parts.length - 1) * step + fall;
    v.buildT = Math.min(1, v.buildT + dt / total);
    const el = v.buildT * total;
    v.parts.forEach((p, i) => {
      const u = Phaser.Math.Clamp((el - i * step) / fall, 0, 1);
      p.visible = u > 0;
      p.position.y = p.userData.y + 2.5 * (1 - Phaser.Math.Easing.Bounce.Out(u));
      if (u >= 1 && !p.userData.landed) {
        p.userData.landed = true;
        const x = v.root.position.x, z = v.root.position.z;
        this.fx.dustRing(x, GRASS_Y + p.userData.y, z, i === 0 ? 18 : 8);
        this.sfx('hammer', { volume: 0.45 });
        // the base lands with a thunk: dust, a ring and a small nudge of the camera
        if (i === 0) {
          this.sfx('thud', { volume: 0.55 });
          this.shake3(0.07, 0.12);
          this.fx.ring(x, GRASS_Y + 0.04, z, 0.8, 0xf3ead9, 0.35);
          this.fx.puff(x, GRASS_Y + 0.1, z, 0xc9b79a, 6, { speed: 1.4, size: 0.1, up: 0.5, life: 0.5 });
        }
      }
    });
    if (v.buildT >= 1) {
      if (v.tier === 0) {
        const s = this.screen(v.root.position.x, weaponY(v.kind, 0) + 0.7, v.root.position.z);
        pop(this, s.x, s.y, t('built'), '#9dffb8', 24);
      }
      // standing: the masonry becomes one mesh
      const tw = this.sim?.towers.find((q) => q.id === v.id);
      if (tw) this.addTowerView(tw, false);
    }
  }

  private clearTowers(): void {
    for (const v of this.towersV.values()) this.world.scene.remove(v.root);
    this.towersV.clear();
  }

  // ------------------------------------------------------------------ waves

  private callWave(): void {
    const sim = this.sim;
    if (!sim || this.phase !== 'play' || this.isOver || !sim.canCallWave()) return;
    const early = sim.callWave();
    this.seenHint('h_start');
    if (early > 0) {
      this.seenHint('h_early');
      const b = this.waveBtn;
      pop(this, b.x, b.y - 70, t('earlyGold', { n: early }), '#ffd23f', 28);
      this.flyCoins(b.x, b.y - 40, 3);
      this.sfx('coins', { volume: 0.6 });
    }
  }

  private toggleSpeed(): void {
    if (this.phase !== 'play') return;
    this.speed = this.speed === 1 ? 2 : 1;
    this.seenHint('h_speed');
    this.speedChip.setText(this.speed + '×');
    this.speedChip.setTextColor(this.speed > 1 ? '#7dffa0' : '#ffffff');
    this.tweens.add({ targets: this.speedChip, scale: 1.12, duration: 90, yoyo: true });
    this.sfx('move', { volume: 0.5 });
  }

  private bannerBox: Phaser.GameObjects.Container | null = null;

  private banner(main: string, sub: string, color: string, kinds: { kind: EnemyKind; count: number }[] = [], y = 360, subColor = '#ffffff'): void {
    const { width } = this.scale;
    const main1 = y === 360;
    if (main1) this.bannerBox?.destroy();
    const box = this.add.container(width / 2, y).setScrollFactor(0).setDepth(9500);
    if (main1) { this.bannerBox = box; this.coverHint(true); }
    const n = Math.min(5, kinds.length);
    const h = n ? 196 : sub ? 128 : 96;
    // a slate board of the menu theme (theme.ts, painted ahead in callouts.ts)
    box.add(skinImage(this, 0, 0, 'board', 560, h).setAlpha(0.94));
    box.add(fitWidth(labelAt(this, 0, -h / 2 + 42, upper(main), bannerStyle(color)), 520));
    if (sub) box.add(fitWidth(labelAt(this, 0, -h / 2 + 88, sub, subStyle(subColor)), 520));
    kinds.slice(0, n).forEach((k, i) => {
      const x = (i - (n - 1) / 2) * 96;
      if (ENEMIES[k.kind].boss) box.add(this.add.circle(x, h / 2 - 46, 34, 0xc8343c, 0.85));
      box.add(this.add.image(x, h / 2 - 48, enemyThumb(k.kind)).setDisplaySize(70, 70));
      box.add(labelAt(this, x + 28, h / 2 - 20, '×' + k.count, COUNT));
    });
    box.setScale(0.4).setAlpha(0);
    this.tweens.add({ targets: box, scale: 1, alpha: 1, duration: 280, ease: 'Back.easeOut' });
    this.tweens.add({ targets: box, alpha: 0, y: y - 40, delay: 1600, duration: 400, onComplete: () => { box.destroy(); if (this.bannerBox === box) { this.bannerBox = null; this.coverHint(false); } } });
  }

  /** Hides the hint under a wave banner (both sit at the top of the field) and brings it back after. */
  private coverHint(on: boolean): void {
    if (on === this.hintCovered) return;
    this.hintCovered = on;
    if (this.draft) return;
    this.hint.setVisible(!on);
    if (!on && this.hintT > 0) {
      this.tweens.killTweensOf(this.hint);
      this.hint.setAlpha(0).setScale(0.9);
      this.tweens.add({ targets: this.hint, alpha: 1, scale: 1, duration: 260, ease: 'Back.easeOut' });
    }
  }

  // ------------------------------------------------------------------ events

  private onEvent(ev: SimEvent): void {
    const sim = this.sim!;
    switch (ev.type) {
      case 'waveStart': {
        const kinds = sim.waveKinds(ev.wave);
        const fresh = kinds.filter((k) => !this.seenKinds.has(k.kind));
        for (const k of kinds) this.seenKinds.add(k.kind);
        const last = ev.wave === sim.totalWaves;
        const boss = kinds.find((k) => ENEMIES[k.kind].boss);
        const sub = boss ? `${t('bossIncoming')} ${t('e_' + boss.kind)}`
          : fresh.length && ev.wave > 1 ? t('newFoe', { name: fresh.map((k) => t('e_' + k.kind)).join(', ') }) : last ? t('finalWave') : '';
        this.banner(last ? t('finalWave') : t('waveBanner', { n: ev.wave }), sub, last || boss ? '#ff9a7a' : '#ffffff', kinds, 360, boss ? '#ffb0a0' : '#ffffff');
        this.sfx('waveStart', { volume: 0.6 });
        this.hud.setCenter(t('waveOf', { n: ev.wave, m: sim.totalWaves }));
        this.tweens.add({ targets: this.hud.centerChip, scale: 1.2, duration: 120, yoyo: true });
        for (const k of fresh) {
          const def = ENEMIES[k.kind];
          if (def.boss) { this.queueHint(k.kind === 'mothership' ? 'h_mothership' : 'h_boss'); }
          else if (def.flying) this.queueHint('h_air');
          else if (k.kind === 'brute') this.queueHint('h_armor');
          else if (k.kind === 'runner') this.queueHint('h_runner');
        }
        if (boss) this.sfx('bossHorn', { volume: 0.6 });
        if (ev.wave === 1) this.queueHint(this.sys.game.device.input.touch ? 'h_meteor_touch' : 'h_meteor');
        if (ev.wave === 2) this.queueHint('h_speed');
        break;
      }
      case 'frost': {
        const { x, z, r } = ev;
        this.fx.ring(x, 0.18, z, r, 0x5ab8ff, 0.55);
        this.fx.ring(x, 0.2, z, r * 1.35, 0xbfe8ff, 0.8);
        this.fx.dustRing(x, 0.2, z, 26, 0xe6f7ff);
        this.fx.puff(x, 0.4, z, 0xbfe8ff, 16, { speed: 2.4, size: 0.13, up: 1.2, life: 0.9, grow: 1.6 });
        this.fx.spark(x, 0.5, z, 0xffffff, 30, 4.5);
        // the frozen ground glows for as long as the ice holds, and snow drifts down
        this.fx.ring(x, 0.17, z, r, 0x2f8cff, 3);
        for (let i = 0; i < 26; i++) {
          const a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * r;
          this.fx.puff(x + Math.cos(a) * d, 1.2 + Math.random() * 1.2, z + Math.sin(a) * d, 0xf2fbff, 1, { speed: 0.15, size: 0.07, up: -0.6, life: 1.6, grow: 0.2 });
        }
        const s = this.screen(x, 0.3, z);
        this.sfxAt('frost', s.x, { volume: 0.8 });
        this.sfxAt('shatter', s.x, { volume: 0.45 });
        this.glow(0x9fe0ff, 0.22, 320);
        this.shake3(0.12, 0.2);
        if (ev.hits > 0) pop(this, s.x, s.y - 50, t('frozenN', { n: ev.hits }), '#bfe8ff', 30);
        break;
      }
      case 'thaw': {
        const e = ev.e;
        const y = ENEMIES[e.kind].flying ? FLY_Y : PATH_Y + 0.4;
        this.fx.spark(e.x, y, e.z, 0xdff4ff, 10, 2.6);
        this.fx.puff(e.x, y, e.z, 0xbfe8ff, 3, { speed: 0.8, size: 0.08, life: 0.4 });
        if (this.time3 - this.lastHitSfx > 0.08) { this.lastHitSfx = this.time3; this.sfxAt('shatter', this.screen(e.x, y, e.z).x, { volume: 0.3 }); }
        break;
      }
      case 'lightning': {
        this.bolts.push({ pts: ev.pts, t: 0, max: 0.55, seed: Math.floor(Math.random() * 1e6) + 1 });
        for (const p of ev.pts.slice(1)) {
          this.fx.spark(p.x, p.y, p.z, 0xdfe8ff, 10, 3);
          this.fx.ring(p.x, Math.max(0.15, p.y - 0.4), p.z, 0.55, 0x9fb8ff, 0.3);
        }
        const p1 = ev.pts[1] ?? ev.pts[0];
        const s = this.screen(p1.x, p1.y, p1.z);
        this.sfxAt('zap', s.x, { volume: 0.8 });
        this.sfx('thunder', { volume: 0.6 });
        this.glow(0xcfe0ff, 0.28, 220);
        this.shake3(0.16, 0.25);
        if (ev.hits >= 3) pop(this, s.x, s.y - 50, t('meteorHits', { n: ev.hits }), '#dfe8ff', 30);
        break;
      }
      case 'allySpawn': {
        const a = ev.a;
        this.fx.ring(a.x, PATH_Y + 0.05, a.z, 0.8, 0xffd27a, 0.5);
        this.fx.spark(a.x, 0.6, a.z, 0xffe8a0, 12, 2.4);
        this.fx.puff(a.x, 0.3, a.z, 0xfff3d0, 6, { speed: 0.9, size: 0.1, life: 0.5 });
        if (this.time3 - this.lastHitSfx > 0.2) {
          this.lastHitSfx = this.time3;
          this.sfx('guards', { volume: 0.7 });
          this.sfx('portal', { volume: 0.4 });
          const k = this.board!.keepTop();
          const s = this.screen(k.x, k.y, k.z);
          pop(this, s.x, s.y - 50, t('guardsOut'), '#ffd27a', 28);
        }
        break;
      }
      case 'allyHit': {
        const e = ev.e;
        this.fx.spark(e.x, PATH_Y + 0.45, e.z, 0xfff3c0, 5, 2);
        if (this.time3 - this.lastHitSfx > 0.09) { this.lastHitSfx = this.time3; this.sfxAt('sword', this.screen(e.x, 0.4, e.z).x, { volume: 0.35 }); }
        break;
      }
      case 'allyGone': {
        const a = ev.a;
        this.fx.puff(a.x, 0.4, a.z, 0xfff3d0, 8, { speed: 0.9, size: 0.11, up: 1.2, life: 0.6 });
        this.fx.spark(a.x, 0.6, a.z, 0xffd27a, 8, 2);
        break;
      }
      case 'thorns': {
        const k = this.board!.keepTop();
        this.fx.ring(k.x, PATH_Y + 0.1, k.z, 2.4, 0x9fe36a, 0.6);
        this.fx.spark(k.x, 0.6, k.z, 0x9fe36a, 18, 4);
        const s = this.screen(k.x, k.y, k.z);
        pop(this, s.x + 60, s.y - 10, t('thornsHit'), '#bff58a', 24);
        break;
      }
      case 'blast': {
        this.fx.boom(ev.x, ev.z, ev.r * 0.8);
        if (this.time3 - this.lastHitSfx > 0.07) { this.lastHitSfx = this.time3; this.sfxAt('boom', this.screen(ev.x, 0.2, ev.z).x, { volume: 0.35 }); }
        break;
      }
      case 'crit': {
        const s = this.screen(ev.x, ev.fly ? FLY_Y + 0.4 : PATH_Y + 0.8, ev.z);
        pop(this, s.x, s.y, t('crit'), '#ff7a5a', 24);
        this.fx.spark(ev.x, ev.fly ? FLY_Y : PATH_Y + 0.4, ev.z, 0xff7a5a, 8, 3);
        break;
      }
      case 'goldShower': {
        const s = this.screen(ev.e.x, 0.6, ev.e.z);
        pop(this, s.x, s.y - 60, t('goldShower', { n: ev.gold }), '#ffd23f', 32);
        this.flyCoins(s.x, s.y, 14);
        this.fx.spark(ev.e.x, 0.8, ev.e.z, 0xffd23f, 30, 4);
        this.sfx('sell', { volume: 0.8 });
        break;
      }
      case 'interest':
        pop(this, this.goldChip.x + 90, this.goldChip.y + 44, t('interestGold', { n: ev.gold }), '#ffd23f', 24);
        this.sfx('coins', { volume: 0.5 });
        break;
      case 'regen': {
        const k = this.board!.keepTop();
        const s = this.screen(k.x, k.y, k.z);
        pop(this, s.x, s.y - 40, t('regenLife', { n: ev.lives }), '#9dffb8', 28);
        this.fx.ring(k.x, PATH_Y + 0.1, k.z, 1.6, 0x9dffb8, 0.6);
        break;
      }
      case 'draft':
        this.draftWait = 0;
        break;
      case 'meteorCast': {
        const s = this.screen(ev.m.x, 0, ev.m.z);
        this.sfxAt('meteorFall', s.x, { volume: 0.7 });
        this.fx.ring(ev.m.x, 0.16, ev.m.z, METEOR.radius, 0xffd23f, 0.3);
        break;
      }
      case 'meteorHit': {
        const { x, z } = ev.m;
        this.fx.boom(x, z, METEOR.radius, true);
        this.fx.ring(x, 0.18, z, METEOR.radius * 1.5, 0xff7a2a, 0.6);
        this.fx.dustRing(x, 0.15, z, 22, 0xd9c6a8);
        this.fx.puff(x, 0.4, z, 0x9a8f86, 12, { speed: 1.8, size: 0.12, up: 1.6, life: 1, grow: 2.2 });
        this.fx.spark(x, 0.4, z, 0xffb347, 26, 5);
        const s = this.screen(x, 0.3, z);
        this.sfxAt('bigBoom', s.x, { volume: 0.9 });
        this.shake3(0.38, 0.45);
        this.glow(0xffa040, 0.32, 260);
        if (ev.hits >= 3) pop(this, s.x, s.y - 50, t('meteorHits', { n: ev.hits }), '#ffc27a', 30);
        break;
      }
      case 'waveSpawned':
        if (ev.wave === 1) this.queueHint('h_early');
        break;
      case 'waveClear': {
        const k = this.screen(this.board!.keep.position.x, 1.6, this.board!.keep.position.z);
        if (sim.over !== 'win') {
          const wy = this.L.land ? 300 : 610;
          const box = fitWidth(labelAt(this, this.scale.width / 2, wy, upper(t('waveClear')), bannerStyle('#9dffb8', 44)), this.scale.width - 60).setScrollFactor(0).setDepth(9500);
          const sub = labelAt(this, this.scale.width / 2, wy + 56, upper(t('bonusGold', { n: ev.gold })), bannerStyle('#ffd23f', 30)).setScrollFactor(0).setDepth(9500).setAlpha(0);
          const bs = box.scale;
          box.setScale(bs * 0.3);
          this.tweens.add({ targets: box, scale: bs, duration: 300, ease: 'Back.easeOut' });
          this.tweens.add({ targets: sub, alpha: 1, duration: 300, delay: 150 });
          this.tweens.add({ targets: [box, sub], alpha: 0, delay: 1500, duration: 400, onComplete: () => { box.destroy(); sub.destroy(); } });
          this.sfx('waveClear', { volume: 0.6 });
        }
        this.flyCoins(k.x, k.y, 5);
        break;
      }
      case 'spawn': {
        const e = ev.e;
        if (ENEMIES[e.kind].boss) { this.shake3(0.25, 0.4); this.fx.ring(e.x, 0.2, e.z, 1.5, 0xc04cff, 0.6); this.time.delayedCall(1700, () => { if (e.alive && this.phase === 'play' && !this.isOver) this.bossIntro(e); }); }
        if (Math.random() < 0.5) this.fx.puff(e.x, 0.3, e.z, 0xc78cff, 3, { speed: 0.6, size: 0.1, life: 0.5 });
        break;
      }
      case 'fire': {
        const v = this.towersV.get(ev.tower.id);
        if (v) v.kick = 1;
        const tw = ev.tower;
        const y = weaponY(tw.kind, tw.tier) + 0.25;
        const s = this.screen(tw.x, y, tw.z);
        if (tw.kind === 'cannon') { this.fx.puff(tw.x + Math.sin(tw.aim) * 0.4, y, tw.z + Math.cos(tw.aim) * 0.4, 0xdddddd, 5, { speed: 0.8, size: 0.1, up: 0.6, life: 0.5 }); this.sfxAt('cannon', s.x, { volume: 0.45 }); }
        else if (tw.kind === 'catapult') this.sfxAt('catapult', s.x, { volume: 0.55 });
        else if (tw.kind === 'ballista') this.sfxAt('bolt', s.x, { volume: 0.4 });
        else { this.fx.spark(tw.x + Math.sin(tw.aim) * 0.35, y, tw.z + Math.cos(tw.aim) * 0.35, 0xffe08a, 2, 1.5); this.sfxAt('gun', s.x, { volume: 0.22 }); }
        // 'shot' rides along until it lands
        void ev.shot;
        break;
      }
      case 'hit': {
        this.enemiesV.hit(ev.e);
        const fly = ENEMIES[ev.e.kind].flying;
        const y = fly ? FLY_Y + 0.2 : PATH_Y + 0.45;
        if (ev.shot.ammo === 'arrow' || ev.shot.ammo === 'bullet') {
          this.fx.spark(ev.e.x, y, ev.e.z, fly ? 0xbfe8ff : 0xb6ff8a, ev.shot.ammo === 'arrow' ? 5 : 2, 2);
          if (ev.shot.ammo === 'arrow') this.sfxAt(fly ? 'clank' : 'thud', this.screen(ev.e.x, y, ev.e.z).x, { volume: 0.3 });
        }
        if (ENEMIES[ev.e.kind].boss && Math.random() < 0.25) this.shake3(0.06, 0.12);
        break;
      }
      case 'impact': {
        if (ev.r > 0) {
          this.fx.boom(ev.x, ev.z, ev.r, ev.shot.ammo === 'boulder');
          const s = this.screen(ev.x, 0.2, ev.z);
          this.sfxAt(ev.shot.ammo === 'boulder' ? 'rock' : 'boom', s.x, { volume: ev.shot.ammo === 'boulder' ? 0.55 : 0.4 });
          if (ev.shot.ammo === 'boulder') this.shake3(0.05, 0.12);
        } else this.fx.puff(ev.x, 0.2, ev.z, 0xbbaa88, 2, { speed: 0.5, size: 0.06, life: 0.3 });
        break;
      }
      case 'kill': {
        const e = ev.e;
        const def = ENEMIES[e.kind];
        this.enemiesV.kill(e);
        const y = def.flying ? FLY_Y : PATH_Y + 0.4;
        const s = this.screen(e.x, y, e.z);
        if (!def.flying) {
          this.fx.puff(e.x, 0.35, e.z, e.kind === 'brute' ? 0x9aa6b8 : 0x9fd27a, def.boss ? 14 : 8, { speed: def.boss ? 2.2 : 1, size: def.boss ? 0.15 : 0.12, up: 1, life: 0.6 });
          if (def.boss) { this.fx.dustRing(e.x, 0.15, e.z, 20); this.fx.puff(e.x, 0.4, e.z, 0xbfb6a6, 12, { speed: 1.4, size: 0.16, up: 1.4, life: 0.9, grow: 2 }); }
          this.sfxAt(def.boss ? 'bigBoom' : 'splat', s.x, { volume: def.boss ? 0.9 : 0.35 });
        } else this.fx.spark(e.x, FLY_Y, e.z, 0xffd27a, 10, 3);
        if (def.boss) {
          this.shake3(0.45, 0.6);
          this.banner(t('bossDown'), '', '#ffd23f', [], 800);
          this.fx.ring(e.x, 0.2, e.z, 2.4, 0xffd23f, 0.7);
        }
        pop(this, s.x, s.y - 20, '+' + ev.gold, '#ffd23f', def.boss ? 34 : 22);
        this.flyCoins(s.x, s.y, def.boss ? 8 : 1);
        break;
      }
      case 'leak': {
        this.enemiesV.drop(ev.e);
        const k = this.board!.keepTop();
        const s = this.screen(k.x, k.y, k.z);
        pop(this, s.x, s.y - 30, '-' + ev.lives, '#ff5a5a', ev.lives > 1 ? 40 : 30);
        this.board!.hurtT = 0.6;
        this.fx.spark(k.x, k.y, k.z, 0xff5ab0, 14, 3);
        this.fx.ring(k.x, PATH_Y + 0.1, k.z, 1.4, 0xff4a6a, 0.5);
        this.shake3(ev.lives >= 5 ? 0.5 : 0.18, ev.lives >= 5 ? 0.6 : 0.25);
        this.glow(0xff2840, ev.lives >= 5 ? 0.3 : 0.18, 220);
        // red at the screen's edges and the hearts shudder
        this.tweens.killTweensOf(this.vignette);
        this.vignette.setAlpha(ev.lives >= 5 ? 1 : 0.75);
        this.tweens.add({ targets: this.vignette, alpha: 0, duration: ev.lives >= 5 ? 1100 : 650, ease: 'Quad.easeIn' });
        const lc = this.hud.livesChip;
        this.tweens.add({ targets: lc, x: { from: lc.x - 8, to: lc.x }, duration: 300, ease: 'Elastic.easeOut', easeParams: [1.5, 0.3] });
        this.sfx('hurt', { volume: 0.7 });
        if (!this.lowWarned && sim.lives > 0 && sim.lives / sim.maxLives < 0.35) { this.lowWarned = true; this.showHint('h_lowlives'); }
        break;
      }
      case 'drop': {
        this.fx.ring(ev.e.x, FLY_Y, ev.e.z, 0.8, 0xc04cff, 0.4);
        this.fx.spark(ev.e.x, FLY_Y, ev.e.z, 0xe0a0ff, 8, 2);
        this.sfx('drop', { volume: 0.4 });
        break;
      }
      case 'win': this.mapWon(); break;
      case 'lose': this.mapLost(); break;
    }
  }

  private flyCoins(x: number, y: number, n: number): void {
    const target = this.goldChip;
    for (let i = 0; i < n; i++) {
      const c = this.add.image(x + (Math.random() - 0.5) * 30, y + (Math.random() - 0.5) * 20, 'ck-coin').setDisplaySize(30, 30).setScrollFactor(0).setDepth(9050);
      this.tweens.add({
        targets: c, x: target.x + 24, y: target.y, duration: 520 + i * 60, delay: i * 50, ease: 'Cubic.easeIn',
        onComplete: () => {
          c.destroy();
          if (i === 0) {
            this.sfx('coin', { volume: 0.35 });
            this.tweens.add({ targets: target, scale: 1.1, duration: 70, yoyo: true });
          }
        },
      });
    }
  }

  // ------------------------------------------------------------------ power cards

  /** Opens the card draft: the game waits until a card is taken. */
  private openDraft(forced?: CardId[]): void {
    const sim = this.sim;
    if (!sim || this.draft) return;
    const offer = forced ?? rollDraft(sim);
    this.thumbs.flush();
    if (!offer.length) { sim.drafts = Math.max(0, sim.drafts - 1); return; }
    this.deselect();
    this.cardList?.close();
    this.holdOverlay(true);
    this.tray.setVisible(true);
    // the bottom of the screen is the draft's: the dock and the wave button step aside
    this.dock.close();
    this.waveBtn.setVisible(false);
    this.speedChip.setVisible(false);
    this.hint.setVisible(false);
    this.keyHint?.close();
    this.draft = new DraftScreen(this, {
      sim, wave: Math.max(1, sim.wave), offer, rerolls: sim.talents.rerolls, input: this.inputKind(),
      roll: () => rollDraft(sim),
      onPick: (id, face) => this.cardPicked(id, face),
      sfx: (k, v) => this.sfx(k, { volume: v ?? 0.5, exact: true }),
    });
  }

  /** The draft is over: the card flies into the tray and takes effect. */
  private cardPicked(id: CardId, face: CardFace): void {
    const sim = this.sim!;
    const draft = this.draft;
    const lives = sim.lives, gold = sim.gold;
    sim.pickCard(id);
    this.tray.hide(id, true);
    const to = this.tray.slotPos(sim, id);
    // the face leaves the draft and flies to its slot, shrinking
    const p = face.getWorldTransformMatrix();
    face.parentContainer?.remove(face);
    face.setPosition(p.tx, p.ty).setScrollFactor(0, 0, true).setDepth(9750);
    this.add.existing(face);
    draft?.close();
    // the card list waits until the card has landed in its slot (it would open over a flying card)
    this.cardFlying = true;
    this.tweens.add({
      targets: face, x: to.x, y: to.y, scale: 0.14, angle: 360, duration: 560, ease: 'Cubic.easeIn',
      onComplete: () => {
        this.cardFlying = false;
        face.destroy();
        this.tray.hide(id, false);
        this.tray.sync(sim);
        this.tray.pop(id);
        this.sfx('cardPlace', { volume: 0.6 });
      },
    });
    this.draft = null;
    this.holdOverlay(false);
    this.hint.setVisible(!this.hintCovered);
    this.queueHint('h_draft');
    if (this.phase === 'play' && !this.isOver) {
      this.dock.open();
      this.waveBtn.setVisible(true);
      this.speedChip.setVisible(true);
    }
    // what the card did, right away
    const col = RARITY_COLOR[CARD[id].rarity];
    const colN = Phaser.Display.Color.HexStringToColor(col.text).color;
    for (const tid of glowTowers(sim, id)) {
      const tw = sim.towers.find((q) => q.id === tid);
      if (!tw) continue;
      const y = weaponY(tw.kind, tw.tier);
      this.time.delayedCall(450, () => {
        this.fx.ring(tw.x, GRASS_Y + 0.05, tw.z, 0.9, colN, 0.7);
        this.fx.spark(tw.x, y + 0.3, tw.z, colN, 14, 2.4);
        this.fx.puff(tw.x, y, tw.z, colN, 6, { speed: 0.6, size: 0.1, up: 1.6, life: 0.8 });
      });
    }
    if (sim.lives > lives) {
      const k = this.board!.keepTop();
      this.fx.ring(k.x, PATH_Y + 0.1, k.z, 2.2, 0x9dffb8, 0.8);
      const s = this.screen(k.x, k.y, k.z);
      pop(this, s.x, s.y - 30, '+' + (sim.lives - lives), '#9dffb8', 34);
      this.tweens.add({ targets: this.hud.livesChip, scale: 1.2, duration: 120, yoyo: true });
    }
    if (sim.gold > gold) {
      pop(this, this.goldChip.x + 80, this.goldChip.y + 44, '+' + (sim.gold - gold), '#ffd23f', 28);
      this.flyCoins(this.scale.width / 2, this.L.land ? 356 : 640, 8);
      this.sfx('coins', { volume: 0.6 });
    }
    if (sim.drafts === 0) this.glow(col.glow, 0.16, 300);
  }

  /** All owned cards with their texts (a tap on the tray, or C). */
  private openCardList(): void {
    const sim = this.sim;
    if (!sim || this.cardList || this.draft || this.cardFlying || this.phase !== 'play' || !sim.cardOrder.length) return;
    this.holdOverlay(true);
    this.sfx('cardSlide', { volume: 0.5 });
    this.tray.hideTip();
    this.cardList = new CardList(this, sim, () => { this.cardList = null; this.holdOverlay(false); });
  }

  /** Lightning: jagged glowing lines between the struck enemies, redrawn as the camera moves. */
  private drawBolts(dt: number): void {
    const g = this.boltG.clear();
    for (let i = this.bolts.length - 1; i >= 0; i--) {
      const b = this.bolts[i];
      b.t += dt;
      if (b.t >= b.max) { this.bolts.splice(i, 1); continue; }
      // full strength for most of its life, then a quick fade
      const a = Math.min(1, (1 - b.t / b.max) / 0.4);
      const flick = 0.75 + 0.25 * Math.sin(b.t * 60 + b.seed);
      const pts = b.pts.map((p) => this.screen(p.x, p.y, p.z));
      // the same jag for a whole frame, a new one every few frames
      let seed = b.seed + Math.floor(b.t * 24) * 7;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed / 2147483647) - 0.5; };
      const path: { x: number; y: number }[] = [];
      for (let k = 0; k < pts.length - 1; k++) {
        const p0 = pts[k], p1 = pts[k + 1];
        const n = 6;
        for (let j = 0; j < n; j++) {
          const u = j / n;
          const off = j === 0 ? 0 : rnd() * 26;
          path.push({ x: p0.x + (p1.x - p0.x) * u + off, y: p0.y + (p1.y - p0.y) * u + rnd() * 18 });
        }
      }
      path.push(pts[pts.length - 1]);
      const stroke = (w: number, c: number, al: number) => {
        g.lineStyle(w, c, al * a * flick);
        g.beginPath();
        path.forEach((q, j) => (j ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)));
        g.strokePath();
      };
      // a dark violet halo keeps the bolt readable on snow, an electric blue body, a white core
      stroke(26, 0x1a1050, 0.45);
      stroke(14, 0x4466ff, 1);
      stroke(6, 0xfff3a0, 1);
      for (const q of pts.slice(1)) {
        g.fillStyle(0x4466ff, 0.55 * a).fillCircle(q.x, q.y, 26 * a + 6);
        g.fillStyle(0xfff3a0, 0.95 * a).fillCircle(q.x, q.y, 11 * a + 4);
      }
    }
  }

  // ------------------------------------------------------------------ the end of a map

  private mapWon(): void {
    const sim = this.sim!;
    this.phase = 'clear';
    this.hintQueue = [];
    this.hintT = 0;
    this.tweens.killTweensOf(this.hint);
    this.hint.setAlpha(0);
    this.deselect();
    this.setPlayUi(false);
    this.goldChip.setVisible(false);
    const stars = sim.stars();
    const bonus = sim.clearBonus();
    this.runBase += sim.score + bonus;
    this.setScore(this.runBase);
    this.mapsCleared++;
    const prog = this.progress();
    const newStars = Math.max(0, stars - (prog.stars[this.mapIx] ?? 0));
    prog.stars[this.mapIx] = Math.max(prog.stars[this.mapIx] ?? 0, stars);
    storage.set(PROGRESS_KEY, prog);
    // Crystal Shards for the talent board
    const firstShards = this.meta.earned === 0;
    const shards = shardsFor(this.mapIx, stars, this.tune === 'easy', newStars, owns(this.meta, 'hunter'));
    this.meta.shards += shards;
    this.meta.earned += shards;
    saveMeta(this.meta);
    playMusic(this, false);
    this.sfx('fanfare', { volume: 0.8 });
    // the camera moves to the keep, which shows above the card
    const k = this.board!.keep.position;
    this.lookAt(k.x, k.z, 2.6);
    this.cam.tzoom = 1.3;
    for (let i = 0; i < 4; i++) this.time.delayedCall(i * 260, () => this.fx.spark(k.x + (Math.random() - 0.5), 2 + Math.random(), k.z + (Math.random() - 0.5), [0xffd23f, 0x9dffb8, 0xc04cff, 0xffffff][i], 24, 4));

    const { width } = this.scale;
    const last = this.mapIx >= MAPS.length - 1;
    const add = <O extends Phaser.GameObjects.GameObject>(o: O): O => { this.clearUi.push(o); return o; };
    // portrait: under the keep; landscape: on the right, a little smaller, the keep on the left
    const land = this.L.land;
    if (land) { this.cam.tx = k.x; this.cam.tz = k.z + 2.4; }
    const CK = land ? 0.84 : 1;
    const box = add(this.add.container(land ? width - 330 : width / 2, land ? this.scale.height / 2 + 16 : 700).setScrollFactor(0).setDepth(9600));
    // the menu theme's board and labels (screens.ts), painted under the Ayvago intro
    box.add(skinImage(this, 0, last ? -40 : 0, 'board', SCR.CLEAR_CARD.w, SCR.CLEAR_CARD.h[last ? 1 : 0]));
    // one line, shrunk to fit the card (the Turkish "all maps cleared" is long)
    const head = themeLabel(this, 0, -296, last ? t('allClear') : t('mapClear'), SCR.CLEAR_TITLE);
    if (head.width > 570) head.setScale(570 / head.width);
    box.add(head);
    box.add(themeLabel(this, 0, -238, upper(t('m_' + sim.map.def.id)), SCR.CLEAR_MAP));
    const sg = this.add.graphics();
    box.add(sg);
    for (let i = 0; i < 3; i++) {
      drawStar(sg, (i - 1) * 110, -142, 44, false);
      if (i < stars) {
        const st = this.add.graphics();
        drawStar(st, 0, 0, 44, true);
        st.setPosition((i - 1) * 110, -142).setScale(0);
        box.add(st);
        this.tweens.add({ targets: st, scale: 1, duration: 360, delay: 400 + i * 300, ease: 'Back.easeOut', onStart: () => this.sfx('star', { volume: 0.6 }) });
      }
    }
    // lives and kills on one line, centred together
    const lives = new FmtLine(this, 0, -50, SCR.LINE, 0).set('livesLeft', { n: sim.lives });
    const kills = new FmtLine(this, 0, -50, SCR.LINE, 0).set('killsN', { n: sim.kills });
    const lw = lives.textWidth + 34 + kills.textWidth;
    lives.setX(-lw / 2);
    kills.setX(-lw / 2 + lives.textWidth + 34);
    box.add([lives, kills]);
    box.add(new FmtLine(this, 0, -4, SCR.BONUS).set('bonusPts', { n: bonus }));
    // the shards: a crystal and a number that counts up
    const sh = this.add.container(0, 56);
    const shText = new FmtLine(this, 0, 0, SCR.EARNED, 0).set('shardsEarned', { n: shards });
    const gem = this.add.image(0, 0, shardIcon()).setDisplaySize(54, 54);
    const w0 = gem.displayWidth + 10 + shText.textWidth;
    gem.x = -w0 / 2 + gem.displayWidth / 2;
    shText.setX(gem.x + gem.displayWidth / 2 + 10).set('shardsEarned', { n: 0 });
    sh.add([gem, shText]);
    box.add(sh);
    const count = { v: 0 };
    this.tweens.add({
      targets: count, v: shards, duration: 700, delay: 1500, ease: 'Quad.easeOut',
      onUpdate: () => shText.set('shardsEarned', { n: Math.round(count.v) }),
      onStart: () => this.sfx('shards', { volume: 0.6 }),
      onComplete: () => { this.tweens.add({ targets: gem, scale: gem.scale * 1.4, duration: 140, yoyo: true }); this.sfx('star', { volume: 0.5 }); },
    });
    if (firstShards) {
      const hint = new Para(this, 0, 0, t('talentHintFirst'), SCR.TALENT_HINT, SCR.HINT_W, 0.5);
      hint.setY(104 - hint.textHeight / 2);
      box.add(hint);
      this.tweens.add({ targets: hint, alpha: 0.55, duration: 600, yoyo: true, repeat: -1 });
    }
    const next = new SkinButton(this, 0, last ? 196 : 186, last ? t('finish') : t('nextMap'), () => last ? this.finishRun() : this.toNextMap(),
      { width: SCR.NEXT_BTN.w, height: SCR.NEXT_BTN.h, size: SCR.BTN.next, color: EMERALD, baked: true });
    // clear of the crystals set in the button's ends
    next.fitLabel(SCR.NEXT_BTN.w - 104);
    next.setData('primary', true);
    box.add(next);
    this.clearUi.push(next);
    if (!last) box.add(new SkinButton(this, 0, 284, t('finish'), () => this.finishRun(), { width: SCR.FINISH_BTN.w, height: SCR.FINISH_BTN.h, size: SCR.BTN.finish, color: STONE, baked: true }));
    box.setScale(0.6 * CK).setAlpha(0);
    this.tweens.add({ targets: box, scale: CK, alpha: 1, duration: 360, delay: 500, ease: 'Back.easeOut' });
  }

  /** Between maps: back to the map select (talents and loadout), the next map picked. */
  private toNextMap(): void {
    for (const o of this.clearUi) o.destroy();
    this.clearUi = [];
    this.focus = this.mapIx + 1;
    this.deselect();
    this.clearTowers();
    this.sim = null;
    this.showSelect();
  }

  private finishRun(): void {
    if (this.isOver) return;
    // a win only once the last map is cleared; FINISH after an earlier map banks the run's score
    const last = this.mapIx >= MAPS.length - 1;
    this.endGame({ win: last, banked: !last, title: t('victory'), delay: 200 });
  }

  private mapLost(): void {
    this.deselect();
    const k = this.board!.keep.position;
    this.fx.boom(k.x, k.z, 1.8, true);
    this.shake3(0.6, 0.8);
    this.sfx('lose', { volume: 0.8 });
    playMusic(this, false);
    this.lookAt(k.x, k.z, 2.6);
    this.cam.tzoom = 1.3;
    this.endGame({ win: false, title: t('keepFallen'), delay: 1400 });
  }

  /** Rewarded continue (core ads): half the lives back and the enemies near the keep cleared. */
  revive(): void {
    const sim = this.sim;
    if (!sim || this.phase !== 'play') return;
    const gone = sim.revive(Math.ceil(sim.maxLives / 2));
    for (const e of gone) {
      this.enemiesV.drop(e);
      this.fx.puff(e.x, 0.4, e.z, 0xc78cff, 6, { speed: 1, size: 0.12 });
    }
    sim.compact();
    this.lowWarned = false;
    this.cam.tzoom = 1;
    playMusic(this, 'stage1');
    const k = this.board!.keepTop();
    this.fx.ring(k.x, PATH_Y + 0.1, k.z, 3, 0x9dffb8, 0.8);
    this.hud.setLives(sim.lives, sim.maxLives);
    const s = this.screen(k.x, k.y, k.z);
    pop(this, s.x, s.y - 40, t('revived'), '#9dffb8', 30);
  }

  // ------------------------------------------------------------------ boss intro and the vignette

  /** A boss arrives: a ribbon with its portrait and name, and the camera looks at it for a moment. */
  private bossIntro(e: Enemy): void {
    const { width } = this.scale;
    const y = this.L.land ? 330 : 560;
    const box = this.add.container(-width, y).setScrollFactor(0).setDepth(9550);
    const band = this.add.graphics();
    band.fillStyle(0x000000, 0.35).fillRect(-width / 2 - 40, -76 + 8, width + 80, 152);
    band.fillStyle(0x8a1f2a, 0.92).fillRect(-width / 2 - 40, -76, width + 80, 152);
    band.fillStyle(0xffffff, 0.08).fillRect(-width / 2 - 40, -76, width + 80, 60);
    band.lineStyle(4, 0xffb0a0, 0.9).lineBetween(-width / 2 - 40, -76, width / 2 + 40, -76).lineBetween(-width / 2 - 40, 76, width / 2 + 40, 76);
    const disc = this.add.circle(-width / 2 + 130, 0, 70, 0x2a0a10, 0.9).setStrokeStyle(4, 0xffb0a0);
    const img = this.add.image(-width / 2 + 130, 0, enemyThumb(e.kind)).setDisplaySize(132, 132);
    const tag = labelAt(this, -width / 2 + 236, -32, upper(t('bossTag')), BOSS_TAG, 0);
    const name = labelAt(this, -width / 2 + 236, 22, upper(t('e_' + e.kind)), BOSS_NAME, 0);
    if (name.width > width - 270) name.setScale((width - 270) / name.width);
    box.add([band, disc, img, tag, name]);
    this.tweens.add({ targets: box, x: width / 2, duration: 380, ease: 'Back.easeOut' });
    this.tweens.add({ targets: img, scale: { from: img.scale * 1.25, to: img.scale }, duration: 500, delay: 250, ease: 'Bounce.easeOut' });
    this.tweens.add({ targets: box, x: width * 2, delay: 2000, duration: 360, ease: 'Back.easeIn', onComplete: () => box.destroy() });
    // the camera swings to the spawn and back (a drag by the player cancels the return)
    if (!this.bossCam) {
      this.bossCam = { t: 1.8, back: { tx: this.cam.tx, tz: this.cam.tz, tzoom: this.cam.tzoom } };
      this.lookAt(e.x, e.z, 2);
      this.cam.tzoom = Math.max(this.cam.tzoom, 1.15);
    }
  }

  /** A soft full-screen glow (the meteor's blast), much gentler than a camera flash. */
  private glow(color: number, alpha: number, ms: number): void {
    const r = this.add.rectangle(0, 0, this.scale.width, this.scale.height, color, alpha).setOrigin(0).setScrollFactor(0).setDepth(8980);
    this.tweens.add({ targets: r, alpha: 0, duration: ms, ease: 'Quad.easeOut', onComplete: () => r.destroy() });
  }

  /** Red edges for the keep's hits: four bands that fade towards the middle (vertex alpha). */
  private redEdges(): Phaser.GameObjects.Graphics {
    const { width: w, height: h } = this.scale;
    const g = this.add.graphics().setScrollFactor(0).setDepth(8990).setAlpha(0);
    const c = 0xff1e32, a = 0.7, d = 150;
    g.fillGradientStyle(c, c, c, c, a, a, 0, 0).fillRect(0, 0, w, d);
    g.fillGradientStyle(c, c, c, c, 0, 0, a, a).fillRect(0, h - d, w, d);
    g.fillGradientStyle(c, c, c, c, a, 0, a, 0).fillRect(0, 0, d, h);
    g.fillGradientStyle(c, c, c, c, 0, a, 0, a).fillRect(w - d, 0, d, h);
    return g;
  }

  // ------------------------------------------------------------------ hints

  private showHint(key: string): void {
    if (seenHints.has(key) || this.hintQueue.includes(key)) return;
    if (this.hintT > 0) { this.hintQueue.unshift(key); return; }
    this.displayHint(key);
  }

  private queueHint(key: string): void {
    if (seenHints.has(key) || this.hintQueue.includes(key)) return;
    if (this.hintT <= 0 && this.hint.alpha < 0.05) this.displayHint(key);
    else this.hintQueue.push(key);
  }

  /** Marks a hint as learnt without showing it (the player already did it). */
  private seenHint(key: string): void {
    seenHints.add(key);
    this.hintQueue = this.hintQueue.filter((k) => k !== key);
  }

  private displayHint(key: string): void {
    seenHints.add(key);
    const pw = key.startsWith('h_power:') ? key.slice(8) as PowerId : null;
    this.hint.setText(pw ? `${t('p_' + pw)} · ${t('h_power', { key: POWERS[pw].key })}` : t(key)).setAlpha(0).setScale(0.9);
    this.tweens.add({ targets: this.hint, alpha: 1, scale: 1, duration: 260, ease: 'Back.easeOut' });
    this.hintT = 4.6;
  }

  // ------------------------------------------------------------------ frame

  updateGame(_time: number, delta: number): void {
    this.tick(delta / 1000);
  }

  private tick(dt: number): void {
    this.time3 += dt;
    // all at once, a few frames in (the scene's first frames compile the world's shaders); every
    // restart then builds the same GPU state (scripts/three-memory.mjs)
    this.frameN++;
    if (!this.thumbs.done && this.frameN > 3) {
      this.thumbs.flush();
      this.dock.syncIcons();
      // map cards pick up their pictures as they come
      for (const o of this.selectUi) {
        const img = o.getData?.('img') as Phaser.GameObjects.Image | undefined;
        const key = img?.getData('thumb') as string | undefined;
        if (img && key && img.texture.key !== key && this.textures.exists(key)) img.setTexture(key).clearTint().setDisplaySize(186, 186);
      }
      // the loadout's power pictures come last: redraw the select screen once they are there
      if (this.thumbs.done && this.phase === 'select' && this.loadoutUi && !this.talentBoard) this.showSelect();
    }
    const sim = this.sim;
    // the game waits while a card draft or the card list is open
    const halted = !!(this.draft || this.cardList || (sim && sim.drafts > 0));
    if (this.phase === 'play' && sim && !sim.over && !halted) {
      let left = dt * this.speed;
      while (left > 1e-6) {
        const h = Math.min(1 / 30, left);
        this.bot?.update(h);
        sim.step(h);
        for (const ev of sim.events) this.onEvent(ev);
        sim.events.length = 0;
        if (sim.over || sim.drafts > 0) break;
        left -= h;
      }
      sim.compact();
      if (this.bot) this.testSync();
    }
    // a draft is due: open it a moment after the wave-clear banner
    if (this.phase === 'play' && sim && !sim.over && !this.isOver && sim.drafts > 0 && !this.draft) {
      this.draftWait += dt;
      if (this.draftWait > 0.7) { this.draftWait = 0; this.openDraft(); }
    }
    const simDt = this.phase === 'play' && !halted ? dt * this.speed : this.phase === 'play' ? 0 : dt;
    // towers
    if (sim) {
      for (const tw of sim.towers) {
        const v = this.towersV.get(tw.id);
        if (v) { this.animateBuild(v, dt); animateTower(v, tw.kind, tw.target ? tw.aim : v.yaw + simDt * 0.3, simDt); }
      }
    }
    this.enemiesV.update(simDt, this.time3, this.phase === 'play' && sim ? sim.enemies : [], this.phase === 'play' && sim ? sim.allies : []);
    this.fx.update(simDt, this.phase === 'play' && sim ? sim.shots : [], this.phase === 'play' && sim ? sim.meteors : []);
    this.board?.update(dt, this.time3, sim ? sim.lives / sim.maxLives : 1);
    this.markers.update(this.time3, dt);
    if (this.phase !== 'play' && this.modalRelease) this.syncModal();
    this.updateCamera(dt);
    // hints
    if (this.hintT > 0) {
      if (!this.hintCovered) this.hintT -= dt;
      if (this.hintT <= 0) this.tweens.add({ targets: this.hint, alpha: 0, duration: 350 });
    } else if (this.hintQueue.length && this.hint.alpha < 0.05) this.displayHint(this.hintQueue.shift()!);
    if (this.phase === 'play' && sim) this.updateHud(sim);
    this.drawBolts(dt);
    if (sim) this.tray.update(dt, sim);
  }

  private updateHud(sim: Sim): void {
    this.setScore(this.runBase + sim.score);
    if (sim.gold !== this.lastGold) { this.goldChip.setText(String(sim.gold)); this.lastGold = sim.gold; this.tray.place(this.goldChip.right); }
    this.tray.sync(sim);
    this.hud.setLives(sim.lives, sim.maxLives);
    // wave button
    const b = this.waveBtn;
    if (sim.wave === 0) {
      b.pill.setLabels(t('startWave', { n: 1 })).setEnabled(true).setColor(0x2f9e56);
      b.setKinds(sim.waveKinds(1));
      b.setScale(1 + Math.sin(this.time3 * 5) * 0.025);
    } else if (sim.wave < sim.totalWaves) {
      b.setScale(1);
      b.setKinds(sim.waveKinds(sim.wave + 1));
      if (sim.countdown > 0) b.pill.setLabels(`${t('callEarly')} · ${t('inSec', { n: Math.ceil(sim.countdown) })}`, t('earlyGold', { n: sim.earlyBonus() })).setEnabled(true).setColor(0x2f7fbf);
      else b.pill.setLabels(t('nextWave')).setEnabled(false);
    } else {
      b.setScale(1);
      b.setKinds([]);
      b.pill.setLabels(t('wavesDone')).setEnabled(false);
    }
    // panels follow the gold
    if (this.selTower && !sim.towers.includes(this.selTower)) this.deselect();
    if (this.selTower) this.towerCard.refresh(this.selTower, sim, this.sellArmed);
    const powers: Partial<Record<PowerId, PowerState>> = {};
    for (const id of sim.powers) powers[id] = { cd: sim.cd[id], max: sim.cooldown(id), ready: sim.powerReady(id) };
    if (this.dock.visible) {
      const costs = Object.fromEntries(TOWER_KINDS.map((k) => [k, sim.buildCost(k)])) as Record<TowerKind, number>;
      this.dock.refresh({ gold: sim.gold, costs, armed: this.armed, waiting: !!this.sel && !this.armed && !this.selTower, powers, time: this.time3 });
    }
    for (const id of sim.powers) {
      const ready = sim.powerReady(id);
      // a power charged: its card flashes once
      if (ready && this.powerWasReady[id] === false) {
        const c = this.dock.card(id);
        if (c && this.dock.visible) {
          this.tweens.add({ targets: c.box, scale: 1.12, duration: 140, yoyo: true, ease: 'Quad.easeOut' });
          if (sim.wave > 1) pop(this, this.dock.x + c.box.x, this.dock.y - 96, t('powerReady', { name: t('p_' + id) }), '#ffc27a', 22);
        }
      }
      this.powerWasReady[id] = ready;
    }
    this.updateMarkers(sim);
    this.syncModal();
    // health bars (sized with the camera's zoom) and the boss bar
    const g = this.bars.clear();
    const c = this.cam;
    const a = this.screen(c.x - 0.5, 0, c.z), bpt = this.screen(c.x + 0.5, 0, c.z);
    const unit = Math.max(40, Math.abs(bpt.x - a.x));
    let boss: Enemy | null = null;
    for (const e of sim.enemies) {
      if (!e.alive) continue;
      const def = ENEMIES[e.kind];
      if (def.boss && (!boss || e.hp / e.maxHp < boss.hp / boss.maxHp)) boss = e;
      if (e.hp >= e.maxHp && !def.boss) continue;
      const s = this.screen(e.x, this.enemiesV.headY(e.kind), e.z);
      const w = Math.round(unit * (def.boss ? 0.95 : 0.5)), h = Math.max(5, Math.round(unit * (def.boss ? 0.11 : 0.072)));
      const k = Math.max(0, e.hp / e.maxHp);
      g.fillStyle(0x000000, 0.6).fillRoundedRect(s.x - w / 2 - 2, s.y - h / 2 - 2, w + 4, h + 4, 3);
      g.fillStyle(k > 0.5 ? 0x5dff7a : k > 0.25 ? 0xffd23f : 0xff5a4a, 1).fillRect(s.x - w / 2, s.y - h / 2, w * k, h);
    }
    // the guards' time left: a thin gold bar over each
    for (const a of sim.allies) {
      if (!a.alive) continue;
      const s = this.screen(a.x, PATH_Y + 0.72 * 1.25 + 0.12, a.z);
      const w = Math.round(unit * 0.42), h = Math.max(4, Math.round(unit * 0.06));
      g.fillStyle(0x000000, 0.55).fillRoundedRect(s.x - w / 2 - 2, s.y - h / 2 - 2, w + 4, h + 4, 3);
      g.fillStyle(0xffd27a, 1).fillRect(s.x - w / 2, s.y - h / 2, w * Math.max(0, a.life / a.max), h);
    }
    if (boss) {
      if (!this.bossOn) {
        this.bossOn = true;
        this.bossChip.setText(t('e_' + boss.kind)).setVisible(true);
        playMusic(this, 'boss');
      }
      const bg = this.bossBar.clear();
      const k = Math.max(0, boss.hp / boss.maxHp);
      bg.fillStyle(0x000000, 0.5).fillRoundedRect(-75, -8, 150, 16, 6);
      bg.fillStyle(0xff5a4a, 1).fillRoundedRect(-75, -8, Math.max(8, 150 * k), 16, 6);
    } else if (this.bossOn) {
      this.bossOn = false;
      this.bossChip.setVisible(false);
      playMusic(this, 'stage1');
    }
  }

  // ------------------------------------------------------------------ test hooks

  /** Runs the game for `seconds` of game time in fixed steps (headless screenshots). */
  testStep(seconds: number, dt = 1 / 30): void {
    for (let s = 0; s < seconds; s += dt) this.tick(dt);
  }

  /** The autopilot (bot.ts) builds, upgrades and calls waves (drafts: it also takes the cards). */
  testAuto(on = true, drafts = false): void {
    this.bot = on && this.sim ? new Bot(this.sim, { drafts }) : null;
    if (this.bot) for (const tw of this.sim!.towers) if (!this.towersV.has(tw.id)) this.addTowerView(tw, false);
  }

  /** Sets the saved progression (shards, talents, loadout) and redraws the map select. */
  testMeta(m: Partial<Meta>): void {
    Object.assign(this.meta, m);
    saveMeta(this.meta);
    if (this.phase === 'select' && !this.talentBoard) this.showSelect();
  }

  /** Opens a card draft now (optionally with a given offer). */
  testDraft(offer?: CardId[]): void {
    const sim = this.sim;
    if (!sim) return;
    sim.drafts++;
    this.openDraft(offer);
  }

  testDraftPick(i: number): void { this.draft?.testPick(i); }

  /** Gives cards without a draft. */
  testGive(ids: CardId[]): void {
    for (const id of ids) { const d = this.sim!.drafts; this.sim!.pickCard(id); this.sim!.drafts = d; }
    this.tray.sync(this.sim!);
  }

  /** Casts a power now (aimed ones at x, z), ready or not. */
  testCast(id: PowerId, x = 0, z = 0): void {
    if (!this.sim) return;
    this.sim.cd[id] = 0;
    this.castPower(id, x, z);
  }

  /** Wins the map at once (the map-clear screen). */
  testWin(lives?: number): void {
    const sim = this.sim!;
    if (lives !== undefined) sim.lives = lives;
    sim.over = 'win';
    this.mapWon();
  }

  /** Opens the talent board (from the map select). */
  testTalents(focus?: TalentId): void { this.openTalents(focus); }

  /** Starts a map directly (screenshots). */
  testStart(i: number): void {
    const p = this.progress();
    for (let k = 0; k < i; k++) p.stars[k] = Math.max(1, p.stars[k]);
    storage.set(PROGRESS_KEY, p);
    for (const o of this.selectUi) o.destroy();
    this.selectUi = [];
    this.startMap(i);
  }

  /** Lets the test hook show towers the bot built. */
  testSync(): void {
    if (!this.sim) return;
    for (const tw of this.sim.towers) {
      const v = this.towersV.get(tw.id);
      if (!v || v.tier !== tw.tier) this.addTowerView(tw, false);
    }
  }

  /** Opens the tower card or the build bar on a cell (screenshots). */
  testTap(c: number, r: number, kind?: ArmKind): void {
    this.tapCell(c, r);
    if (kind) this.pickKind(kind);
  }

  /** Puts the camera where it is heading at once (checks click on tiles that must not move). */
  testSettle(): void {
    this.clampCam();
    this.cam.x = this.cam.tx;
    this.cam.z = this.cam.tz;
    this.cam.zoom = this.cam.tzoom;
    this.cam.yaw = this.phase === 'select' ? 0 : this.L.yaw;
    this.shakeT = 0;
    this.updateCamera(0);
    this.world.camera.updateMatrixWorld();
  }

  /** Game pixels of a tile's centre (the Playwright build checks click there). */
  testCellScreen(c: number, r: number): { x: number; y: number } {
    return this.screen(this.board!.X(c), GRASS_Y, this.board!.Z(r));
  }

  /** Game pixels of a dock card's centre. */
  testCardScreen(kind: ArmKind): { x: number; y: number } | null {
    const c = this.dock.card(kind);
    return c ? { x: this.dock.x + c.box.x, y: this.dock.y + c.box.y } : null;
  }

  /** Buildable tiles that show between the HUD and the dock (for the build checks). */
  testOpenTiles(): { c: number; r: number; x: number; y: number }[] {
    const out: { c: number; r: number; x: number; y: number }[] = [];
    const m = this.sim!.map;
    for (let r = 0; r < m.H; r++) for (let c = 0; c < m.W; c++) {
      if (!this.sim!.canBuild(c, r)) continue;
      const p = this.testCellScreen(c, r);
      const V = this.L.view;
      if (p.y > V.y0 + 30 && p.y < V.y1 && p.x > V.x0 + 10 && p.x < V.x1 - 10) out.push({ c, r, x: p.x, y: p.y });
    }
    return out;
  }

  /** What the build flow holds right now. */
  testState(): { armed: string | null; sel: { c: number; r: number } | null; tower: number | null; towers: number; gold: number; hover: { c: number; r: number } | null; ghost: boolean; mouse: boolean } {
    return {
      armed: this.armed, sel: this.sel, tower: this.selTower?.id ?? null, towers: this.sim?.towers.length ?? 0, gold: this.sim?.gold ?? 0,
      hover: this.hover, ghost: !!this.markers.ghost?.root.parent, mouse: this.mouse,
    };
  }

  /** Draw calls of the last rendered frame. */
  testDrawCalls(): { calls: number; triangles: number; geometries: number; textures: number } {
    const i = this.world.renderer.info;
    return { calls: i.render.calls, triangles: i.render.triangles, geometries: i.memory.geometries, textures: i.memory.textures };
  }
}
