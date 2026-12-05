// Touch-button icons: one set for every Ayvago game, Phaser and Unity alike. On a touch screen a
// game's buttons show a symbol, not a word (a pedal for GAS, a headlight for LIGHTS), on a solid
// colour that says what the button does, the whole button about 70% opaque at rest and solid
// while held. Each icon is drawn here on a canvas: the Phaser core makes textures from it
// (`touchIconTexture`, the car pad's `icon`), and tools/build-touch-icons.mjs renders the same
// drawings into the Unity package (Runtime/Resources/AyvagoTouchIcons/<name>.png).
import type Phaser from 'phaser';

export type TouchIcon =
  | 'gas' | 'brake' | 'boost' | 'lights' | 'map' | 'collect'
  | 'recover' | 'camera' | 'jump' | 'fire' | 'horn'
  | 'attack' | 'dodge' | 'dash' | 'slide' | 'special' | 'bomb' | 'swap' | 'use'
  | 'ally' | 'left' | 'right' | 'breathe' | 'stroke' | 'manual' | 'stun' | 'drop'
  | 'launch' | 'nudge';

export const TOUCH_ICONS: readonly TouchIcon[] = [
  'gas', 'brake', 'boost', 'lights', 'map', 'collect', 'recover', 'camera', 'jump', 'fire', 'horn',
  'attack', 'dodge', 'dash', 'slide', 'special', 'bomb', 'swap', 'use',
  'ally', 'left', 'right', 'breathe', 'stroke', 'manual', 'stun', 'drop',
  'launch', 'nudge',
];

/** A touch button's opacity at rest; it is solid (1) while held. */
export const TOUCH_REST_ALPHA = 0.7;

