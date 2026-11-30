// Skull Isle: the game's own UI pieces in the modern style (glass, rounded buttons): the health
// bar, the power-up chips with their timer rings, the special meter, the touch action buttons,
// the boss bar and the banners. Every always-visible readout sits in a core HUD chip.
import Phaser from 'phaser';
import { txt, t, hudChip, HudChip, labelAt, fitWidth, wrapLines, TouchFace, type LabelStyle, type TouchIcon } from '@core';
import { HEART, SKULL, SHIP } from './art';

export const UI_DEPTH = 9100;

/** A glass panel centred on (0, 0) of a container. */
export function glass(scene: Phaser.Scene, w: number, h: number, o: { r?: number; color?: number; alpha?: number; rim?: number } = {}): Phaser.GameObjects.Graphics {
  const r = o.r ?? 26;
  const g = scene.add.graphics();
  g.fillStyle(0x000000, 0.3).fillRoundedRect(-w / 2, -h / 2 + 8, w, h, r);
  g.fillStyle(o.color ?? 0x10202c, o.alpha ?? 0.92).fillRoundedRect(-w / 2, -h / 2, w, h, r);
  g.fillStyle(0xffffff, 0.06).fillRoundedRect(-w / 2 + 4, -h / 2 + 4, w - 8, Math.min(h * 0.4, 60), { tl: r - 3, tr: r - 3, bl: 6, br: 6 });
  g.lineStyle(2, o.rim ?? 0xffffff, o.rim ? 0.9 : 0.16).strokeRoundedRect(-w / 2, -h / 2, w, h, r);
  return g;
}

/** A rounded, tappable button with a main label and an optional second line. */
export class Pill extends Phaser.GameObjects.Container {
  private g: Phaser.GameObjects.Graphics;
  readonly main: Phaser.GameObjects.Text;
  readonly sub: Phaser.GameObjects.Text;
  enabled = true;
  private icon: Phaser.GameObjects.Image | null = null;

  constructor(scene: Phaser.Scene, x: number, y: number, readonly w: number, readonly h: number, private color: number, private onTap: () => void, size = 28) {
    super(scene, x, y);
    this.g = scene.add.graphics();
    this.main = txt(scene, 0, 0, '', { title: true, size, strokeThickness: 0, shadow: false });
    this.sub = txt(scene, 0, 0, '', { size: Math.round(size * 0.7), color: '#fff3c4', strokeThickness: 0, shadow: false });
    this.add([this.g, this.main, this.sub]);
    this.setSize(w, h).setInteractive({ useHandCursor: true });
    this.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
      ev?.stopPropagation?.();
      if (this.enabled) scene.tweens.add({ targets: this, scale: 0.95, duration: 70 });
    });
    this.on('pointerout', () => scene.tweens.add({ targets: this, scale: 1, duration: 120 }));
    this.on('pointerup', () => {
      scene.tweens.add({ targets: this, scale: 1, duration: 200, ease: 'Back.easeOut' });
      this.onTap();
    });
    this.draw();
    scene.add.existing(this);
  }

  setColor(c: number): this { if (c !== this.color) { this.color = c; this.draw(); } return this; }
  setEnabled(on: boolean): this { if (on !== this.enabled) { this.enabled = on; this.draw(); } return this; }

  setIcon(key: string | null, size = 26): this {
    this.icon?.destroy();
    this.icon = key ? this.scene.add.image(0, 0, key).setDisplaySize(size, size) : null;
    if (this.icon) this.add(this.icon);
    this.layout();
    return this;
  }

  setLabels(main: string, sub = ''): this {
    if (this.main.text !== main) this.main.setText(main);
    if (this.sub.text !== sub) this.sub.setText(sub);
    this.layout();
    return this;
  }

  private layout(): void {
    const sub = this.sub.text;
    this.main.setScale(1);
    this.main.y = sub ? -12 : 0;
    this.sub.y = 20;
    this.sub.setVisible(!!sub);
    if (this.icon) {
      if (sub) {
        const w = this.sub.width + 30;
        this.icon.setPosition(-w / 2 + 12, 20);
        this.sub.x = 15;
      } else {
        const w = this.main.width + 34;
        this.icon.setPosition(-w / 2 + 13, 0);
        this.main.x = 17;
      }
    } else { this.sub.x = 0; this.main.x = 0; }
    if (this.main.width > this.w - 20) this.main.setScale((this.w - 20) / this.main.width);
  }

  private draw(): void {
    const { w, h } = this;
    const r = Math.min(26, h / 2);
    const c = this.enabled ? this.color : 0x4a5168;
    const dark = Phaser.Display.Color.IntegerToColor(c).darken(22).color;
    const g = this.g.clear();
    g.fillStyle(0x000000, 0.3).fillRoundedRect(-w / 2, -h / 2 + 7, w, h, r);
    g.fillStyle(dark, 1).fillRoundedRect(-w / 2, -h / 2 + 3, w, h, r);
    g.fillStyle(c, 1).fillRoundedRect(-w / 2, -h / 2, w, h, r);
    g.fillStyle(0xffffff, 0.16).fillRoundedRect(-w / 2 + 5, -h / 2 + 4, w - 10, h * 0.42, { tl: r - 4, tr: r - 4, bl: 8, br: 8 });
    g.lineStyle(2, 0xffffff, 0.22).strokeRoundedRect(-w / 2 + 1, -h / 2 + 1, w - 2, h - 2, r);
    this.main.setAlpha(this.enabled ? 1 : 0.7);
  }
}

