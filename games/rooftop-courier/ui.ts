// Rooftop Courier: the touch pad and the HUD pieces of the Play scene.
//   - TouchPad: the left thumb drags a floating stick to steer; on the right a JUMP button (held
//     for a longer jump) and a SLIDE button, and swipes anywhere else on the right half: a tap or
//     a swipe up jumps (held while the finger stays down), a swipe down slides or rolls.
//   - FlowMeter, the active power-ups (PowerBar: one small chip each, a ring running down round
//     its icon), the rubber stamp of a delivery, banners, words, the tutorial card and the
//     first-time power-up hint. Every always-visible readout sits in a core hudChip.
import Phaser from 'phaser';
import { txt, hudChip, HudChip, HUD_CHIP_H, HUD_GAP, labelAt, labelTexture, labelWidth, placeLabel, fitWidth } from '@core';
import { bannerStyle, subStyle, popStyle, S_STAMP, S_STAMP_SUB, S_CARD_HEAD, S_SKIP } from './labels';
import { clamp } from './defs';

export const UI_DEPTH = 9300;
const PAUSE_ZONE = 120;

export class TouchPad {
  /** Steering, −1 … 1. */
  steer = 0;
  private jumpIds = new Set<number>();
  private downT = 0;
  private stick = { id: -1, ox: 0, x: 0, y: 0 };
  private swipe: { id: number; x: number; y: number; t: number; fired: boolean; slid: boolean } | null = null;
  private base: Phaser.GameObjects.Arc;
  private knob: Phaser.GameObjects.Arc;
  private jumpBtn: Phaser.GameObjects.Container;
  private slideBtn: Phaser.GameObjects.Container;
  private trail: Phaser.GameObjects.Graphics;
  private trailPts: { x: number; y: number; t: number }[] = [];
  /** The buttons, placed from the bottom-right corner: JUMP in the corner, SLIDE above it. */
  readonly JUMP: { x: number; y: number; r: number };
  readonly SLIDE: { x: number; y: number; r: number };

  constructor(private scene: Phaser.Scene, labels: { jump: string; slide: string }) {
    const s = scene;
    const { width: W, height: H } = s.scale;
    const land = W > H;
    this.JUMP = land ? { x: W - 130, y: H - 124, r: 96 } : { x: W - 122, y: H - 168, r: 96 };
    this.SLIDE = land ? { x: W - 112, y: H - 322, r: 64 } : { x: W - 102, y: H - 362, r: 64 };
    s.input.addPointer(3);
    const D = UI_DEPTH + 100;
    this.base = s.add.circle(0, 0, 84, 0xffffff, 0.1).setStrokeStyle(4, 0xffffff, 0.35).setScrollFactor(0).setDepth(D).setVisible(false);
    this.knob = s.add.circle(0, 0, 40, 0xffffff, 0.38).setScrollFactor(0).setDepth(D).setVisible(false);
    this.trail = s.add.graphics().setScrollFactor(0).setDepth(D);
    this.jumpBtn = this.button(this.JUMP, 0xff8a3d, labels.jump, 30, 'up');
    this.slideBtn = this.button(this.SLIDE, 0x3ec1ff, labels.slide, 21, 'down');
    s.input.on('pointerdown', (p: Phaser.Input.Pointer) => this.press(p));
    s.input.on('pointermove', (p: Phaser.Input.Pointer) => this.move(p));
    s.input.on('pointerup', (p: Phaser.Input.Pointer) => this.up(p));
    s.input.on('pointerupoutside', (p: Phaser.Input.Pointer) => this.up(p));
  }

