// Neon Ronin: the play HUD and the touch pad.
//   - Readouts in the core's HUD chips (new-game skill §4): health cells, blaster heat, gears, data
//     chips, the level clock, the combo and the implants; the boss bar takes the level badge's place.
//   - Touch (landscape thumbs): the core's floating stick on the left half; JUMP, SLASH, SHOOT and
//     ROLL in an arc under the right thumb, house touch faces with a symbol each (jump, attack, fire,
//     dodge), no words; every finger is read, so run + jump + slash work together. SLASH fills a ring
//     while the cleave charges.
import Phaser from 'phaser';
import { t, isLandscape, upper, hudChip, labelAt, labelTexture, HUD_MARGIN, HUD_GAP, HUD_ROW_Y, HUD_ROW2_Y, TouchFace, type HudChip, type LabelStyle, type TouchIcon } from '@core';
import { icon } from './art';
import { INK } from './palette';

const BOSS_LABEL: LabelStyle = { size: 20, color: '#ff8aa0', stroke: INK, strokeWidth: 4 };
/** The boss bar: a third row under the HUD's two (the level badge stays); portrait: under its four rows. */
const bossY = (): number => (isLandscape() ? HUD_ROW2_Y + 60 : HUD_ROW2_Y + 3 * 64 + 4);

export type PadId = 'jump' | 'attack' | 'shoot' | 'roll';
interface PadDef { id: PadId; x: number; y: number; r: number; icon: TouchIcon }
/**
 * Sized for 1280 × 720 shown on 720 × 405 to 844 × 390 screens; placed from the bottom-right
 * corner, so a portrait frame (720 × 1280) keeps the same arc under the right thumb.
 */
export const PAD: PadDef[] = [
  { id: 'jump', x: 1172, y: 604, r: 78, icon: 'jump' },
  { id: 'attack', x: 1010, y: 640, r: 70, icon: 'attack' },
  { id: 'shoot', x: 1032, y: 482, r: 58, icon: 'fire' },
  { id: 'roll', x: 1180, y: 424, r: 58, icon: 'dodge' },
];

/** Paints the boss names (Boot, under the intro). */
export function prebakeHud(scene: Phaser.Scene): void {
  for (const k of ['lv_1-4', 'lv_2-4', 'lv_3-4', 'lv_4-4']) labelTexture(scene, upper(t(k)), BOSS_LABEL);
}

interface Btn { d: PadDef; face: TouchFace; zone: Phaser.GameObjects.Zone; down: boolean; was: boolean; ptr: number; x: number; y: number }

/** The right thumb's buttons: house touch faces (a symbol, no word), every finger read. */
export class TouchPad {
  private btns: Btn[] = [];
  private ring: Phaser.GameObjects.Graphics;
  charge = 0;

  constructor(private scene: Phaser.Scene) {
    scene.input.addPointer(3);
    const ox = scene.scale.width - 1280, oy = scene.scale.height - 720;
    for (const d0 of PAD) {
      const d = { ...d0, x: d0.x + ox, y: d0.y + oy };
      const face = new TouchFace(scene, d.x, d.y, { icon: d.icon, radius: d.r, depth: 9400 });
      const R = d.r + 10;
      const zone = scene.add.zone(d.x, d.y, R * 2, R * 2).setScrollFactor(0).setDepth(9403)
        .setInteractive(new Phaser.Geom.Circle(R, R, R), Phaser.Geom.Circle.Contains);
      const b: Btn = { d, face, zone, down: false, was: false, ptr: -1, x: d.x, y: d.y };
      zone.on('pointerdown', (p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => { ev?.stopPropagation?.(); b.down = true; b.ptr = p.id; this.look(b); });
      const up = (p: Phaser.Input.Pointer) => { if (p.id === b.ptr || !p.isDown) { b.down = false; b.ptr = -1; this.look(b); } };
      zone.on('pointerup', up);
      zone.on('pointerout', up);
      scene.input.on('pointerup', up);
      this.btns.push(b);
    }
    this.ring = scene.add.graphics().setScrollFactor(0).setDepth(9402);
  }

  private look(b: Btn): void { b.face.setHeld(b.down); }

  held(id: PadId): boolean { return this.btns.find((b) => b.d.id === id)!.down; }
  /** Pressed since the last call of `frame()`. */
  pressed(id: PadId): boolean { const b = this.btns.find((x) => x.d.id === id)!; return b.down && !b.was; }
  /** Call once per frame after reading the presses. */
  frame(): void {
    for (const b of this.btns) b.was = b.down;
    const a = this.btns[1];
    this.ring.clear();
    if (this.charge > 0) this.ring.lineStyle(7, this.charge >= 1 ? 0xff3fa8 : 0x3ff0ff, 1).beginPath().arc(a.x, a.y, a.d.r + 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, this.charge)).strokePath();
  }

  setVisible(v: boolean): void {
    for (const b of this.btns) {
      b.face.setVisible(v);
      if (v) b.zone.setInteractive(); else b.zone.disableInteractive();
      if (!v) { b.down = false; b.ptr = -1; this.look(b); }
    }
    this.ring.setVisible(v);
  }
}

// ---------------------------------------------------------------- bars in chips

/** Health cells (lime) in a chip; lost cells dark, the last one blinks. */
export class HpChip {
  readonly chip: HudChip;
  private g: Phaser.GameObjects.Graphics;
  private hp = -1;
  private max = -1;
  private shield = false;

  constructor(private scene: Phaser.Scene, x: number, y: number) {
    this.g = scene.add.graphics();
    this.g.setData('chipWidth', 120);
    this.chip = hudChip(scene, x, y, { icon: icon('hp'), iconSize: 30, items: [this.g], minWidth: 150 });
  }