// ------------------------------------------------------------------ health

/** Health: a heart, a bar (green → red, a white ghost of what was lost) and the number. */
export class HpBar {
  readonly chip: HudChip;
  private bar: Phaser.GameObjects.Graphics;
  private label: Phaser.GameObjects.Text;
  private heart: Phaser.GameObjects.Image;
  private shown = -1;
  private ghost = 1;
  static W = 190;

  constructor(private scene: Phaser.Scene, x: number, y: number, private kind: 'hp' | 'hull' = 'hp') {
    this.heart = scene.add.image(0, 0, kind === 'hull' ? SHIP : HEART).setDisplaySize(38, 38);
    this.heart.setData('chipWidth', 34);
    this.bar = scene.add.graphics();
    this.label = txt(scene, 0, 0, '', { title: true, size: 20, strokeThickness: 4 });
    const box = scene.add.container(0, 0, [this.bar, this.label]);
    box.setData('chipWidth', HpBar.W);
    this.chip = hudChip(scene, x, y, { items: [this.heart, box], height: 56, depth: UI_DEPTH });
  }

  update(hp: number, max: number, dt: number, time: number): void {
    const W = HpBar.W, H = 22;
    const k = Math.max(0, hp / max);
    this.ghost = Math.max(k, this.ghost - dt * 0.6);
    const g = this.bar.clear();
    g.fillStyle(0x060914, 0.75).fillRoundedRect(-W / 2, -H / 2, W, H, 9);
    if (this.ghost > k) g.fillStyle(0xffffff, 0.55).fillRoundedRect(-W / 2, -H / 2, W * this.ghost, H, 9);
    const low = k < 0.3;
    const col = low ? (Math.floor(time * 6) % 2 ? 0xff3b3b : 0xff7a5a) : k < 0.6 ? 0xffc23f : this.kind === 'hull' ? 0x5ab8ff : 0x4fe07a;
    if (k > 0) g.fillStyle(col, 1).fillRoundedRect(-W / 2, -H / 2, Math.max(18, W * k), H, 9);
    g.fillStyle(0xffffff, 0.25).fillRoundedRect(-W / 2 + 3, -H / 2 + 2, Math.max(10, W * k - 6), 6, 3);
    const n = Math.ceil(hp);
    const label = `${Math.max(0, n)}/${Math.round(max)}`;
    if (n !== this.shown || this.label.text !== label) {
      if (n < this.shown) this.scene.tweens.add({ targets: this.chip, scale: 1.07, duration: 70, yoyo: true });
      this.shown = n;
      this.label.setText(label);
    }
    this.heart.setScale((38 / this.heart.width) * (low ? 1 + Math.max(0, Math.sin(time * 9)) * 0.2 : 1));
  }
}