  private button(b: { x: number; y: number; r: number }, color: number, label: string, size: number, arrow: 'up' | 'down'): Phaser.GameObjects.Container {
    const s = this.scene, r = b.r;
    const g = s.add.graphics();
    g.fillStyle(0x000000, 0.25).fillCircle(0, 6, r);
    g.fillStyle(color, 0.42).fillCircle(0, 0, r);
    g.lineStyle(5, 0xffffff, 0.75).strokeCircle(0, 0, r - 2);
    g.fillStyle(0xffffff, 0.16).fillEllipse(0, -r * 0.45, r * 1.3, r * 0.6);
    // an arrow: up over the label (jump), down under it (slide)
    const up = arrow === 'up';
    const ay = up ? -r * 0.42 : r * 0.42, h = r * 0.16, w = r * 0.22;
    g.fillStyle(0xffffff, 0.9).fillTriangle(-w, ay + (up ? h : -h), w, ay + (up ? h : -h), 0, ay + (up ? -h : h));
    const l = txt(s, 0, up ? r * 0.1 : -r * 0.08, label, { title: true, size, color: '#ffffff', strokeThickness: 5 });
    return s.add.container(b.x, b.y, [g, l]).setScrollFactor(0).setDepth(UI_DEPTH + 100);
  }

  private hit(p: Phaser.Input.Pointer, b: { x: number; y: number; r: number }, extra = 14): boolean {
    return Math.hypot(p.x - b.x, p.y - b.y) < b.r + extra;
  }

  private press(p: Phaser.Input.Pointer): void {
    const { width } = this.scene.scale;
    if (p.x > width - PAUSE_ZONE && p.y < PAUSE_ZONE) return;
    if (this.hit(p, this.JUMP)) { this.jumpIds.add(p.id); this.jumpBtn.setScale(0.93); return; }
    if (this.hit(p, this.SLIDE, 10)) { this.downT = 0.12; this.scene.tweens.add({ targets: this.slideBtn, scale: { from: 0.86, to: 1 }, duration: 160 }); return; }
    if (p.x < width * 0.5) {
      if (this.stick.id >= 0) return;
      this.stick = { id: p.id, ox: p.x, x: p.x, y: p.y };
      this.base.setPosition(p.x, p.y).setVisible(true);
      this.knob.setPosition(p.x, p.y).setVisible(true);
      return;
    }
    if (!this.swipe) this.swipe = { id: p.id, x: p.x, y: p.y, t: this.scene.time.now, fired: false, slid: false };
    this.trailPts = [{ x: p.x, y: p.y, t: this.scene.time.now }];
  }

  private move(p: Phaser.Input.Pointer): void {
    if (p.id === this.stick.id) {
      this.stick.x = p.x; this.stick.y = p.y;
      const dx = clamp(p.x - this.stick.ox, -80, 80);
      // the base follows a thumb that keeps going, so turning back answers at once
      if (Math.abs(p.x - this.stick.ox) > 80) { this.stick.ox = p.x - Math.sign(p.x - this.stick.ox) * 80; this.base.setX(this.stick.ox); }
      this.knob.setPosition(this.stick.ox + dx, this.base.y);
      return;
    }
    const sw = this.swipe;
    if (sw && p.id === sw.id) {
      this.trailPts.push({ x: p.x, y: p.y, t: this.scene.time.now });
      const dy = p.y - sw.y;
      if (!sw.fired && !sw.slid && dy < -18) { sw.fired = true; this.jumpIds.add(p.id); }
      else if (!sw.slid && dy > 26) { sw.slid = true; this.downT = 0.12; }
    }
  }

  private up(p: Phaser.Input.Pointer): void {
    if (this.jumpIds.has(p.id)) { this.jumpIds.delete(p.id); this.jumpBtn.setScale(1); }
    if (p.id === this.stick.id) {
      this.stick.id = -1;
      this.base.setVisible(false); this.knob.setVisible(false);
    }
    const sw = this.swipe;
    if (sw && p.id === sw.id) {
      // a quick tap that never moved: a short jump
      if (!sw.fired && !sw.slid) { this.tapJump = 2; }
      this.swipe = null;
    }
  }
  private tapJump = 0;

