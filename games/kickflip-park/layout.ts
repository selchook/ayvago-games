// Kickflip Park is adaptive: portrait 720×1280 on phones, landscape 1280×720 on desktops and
// tablets (decided once at boot). The session's words, cards and touch buttons were placed for
// the tall frame; `ky` moves a height of the portrait frame into the landscape one (the rider sits
// in the lower third of both), and the setup page picks its own layout (setup.ts).
import { isLandscape } from '@core';

export const land = (): boolean => isLandscape();

/** A y of the portrait frame (0–1280) in the frame this run was given. */
export function ky(y: number): number {
  return isLandscape() ? Math.round(y * 0.5625) : y;
}