// ------------------------------------------------------------------ power-ups

const RING_R = 25;

/** The power-ups in effect: one chip each, its icon inside a ring that empties as time runs out. */
export class PowerChips<Id extends string> {
  private chips = new Map<Id, { chip: HudChip; ring: Phaser.GameObjects.Graphics; max: number }>();

  constructor(private scene: Phaser.Scene, private x: number, private y: number, private ids: readonly Id[], private art: (id: Id) => string, private color: (id: Id) => number) {}

  /** Clears every chip (the island's powers wait while the ship sails, and back). */
  clear(): void { for (const c of this.chips.values()) c.chip.destroy(); this.chips.clear(); }

  update(powers: Record<Id, number>, extra: { shieldHits: number }, time: number): void {
    let x = this.x;
    for (const id of this.ids) {
      const left = powers[id];
      let c = this.chips.get(id);
      if (left <= 0) {
        if (c) { c.chip.destroy(); this.chips.delete(id); }
        continue;
      }
      if (!c) {
        const ring = this.scene.add.graphics();
        const img = this.scene.add.image(0, 0, this.art(id)).setDisplaySize(44, 44);
        const box = this.scene.add.container(0, 0, [ring, img]);
        box.setData('chipWidth', RING_R * 2 + 4);
        const chip = hudChip(this.scene, x, this.y, { items: [box], height: 60, depth: UI_DEPTH, text: '', size: 20 });
        chip.setScale(0.3);
        this.scene.tweens.add({ targets: chip, scale: 1, duration: 260, ease: 'Back.easeOut' });
        c = { chip, ring, max: left };
        this.chips.set(id, c);
      }
      c.max = Math.max(c.max, left);
      const k = left / c.max;
      const g = c.ring.clear();
      g.lineStyle(5, 0x000000, 0.45).strokeCircle(0, 0, RING_R);
      const col = this.color(id);
      const blink = left < 2.5 && Math.floor(time * 6) % 2 === 0;
      g.lineStyle(5, blink ? 0xffffff : col, 1);
      g.beginPath();
      g.arc(0, 0, RING_R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k, false);
      g.strokePath();
      c.chip.setText(id === 'shield' ? `×${extra.shieldHits}` : String(Math.ceil(left)));
      c.chip.setAnchor(x, this.y, 'left');
      x = c.chip.right + 8;
    }
  }

  /** Where the chip of a power is (the pickup's icon flies there), or the row's next slot. */
  slot(id: string): { x: number; y: number } {
    const c = this.chips.get(id as Id);
    if (c) return { x: c.chip.x + c.chip.chipWidth / 2, y: this.y };
    let x = this.x;
    for (const v of this.chips.values()) x = Math.max(x, v.chip.right + 8);
    return { x: x + 40, y: this.y };
  }
}

// ------------------------------------------------------------------ at sea and in deep water