  /** Call once per frame. */
  update(dt: number): void {
    if (this.stick.id >= 0) {
      const dx = this.stick.x - this.stick.ox;
      this.steer = Math.abs(dx) < 8 ? 0 : clamp(dx / 64, -1, 1);
    } else this.steer = 0;
    // a touch on the right half becomes a jump after a moment unless it turned into a swipe down
    const sw = this.swipe;
    if (sw && !sw.fired && !sw.slid && this.scene.time.now - sw.t > 70) { sw.fired = true; this.jumpIds.add(sw.id); }
    this.downT = Math.max(0, this.downT - dt);
    if (this.tapJump > 0) this.tapJump--;
    const now = this.scene.time.now;
    this.trailPts = this.trailPts.filter((q) => now - q.t < 200);
    const tg = this.trail.clear();
    for (let i = 1; i < this.trailPts.length; i++) {
      const a = this.trailPts[i - 1], b = this.trailPts[i];
      const k = 1 - (now - b.t) / 200;
      tg.lineStyle(14 * k + 2, 0xffffff, 0.45 * k).lineBetween(a.x, a.y, b.x, b.y);
    }
  }

  get jump(): boolean { return this.jumpIds.size > 0 || this.tapJump > 0; }
  get down(): boolean { return this.downT > 0; }

  setVisible(v: boolean): void { this.jumpBtn.setVisible(v); this.slideBtn.setVisible(v); }
}

/** The flow meter: a bar and the multiplier inside a HUD chip. */
export class FlowMeter {
  readonly chip: HudChip;
  private bar: Phaser.GameObjects.Graphics;
  private label: Phaser.GameObjects.Text;
  private shown = '';

  constructor(scene: Phaser.Scene, x: number, y: number, caption: string, private w = 132) {
    this.bar = scene.add.graphics();
    this.bar.setData('chipWidth', w);
    this.label = txt(scene, 0, 0, '×1.0', { title: true, size: 22, color: '#ffffff', strokeThickness: 0, shadow: false });
    this.label.setData('chipWidth', 62);
    this.chip = hudChip(scene, x, y, { align: 'right', label: caption, items: [this.bar, this.label] });
  }

  set(k: number, mult: number, rush: boolean, time: number): void {
    const key = `${Math.round(k * 100)}|${mult.toFixed(2)}|${rush}|${rush ? Math.floor(time * 8) : 0}`;
    if (key === this.shown) return;
    this.shown = key;
    const g = this.bar.clear(), w = this.w, h = 16;
    g.fillStyle(0x000000, 0.35).fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
    if (k > 0.01) {
      const col = rush ? (Math.floor(time * 8) % 2 ? 0x7fe0ff : 0xffffff) : k > 0.8 ? 0x7fe0ff : 0x4aa8ff;
      g.fillStyle(col, 1).fillRoundedRect(-w / 2, -h / 2, Math.max(h, w * clamp(k, 0, 1)), h, h / 2);
      g.fillStyle(0xffffff, 0.35).fillRoundedRect(-w / 2 + 3, -h / 2 + 2, Math.max(4, w * clamp(k, 0, 1) - 6), 5, 2);
    }
    this.label.setText('×' + mult.toFixed(1).replace('.', ','));
    this.label.setColor(mult >= 2 ? '#7fe0ff' : '#ffffff');
  }
}

/** A big word that pops in and floats away. */
export function banner(scene: Phaser.Scene, x: number, y: number, s: string, o: { color?: string; size?: number; hold?: number; sub?: string; subColor?: string } = {}): Phaser.GameObjects.Container {
  const c = scene.add.container(x, y).setScrollFactor(0).setDepth(UI_DEPTH + 50);
  // the theme's display face (labels.ts), long Turkish lines shrunk to fit
  const main = fitWidth(labelAt(scene, 0, 0, s, bannerStyle(o.color ?? '#ffd23f', o.size ?? 54)), 660);
  c.add(main);
  if (o.sub) c.add(fitWidth(labelAt(scene, 0, main.displayHeight * 0.42 + 26, o.sub, subStyle(o.subColor ?? '#ffffff')), 640));
  c.setScale(0.3).setAlpha(0);
  scene.tweens.add({ targets: c, scale: 1, alpha: 1, duration: 220, ease: 'Back.easeOut' });
  scene.tweens.add({ targets: c, y: y - 50, alpha: 0, delay: 220 + (o.hold ?? 0.8) * 1000, duration: 380, ease: 'Quad.easeIn', onComplete: () => c.destroy() });
  return c;
}

