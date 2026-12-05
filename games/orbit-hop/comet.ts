// Where a comet may fly. Pure (no Phaser), so `node` can check it over many random spawns.

/** A comet enters at x = -80 (or 800) and is removed past x = 920 (or -200): 1000 px of crossing. */
export const COMET_CROSS = 1000;
/** Clear height a comet's whole path keeps from the orbit the ship is on, beyond the orbit radius. */
export const COMET_MARGIN = 70;
/** Most vertical drift of a comet, px/s either way. */
export const COMET_DRIFT = 60;

export interface CometPath { y: number; vy: number; speed: number }

/**
 * Picks a comet's start height, drift and speed. Comets threaten the flights, never the orbit the
 * ship is on (it can't dodge there): the start height keeps `COMET_MARGIN` px outside the orbit band
 * (`orbitY ± orbit`), and the drift is limited so that, over the whole crossing, the comet never
 * comes closer than that either. Returns null when no clear height was found (no comet this time).
 * `int(min, max)` is an inclusive random integer.
 */
export function cometPath(
  int: (min: number, max: number) => number, camY: number, orbitY: number, orbit: number, level: number,
): CometPath | null {
  const band = orbit + COMET_MARGIN;
  let y = camY + int(260, 1000);
  for (let tries = 0; tries < 10 && Math.abs(y - orbitY) < band; tries++) y = camY + int(200, 1000);
  if (Math.abs(y - orbitY) < band) return null;
  const speed = int(260, 340) + level * 18;
  // px/s it may still drift toward the orbit and stay clear for the whole crossing
  const room = Math.min(COMET_DRIFT, Math.floor((Math.abs(y - orbitY) - band) / (COMET_CROSS / speed)));
  const vy = y < orbitY ? int(-COMET_DRIFT, room) : int(-room, COMET_DRIFT);
  return { y, vy, speed };
}