  set(hp: number, max: number, shield: boolean, time: number): void {
    const blink = hp <= 1 && max > 1 && Math.floor(time * 4) % 2 === 0;
    const key = hp + ':' + max + ':' + shield + ':' + blink;
    if (this.g.getData('k') === key) return;
    this.g.setData('k', key);
    const grew = max > this.max && this.max > 0;
    this.hp = hp; this.max = max; this.shield = shield;
    const cw = Math.min(26, Math.floor(150 / Math.max(1, max)) - 4), gap = 4;
    const w = max * (cw + gap) - gap;
    this.g.setData('chipWidth', w + (shield ? 18 : 0));
    this.g.clear();
    const x0 = -w / 2;
    for (let i = 0; i < max; i++) {
      const full = i < Math.ceil(hp);
      const col = full ? (hp <= 1 ? (blink ? 0xff8a8a : 0xff3a5a) : 0x7cff6a) : 0x2a2440;
      this.g.fillStyle(col, 1).fillRect(x0 + i * (cw + gap), -9, cw, 18);
      if (full) this.g.fillStyle(0xffffff, 0.35).fillRect(x0 + i * (cw + gap), -9, cw, 5);
    }
    if (shield) this.g.lineStyle(3, 0x3ff0ff, 1).strokeCircle(x0 + w + 12, 0, 8);
    this.chip.layout();
    if (grew) this.scene.tweens.add({ targets: this.chip, scale: { from: 1.25, to: 1 }, duration: 300, ease: 'Back.easeOut' });
  }

  pulse(): void { this.scene.tweens.add({ targets: this.chip, scale: { from: 1.2, to: 1 }, duration: 260 }); }
}

/** The blaster's heat: a bar from cyan through yellow to red; locked, it blinks. */
export class HeatChip {
  readonly chip: HudChip;
  private g: Phaser.GameObjects.Graphics;
  private last = -1;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    this.g = scene.add.graphics();
    this.g.setData('chipWidth', 96);
    this.chip = hudChip(scene, x, y, { icon: icon('heat'), iconSize: 28, items: [this.g], minWidth: 132 });
  }

  set(heat: number, hot: boolean, coolant: boolean, time: number): void {
    const k = Math.round(heat) + (hot ? 1000 : 0) + (coolant ? 2000 : 0) + (hot && Math.floor(time * 8) % 2 ? 5000 : 0);
    if (k === this.last) return;
    this.last = k;
    const w = 96, f = Math.max(0, Math.min(1, heat / 100));
    const g = this.g;
    g.clear();
    g.fillStyle(0x1a1530, 1).fillRect(-w / 2, -8, w, 16);
    const col = coolant ? 0x3ff0ff : hot ? (Math.floor(time * 8) % 2 ? 0xff3a5a : 0x801020) : f < 0.5 ? 0x3ff0ff : f < 0.8 ? 0xffe040 : 0xff6a3a;
    g.fillStyle(col, 1).fillRect(-w / 2, -8, w * (coolant ? 1 : f), 16);
    g.lineStyle(1.5, 0xffffff, 0.5).strokeRect(-w / 2, -8, w, 16);
    for (let i = 1; i < 4; i++) g.lineStyle(1, 0x05030f, 0.6).lineBetween(-w / 2 + i * w / 4, -8, -w / 2 + i * w / 4, 8);
  }
}

/** The boss's health across the top centre, its name painted above. */
export class BossBar {
  private root: Phaser.GameObjects.Container;
  private g: Phaser.GameObjects.Graphics;
  private name: Phaser.GameObjects.Image;
  private shown = 0;
  readonly chip: HudChip;

  constructor(private scene: Phaser.Scene) {
    this.g = scene.add.graphics();
    this.g.setData('chipWidth', 380);
    const BOSS_Y = bossY();
    this.chip = hudChip(scene, scene.scale.width / 2, BOSS_Y, { align: 'center', icon: icon('boss'), iconSize: 30, items: [this.g], minWidth: 440 });
    this.name = labelAt(scene, scene.scale.width / 2, BOSS_Y + 36, '', BOSS_LABEL).setScrollFactor(0).setDepth(9001);
    this.root = scene.add.container(0, 0);
    this.chip.setVisible(false);
    this.name.setVisible(false);
  }

  get active(): boolean { return this.chip.visible; }

  show(name: string): void {
    this.chip.setVisible(true);
    this.name.setTexture(labelTexture(this.scene, upper(name), BOSS_LABEL)).setVisible(true);
    this.chip.setScale(0.6);
    this.scene.tweens.add({ targets: this.chip, scale: 1, duration: 300, ease: 'Back.easeOut' });
  }

  hide(): void { this.chip.setVisible(false); this.name.setVisible(false); }

  set(hp: number, max: number, vent: boolean, dt: number): void {
    const f = Math.max(0, hp / max);
    this.shown = this.shown > f ? Math.max(f, this.shown - dt * 0.6) : f;
    const w = 380, g = this.g;
    g.clear();
    g.fillStyle(0x1a1020, 1).fillRect(-w / 2, -9, w, 18);
    g.fillStyle(0xffffff, 0.8).fillRect(-w / 2, -9, w * this.shown, 18);
    g.fillStyle(vent ? 0xffe040 : 0xff3a5a, 1).fillRect(-w / 2, -9, w * f, 18);
    for (const k of [1 / 3, 2 / 3]) g.lineStyle(2, 0x05030f, 1).lineBetween(-w / 2 + w * k, -9, -w / 2 + w * k, 9);
    g.lineStyle(1.5, 0xff8aa0, 0.8).strokeRect(-w / 2, -9, w, 18);
  }

  destroy(): void { this.root.destroy(); }
}

export { HUD_MARGIN, HUD_GAP, HUD_ROW2_Y };