/**
 * Each icon's button colour: green drives, red stops, orange boosts, amber lights, blue shows
 * the way and moves (jump, left, right), violet picks up and drops, teal resets, slate for the
 * camera and the horn; crimson hits, cyan dodges, indigo dashes, gold for a special, lime stuns;
 * orange-red launches (a plunger), purple nudges.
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
  attack: 0xd63a4a,
  dodge: 0x22a8c4,
  dash: 0x5b6cf0,
  slide: 0x6a58e0,
  special: 0xe0a91e,
  bomb: 0xc8502a,
  swap: 0x4f8a5a,
  use: 0x2fae8a,
  ally: 0xb07a3a,
  left: 0x2f7fd8,
  right: 0x2f7fd8,
  breathe: 0x3fa8e0,
  stroke: 0x2f62c8,
  manual: 0x8a5cf0,
  stun: 0x78b82a,
  drop: 0xa06cd8,
  launch: 0xf0602a,
  nudge: 0x9a4ad8,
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
  // attack, melee: a sword pointing up to the right
  attack: (g, u) => {
    g.save();
    g.translate(50 * u, 50 * u);
    g.rotate(Math.PI / 4);
    g.scale(1.3, 1.3);
    poly(g, u, [[-7, -26], [0, -36], [7, -26], [7, 8], [-7, 8]]);
    rr(g, -19 * u, 8 * u, 38 * u, 9 * u, 4 * u);
    rr(g, -5 * u, 17 * u, 10 * u, 14 * u, 3 * u);
    g.beginPath(); g.arc(0, 35 * u, 6.5 * u, 0, Math.PI * 2); g.fill();
    g.restore();
  },
  // dodge, roll, evade: an arrow that swerves to the side, the afterimage behind it
  dodge: (g, u) => {
    g.strokeStyle = '#ffffff';
    g.lineWidth = 12 * u;
    g.lineCap = 'round';
    g.beginPath(); g.moveTo(40 * u, 90 * u); g.lineTo(40 * u, 58 * u); g.quadraticCurveTo(40 * u, 32 * u, 64 * u, 32 * u); g.stroke();
    poly(g, u, [[60, 12], [92, 32], [60, 52]]);
    for (const y of [56, 72, 88]) rr(g, 8 * u, (y - 4) * u, 18 * u, 8 * u, 4 * u);
  },
  // dash, sprint: an arrow forward with speed lines behind it
  dash: (g, u) => {
    poly(g, u, [[46, 18], [92, 50], [46, 82], [56, 50]]);
    rr(g, 8 * u, 30 * u, 30 * u, 9 * u, 4.5 * u);
    rr(g, 16 * u, 46 * u, 26 * u, 9 * u, 4.5 * u);
    rr(g, 8 * u, 62 * u, 30 * u, 9 * u, 4.5 * u);
  },
  // slide, duck: an arrow low under a bar
  slide: (g, u) => {
    rr(g, 12 * u, 12 * u, 76 * u, 12 * u, 6 * u);
    rr(g, 8 * u, 62 * u, 52 * u, 16 * u, 8 * u);
    poly(g, u, [[54, 44], [92, 70], [54, 96]]);
  },
  // special, skill: a sparkle
  special: (g, u) => {
    const star = (cx: number, cy: number, ro: number, ri: number) => {
      const pts: number[][] = [];
      for (let i = 0; i < 8; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 4, r = i % 2 ? ri : ro;
        pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
      }
      poly(g, u, pts);
    };
    star(44, 56, 38, 11);
    star(78, 22, 14, 4);
  },
  // bomb, keg, throw: a round bomb with a lit fuse
  bomb: (g, u) => {
    g.beginPath(); g.arc(44 * u, 60 * u, 30 * u, 0, Math.PI * 2); g.fill();
    rr(g, 52 * u, 24 * u, 18 * u, 14 * u, 4 * u);
    g.strokeStyle = '#ffffff';
    line(g, u, 6, [[62, 26], [70, 16], [80, 14]]);
    cut(g, () => { g.beginPath(); g.arc(34 * u, 50 * u, 7 * u, 0, Math.PI * 2); g.fill(); });
    for (const [dx, dy] of [[0, -9], [8, 0], [0, 9], [-8, 0]]) line(g, u, 4, [[86, 12], [86 + dx, 12 + dy]]);
  },
  // swap, reload: two arrows, one each way
  swap: (g, u) => {
    rr(g, 12 * u, 26 * u, 52 * u, 12 * u, 6 * u);
    poly(g, u, [[60, 14], [88, 32], [60, 50]]);
    rr(g, 36 * u, 62 * u, 52 * u, 12 * u, 6 * u);
    poly(g, u, [[40, 50], [12, 68], [40, 86]]);
  },
  // use, interact: a hand with the finger raised to press
  use: (g, u) => {
    rr(g, 34 * u, 8 * u, 14 * u, 50 * u, 7 * u);
    rr(g, 47 * u, 34 * u, 13 * u, 26 * u, 6.5 * u);
    rr(g, 59 * u, 38 * u, 13 * u, 24 * u, 6.5 * u);
    rr(g, 71 * u, 44 * u, 12 * u, 20 * u, 6 * u);
    rr(g, 32 * u, 50 * u, 51 * u, 40 * u, 16 * u);
    g.save();
    g.translate(30 * u, 60 * u);
    g.rotate(-0.6);
    rr(g, -6 * u, -16 * u, 12 * u, 28 * u, 6 * u);
    g.restore();
  },
  // ally, companion, crew: two figures
  ally: (g, u) => {
    g.beginPath(); g.arc(64 * u, 28 * u, 13 * u, 0, Math.PI * 2); g.fill();
    rr(g, 46 * u, 46 * u, 38 * u, 40 * u, 18 * u);
    cut(g, () => { g.beginPath(); g.arc(38 * u, 36 * u, 18 * u, 0, Math.PI * 2); g.fill(); rr(g, 10 * u, 54 * u, 56 * u, 46 * u, 24 * u); });
    g.beginPath(); g.arc(38 * u, 36 * u, 14 * u, 0, Math.PI * 2); g.fill();
    rr(g, 14 * u, 58 * u, 48 * u, 34 * u, 20 * u);
  },
  // left: a broad arrow
  left: (g, u) => poly(g, u, [[8, 50], [48, 12], [48, 34], [90, 34], [90, 66], [48, 66], [48, 88]]),
  // right: a broad arrow
  right: (g, u) => poly(g, u, [[92, 50], [52, 12], [52, 34], [10, 34], [10, 66], [52, 66], [52, 88]]),
  // breathe: air bubbles rising
  breathe: (g, u) => {
    g.strokeStyle = '#ffffff';
    g.lineWidth = 8 * u;
    for (const [x, y, r] of [[40, 64, 22], [70, 34, 13], [44, 18, 8]]) { g.beginPath(); g.arc(x * u, y * u, r * u, 0, Math.PI * 2); g.stroke(); }
  },
  // stroke, swim: an arm's arc over the waves
  stroke: (g, u) => {
    g.strokeStyle = '#ffffff';
    g.lineWidth = 9 * u;
    g.lineCap = 'round';
    g.beginPath(); g.arc(50 * u, 54 * u, 32 * u, Math.PI * 1.05, Math.PI * 1.8); g.stroke();
    poly(g, u, [[86, 46], [62, 22], [86, 18]]);
    for (const y of [70, 86]) {
      g.beginPath();
      for (let x = 10; x <= 90; x += 2) { const yy = y + Math.sin((x / 80) * Math.PI * 3) * 5; if (x === 10) g.moveTo(x * u, yy * u); else g.lineTo(x * u, yy * u); }
      g.stroke();
    }
  },
  // manual: a skateboard tipped up on its back wheels
  manual: (g, u) => {
    g.save();
    g.translate(52 * u, 50 * u);
    g.rotate(-0.38);
    rr(g, -42 * u, -8 * u, 84 * u, 14 * u, 7 * u);
    for (const x of [-24, 24]) { g.beginPath(); g.arc(x * u, 15 * u, 9 * u, 0, Math.PI * 2); g.fill(); }
    g.restore();
    rr(g, 8 * u, 86 * u, 84 * u, 8 * u, 4 * u);
  },
  // stun: a burst
  stun: (g, u) => {
    const pts: number[][] = [];
    for (let i = 0; i < 16; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 8, r = i % 2 ? 22 : 42;
      pts.push([50 + Math.cos(a) * r, 50 + Math.sin(a) * r]);
    }
    poly(g, u, pts);
    cut(g, () => { g.beginPath(); g.arc(50 * u, 50 * u, 12 * u, 0, Math.PI * 2); g.fill(); });
  },
  // drop, release: a ring letting go of an arrow down
  drop: (g, u) => {
    g.strokeStyle = '#ffffff';
    g.lineWidth = 8 * u;
    g.beginPath(); g.arc(50 * u, 18 * u, 10 * u, 0, Math.PI * 2); g.stroke();
    rr(g, 42 * u, 34 * u, 16 * u, 26 * u, 4 * u);
    poly(g, u, [[24, 56], [76, 56], [50, 84]]);
    for (const x of [14, 86]) line(g, u, 7, [[x, 70], [x, 88]]);
  },
  // launch, plunger: a spring that shoots up
  launch: (g, u) => {
    poly(g, u, [[50, 6], [76, 32], [24, 32]]);
    rr(g, 20 * u, 38 * u, 60 * u, 10 * u, 5 * u);
    g.strokeStyle = '#ffffff';
    line(g, u, 6, [[50, 48], [32, 55], [68, 62], [32, 69], [68, 76], [50, 82]]);
    rr(g, 26 * u, 82 * u, 48 * u, 10 * u, 5 * u);
  },
  // nudge, shake the table: the machine knocked aslant, shake marks on both sides
  nudge: (g, u) => {
    g.save();
    g.translate(50 * u, 52 * u);
    g.rotate(-0.2);
    rr(g, -19 * u, -36 * u, 38 * u, 72 * u, 9 * u);
    cut(g, () => {
      g.beginPath(); g.arc(0, -14 * u, 7 * u, 0, Math.PI * 2); g.fill();
      for (const k of [-1, 1]) {
        g.save();
        g.translate(k * 8 * u, 18 * u);
        g.rotate(k * -0.45);
        rr(g, -7 * u, -2.5 * u, 14 * u, 5 * u, 2.5 * u);
        g.restore();
      }
    });
    g.restore();
    g.strokeStyle = '#ffffff';
    line(g, u, 6, [[18, 28], [10, 38], [18, 48], [10, 58], [18, 68]]);
    line(g, u, 6, [[82, 32], [90, 42], [82, 52], [90, 62], [82, 72]]);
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