/** A small word by the courier (a move and its points). */
export function popWord(scene: Phaser.Scene, x: number, y: number, s: string, color: string, size = 28): void {
  const t = labelAt(scene, x, y, s, popStyle(color, size)).setScrollFactor(0).setDepth(UI_DEPTH + 40);
  t.setScale(0.4).setAlpha(0);
  scene.tweens.add({ targets: t, scale: 1, alpha: 1, duration: 150, ease: 'Back.easeOut' });
  scene.tweens.add({ targets: t, y: y - 70, alpha: 0, delay: 480, duration: 380, onComplete: () => t.destroy() });
}

/** The rubber stamp of a delivery: thumps down at an angle in red ink, then fades. */
export function rubberStamp(scene: Phaser.Scene, x: number, y: number, word: string, sub: string): void {
  const c = scene.add.container(x, y).setScrollFactor(0).setDepth(UI_DEPTH + 60);
  const t = fitWidth(labelAt(scene, 0, 0, word, S_STAMP), 520);
  const w = t.displayWidth + 40, h = t.displayHeight + 20;
  const g = scene.add.graphics();
  g.lineStyle(9, 0xe8443a, 1).strokeRoundedRect(-w / 2, -h / 2, w, h, 18);
  g.lineStyle(3, 0xe8443a, 0.8).strokeRoundedRect(-w / 2 + 12, -h / 2 + 12, w - 24, h - 24, 10);
  // a worn ink texture: a few gaps
  g.fillStyle(0xffffff, 0.0);
  c.add([g, t]);
  if (sub) c.add(fitWidth(labelAt(scene, 0, h / 2 + 30, sub, S_STAMP_SUB), 640));
  c.setAngle(-9).setScale(2.4).setAlpha(0);
  scene.tweens.add({ targets: c, scale: 1, alpha: 1, duration: 170, ease: 'Quad.easeIn', onComplete: () => {
    scene.tweens.add({ targets: c, scale: 1.04, duration: 70, yoyo: true });
  } });
  scene.tweens.add({ targets: c, alpha: 0, y: y - 40, delay: 1250, duration: 400, onComplete: () => c.destroy() });
}

/** A toast chip under the HUD (missions done). */
export function toast(scene: Phaser.Scene, y: number, title: string, text: string, icon: string): void {
  const chip = hudChip(scene, scene.scale.width / 2, y, { align: 'center', icon, iconSize: 32, label: title, text, color: '#7dffa0', size: 24, height: HUD_CHIP_H + 12, depth: UI_DEPTH + 60 });
  chip.setScale(0.4).setAlpha(0);
  scene.tweens.add({ targets: chip, scale: 1, alpha: 1, duration: 260, ease: 'Back.easeOut' });
  scene.tweens.add({ targets: chip, alpha: 0, y: y - 30, delay: 2400, duration: 400, onComplete: () => chip.destroy() });
}

/** The tutorial's prompt: step count, what to do, a tick when done, and a SKIP pill. */
export class TutorialCard {
  readonly c: Phaser.GameObjects.Container;
  private head: Phaser.GameObjects.Image;
  private body: Phaser.GameObjects.Text;
  private g: Phaser.GameObjects.Graphics;
  private tick: Phaser.GameObjects.Graphics;
  static readonly W = 640;

  constructor(private scene: Phaser.Scene, y: number, skipLabel: string, onSkip: () => void) {
    const s = scene;
    this.c = s.add.container(s.scale.width / 2, y).setScrollFactor(0).setDepth(UI_DEPTH + 30);
    this.g = s.add.graphics();
    this.head = labelAt(s, -TutorialCard.W / 2 + 28, 0, '', S_CARD_HEAD, 0);
    this.body = txt(s, -TutorialCard.W / 2 + 28, 0, '', { size: 23, color: '#ffffff', strokeThickness: 0, shadow: false, wrap: TutorialCard.W - 230, align: 'left' }).setOrigin(0, 0.5);
    this.tick = s.add.graphics().setVisible(false);
    const sg = s.add.graphics();
    sg.fillStyle(0xffffff, 0.14).fillRoundedRect(-70, -40, 140, 80, 40).lineStyle(2, 0xffffff, 0.4).strokeRoundedRect(-70, -40, 140, 80, 40);
    const st = fitWidth(labelAt(s, 0, 0, skipLabel, S_SKIP), 124);
    const skip = s.add.container(TutorialCard.W / 2 - 90, 0, [sg, st]).setSize(150, 88).setInteractive({ useHandCursor: true });
    skip.on('pointerup', onSkip);
    this.c.add([this.g, this.head, this.body, this.tick, skip]);
  }

