// Touch-button icons: one set for every Ayvago game, Phaser and Unity alike. On a touch screen a
// game's buttons show a symbol, not a word (a pedal for GAS, a headlight for LIGHTS), on a solid
// colour that says what the button does, the whole button about 70% opaque at rest and solid
// while held. Each icon is drawn here on a canvas: the Phaser core makes textures from it
// (`touchIconTexture`, the car pad's `icon`), and tools/build-touch-icons.mjs renders the same
// drawings into the Unity package (Runtime/Resources/AyvagoTouchIcons/<name>.png).
import type Phaser from 'phaser';

export type TouchIcon =
  | 'gas' | 'brake' | 'boost' | 'lights' | 'map' | 'collect'
  | 'recover' | 'camera' | 'jump' | 'fire' | 'horn';

export const TOUCH_ICONS: readonly TouchIcon[] = [
  'gas', 'brake', 'boost', 'lights', 'map', 'collect', 'recover', 'camera', 'jump', 'fire', 'horn',
];

/** A touch button's opacity at rest; it is solid (1) while held. */
export const TOUCH_REST_ALPHA = 0.7;

/**
 * Each icon's button colour: green drives, red stops, orange boosts, amber lights, blue shows
 * the way, violet picks up, teal resets, slate for the camera and the horn.
 */
export const TOUCH_COLORS: Record<TouchIcon, number> = {
  gas: 0x2fae5a,
  brake: 0xe5483a,
  boost: 0xff8a2a,
  lights: 0xd99a1e,
  map: 0x2f7fd8,
  collect: 0x8a5cf0,
  recover: 0x2f9aa8,
  camera: 0x4a5a78,
  jump: 0x2f7fd8,
  fire: 0xe0462e,
  horn: 0x4a5a78,
};

export function isTouchIcon(v: unknown): v is TouchIcon {
  return typeof v === 'string' && (TOUCH_ICONS as readonly string[]).includes(v);
}

type Glyph = (g: CanvasRenderingContext2D, u: number) => void;

function rr(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
}

/** Cuts the shapes `draw` fills out of what is already drawn. */
function cut(g: CanvasRenderingContext2D, draw: () => void): void {
  g.save();
  g.globalCompositeOperation = 'destination-out';
  draw();
  g.restore();
}

function poly(g: CanvasRenderingContext2D, u: number, pts: number[][]): void {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x * u, y * u) : g.moveTo(x * u, y * u)));
  g.closePath();
  g.fill();
}

function line(g: CanvasRenderingContext2D, u: number, w: number, pts: number[][]): void {
  g.lineWidth = w * u;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x * u, y * u) : g.moveTo(x * u, y * u)));
  g.stroke();
}

