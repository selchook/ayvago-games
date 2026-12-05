// Turkish Draughts: draw-rule check (games/turkish-draughts/GDD.md, "Rules and mechanics").
//   1. Two men shuffling sideways reach the threefold-repetition draw (8 plies).
//   2. Sideways steps that never repeat a position reach the 50-ply no-progress draw; a man's
//      forward step resets the count, a dama move does not.
//   3. The AI (rules.ts `choose`, with the same draw-avoidance callback as PlayScene) plays whole
//      games that all end in a win or one of the draws.
// Run: node games/turkish-draughts/draw-check.mjs (Node 22.18+ runs rules.ts directly). Exits 1 on a failure.
import assert from 'node:assert/strict';
const R = await import(new URL('./rules.ts', import.meta.url).href);
const { W, BL, DrawWatch, DRAW_PLIES, legalMoves, apply, isProgress, choose, count, initial } = R;
const play = (b, dw, m, side) => { const prog = isProgress(b, m); apply(b, m); dw.record(prog, b, -side); };
const step = (b, side, from, to) => legalMoves(b, side).find((m) => m.from === from && m.path.at(-1) === to);

// 1. two men shuffle sideways: the third time the start position comes up it is a draw
{
  const b = new Int8Array(64); b[52] = 1; b[12] = -1;     // white man row 6, black man row 1
  const dw = new DrawWatch(); dw.reset(b, W);
  const seq = [[W, 52, 53], [BL, 12, 13], [W, 53, 52], [BL, 13, 12]];
  let ply = 0, verdict = null;
  while (!verdict && ply < 200) {
    const [side, f, t] = seq[ply % 4];
    const m = step(b, side, f, t); assert.ok(m, 'sideways step is legal');
    assert.equal(isProgress(b, m), false, 'a sideways step is not progress');
    play(b, dw, m, side); ply++;
    verdict = dw.verdict(b, -side);
  }
  assert.equal(verdict, 'repeat'); assert.equal(ply, 8);
  console.log(`sideways shuffle: draw by repetition after ${ply} plies`);
  // the old rule (any man move resets the count) would have kept this going forever
}

// 2. sideways steps that never repeat still draw after 50 plies; a forward step or a capture resets
{
  // every white man walks sideways across row 6 and black's across row 1, never the same position
  const b = new Int8Array(64);
  for (const c of [0, 2, 4, 6]) { b[48 + c] = 1; b[8 + c] = -1; }
  const dw = new DrawWatch(); dw.reset(b, W);
  let side = W, verdict = null, ply = 0;
  while (!verdict) {
    const opts = legalMoves(b, side).filter((m) => !isProgress(b, m) && dw.count((() => { const a = Int8Array.from(b); apply(a, m); return a; })(), -side) === 0);
    assert.ok(opts.length, 'a fresh sideways step exists');
    play(b, dw, opts[0], side); ply++; side = -side;
    verdict = dw.verdict(b, side);
  }
  assert.equal(verdict, 'fifty'); assert.equal(ply, DRAW_PLIES);
  console.log(`non-repeating sideways steps: draw by the no-progress count after ${ply} plies`);
  // a forward step resets
  const dw2 = new DrawWatch(); const b2 = new Int8Array(64); b2[52] = 1; b2[12] = -1; dw2.reset(b2, W);
  play(b2, dw2, step(b2, W, 52, 53), W); play(b2, dw2, step(b2, BL, 12, 11), BL);
  assert.equal(dw2.quiet, 2);
  const fwd = step(b2, W, 53, 45); assert.equal(isProgress(b2, fwd), true); play(b2, dw2, fwd, W);
  assert.equal(dw2.quiet, 0); assert.equal(dw2.count(b2, BL), 1);
  // a dama move is not progress
  const b3 = new Int8Array(64); b3[0] = 2; b3[63] = -1;
  assert.equal(isProgress(b3, step(b3, W, 0, 7)), false);
  console.log('forward step resets the count; dama moves do not');
}

// 3. the AI still plays whole games, and every game ends (win/loss or one of the draws)
{
  let ends = { white: 0, black: 0, fifty: 0, repeat: 0 }, longest = 0;
  for (let g = 0; g < 24; g++) {
    const b = initial(), dw = new DrawWatch(); dw.reset(b, W);
    let side = W, plies = 0, end = null;
    const lv = [[1, 0.2], [2, 0], [2, 0.2], [3, 0]][g % 4];
    while (!end) {
      if (!legalMoves(b, side).length) { end = side === W ? 'black' : 'white'; break; }
      const v = dw.verdict(b, side); if (v) { end = v; break; }
      const m = choose(b, side, lv, (mv, after) => !isProgress(b, mv) && (dw.quiet + 1 >= DRAW_PLIES || dw.count(after, -side) + 1 >= 3));
      play(b, dw, m, side); side = -side; plies++;
      assert.ok(plies < 5000, 'game ends');
    }
    ends[end]++; longest = Math.max(longest, plies);
  }
  console.log('AI vs AI, 24 games:', ends, 'longest', longest, 'plies');
}
console.log('PASS');