  set(head: string, body: string): void {
    // left-aligned on the letters (as labelAt's ax 0)
    placeLabel(this.head, labelTexture(this.scene, head, S_CARD_HEAD));
    const hw = this.head.width;
    this.head.setOrigin((hw - Math.ceil(labelWidth(head, S_CARD_HEAD))) / 2 / hw, this.head.originY);
    this.body.setText(body);
    const h = Math.max(116, this.body.height + 64);
    this.head.setY(-h / 2 + 24);
    this.body.setY(-h / 2 + 46 + this.body.height / 2);
    this.g.clear();
    this.g.fillStyle(0x000000, 0.28).fillRoundedRect(-TutorialCard.W / 2, -h / 2 + 6, TutorialCard.W, h, 24);
    this.g.fillStyle(0x14112a, 0.88).fillRoundedRect(-TutorialCard.W / 2, -h / 2, TutorialCard.W, h, 24);
    this.g.lineStyle(3, 0xffb24a, 0.8).strokeRoundedRect(-TutorialCard.W / 2, -h / 2, TutorialCard.W, h, 24);
    this.tick.setVisible(false);
    this.c.setAlpha(0).setScale(0.85);
    this.scene.tweens.add({ targets: this.c, alpha: 1, scale: 1, duration: 220, ease: 'Back.easeOut' });
  }

  done(): void {
    const t = this.tick.clear().setVisible(true).setPosition(TutorialCard.W / 2 - 200, 0);
    t.fillStyle(0x2fae5a, 1).fillCircle(0, 0, 30).lineStyle(7, 0xffffff, 1).beginPath().moveTo(-13, 0).lineTo(-3, 10).lineTo(14, -10).strokePath();
    t.setScale(0.3);
    this.scene.tweens.add({ targets: t, scale: 1, duration: 220, ease: 'Back.easeOut' });
  }

  destroy(): void {
    const c = this.c;
    this.scene.tweens.add({ targets: c, alpha: 0, y: c.y - 30, duration: 260, onComplete: () => c.destroy() });
  }
}

/** One active power-up in the HUD: its icon inside a ring that runs down as it wears off. */
export interface PowerShown { id: string; icon: string; color: number; k: number; left: number; text?: string }

/**
 * The active power-ups as a row of small chips, right-aligned at (x, y): one per power-up, in a
 * fixed order, popping in when one starts and out when it ends. Each chip's ring shows the share
 * left and blinks in the last two seconds.
 */
export class PowerBar {
  private chips = new Map<string, { chip: HudChip; ring: Phaser.GameObjects.Graphics; badge: Phaser.GameObjects.Container; leaving: boolean }>();
  private order: string[] = [];
  /** Left edge of the row (the mission chip makes room when they meet). */
  left: number;

  constructor(private scene: Phaser.Scene, private x: number, private y: number) { this.left = x; }