/** The voyage's progress: the island's name, a track with the ship moving towards a flag. */
export class ProgressChip {
  readonly chip: HudChip;
  private bar: Phaser.GameObjects.Graphics;
  private ship: Phaser.GameObjects.Image;
  static W = 190;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    this.bar = scene.add.graphics();
    this.ship = scene.add.image(0, 0, SHIP).setDisplaySize(34, 34);
    const box = scene.add.container(0, 0, [this.bar, this.ship]);
    box.setData('chipWidth', ProgressChip.W);
    this.chip = hudChip(scene, x, y, { align: 'center', text: '', size: 19, color: '#bfe8ff', items: [box], depth: UI_DEPTH });
    this.chip.setVisible(false);
  }

  show(name: string): void { this.chip.setText(name); this.chip.setVisible(true); }
  hide(): void { this.chip.setVisible(false); }

  update(k: number, storm: boolean, time: number): void {
    const W = ProgressChip.W, H = 10;
    const g = this.bar.clear();
    g.fillStyle(0x060914, 0.75).fillRoundedRect(-W / 2, -H / 2, W, H, 5);
    g.fillStyle(storm ? 0x8a9ab0 : 0x5ab8ff, 1).fillRoundedRect(-W / 2, -H / 2, Math.max(10, W * k), H, 5);
    // the island at the end: a little flag
    g.fillStyle(0xf2d79a, 1).fillEllipse(W / 2 - 4, 4, 18, 8);
    g.lineStyle(2, 0x5a3a1a, 1).lineBetween(W / 2 - 4, 2, W / 2 - 4, -14);
    g.fillStyle(0xff4a3a, 1).fillTriangle(W / 2 - 3, -14, W / 2 + 9, -10, W / 2 - 3, -6);
    this.ship.setPosition(-W / 2 + (W - 14) * k, -8 + Math.sin(time * 4) * 1.5);
  }
}

/** A small square sail on its yard, drawn into a graphics (centred, about `h` tall); `k` is how much canvas is set. */
function sailGlyph(g: Phaser.GameObjects.Graphics, x: number, y: number, h: number, k: number, color: number, alpha = 1): void {
  const w = h * 0.86;
  const top = y - h / 2, drop = h * (0.22 + 0.78 * k);
  g.lineStyle(Math.max(2, h * 0.07), 0x5a3a1a, alpha).lineBetween(x, top - h * 0.12, x, y + h / 2);
  g.lineStyle(Math.max(2, h * 0.08), 0x7a5230, alpha).lineBetween(x - w / 2 - 2, top, x + w / 2 + 2, top);
  g.fillStyle(color, alpha);
  g.beginPath();
  g.moveTo(x - w / 2, top + 2);
  g.lineTo(x + w / 2, top + 2);
  g.lineTo(x + w / 2 - w * 0.06, top + drop);
  g.lineTo(x, top + drop + h * 0.08 * k);
  g.lineTo(x - w / 2 + w * 0.06, top + drop);
  g.closePath();
  g.fillPath();
}

/** At sea: the sails set (a sail and three bars, like a signal meter) in a HUD chip. */
export class SailChip {
  readonly chip: HudChip;
  private g: Phaser.GameObjects.Graphics;
  private shown = -1;

  constructor(private scene: Phaser.Scene, x: number, y: number) {
    this.g = scene.add.graphics();
    this.g.setData('chipWidth', 74);
    this.chip = hudChip(scene, x, y, { align: 'right', label: t('sailShort'), items: [this.g], depth: UI_DEPTH });
    this.chip.setVisible(false);
  }

  show(on: boolean): void { this.chip.setVisible(on); this.shown = -1; }

  update(level: number, _speed: number, time: number): void {
    if (level === this.shown) return;
    const pop = this.shown >= 0;
    this.shown = level;
    const g = this.g.clear();
    sailGlyph(g, -22, 0, 30, (level - 1) / 2, 0xf4ead2);
    for (let i = 0; i < 3; i++) {
      const on = i < level, h = 10 + i * 6;
      g.fillStyle(on ? (level === 3 ? 0xffd23f : 0x9fe8ff) : 0x0a1220, on ? 1 : 0.6).fillRoundedRect(4 + i * 11, 13 - h, 8, h, 3);
    }
    if (pop) this.scene.tweens.add({ targets: this.chip, scale: 1.14, duration: 80, yoyo: true });
    void time;
  }
}

/**
 * The touch sail lever at sea: a track with three notches (full sail at the top, reefed at the
 * bottom) and a handle on the one set. Tap a notch, or tap or drag above or below the handle.
 */
