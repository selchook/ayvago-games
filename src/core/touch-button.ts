// A touch button's face in the house style (touch-icons.ts), for games that draw their own
// buttons (an action pad, a power button): a symbol on a solid disc in its colour with a white
// ring, no word, 70% opaque at rest, solid and a little smaller while held, dimmed when it cannot
// be used. Only the look lives here; the game keeps its own input (multi-touch, charge rings).
//
//   const atk = new TouchFace(this, x, y, { icon: 'attack', radius: 66 });
//   atk.setHeld(true);               // on press;  atk.setHeld(false) on release
//   atk.setAvailable(cooldown <= 0);
//   power.setTexture('p-shield');    // a carried item or a hero's skill: the game's own art
import type Phaser from 'phaser';
import { TOUCH_COLORS, TOUCH_REST_ALPHA, touchIconTexture, type TouchIcon } from './touch-icons';

export interface TouchFaceOptions {
  /** A house icon; its colour is the default face colour. */
  icon?: TouchIcon;
  /** Or a texture of the game's own (a carried power, a hero's skill), drawn on the face as it is. */
  texture?: string;
  /** The face colour (default: the icon's, else slate). */
  color?: number;
  /** The disc's radius in px (default 64). */
  radius?: number;
  depth?: number;
}

/** Opacity of a button that cannot be used right now (out of charges, cooling down). */
export const TOUCH_DIM_ALPHA = 0.35;

export class TouchFace {
  readonly root: Phaser.GameObjects.Container;
  readonly disc: Phaser.GameObjects.Arc;
  private glyph: Phaser.GameObjects.Image;
  private readonly scene: Phaser.Scene;
  private readonly r: number;
  private held = false;
  private available = true;

  constructor(scene: Phaser.Scene, x: number, y: number, o: TouchFaceOptions) {
    this.scene = scene;
    this.r = o.radius ?? 64;
    const color = o.color ?? (o.icon ? TOUCH_COLORS[o.icon] : 0x4a5a78);
    this.disc = scene.add.circle(0, 0, this.r, color, 1).setStrokeStyle(Math.max(3, this.r * 0.07), 0xffffff, 0.9);
    this.glyph = scene.add.image(0, 0, '__DEFAULT');
    this.root = scene.add.container(x, y, [this.disc, this.glyph]).setScrollFactor(0).setDepth(o.depth ?? 9000);
    if (o.icon) this.setIcon(o.icon, o.color === undefined);
    else if (o.texture) this.setTexture(o.texture);
    this.refresh();
  }

  get x(): number { return this.root.x; }
  get y(): number { return this.root.y; }
  get radius(): number { return this.r; }

  /** Shows a house icon; `recolor` also takes the icon's colour for the face. */
  setIcon(icon: TouchIcon, recolor = true): this {
    this.glyph.setTexture(touchIconTexture(this.scene, icon, this.r * 1.24)).setDisplaySize(this.r * 1.24, this.r * 1.24);
    if (recolor) this.disc.setFillStyle(TOUCH_COLORS[icon], 1);
    return this;
  }

  /** Shows the game's own art (fitted inside the ring). */
  setTexture(key: string): this {
    this.glyph.setTexture(key);
    const k = (this.r * 1.3) / Math.max(this.glyph.width, this.glyph.height, 1);
    this.glyph.setScale(k);
    return this;
  }

  setColor(color: number): this { this.disc.setFillStyle(color, 1); return this; }

  setHeld(v: boolean): this { this.held = v; return this.refresh(); }

  /** A button that cannot be used now is dimmed (TOUCH_DIM_ALPHA). */
  setAvailable(v: boolean): this { this.available = v; return this.refresh(); }

  setPosition(x: number, y: number): this { this.root.setPosition(x, y); return this; }
  setVisible(v: boolean): this { this.root.setVisible(v); return this; }

  /** Whether a screen point is on the button. */
  contains(px: number, py: number): boolean {
    return this.root.visible && Math.hypot(px - this.root.x, py - this.root.y) <= this.r;
  }

  destroy(): void { this.root.destroy(); }

  private refresh(): this {
    const a = !this.available ? TOUCH_DIM_ALPHA : this.held ? 1 : TOUCH_REST_ALPHA;
    this.root.setAlpha(a).setScale(this.held ? 0.94 : 1);
    return this;
  }
}
