// Luna Survey's logo. The game is made in Unity, so its menu is drawn there; the studio draws the
// logo from this file (tools/unity-logo/) with the same renderLogo as a Phaser game's themed menu,
// into the cover, the catalog cards and logo-en.png / logo-tr.png, which the game shows as its menu
// title. Audiowide covers Turkish (ç ğ ı İ ö ş ü).
import type { GameLogo } from '@core';
import { AUDIOWIDE } from '@core/fonts/audiowide';

const INK = '#0b1222';
const ORANGE = '#ff8a2a';
const CYAN = '#3ec8ff';

/** A round survey badge: the radar scope over the Moon's horizon, a sample marker in its sweep. */
function surveyBadge(c: CanvasRenderingContext2D, size: number): void {
  const u = size / 100;
  const P = (n: number) => n * u;
  c.save();
  c.translate(size / 2, size / 2);
  // a soft cyan glow behind the badge
  const halo = c.createRadialGradient(0, 0, P(22), 0, 0, P(50));
  halo.addColorStop(0, 'rgba(62,200,255,0.38)');
  halo.addColorStop(1, 'rgba(62,200,255,0)');
  c.fillStyle = halo;
  c.fillRect(-P(50), -P(50), P(100), P(100));

  // the steel ring with the scope's ticks
  const ring = c.createLinearGradient(0, -P(43), 0, P(43));
  ring.addColorStop(0, '#e8f0fa');
  ring.addColorStop(0.5, '#9fb2c8');
  ring.addColorStop(1, '#56677f');
  c.fillStyle = ring;
  c.strokeStyle = INK;
  c.lineWidth = P(2.6);
  c.beginPath(); c.arc(0, 0, P(43), 0, Math.PI * 2); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(11,18,34,0.75)';
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    const r0 = i % 3 === 0 ? P(36.5) : P(38.5);
    c.lineWidth = i % 3 === 0 ? P(1.6) : P(0.9);
    c.beginPath();
    c.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
    c.lineTo(Math.cos(a) * P(41), Math.sin(a) * P(41));
    c.stroke();
  }

  // the scope: night sky, the Moon's horizon, the radar sweep
  c.save();
  c.beginPath(); c.arc(0, 0, P(35), 0, Math.PI * 2); c.clip();
  const sky = c.createLinearGradient(0, -P(35), 0, P(35));
  sky.addColorStop(0, '#071026');
  sky.addColorStop(1, '#14264e');
  c.fillStyle = sky;
  c.fillRect(-P(35), -P(35), P(70), P(70));
  c.fillStyle = '#ffffff';
  for (const [x, y, r] of [[-22, -16, 1.1], [-9, -27, 0.8], [17, -23, 1.2], [26, -6, 0.8], [-27, -1, 0.7], [6, -12, 0.6]]) {
    c.beginPath(); c.arc(P(x), P(y), P(r), 0, Math.PI * 2); c.fill();
  }
  // the Earth, small and far
  const earth = c.createRadialGradient(P(-15), P(-12), P(0.5), P(-14), P(-11), P(6));
  earth.addColorStop(0, '#a6e2ff');
  earth.addColorStop(0.7, '#2a6ac8');
  earth.addColorStop(1, '#10306a');
  c.fillStyle = earth;
  c.beginPath(); c.arc(P(-14), P(-11), P(5.5), 0, Math.PI * 2); c.fill();
  // the Moon's surface: a big curved horizon with craters
  const ground = c.createLinearGradient(0, P(4), 0, P(35));
  ground.addColorStop(0, '#c9cfd8');
  ground.addColorStop(1, '#6d7686');
  c.fillStyle = ground;
  c.beginPath(); c.arc(0, P(64), P(58), 0, Math.PI * 2); c.fill();
  for (const [x, y, rx] of [[-16, 18, 5.5], [9, 14, 3.6], [19, 25, 4.8], [-3, 27, 3], [-24, 28, 3.4]]) {
    c.fillStyle = 'rgba(70,80,96,0.55)';
    c.beginPath(); c.ellipse(P(x), P(y), P(rx), P(rx * 0.42), 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.35)';
    c.beginPath(); c.ellipse(P(x), P(y + rx * 0.16), P(rx * 0.8), P(rx * 0.26), 0, 0, Math.PI); c.fill();
  }
  // the sweep: a cyan wedge fading behind its leading edge
  const lead = -0.62;
  for (let i = 0; i < 18; i++) {
    const a0 = lead - (i + 1) * 0.06, a1 = lead - i * 0.06;
    c.fillStyle = `rgba(62,200,255,${0.36 * (1 - i / 18)})`;
    c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, P(35), a0, a1); c.closePath(); c.fill();
  }
  c.strokeStyle = CYAN;
  c.lineWidth = P(1.6);
  c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(lead) * P(35), Math.sin(lead) * P(35)); c.stroke();
  // range rings and cross hairs
  c.strokeStyle = 'rgba(62,200,255,0.45)';
  c.lineWidth = P(0.8);
  for (const r of [12, 24]) { c.beginPath(); c.arc(0, 0, P(r), 0, Math.PI * 2); c.stroke(); }
  c.beginPath(); c.moveTo(-P(35), 0); c.lineTo(P(35), 0); c.moveTo(0, -P(35)); c.lineTo(0, P(35)); c.stroke();
  c.restore();

  // the sample marker the sweep has just found: an orange diamond with a glow
  const [mx, my] = [P(15), P(-15)];
  const glow = c.createRadialGradient(mx, my, 0, mx, my, P(11));
  glow.addColorStop(0, 'rgba(255,160,70,0.85)');
  glow.addColorStop(1, 'rgba(255,138,42,0)');
  c.fillStyle = glow;
  c.beginPath(); c.arc(mx, my, P(11), 0, Math.PI * 2); c.fill();
  c.fillStyle = ORANGE;
  c.strokeStyle = INK;
  c.lineWidth = P(1.6);
  c.beginPath();
  c.moveTo(mx, my - P(6.5)); c.lineTo(mx + P(5), my); c.lineTo(mx, my + P(6.5)); c.lineTo(mx - P(5), my);
  c.closePath(); c.fill(); c.stroke();
  c.fillStyle = 'rgba(255,240,210,0.9)';
  c.beginPath(); c.moveTo(mx, my - P(4.4)); c.lineTo(mx + P(2.2), my - P(0.6)); c.lineTo(mx - P(1.2), my - P(0.6)); c.closePath(); c.fill();
  // the scope's hub
  c.fillStyle = CYAN;
  c.beginPath(); c.arc(0, 0, P(2.2), 0, Math.PI * 2); c.fill();

  c.strokeStyle = INK;
  c.lineWidth = P(2.6);
  c.beginPath(); c.arc(0, 0, P(35), 0, Math.PI * 2); c.stroke();
  // three orange studs on the ring, like the base's beacons
  for (const a of [-2.25, -Math.PI / 2, -0.89]) {
    c.fillStyle = ORANGE;
    c.beginPath(); c.arc(Math.cos(a) * P(39.5), Math.sin(a) * P(39.5), P(3.4), 0, Math.PI * 2); c.fill();
    c.lineWidth = P(1.3); c.stroke();
  }
  c.restore();
}

const logo: GameLogo = {
  font: AUDIOWIDE,
  logo: {
    fill: ['#ffffff', '#e9f2ff', '#a9bdd6', '#71839e'],
    outline: INK,
    rim: ORANGE,
    depth: '#24304a',
    size: 128,
    upper: true,
    emblem: { draw: surveyBadge, size: 250, overlap: 0.3 },
  },
};

export default logo;