export class SailLever {
  readonly root: Phaser.GameObjects.Container;
  private g: Phaser.GameObjects.Graphics;
  private knob: Phaser.GameObjects.Container;
  private knobG: Phaser.GameObjects.Graphics;
  private zone: Phaser.GameObjects.Zone;
  private level = 2;
  private want = -1;
  static H = 236;
  static W = 80;

  constructor(private scene: Phaser.Scene, readonly x: number, readonly y: number, private onStep: (d: number) => void) {
    const W = SailLever.W, H = SailLever.H;
    this.root = scene.add.container(x, y).setScrollFactor(0).setDepth(9520);
    this.g = scene.add.graphics();
    // no caption: the drawn sails on the notches say what the lever sets
    this.knobG = scene.add.graphics();
    this.knob = scene.add.container(0, this.notchY(2), [this.knobG]);
    this.root.add([this.g, this.knob]);
    // the track and notches
    const g = this.g;
    g.fillStyle(0x000000, 0.28).fillRoundedRect(-W / 2, -H / 2 + 6, W, H, W / 2);
    g.fillStyle(0x0e1a24, 0.62).fillRoundedRect(-W / 2, -H / 2, W, H, W / 2);
    g.lineStyle(3, 0xffffff, 0.5).strokeRoundedRect(-W / 2, -H / 2, W, H, W / 2);
    g.lineStyle(8, 0x060c12, 0.8).lineBetween(0, this.notchY(3), 0, this.notchY(1));
    for (let n = 1; n <= 3; n++) {
      g.fillStyle(0xffffff, 0.35).fillCircle(0, this.notchY(n), 8);
      sailGlyph(g, W / 2 - 16, this.notchY(n), 18, (n - 1) / 2, 0xffffff, 0.55);
    }
    this.drawKnob(false);
    this.zone = scene.add.zone(x, y, W + 40, H + 40).setScrollFactor(0).setDepth(9519).setInteractive();
    const pick = (p: Phaser.Input.Pointer) => {
      const ly = p.y - y;
      let best = 1, bd = 1e9;
      for (let n = 1; n <= 3; n++) { const d = Math.abs(ly - this.notchY(n)); if (d < bd) { bd = d; best = n; } }
      this.set(best);
    };
    this.zone.on('pointerdown', (p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => { ev?.stopPropagation?.(); pick(p); this.drawKnob(true); });
    this.zone.on('pointermove', (p: Phaser.Input.Pointer) => { if (p.isDown) pick(p); });
    this.zone.on('pointerup', () => this.drawKnob(false));
    this.zone.on('pointerout', () => this.drawKnob(false));
    this.show(false);
  }

  private notchY(n: number): number { return (2 - n) * (SailLever.H / 2 - 40); }

  private drawKnob(held: boolean): void {
    const g = this.knobG.clear();
    g.fillStyle(0x000000, 0.3).fillCircle(0, 5, 31);
    g.fillStyle(held ? 0xffe27a : 0xffd23f, 1).fillCircle(0, 0, 31);
    g.fillStyle(0xffffff, 0.3).fillCircle(0, -9, 18);
    g.lineStyle(4, 0x6a4a10, 0.9).strokeCircle(0, 0, 31);
    sailGlyph(g, 0, 1, 32, (this.level - 1) / 2, 0x3a2410);
  }

  /** Asks for a level (the steps go to the ship one at a time). */
  private set(n: number): void {
    if (n === this.want || n === this.level && this.want < 0) return;
    const d = n - (this.want > 0 ? this.want : this.level);
    if (!d) return;
    this.want = n;
    this.onStep(d);
  }

  show(on: boolean): void {
    this.root.setVisible(on);
    if (on) this.zone.setInteractive(); else this.zone.disableInteractive();
  }

  update(level: number, time: number): void {
    if (this.want === level) this.want = -1;
    if (level === this.level) return;
    this.level = level;
    this.scene.tweens.add({ targets: this.knob, y: this.notchY(level), duration: 160, ease: 'Back.easeOut' });
    this.drawKnob(false);
    void time;
  }
}

// ------------------------------------------------------------------ the boss bar

export class BossBar {
  readonly chip: HudChip;
  private bar: Phaser.GameObjects.Graphics;
  private ghost = 1;
  static W = 300;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    this.bar = scene.add.graphics();
    this.bar.setData('chipWidth', BossBar.W);
    this.chip = hudChip(scene, x, y, { align: 'center', icon: SKULL, iconSize: 34, text: '', size: 18, color: '#ffb0a0', items: [this.bar], depth: UI_DEPTH });
    this.chip.setVisible(false);
  }

