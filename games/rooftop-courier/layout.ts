// Rooftop Courier: where the Play scene's floating pieces go, per orientation (the game is adaptive:
// portrait 720×1280 on phones, landscape 1280×720 on desktops and tablets). Portrait keeps the
// places the game was designed with; landscape fits the same bands into the short screen: the HUD
// in two rows, the banners and cards in the band under it, the tips under the courier.
import Phaser from 'phaser';

export interface Lay {
  land: boolean;
  /** The banner band's centre and the delivery stamp's. */
  bannerY: number; stampY: number;
  /** Where small lines may float. */
  popTop: number; popBottom: number;
  /** A one-line tip (under the courier), the tutorial card, the power-up hint card, a toast. */
  tipY: number; tutY: number; hintY: number; toastY: number;
  /** The run's summary card. */
  summaryY: number;
  /** Words that want a spot near the middle (a streak, the district ahead, the tutorial's "nice"). */
  streakY: number; soonY: number; niceY: number; burstY: number;
  /** The band a word by the courier is kept in. */
  atTop: number; atBottom: number;
}

export function lay(scene: Phaser.Scene): Lay {
  const { width: W, height: H } = scene.scale;
  if (W <= H) {
    return {
      land: false, bannerY: 360, stampY: 505, popTop: 320, popBottom: 1060,
      tipY: 960, tutY: 265, hintY: 278, toastY: 250, summaryY: 620,
      streakY: 610, soonY: 640, niceY: 520, burstY: 400, atTop: 330, atBottom: 980,
    };
  }
  return {
    land: true, bannerY: 222, stampY: 268, popTop: 150, popBottom: H - 20,
    tipY: H - 88, tutY: 222, hintY: 222, toastY: 186, summaryY: H / 2,
    streakY: 380, soonY: 400, niceY: 310, burstY: 240, atTop: 170, atBottom: H - 60,
  };
}
