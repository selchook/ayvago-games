// Golden Podium is adaptive: landscape 1280×720 on desktops and tablets, portrait 720×1280 on
// phones (decided once at boot). Every screen-space place of play reads its spot from here, so
// both shapes are laid out on purpose: the thumb buttons in the bottom corners, the meter between
// them in landscape and above them in portrait, the hint along the foot, the big words in the
// band above the athletes, and the portrait camera's wider field so the races still show the lanes.
import { isLandscape } from '@core';

export interface Layout {
  land: boolean;
  W: number;
  H: number;
  cx: number;
  /** The thumb buttons' centre line, their x on the left and on the right, and their radius. */
  padY: number;
  padL: number;
  padR: number;
  padRad: number;
  /** The event meters (speed, air), their width. */
  meterY: number;
  meterW: number;
  /** The one-line hint at the foot and its widths with thumb buttons and without. */
  hintY: number;
  hintTouchW: number;
  hintKeysW: number;
  /** The first-time keys (desktop): px above the bottom edge. */
  keysBottom: number;
  /** The widest a big callout may be. */
  callW: number;
  /** The race strip's length (second HUD row). */
  stripLen: number;
}

const LAND: Layout = {
  land: true, W: 1280, H: 720, cx: 640,
  padY: 590, padL: 150, padR: 1130, padRad: 92,
  meterY: 636, meterW: 340,
  hintY: 686, hintTouchW: 760, hintKeysW: 1180,
  keysBottom: 116, callW: 1160, stripLen: 520,
};

const PORT: Layout = {
  land: false, W: 720, H: 1280, cx: 360,
  padY: 1090, padL: 136, padR: 584, padRad: 92,
  meterY: 950, meterW: 300,
  hintY: 1238, hintTouchW: 670, hintKeysW: 670,
  keysBottom: 116, callW: 660, stripLen: 440,
};

export const L = (): Layout => (isLandscape() ? LAND : PORT);

/**
 * A y placed for the landscape frame (0–720) moved into the portrait frame: the band above the
 * athletes, which sit a little below the middle of the taller screen.
 */
export function ly(y: number): number {
  return isLandscape() ? y : Math.round(y * 1.5);
}

/**
 * The portrait camera keeps the races' framing with a wider vertical field: its horizontal field
 * then matches what the landscape view shows across the middle, so the lanes, the target and the
 * pit stay on screen. `f` is the landscape field in degrees.
 */
export function viewFov(f: number): number {
  if (isLandscape()) return f;
  const k = 1.5;
  const half = Math.atan(Math.tan((f * Math.PI) / 360) * k);
  return (half * 360) / Math.PI;
}
