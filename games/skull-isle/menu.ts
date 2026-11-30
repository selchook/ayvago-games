// Skull Isle's menu theme (src/core/menu-theme.ts): Pirata One, gold and deep red on weathered
// wood, a rope round the screen, the how-to on the treasure map's parchment (chart.ts) and a
// Jolly Roger behind the logo: a bandana'd skull over two crossed cutlasses, painted on canvas.
// Also the menu's own row (the pirate selector and the MAP button) in the same skin.
import Phaser from 'phaser';
import { t, txt, playSfx, isLandscape, SkinButton, skinImage, themeText, type MenuTheme } from '@core';
import { PIRATA_ONE } from '@core/fonts/pirata-one';
import { paintSheet } from './chart';
import { MAP, DOUBLOON } from './art';
import { HERO, type HeroId } from './defs';
import { loadMeta, saveMeta } from './meta';

const INK = '#2a1206';
/** The run summary's card (PlayScene.showSummary). */
export const SUMMARY_W = 620, SUMMARY_H = 430;
/**
 * The menu row: the pirate board and the MAP button side by side under the Easy / Normal switch.
 * Landscape (1.3): in the right column, the keys' line between the switch and the row. Portrait: a
 * wider board and MAP button across the screen, the keys' line under them.
 */
interface RowSize { sel: number; map: number; h: number; gap: number; knob: number }
const ROW_LAND: RowSize = { sel: 384, map: 124, h: 96, gap: 12, knob: 52 };
const ROW_PORT: RowSize = { sel: 420, map: 196, h: 104, gap: 24, knob: 56 };
const ROW_LEFT = 668;
const rowSize = (): RowSize => (isLandscape() ? ROW_LAND : ROW_PORT);

/** One cutlass along +x: the pommel at the left, the curved blade's tip at the right (unit = size / 100). */
function cutlass(c: CanvasRenderingContext2D, u: number): void {
  c.lineJoin = 'round';
  c.lineWidth = 2.2 * u;
  c.strokeStyle = INK;
  // the blade: a broad, slightly curved back with a clipped point
  const blade = new Path2D();
  blade.moveTo(-14 * u, -3.4 * u);
  blade.quadraticCurveTo(20 * u, -5 * u, 46 * u, -13 * u);
  blade.lineTo(50 * u, -15.5 * u);
  blade.quadraticCurveTo(44 * u, -4 * u, 30 * u, 1.5 * u);
  blade.quadraticCurveTo(10 * u, 6 * u, -14 * u, 4 * u);
  blade.closePath();
  const steel = c.createLinearGradient(0, -12 * u, 0, 6 * u);
  steel.addColorStop(0, '#ffffff'); steel.addColorStop(0.45, '#c9d3dc'); steel.addColorStop(1, '#6b7985');
  c.fillStyle = steel;
  c.fill(blade);
  c.stroke(blade);
  // the fuller along the back
  c.strokeStyle = 'rgba(70,85,100,0.7)'; c.lineWidth = 1.1 * u;
  c.beginPath(); c.moveTo(-10 * u, -1 * u); c.quadraticCurveTo(18 * u, -2.5 * u, 40 * u, -9 * u); c.stroke();
  c.strokeStyle = INK; c.lineWidth = 2.2 * u;
  // the grip with its wraps
  c.fillStyle = '#5a3418';
  c.beginPath(); c.roundRect(-34 * u, -3.4 * u, 18 * u, 6.8 * u, 2 * u); c.fill(); c.stroke();
  c.lineWidth = 1 * u;
  for (let x = -31; x < -17; x += 3.4) { c.beginPath(); c.moveTo(x * u, -3.2 * u); c.lineTo((x + 2) * u, 3.2 * u); c.stroke(); }
  // the brass guard: a cross bar and a knuckle bow round to the pommel
  const gold = c.createLinearGradient(0, -10 * u, 0, 10 * u);
  gold.addColorStop(0, '#fff0a8'); gold.addColorStop(0.5, '#e0a93a'); gold.addColorStop(1, '#8a5a12');
  c.lineWidth = 2.2 * u;
  c.fillStyle = gold;
  c.beginPath(); c.roundRect(-17 * u, -10 * u, 5 * u, 20 * u, 2 * u); c.fill(); c.stroke();
  c.strokeStyle = INK; c.lineWidth = 5.4 * u;
  c.beginPath(); c.moveTo(-15 * u, 8 * u); c.quadraticCurveTo(-26 * u, 15 * u, -37 * u, 3 * u); c.stroke();
  c.strokeStyle = gold; c.lineWidth = 3 * u;
  c.beginPath(); c.moveTo(-15 * u, 8 * u); c.quadraticCurveTo(-26 * u, 15 * u, -37 * u, 3 * u); c.stroke();
  c.strokeStyle = INK; c.lineWidth = 2.2 * u;
  c.fillStyle = gold;
  c.beginPath(); c.arc(-37 * u, 0, 4.4 * u, 0, Math.PI * 2); c.fill(); c.stroke();
}

