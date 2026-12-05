// Orbit Hop: comet check (games/orbit-hop/GDD.md, "Comets"). Flies a million random comets from
// `cometPath()` frame by frame across the screen and fails if any comes within the 70 px margin of
// the orbit the ship is on at spawn; also counts how often the old spawn rule (start height only)
// let a comet's path into that band.
// Run: node games/orbit-hop/comet-check.mjs (Node 22.18+ runs comet.ts directly). Exits 1 on a failure.
const { cometPath, COMET_MARGIN } = await import(new URL('./comet.ts', import.meta.url).href);
const int = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
let spawns = 0, none = 0, bad = 0, worst = Infinity, vys = [];
// the old code, for comparison: how often its path entered the band
let oldBad = 0, oldSpawns = 0;
for (let i = 0; i < 1_000_000; i++) {
  const camY = -int(0, 20000), orbit = int(62, 125), orbitY = camY + 860, level = int(2, 15);
  const fromLeft = Math.random() < 0.5;
  const p = cometPath(int, camY, orbitY, orbit, level);
  if (!p) { none++; continue; }
  spawns++; vys.push(p.vy);
  // fly it frame by frame (60 fps) from its edge until it is removed, as updateComets() does
  let x = fromLeft ? -80 : 800, y = p.y; const vx = fromLeft ? p.speed : -p.speed, dt = 1 / 60;
  while (!(x < -200 || x > 920)) {
    const gap = Math.abs(y - orbitY) - orbit;
    if (gap < worst) worst = gap;
    if (gap < COMET_MARGIN - 1e-6) { bad++; break; }
    x += vx * dt; y += p.vy * dt;
  }
  // old spawn
  let oy = camY + int(260, 1000);
  for (let t = 0; t < 10 && Math.abs(oy - orbitY) < orbit + 70; t++) oy = camY + int(200, 1000);
  if (Math.abs(oy - orbitY) >= orbit + 70) {
    oldSpawns++;
    const sp = int(260, 340) + level * 18, ovy = int(-60, 60), T = 1000 / sp;
    const y2 = oy + ovy * T;
    if (Math.min(Math.abs(oy - orbitY), Math.abs(y2 - orbitY)) < orbit + 70 || (oy - orbitY) * (y2 - orbitY) < 0) oldBad++;
  }
}
const mean = vys.reduce((a, b) => a + b, 0) / vys.length;
const absMean = vys.reduce((a, b) => a + Math.abs(b), 0) / vys.length;
console.log({ spawns, none, bad, worstGapBeyondOrbit: worst, meanVy: mean.toFixed(2), meanAbsVy: absMean.toFixed(2), oldSpawns, oldPathsIntoBand: oldBad });
if (bad) process.exit(1);
console.log('PASS');
