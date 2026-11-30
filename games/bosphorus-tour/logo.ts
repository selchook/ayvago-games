// Bosphorus Tour's logo (İstanbul Vapuru in Turkish). The game is made in Unity, so its menu is
// drawn there; the studio draws the logo from this file (tools/unity-logo/) with the same renderLogo
// as a Phaser game's themed menu, into the cover, the catalog cards and logo-en.png / logo-tr.png,
// which the game shows as its menu title. Baloo 2 (ExtraBold, latin + latin-ext) covers Turkish
// (ç ğ ı İ ö ş ü). The emblem is the game's ferry on the Marmara: no landmarks, no religious imagery.
import type { GameLogo } from '@core';
import { BALOO_2 } from '@core/fonts/baloo-2';

const NAVY = '#0b2a4a';
const SEA = '#1f6fa8';
const ORANGE = '#ff7a1a';
const WHITE = '#ffffff';
const RED = '#e30a17';

/** A round lifebuoy badge: a white city ferry with an orange stripe and funnel on blue waves. */
function ferryBadge(c: CanvasRenderingContext2D, size: number): void {
  const u = size / 100;
  const P = (n: number) => n * u;
  c.save();
  c.translate(size / 2, size / 2);
  c.lineJoin = 'round';
  c.lineCap = 'round';

  // a soft sea-blue glow behind the badge
  const halo = c.createRadialGradient(0, 0, P(24), 0, 0, P(50));
  halo.addColorStop(0, 'rgba(31,111,168,0.45)');
  halo.addColorStop(1, 'rgba(31,111,168,0)');
  c.fillStyle = halo;
  c.fillRect(-P(50), -P(50), P(100), P(100));

  // the lifebuoy ring: four orange and four white segments, outlined in navy
  const R0 = 34, R1 = 43;
  for (let i = 0; i < 8; i++) {
    const a0 = -Math.PI / 2 + (i * Math.PI) / 4 - Math.PI / 8;
    const a1 = a0 + Math.PI / 4;
    const seg = c.createLinearGradient(0, -P(R1), 0, P(R1));
    if (i % 2 === 0) { seg.addColorStop(0, '#ffa560'); seg.addColorStop(1, '#e85f00'); }
    else { seg.addColorStop(0, WHITE); seg.addColorStop(1, '#c9d8e6'); }
    c.fillStyle = seg;
    c.beginPath();
    c.arc(0, 0, P(R1), a0, a1);
    c.arc(0, 0, P(R0), a1, a0, true);
    c.closePath();
    c.fill();
  }
  // the rope across the white segments
  c.strokeStyle = 'rgba(11,42,74,0.55)';
  c.lineWidth = P(1.2);
  for (let i = 1; i < 8; i += 2) {
    const a = -Math.PI / 2 + (i * Math.PI) / 4;
    c.beginPath();
    c.arc(0, 0, P((R0 + R1) / 2), a - 0.22, a + 0.22);
    c.stroke();
  }
  c.strokeStyle = NAVY;
  c.lineWidth = P(2.6);
  c.beginPath(); c.arc(0, 0, P(R1), 0, Math.PI * 2); c.stroke();
  c.lineWidth = P(1.6);
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 4 - Math.PI / 8;
    c.beginPath();
    c.moveTo(Math.cos(a) * P(R0), Math.sin(a) * P(R0));
    c.lineTo(Math.cos(a) * P(R1), Math.sin(a) * P(R1));
    c.stroke();
  }

  // the scene inside the ring
  c.save();
  c.beginPath(); c.arc(0, 0, P(R0), 0, Math.PI * 2); c.clip();
  // a warm morning sky over the Marmara
  const sky = c.createLinearGradient(0, -P(R0), 0, P(6));
  sky.addColorStop(0, '#7cc8f2');
  sky.addColorStop(0.65, '#cfeaf8');
  sky.addColorStop(1, '#ffe2bd');
  c.fillStyle = sky;
  c.fillRect(-P(R0), -P(R0), P(2 * R0), P(2 * R0));
  // the sun, low on the left
  const sun = c.createRadialGradient(P(-17), P(-13), 0, P(-17), P(-13), P(12));
  sun.addColorStop(0, 'rgba(255,214,140,1)');
  sun.addColorStop(0.45, 'rgba(255,170,80,0.9)');
  sun.addColorStop(1, 'rgba(255,150,60,0)');
  c.fillStyle = sun;
  c.beginPath(); c.arc(P(-17), P(-13), P(12), 0, Math.PI * 2); c.fill();
  // the islands, low and blue on the horizon
  c.fillStyle = '#7da7c8';
  c.beginPath();
  c.moveTo(-P(R0), P(4));
  c.quadraticCurveTo(P(-26), P(-3), P(-17), P(1));
  c.quadraticCurveTo(P(-12), P(-1), P(-7), P(4));
  c.closePath(); c.fill();
  c.beginPath();
  c.moveTo(P(12), P(4));
  c.quadraticCurveTo(P(20), P(-4), P(28), P(0));
  c.quadraticCurveTo(P(32), P(1), P(R0), P(4));
  c.closePath(); c.fill();
  // the sea
  const sea = c.createLinearGradient(0, P(3), 0, P(R0));
  sea.addColorStop(0, '#3f8ec4');
  sea.addColorStop(0.35, SEA);
  sea.addColorStop(1, NAVY);
  c.fillStyle = sea;
  c.fillRect(-P(R0), P(3.5), P(2 * R0), P(R0));

  // the ferry, bow to the right
  // the wake behind the stern
  c.fillStyle = 'rgba(255,255,255,0.85)';
  c.beginPath();
  c.moveTo(P(-22), P(13));
  c.quadraticCurveTo(P(-30), P(15.5), P(-36), P(13.5));
  c.quadraticCurveTo(P(-30), P(12), P(-24), P(10.5));
  c.closePath(); c.fill();
  // the superstructure: the main deck and the bridge deck, with their windows
  const deck = (x0: number, y0: number, x1: number, y1: number) => {
    const g = c.createLinearGradient(0, P(y0), 0, P(y1));
    g.addColorStop(0, WHITE);
    g.addColorStop(1, '#d6e2ee');
    c.fillStyle = g;
    c.strokeStyle = NAVY;
    c.lineWidth = P(1.4);
    c.beginPath(); c.rect(P(x0), P(y0), P(x1 - x0), P(y1 - y0)); c.fill(); c.stroke();
  };
  // the funnel behind the bridge: orange with a navy cap, leaning back a little
  c.fillStyle = ORANGE;
  c.strokeStyle = NAVY;
  c.lineWidth = P(1.4);
  c.beginPath();
  c.moveTo(P(-3), P(-9)); c.lineTo(P(-5.5), P(-21)); c.lineTo(P(3.5), P(-21)); c.lineTo(P(5), P(-9));
  c.closePath(); c.fill(); c.stroke();
  c.fillStyle = NAVY;
  c.beginPath();
  c.moveTo(P(-5.2), P(-19.5)); c.lineTo(P(-5.6), P(-21.5)); c.lineTo(P(3.6), P(-21.5)); c.lineTo(P(3.8), P(-19.5));
  c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.35)';
  c.fillRect(P(-3.4), P(-18), P(1.6), P(8));
  // a wisp of steam
  c.fillStyle = 'rgba(255,255,255,0.75)';
  for (const [x, y, r] of [[-8, -24, 2.6], [-12.5, -26, 2.1], [-16.5, -27, 1.6]]) {
    c.beginPath(); c.arc(P(x), P(y), P(r), 0, Math.PI * 2); c.fill();
  }
  deck(-20, -3, 17, 3.5);
  deck(-10, -9, 11, -3);
  c.fillStyle = NAVY;
  for (let x = -18; x <= 13; x += 4.2) c.fillRect(P(x), P(-1.4), P(2.6), P(2.4));
  c.fillStyle = '#3f8ec4';
  for (let x = -8; x <= 7; x += 3.6) c.fillRect(P(x), P(-7.6), P(2.4), P(2.6));
  // the mast at the bow
  c.strokeStyle = NAVY;
  c.lineWidth = P(1.2);
  c.beginPath(); c.moveTo(P(14), P(-3)); c.lineTo(P(14), P(-15)); c.stroke();
  // the hull: white, a sheer that rises to the bow, the orange stripe and a navy boot top
  const hull = new Path2D();
  hull.moveTo(P(-27), P(3));
  hull.lineTo(P(29), P(1));
  hull.quadraticCurveTo(P(27), P(9), P(22), P(13.5));
  hull.lineTo(P(-23), P(13.5));
  hull.quadraticCurveTo(P(-27), P(9), P(-27), P(3));
  hull.closePath();
  const hg = c.createLinearGradient(0, P(1), 0, P(13.5));
  hg.addColorStop(0, WHITE);
  hg.addColorStop(1, '#cddbe8');
  c.fillStyle = hg;
  c.fill(hull);
  c.save();
  c.clip(hull);
  c.fillStyle = ORANGE;
  c.beginPath();
  c.moveTo(P(-28), P(6.2)); c.lineTo(P(30), P(4.4)); c.lineTo(P(30), P(7.4)); c.lineTo(P(-28), P(9.2));
  c.closePath(); c.fill();
  c.fillStyle = NAVY;
  c.fillRect(P(-30), P(11.4), P(60), P(3));
  c.restore();
  c.strokeStyle = NAVY;
  c.lineWidth = P(1.6);
  c.stroke(hull);
  // the Turkish flag at the stern: red, a white crescent and star
  c.strokeStyle = NAVY;
  c.lineWidth = P(1);
  c.beginPath(); c.moveTo(P(-25), P(3)); c.lineTo(P(-25), P(-11)); c.stroke();
  c.fillStyle = RED;
  c.beginPath();
  c.moveTo(P(-25), P(-11));
  c.quadraticCurveTo(P(-21.5), P(-12.4), P(-17), P(-11));
  c.lineTo(P(-17), P(-5.4));
  c.quadraticCurveTo(P(-21.5), P(-6.8), P(-25), P(-5.4));
  c.closePath(); c.fill();
  c.fillStyle = WHITE;
  c.beginPath(); c.arc(P(-22.3), P(-8.2), P(1.9), 0, Math.PI * 2); c.fill();
  c.fillStyle = RED;
  c.beginPath(); c.arc(P(-21.7), P(-8.2), P(1.5), 0, Math.PI * 2); c.fill();
  c.fillStyle = WHITE;
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? P(1.1) : P(0.45);
    const x = P(-19.3) + Math.cos(a) * r, y = P(-8.2) + Math.sin(a) * r;
    if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
  }
  c.closePath(); c.fill();

  // the bow wave and the crests of the waves in front
  c.strokeStyle = 'rgba(255,255,255,0.9)';
  c.lineWidth = P(1.6);
  c.beginPath(); c.moveTo(P(21), P(13.5)); c.quadraticCurveTo(P(27), P(12), P(31), P(15)); c.stroke();
  const wave = (y: number, x0: number, x1: number, a: number) => {
    c.strokeStyle = `rgba(255,255,255,${a})`;
    c.beginPath();
    for (let x = x0; x < x1; x += 8) {
      c.moveTo(P(x), P(y));
      c.quadraticCurveTo(P(x + 2), P(y - 2.2), P(x + 4), P(y));
      c.quadraticCurveTo(P(x + 6), P(y + 2.2), P(x + 8), P(y));
    }
    c.stroke();
  };
  c.lineWidth = P(1.5);
  wave(18, -36, 36, 0.75);
  wave(24.5, -32, 36, 0.55);
  wave(30.5, -36, 36, 0.4);

  // two seagulls over the ferry
  c.strokeStyle = NAVY;
  c.lineWidth = P(1.3);
  for (const [x, y, s] of [[17, -22, 1], [24, -15, 0.7]]) {
    c.beginPath();
    c.moveTo(P(x - 4 * s), P(y));
    c.quadraticCurveTo(P(x - 2 * s), P(y - 2.4 * s), P(x), P(y));
    c.quadraticCurveTo(P(x + 2 * s), P(y - 2.4 * s), P(x + 4 * s), P(y));
    c.stroke();
  }
  c.restore();

  // the inner edge of the ring
  c.strokeStyle = NAVY;
  c.lineWidth = P(2.4);
  c.beginPath(); c.arc(0, 0, P(R0), 0, Math.PI * 2); c.stroke();
  c.restore();
}

const logo: GameLogo = {
  font: BALOO_2,
  logo: {
    fill: [WHITE, '#eaf7ff', '#a8dbf7', '#5aaee0'],
    outline: NAVY,
    rim: ORANGE,
    depth: '#123f6b',
    size: 128,
    upper: true,
    emblem: { draw: ferryBadge, size: 250, overlap: 0.3 },
  },
};

export default logo;