  show(name: string): void {
    this.chip.setText(name);
    if (this.chip.visible) return;
    this.chip.setVisible(true);
    this.ghost = 1;
    this.chip.setScale(0.4);
    this.chip.scene.tweens.add({ targets: this.chip, scale: 1, duration: 360, ease: 'Back.easeOut' });
  }

  hide(): void { this.chip.setVisible(false); }

  /** k: health 0–1; `shielded` greys it (the Kraken under water, the captain on his ship). */
  update(k: number, shielded: boolean, rage: boolean, dt: number, time: number): void {
    const W = BossBar.W, H = 16;
    this.ghost = Math.max(k, this.ghost - dt * 0.4);
    const g = this.bar.clear();
    g.fillStyle(0x060914, 0.8).fillRoundedRect(-W / 2, -H / 2, W, H, 7);
    g.fillStyle(0xffffff, 0.5).fillRoundedRect(-W / 2, -H / 2, W * this.ghost, H, 7);
    if (k > 0) g.fillStyle(shielded ? 0x7a8aa0 : rage ? 0xff2f6a : 0xff7a3a, 1).fillRoundedRect(-W / 2, -H / 2, Math.max(14, W * k), H, 7);
    if (rage) g.lineStyle(2, 0xff5a8a, 0.5 + 0.4 * Math.sin(time * 8)).strokeRoundedRect(-W / 2 - 2, -H / 2 - 2, W + 4, H + 4, 9);
  }
}

// ------------------------------------------------------------------ touch buttons

export interface ActionButton {
  x: number; y: number; r: number;
  root: Phaser.GameObjects.Container;
  /** The house face (src/core/touch-button.ts): the symbol on a solid disc, no word. */
  face: TouchFace;
  /** Rings round the face (special pips, reload, cooldown, readiness), drawn over it. */
  g: Phaser.GameObjects.Graphics;
  badge: Phaser.GameObjects.Text | null;
  icon: TouchIcon;
  down: boolean;
  pressed: boolean;
  zone: Phaser.GameObjects.Zone | null;
}

/**
 * A round action button in the house style: a symbol on a solid disc in its colour. The core's
 * A/B circles do the hit testing for ATTACK and DODGE; `own` gives a button its own touch zone.
 * `badge` adds a count at the top right (the kegs).
 */
export function actionButton(scene: Phaser.Scene, x: number, y: number, r: number, icon: TouchIcon, own: boolean, o: { badge?: boolean } = {}): ActionButton {
  const root = scene.add.container(x, y).setScrollFactor(0).setDepth(9520);
  const face = new TouchFace(scene, 0, 0, { icon, radius: r });
  const g = scene.add.graphics();
  root.add([face.root, g]);
  let badge: Phaser.GameObjects.Text | null = null;
  if (o.badge) {
    // the count on a small parchment disc, hidden at zero
    const bg = scene.add.circle(0, 0, 17, 0xfff2cc, 1).setStrokeStyle(3, 0x1a0c08, 0.9);
    badge = txt(scene, 0, 0, '', { title: true, size: 22, color: '#1a0c08', strokeThickness: 0, shadow: false });
    root.add(scene.add.container(r * 0.72, -r * 0.72, [bg, badge]).setVisible(false));
  }
  const b: ActionButton = { x, y, r, root, face, g, badge, icon, down: false, pressed: false, zone: null };
  if (own) {
    const zone = b.zone = scene.add.zone(x, y, r * 2.3, r * 2.3).setScrollFactor(0).setDepth(9519).setInteractive(new Phaser.Geom.Circle(r * 1.15, r * 1.15, r * 1.15), Phaser.Geom.Circle.Contains);
    zone.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => { ev?.stopPropagation?.(); b.down = true; b.pressed = true; });
    zone.on('pointerup', () => { b.down = false; });
    zone.on('pointerout', () => { b.down = false; });
  }
  return b;
}

