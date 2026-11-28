// __TITLE__'s logo. The game is made in Unity, so its menu is drawn there; the studio draws the
// logo from this file (tools/unity-logo/) into the cover, the catalog cards and logo-en.png /
// logo-tr.png, which the game shows as its menu title (docs/unity/AYVAGO_UNITY_SDK.md §5.1, §7).
// Make it the game's own: a display face from src/core/fonts/ that covers Turkish, the game's
// palette and an emblem that says what the game is (reference: games/luna-survey/logo.ts).
// Preview: npm run dev → /tools/unity-logo/?slug=__SLUG__
import type { GameLogo } from '@core';
import { RUSSO_ONE } from '@core/fonts/russo-one';

const INK = '#101626';

/** The emblem behind the title: replace this placeholder badge with the game's own. */
function emblem(c: CanvasRenderingContext2D, size: number): void {
  const r = size * 0.42;
  c.save();
  c.translate(size / 2, size / 2);
  const g = c.createLinearGradient(0, -r, 0, r);
  g.addColorStop(0, '#ffd070');
  g.addColorStop(1, '#ff7a2a');
  c.fillStyle = g;
  c.strokeStyle = INK;
  c.lineWidth = size * 0.03;
  c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill(); c.stroke();
  c.restore();
}

const logo: GameLogo = {
  font: RUSSO_ONE,
  logo: {
    fill: ['#ffffff', '#ffe9b0', '#ffb347'],
    outline: INK,
    depth: '#3a2410',
    size: 128,
    upper: true,
    emblem: { draw: emblem, size: 220, overlap: 0.3 },
  },
};

export default logo;