/** The Jolly Roger behind the logo: two crossed cutlasses, a skull in a red bandana with glinting eyes. */
export function skullEmblem(c: CanvasRenderingContext2D, size: number): void {
  const u = size / 100;
  c.save();
  c.translate(size / 2, size / 2);
  // a soft gold glow so the emblem stands off the backdrop
  const halo = c.createRadialGradient(0, -6 * u, 6 * u, 0, -6 * u, 50 * u);
  halo.addColorStop(0, 'rgba(255,200,90,0.35)'); halo.addColorStop(1, 'rgba(255,200,90,0)');
  c.fillStyle = halo;
  c.fillRect(-50 * u, -50 * u, 100 * u, 100 * u);
  // handles up: the brass hilts stand out over the skull's shoulders, the blades cross behind it
  for (const s of [1, -1]) {
    c.save();
    c.scale(s, 1);
    c.translate(0, 9 * u);
    c.rotate(0.62);
    cutlass(c, u * 1.18);
    c.restore();
  }
  c.shadowColor = 'transparent';
  c.lineJoin = 'round';
  c.lineWidth = 2.4 * u;
  c.strokeStyle = INK;
  // the skull
  const head = new Path2D();
  head.moveTo(-25 * u, 2 * u);
  head.bezierCurveTo(-29 * u, -22 * u, -15 * u, -34 * u, 0, -34 * u);
  head.bezierCurveTo(15 * u, -34 * u, 29 * u, -22 * u, 25 * u, 2 * u);
  head.quadraticCurveTo(23.5 * u, 10 * u, 17 * u, 13 * u);
  head.lineTo(15.5 * u, 23 * u);
  head.quadraticCurveTo(0, 30 * u, -15.5 * u, 23 * u);
  head.lineTo(-17 * u, 13 * u);
  head.quadraticCurveTo(-23.5 * u, 10 * u, -25 * u, 2 * u);
  head.closePath();
  const bone = c.createRadialGradient(-8 * u, -16 * u, 2 * u, 0, -4 * u, 36 * u);
  bone.addColorStop(0, '#fffdf2'); bone.addColorStop(0.6, '#efe2bf'); bone.addColorStop(1, '#bfa874');
  c.fillStyle = bone;
  c.fill(head);
  c.stroke(head);
  // eye sockets with a red glint, the nose, the teeth, a crack
  c.fillStyle = INK;
  for (const s of [-1, 1]) {
    c.beginPath(); c.ellipse(s * 10.5 * u, -3 * u, 7.6 * u, 8.6 * u, s * 0.25, 0, Math.PI * 2); c.fill();
  }
  c.save();
  c.shadowColor = 'rgba(255,60,40,0.95)'; c.shadowBlur = 6 * u;
  c.fillStyle = '#ff4a2e';
  for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 10 * u, -2 * u, 2.3 * u, 0, Math.PI * 2); c.fill(); }
  c.restore();
  c.fillStyle = INK;
  c.beginPath(); c.moveTo(0, 5 * u); c.lineTo(-3.8 * u, 12 * u); c.quadraticCurveTo(0, 13.8 * u, 3.8 * u, 12 * u); c.closePath(); c.fill();
  c.lineWidth = 1.6 * u;
  c.beginPath(); c.moveTo(-12 * u, 19 * u); c.quadraticCurveTo(0, 21.5 * u, 12 * u, 19 * u); c.stroke();
  for (const x of [-8, -4, 0, 4, 8]) { c.beginPath(); c.moveTo(x * u, 15.5 * u + Math.abs(x) * 0.12 * u); c.lineTo(x * u, 24 * u - Math.abs(x) * 0.2 * u); c.stroke(); }
  c.lineWidth = 1.4 * u;
  c.beginPath(); c.moveTo(-14 * u, -18 * u); c.lineTo(-11 * u, -14 * u); c.lineTo(-14.5 * u, -11 * u); c.stroke();
  // the bandana over the crown, knotted on the right, its tails flying
  c.lineWidth = 2.2 * u;
  const red = c.createLinearGradient(0, -36 * u, 0, -12 * u);
  red.addColorStop(0, '#d8343c'); red.addColorStop(1, '#8e1c22');
  c.fillStyle = red;
  const band = new Path2D();
  band.moveTo(-26.5 * u, -11 * u);
  band.bezierCurveTo(-28 * u, -27 * u, -15 * u, -36.5 * u, 0, -36.5 * u);
  band.bezierCurveTo(15 * u, -36.5 * u, 28 * u, -27 * u, 26.5 * u, -11 * u);
  band.quadraticCurveTo(0, -19 * u, -26.5 * u, -11 * u);
  band.closePath();
  c.fill(band); c.stroke(band);
  c.fillStyle = 'rgba(255,240,215,0.9)';
  for (const [x, y] of [[-15, -25], [-3, -31], [9, -27], [19, -20], [-21, -16], [3, -22]]) {
    c.beginPath(); c.arc(x * u, y * u, 1.7 * u, 0, Math.PI * 2); c.fill();
  }
  c.fillStyle = red;
  for (const [x1, y1, x2, y2] of [[38, -8, 36, -2], [40, -18, 43, -13]]) {
    c.beginPath(); c.moveTo(25 * u, -14 * u); c.quadraticCurveTo(32 * u, -14 * u, x1 * u, y1 * u); c.lineTo(x2 * u, y2 * u); c.quadraticCurveTo(30 * u, -8 * u, 25 * u, -10 * u); c.closePath(); c.fill(); c.stroke();
  }
  c.beginPath(); c.arc(26 * u, -12.5 * u, 3.6 * u, 0, Math.PI * 2); c.fill(); c.stroke();
  c.restore();
}