/** Shows or hides a button (and its own touch zone). */
export function showButton(b: ActionButton, on: boolean): void {
  if (b.root.visible === on) return;
  b.root.setVisible(on);
  if (b.zone) { if (on) b.zone.setInteractive(); else b.zone.disableInteractive(); }
  b.down = false; b.pressed = false;
}

/** Swaps a button's symbol (fire at sea, the sword ashore). */
export function setButtonIcon(b: ActionButton, icon: TouchIcon): void {
  if (b.icon === icon) return;
  b.icon = icon;
  b.face.setIcon(icon);
}

/** Draws a button's state: held, dim (cannot be used now), an optional ring (0–1 per segment) and readiness. */
export function drawButton(b: ActionButton, o: { held?: boolean; ring?: number[]; ready?: boolean; dim?: boolean; time?: number } = {}): void {
  b.face.setHeld(!!o.held).setAvailable(!o.dim);
  const g = b.g.clear();
  const r = b.r;
  if (o.ring?.length) {
    const n = o.ring.length, gap = n > 1 ? 0.18 : 0;
    for (let i = 0; i < n; i++) {
      const a0 = -Math.PI / 2 + (i / n) * Math.PI * 2 + gap / 2, span = Math.PI * 2 / n - gap;
      g.lineStyle(7, 0x000000, 0.5);
      g.beginPath(); g.arc(0, 0, r + 9, a0, a0 + span, false); g.strokePath();
      if (o.ring[i] > 0) {
        g.lineStyle(7, o.ring[i] >= 1 ? 0xffd23f : 0xffffff, o.ring[i] >= 1 ? 1 : 0.8);
        g.beginPath(); g.arc(0, 0, r + 9, a0, a0 + span * Math.min(1, o.ring[i]), false); g.strokePath();
      }
    }
  }
  if (o.ready) {
    const k = 0.5 + Math.sin((o.time ?? 0) * 8) * 0.5;
    g.lineStyle(4, 0xffd23f, 0.4 + k * 0.5).strokeCircle(0, 0, r + 17 + k * 3);
  }
  const box = b.badge?.parentContainer;
  if (box) box.setVisible(b.badge!.text !== '').setAlpha(o.dim ? 0.6 : 1);
}

// ------------------------------------------------------------------ banners

/** The board's dark ink: every callout's outline (the menu theme's labelStroke). */
const CALLOUT_INK = '#2a1206';
/** The size the banner titles are painted at (scaled to each banner's size). */
export const TITLE_PX = 56;
/** The size floating callouts and damage numbers are painted at. */
export const FLOAT_PX = 34;