  update(list: PowerShown[], time: number): void {
    const want = new Set(list.map((p) => p.id));
    for (const [id, c] of this.chips) {
      if (want.has(id) || c.leaving) continue;
      c.leaving = true;
      this.scene.tweens.add({ targets: c.chip, scale: 0.3, alpha: 0, duration: 200, ease: 'Back.easeIn', onComplete: () => { c.chip.destroy(); this.chips.delete(id); this.layout(); } });
    }
    for (const p of list) {
      let c = this.chips.get(p.id);
      if (c?.leaving) { this.scene.tweens.killTweensOf(c.chip); c.chip.destroy(); this.chips.delete(p.id); c = undefined; }
      if (!c) {
        const ring = this.scene.add.graphics();
        const icon = this.scene.add.image(0, 0, p.icon).setDisplaySize(28, 28);
        const badge = this.scene.add.container(0, 0, [ring, icon]);
        badge.setData('chipWidth', 40);
        const chip = hudChip(this.scene, this.x, this.y, { align: 'right', text: p.text ?? '', size: 22, color: '#ffffff', items: [badge] });
        c = { chip, ring, badge, leaving: false };
        this.chips.set(p.id, c);
        chip.setScale(0.3).setAlpha(0);
        this.scene.tweens.add({ targets: chip, scale: 1, alpha: 1, duration: 260, ease: 'Back.easeOut' });
        this.layout();
      }
      if (p.text !== undefined) { const before = c.chip.chipWidth; c.chip.setText(p.text); if (c.chip.chipWidth !== before) this.layout(); }
      const g = c.ring.clear();
      const warn = p.left > 0 && p.left < 2;
      const blink = warn ? 0.45 + 0.55 * (0.5 + 0.5 * Math.cos(time * Math.PI * 2 * 3)) : 1;
      g.lineStyle(4, 0xffffff, 0.18).strokeCircle(0, 0, 18);
      const k = clamp(p.k, 0, 1);
      if (k > 0.001) g.lineStyle(4, p.color, blink).beginPath().arc(0, 0, 18, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k, false).strokePath();
      c.badge.list[1] && (c.badge.list[1] as Phaser.GameObjects.Image).setAlpha(warn ? 0.6 + 0.4 * blink : 1);
    }
    const ids = list.map((p) => p.id);
    if (ids.join() !== this.order.join()) { this.order = ids; this.layout(); }
  }

  private layout(): void {
    let x = this.x;
    for (const id of this.order) {
      const c = this.chips.get(id);
      if (!c || c.leaving) continue;
      c.chip.setAnchor(x, this.y, 'right');
      x -= c.chip.chipWidth + HUD_GAP;
    }
    this.left = x + HUD_GAP;
  }

  /** How many show now. */
  get count(): number { let n = 0; for (const c of this.chips.values()) if (!c.leaving) n++; return n; }
}

/**
 * A one-line hint the first time a power-up turns up: its icon, a heading and what it does. It
 * slides in under the HUD, holds a few seconds and goes.
 */
export class HintCard {
  readonly c: Phaser.GameObjects.Container;
  static readonly W = 640;

  constructor(private scene: Phaser.Scene, y: number, icon: string, head: string, body: string, hold = 3.6) {
    const s = scene, W = HintCard.W;
    this.c = s.add.container(s.scale.width / 2, y).setScrollFactor(0).setDepth(UI_DEPTH + 30);
    const ht = fitWidth(labelAt(s, -W / 2 + 104, 0, head, S_CARD_HEAD, 0), W - 130);
    const bt = txt(s, -W / 2 + 104, 0, body, { size: 23, color: '#ffffff', strokeThickness: 0, shadow: false, wrap: W - 130, align: 'left' }).setOrigin(0, 0.5);
    const h = Math.max(104, bt.height + 62);
    ht.setY(-h / 2 + 24);
    bt.setY(-h / 2 + 44 + bt.height / 2);
    const g = s.add.graphics();
    g.fillStyle(0x000000, 0.28).fillRoundedRect(-W / 2, -h / 2 + 6, W, h, 24);
    g.fillStyle(0x14112a, 0.9).fillRoundedRect(-W / 2, -h / 2, W, h, 24);
    g.lineStyle(3, 0x7fe0ff, 0.8).strokeRoundedRect(-W / 2, -h / 2, W, h, 24);
    g.fillStyle(0xffffff, 0.08).fillCircle(-W / 2 + 54, 0, 38);
    const ic = s.add.image(-W / 2 + 54, 0, icon).setDisplaySize(54, 54);
    this.c.add([g, ic, ht, bt]);
    this.c.setAlpha(0).setScale(0.85);
    s.tweens.add({ targets: this.c, alpha: 1, scale: 1, duration: 240, ease: 'Back.easeOut' });
    s.tweens.add({ targets: ic, scale: { from: ic.scale * 1.25, to: ic.scale }, duration: 500, yoyo: true, repeat: 2, delay: 240 });
    s.tweens.add({ targets: this.c, alpha: 0, y: y - 24, delay: 240 + hold * 1000, duration: 320, onComplete: () => this.c.destroy() });
  }
}