export const SKULL_THEME: MenuTheme = {
  font: PIRATA_ONE,
  palette: {
    primary: 0x8e1c22, secondary: 0x8a5a2e, board: 0x3d2614, trim: 0xe0a93a,
    label: '#ffe39a', labelStroke: '#2a1206', muted: '#c9a77a', accent: '#ffd23f',
    heading: '#8e1c22', body: '#3a2210', icon: 0xfff0c8, shade: 0x061018,
  },
  logo: {
    fill: ['#fff7c8', '#ffd23f', '#f0a020', '#a85a0c'],
    outline: INK,
    rim: '#7a1018',
    depth: '#5a0e12',
    size: 150,
    emblem: { draw: skullEmblem, size: 250, overlap: 0.28 },
  },
  skin: 'plank',
  // the pirate board, its arrow knobs and the MAP button (menuRow), in this run's orientation
  get pieces() {
    const r = rowSize();
    return [{ kind: 'board' as const, w: r.sel, h: r.h }, { kind: 'round' as const, w: r.knob, h: r.knob }, { kind: 'button' as const, w: r.map, h: r.h }];
  },
  // dim: the backdrop's darkening (main.ts drew it as its own layer before the theme)
  frame: { border: 'rope', notes: (c, w, h) => paintSheet(c, w, h, 31), vignette: 0.6, dim: 0.34 },
  // the pause and the result screen wear the same (the parchment card, the Jolly Roger on top);
  // DEFEATED is the result's heading (PlayScene.finish), painted ahead with the rest
  overlays: { titles: ['defeated'] },
  // the run summary's parchment (PlayScene.showSummary)
  cards: [{ w: SUMMARY_W, h: SUMMARY_H }],
};

/**
 * The pirate selector and the MAP button, the row under the difficulty switch (H and M on the
 * keyboard). `onHero` swaps the backdrop's pirate; `open` shows the treasure map.
 */