/** `c` mixed toward `to` by k (both #rrggbb). */
function mix(c: string, to: string, k: number): string {
  const a = parseInt(c.slice(1), 16), b = parseInt(to.slice(1), 16);
  const ch = (sh: number) => Math.round(((a >> sh) & 255) * (1 - k) + ((b >> sh) & 255) * k);
  return '#' + ((ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).padStart(6, '0');
}

/**
 * A pirate callout's look: the theme's Pirata One, gilded in the callout's colour (bright on top,
 * deep at the foot) and outlined in the board's dark ink, as the menu's and the shop's labels.
 */
export function calloutStyle(color: string, size = TITLE_PX): LabelStyle {
  return { size, fill: [mix(color, '#ffffff', 0.6), color, mix(color, '#000000', 0.32)], stroke: CALLOUT_INK, strokeWidth: Math.round(size * 0.17) };
}

/** A banner's second line: parchment cream in the display face. */
export const SUB_STYLE: LabelStyle = { size: 26, color: '#fff3c4', stroke: CALLOUT_INK, strokeWidth: 5 };

/** A second line under a callout, wrapped to `room` px at `size` (painted labels, one per line). */
function subLines(scene: Phaser.Scene, c: Phaser.GameObjects.Container, y: number, sub: string, size: number, room: number): void {
  const k = size / (SUB_STYLE.size ?? 26);
  for (const line of wrapLines(sub, SUB_STYLE, room / k)) {
    c.add(fitWidth(labelAt(scene, 0, y, line, SUB_STYLE), room, k));
    y += size * 1.12;
  }
}

/** A big title that pops in, holds and flies out. */
export function banner(scene: Phaser.Scene, y: number, title: string, sub: string, o: { color?: string; hold?: number; size?: number; x?: number; wrap?: number; subSize?: number } = {}): Phaser.GameObjects.Container {
  const { width } = scene.scale;
  const wrap = o.wrap ?? 660;
  const size = o.size ?? 54;
  const c = scene.add.container(o.x ?? width / 2, y).setScrollFactor(0).setDepth(9400);
  c.add(fitWidth(labelAt(scene, 0, 0, title, calloutStyle(o.color ?? '#ffffff')), wrap, size / TITLE_PX));
  const ss = o.subSize ?? 26;
  if (sub) subLines(scene, c, size * 0.5 + ss * 0.8, sub, ss, wrap - 20);
  c.setScale(0.3).setAlpha(0);
  scene.tweens.add({ targets: c, scale: 1, alpha: 1, duration: 300, ease: 'Back.easeOut' });
  scene.tweens.add({ targets: c, alpha: 0, y: y - 40, delay: (o.hold ?? 1.2) * 1000, duration: 380, ease: 'Quad.easeIn', onComplete: () => c.destroy() });
  return c;
}

/** The boss's entrance: dark bands sweep in with a skull, the boss's name and what to do. */
export function bossIntro(scene: Phaser.Scene, name: string, sub: string): void {
  const { width, height } = scene.scale;
  const root = scene.add.container(0, 0).setScrollFactor(0).setDepth(9400);
  const tint = scene.add.rectangle(0, 0, width, height, 0x200010, 0).setOrigin(0);
  scene.tweens.add({ targets: tint, fillAlpha: 0.3, duration: 300, yoyo: true, hold: 1600 });
  const y = height * 0.36;
  const band = scene.add.graphics();
  band.fillStyle(0x12060a, 0.88).fillRect(0, y - 100, width, 200);
  band.fillStyle(0xff6a3a, 1).fillRect(0, y - 100, width, 6).fillRect(0, y + 94, width, 6);
  const skull = scene.add.image(width / 2, y - 58, SKULL).setDisplaySize(72, 72);
  const n = fitWidth(labelAt(scene, width / 2, y + 10, name, calloutStyle('#ffb04a', 64)), 680);
  const s = scene.add.container(width / 2, y + 66);
  subLines(scene, s, 0, sub, 26, 660);
  root.add([tint, band, skull, n, s]);
  band.setAlpha(0);
  scene.tweens.add({ targets: band, alpha: 1, duration: 220 });
  const ns = n.scale;
  n.setScale(ns * 2.2).setAlpha(0);
  scene.tweens.add({ targets: n, scale: ns, alpha: 1, duration: 320, ease: 'Back.easeOut', delay: 120 });
  skull.setScale(0).setAngle(-30);
  scene.tweens.add({ targets: skull, displayWidth: 72, displayHeight: 72, angle: 0, duration: 380, ease: 'Back.easeOut', delay: 60 });
  s.setAlpha(0);
  scene.tweens.add({ targets: s, alpha: 1, duration: 300, delay: 420 });
  scene.tweens.add({ targets: root, alpha: 0, delay: 2600, duration: 420, onComplete: () => root.destroy() });
}