// Every glyph is drawn white in a 100 x 100 box (u = size / 100), inside 8..92.
const GLYPHS: Record<TouchIcon, Glyph> = {
  // the accelerator: a tall pedal with grooves, on its floor plate
  gas: (g, u) => {
    g.save();
    g.translate(50 * u, 44 * u);
    g.rotate(-0.22);
    rr(g, -18 * u, -36 * u, 36 * u, 70 * u, 11 * u);
    cut(g, () => { for (let i = 0; i < 4; i++) rr(g, -11 * u, (-26 + i * 14) * u, 22 * u, 6 * u, 3 * u); });
    g.restore();
    rr(g, 22 * u, 83 * u, 56 * u, 9 * u, 4.5 * u);
  },
  // the brake: a wide pedal with grooves on a short arm
  brake: (g, u) => {
    g.save();
    g.translate(50 * u, 42 * u);
    g.rotate(-0.22);
    rr(g, -34 * u, -22 * u, 68 * u, 42 * u, 11 * u);
    cut(g, () => { for (let i = 0; i < 3; i++) rr(g, -25 * u, (-13 + i * 10) * u, 50 * u, 5.5 * u, 2.75 * u); });
    rr(g, -6 * u, 18 * u, 12 * u, 22 * u, 4 * u);
    g.restore();
    rr(g, 24 * u, 83 * u, 52 * u, 9 * u, 4.5 * u);
  },
  // nitro, boost: a lightning bolt
  boost: (g, u) => poly(g, u, [[60, 6], [20, 56], [46, 56], [38, 94], [80, 40], [54, 40], [66, 6]]),
  // headlights: the high-beam lamp with its rays
  lights: (g, u) => {
    g.beginPath();
    g.moveTo(50 * u, 20 * u);
    g.lineTo(58 * u, 20 * u);
    g.ellipse(58 * u, 50 * u, 28 * u, 30 * u, 0, -Math.PI / 2, Math.PI / 2);
    g.lineTo(50 * u, 80 * u);
    g.quadraticCurveTo(40 * u, 50 * u, 50 * u, 20 * u);
    g.closePath();
    g.fill();
    for (let i = 0; i < 4; i++) rr(g, 8 * u, (27 + i * 14) * u, 30 * u, 7 * u, 3.5 * u);
  },
  // the map: a folded sheet with a pin
  map: (g, u) => {
    poly(g, u, [[10, 24], [36, 14], [64, 26], [90, 16], [90, 76], [64, 86], [36, 74], [10, 84]]);
    cut(g, () => {
      line(g, u, 4, [[36, 14], [36, 74]]);
      line(g, u, 4, [[64, 26], [64, 86]]);
      g.beginPath(); g.arc(50 * u, 44 * u, 13 * u, 0, Math.PI * 2); g.fill();
    });
    g.beginPath(); g.arc(50 * u, 42 * u, 9 * u, Math.PI * 0.85, Math.PI * 2.15); g.lineTo(50 * u, 60 * u); g.closePath(); g.fill();
    cut(g, () => { g.beginPath(); g.arc(50 * u, 42 * u, 3.6 * u, 0, Math.PI * 2); g.fill(); });
  },
  // collect, pick up: an arrow down into a tray
  collect: (g, u) => {
    rr(g, 42 * u, 8 * u, 16 * u, 30 * u, 4 * u);
    poly(g, u, [[26, 36], [74, 36], [50, 62]]);
    g.strokeStyle = '#ffffff';
    line(g, u, 10, [[16, 58], [16, 86], [84, 86], [84, 58]]);
  },
  // recover, reset: a round arrow
  recover: (g, u) => {
    const cx = 50, cy = 54, r = 28, a0 = -0.33 * Math.PI, a1 = 1.25 * Math.PI;
    g.strokeStyle = '#ffffff';
    g.lineWidth = 10 * u;
    g.lineCap = 'round';
    g.beginPath(); g.arc(cx * u, cy * u, r * u, a0, a1); g.stroke();
    const px = cx + r * Math.cos(a0), py = cy + r * Math.sin(a0);
    const dx = Math.sin(a0), dy = -Math.cos(a0);   // the way the arrow points (against the arc)
    const nx = -dy, ny = dx;
    poly(g, u, [[px + dx * 16, py + dy * 16], [px - dx * 4 + nx * 15, py - dy * 4 + ny * 15], [px - dx * 4 - nx * 15, py - dy * 4 - ny * 15]]);
  },
  // the camera view: a camera body with its lens
  camera: (g, u) => {
    rr(g, 34 * u, 20 * u, 32 * u, 16 * u, 5 * u);
    rr(g, 10 * u, 30 * u, 80 * u, 52 * u, 11 * u);
    cut(g, () => { g.beginPath(); g.arc(50 * u, 56 * u, 17 * u, 0, Math.PI * 2); g.fill(); });
    g.beginPath(); g.arc(50 * u, 56 * u, 9 * u, 0, Math.PI * 2); g.fill();
  },
  // jump: an up arrow
  jump: (g, u) => {
    poly(g, u, [[50, 8], [88, 50], [12, 50]]);
    rr(g, 36 * u, 46 * u, 28 * u, 44 * u, 7 * u);
  },
  // fire, shoot: cross hairs
  fire: (g, u) => {
    g.strokeStyle = '#ffffff';
    g.lineWidth = 8 * u;
    g.beginPath(); g.arc(50 * u, 50 * u, 27 * u, 0, Math.PI * 2); g.stroke();
    for (const [x0, y0, x1, y1] of [[50, 6, 50, 30], [50, 70, 50, 94], [6, 50, 30, 50], [70, 50, 94, 50]]) {
      line(g, u, 8, [[x0, y0], [x1, y1]]);
    }
    g.beginPath(); g.arc(50 * u, 50 * u, 7 * u, 0, Math.PI * 2); g.fill();
  },
  // the horn: a speaker with sound waves
  horn: (g, u) => {
    poly(g, u, [[10, 38], [28, 38], [52, 18], [52, 82], [28, 62], [10, 62]]);
    g.strokeStyle = '#ffffff';
    g.lineWidth = 7 * u;
    g.lineCap = 'round';
    for (const r of [18, 32]) { g.beginPath(); g.arc(52 * u, 50 * u, r * u, -0.3 * Math.PI, 0.3 * Math.PI); g.stroke(); }
  },
};

/**
 * Paints `icon` white, centred in a `size` x `size` box at the canvas origin, with a soft dark
 * shadow so it reads on any button colour.
 */
export function paintTouchIcon(c: CanvasRenderingContext2D, icon: TouchIcon, size: number): void {
  const tmp = document.createElement('canvas');
  tmp.width = tmp.height = Math.ceil(size);
  const g = tmp.getContext('2d')!;
  g.fillStyle = '#ffffff';
  g.strokeStyle = '#ffffff';
  GLYPHS[icon](g, size / 100);
  c.save();
  c.shadowColor = 'rgba(0,0,0,0.35)';
  c.shadowBlur = size * 0.04;
  c.shadowOffsetY = size * 0.02;
  c.drawImage(tmp, 0, 0);
  c.restore();
}

/** A Phaser texture of `icon` at `size` px (made once per icon and size); returns its key. */
export function touchIconTexture(scene: Phaser.Scene, icon: TouchIcon, size: number): string {
  const s = Math.round(size);
  const key = `touch-icon-${icon}-${s}`;
  if (scene.textures.exists(key)) return key;
  const tex = scene.textures.createCanvas(key, s, s)!;
  paintTouchIcon(tex.getContext(), icon, s);
  tex.refresh();
  return key;
}