export function menuRow(scene: Phaser.Scene, x: number, y: number, onHero: (id: HeroId) => void, open: () => void): { refresh: () => void } {
  const land = isLandscape();
  const { sel: SEL_W, map: MAP_W, h: ROW_H, gap: ROW_GAP, knob: KNOB } = rowSize();
  /** The room for the pirate's name and line between the arrows. */
  const TEXT_W = land ? SEL_W - 2 * 66 : 270;
  const touch = scene.sys.game.device.input.touch;
  // landscape: the right column starts clear of PLAY's right end (the core centres the option at x)
  const left = land ? Math.max(x - (SEL_W + ROW_GAP + MAP_W) / 2, ROW_LEFT) : x - (SEL_W + ROW_GAP + MAP_W) / 2;
  const sel = scene.add.container(left + SEL_W / 2, y + 4);
  sel.add(skinImage(scene, 0, 0, 'board', SEL_W, ROW_H));
  const name = themeText(scene, 0, land ? -21 : -22, '', { size: land ? 36 : 40 });
  const desc = txt(scene, 0, 18, '', { size: 16, color: '#f3e3c0', strokeThickness: 0, shadow: false, wrap: TEXT_W });
  sel.add([name, desc]);
  const arrow = (dx: number, dir: 1 | -1) => {
    const knob = skinImage(scene, dx, 0, 'round', KNOB, KNOB);
    const g = scene.add.graphics();
    const u = KNOB / 52;
    g.fillStyle(0x2a1206, 1).fillTriangle(dx + dir * 13 * u, 1, dx - dir * 8 * u, -13 * u, dx - dir * 8 * u, 15 * u);
    g.fillStyle(0xffd23f, 1).fillTriangle(dx + dir * 11 * u, 0, dx - dir * 6 * u, -10 * u, dx - dir * 6 * u, 10 * u);
    const hit = scene.add.zone(dx, 0, land ? 84 : 90, ROW_H).setInteractive({ useHandCursor: true });
    hit.on('pointerdown', () => knob.setScale(0.92));
    hit.on('pointerout', () => knob.setScale(1));
    hit.on('pointerup', () => { knob.setScale(1); cycle(dir); });
    sel.add([knob, g, hit]);
  };
  const ax = land ? SEL_W / 2 - 34 : 170;
  arrow(-ax, -1);
  arrow(ax, 1);
  const show = () => {
    const mm = loadMeta();
    name.setText(t('h_' + mm.hero)).setScale(1);
    if (name.width > TEXT_W) name.setScale(TEXT_W / name.width);
    desc.setText(t('hd_' + mm.hero));
    desc.setScale(desc.height > 44 ? 44 / desc.height : 1);
    name.setColor('#' + Phaser.Display.Color.IntegerToColor(HERO[mm.hero].color).lighten(12).color.toString(16).padStart(6, '0'));
  };
  const cycle = (dir: 1 | -1) => {
    const mm = loadMeta();
    const list = mm.heroes;
    const i = list.indexOf(mm.hero);
    mm.hero = list[(i + dir + list.length) % list.length] as HeroId;
    saveMeta(mm);
    playSfx(scene, 'move', { volume: 0.4 });
    show();
    scene.tweens.add({ targets: sel, scale: 1.04, duration: 80, yoyo: true });
    onHero(mm.hero);
  };
  show();

  // the MAP button: landscape, the chart over its label and the purse of doubloons on a tag at its
  // top-right corner; portrait, the chart beside its label and the purse under them
  const mx = left + SEL_W + ROW_GAP + MAP_W / 2;
  const map = new SkinButton(scene, mx, y + 4, t('map'), open, { width: MAP_W, height: ROW_H, size: land ? 30 : 36 });
  const mapIcon = scene.add.image(0, -17, MAP).setDisplaySize(40, 40);
  map.add(mapIcon);
  const tag = scene.add.graphics();
  const coin = scene.add.image(0, 0, DOUBLOON).setDisplaySize(land ? 22 : 24, land ? 22 : 24);
  const count = txt(scene, 0, 0, '', { size: land ? 19 : 22, color: '#fff3c4', strokeThickness: 4 });
  if (land) scene.add.container(mx + MAP_W / 2 - 10, y + 4 - ROW_H / 2 - 4, [tag, coin, count]);
  else map.add([coin, count]);
  const label = () => {
    count.setText(String(loadMeta().doubloons));
    if (!land) {
      map.setText(t('map')).fitLabel(MAP_W - 84);
      const lw = map.label.displayWidth, total = 40 + 8 + lw;
      mapIcon.setPosition(-total / 2 + 20, -16);
      map.label.setX(-total / 2 + 48 + lw / 2);
      map.setLabelY(-16);
      const cw = 24 + 6 + count.width;
      coin.setPosition(-cw / 2 + 12, 24);
      count.setPosition(-cw / 2 + 30 + count.width / 2, 24);
      return;
    }
    map.setText(t('map')).fitLabel(MAP_W - 20);
    map.label.setX(0);
    map.setLabelY(22);
    const cw = 22 + 5 + count.width, w = cw + 18;
    tag.clear().fillStyle(0x000000, 0.35).fillRoundedRect(-w + 2, -13, w, 30, 15)
      .fillStyle(0x3d2614, 1).fillRoundedRect(-w, -15, w, 30, 15).lineStyle(2, 0xe0a93a, 1).strokeRoundedRect(-w, -15, w, 30, 15);
    coin.setPosition(-w + 9 + 11, 0);
    count.setPosition(-w + 9 + 27 + count.width / 2, 0);
  };
  label();
  scene.input.keyboard?.on('keydown-H', () => cycle(1));
  // the keys' line between the Easy / Normal switch and the row (landscape) or under the row (portrait)
  const keysY = land ? y - ROW_H / 2 - 14 : y + 76;
  if (!touch) txt(scene, left + (SEL_W + ROW_GAP + MAP_W) / 2, keysY, t('heroKeys'), { size: 17, color: '#e8d6a8', strokeThickness: 3, shadow: false });
  return { refresh: () => { label(); show(); } };
}
