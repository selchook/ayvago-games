// Nonogram: the run is won by solving the 12th puzzle and lost when the clock runs out
// (games/nonogram/GDD.md).
const loadPuzzle = async (t, idx, score) => {
  // the game's own loader: puzzle idx of the 12
  await t.until((p) => !p.locked, null, 15000);
  await t.play((p, o) => { p.idx = o.idx; p.setScore(o.score); p.buildPuzzle(); }, { idx, score });
  await t.until((p) => !p.locked, null, 15000);
  await t.wait(500);
};
// fills the solution's squares (but `leave` of them) through the game's own fill
const fill = (t, leave) => t.play((p, leave) => {
  const cells = [];
  for (let r = 0; r < p.n; r++) for (let c = 0; c < p.n; c++) if (p.sol[r][c] && p.state[r][c] === 0) cells.push([r, c]);
  for (const [r, c] of cells.slice(0, Math.max(0, cells.length - leave))) p.apply(r, c, 'fill');
  const last = cells[cells.length - 1];
  p.drawCursor();
  return { x: p.x0 + last[1] * p.cs + p.cs / 2, y: p.y0 + last[0] * p.cs + p.cs / 2 };
}, leave);

export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: "Time's up on puzzle 8 with squares still missing.",
    timeout: 20000,
    run: async (t) => {
      await loadPuzzle(t, 7, 4120);
      await fill(t, 9);
      await t.play((p) => { p.timeLeft = 3; });
    },
  }, {
    id: 'win',
    expect: 'win',
    note: 'The 12th and last puzzle solved: "ALL SOLVED!".',
    timeout: 20000,
    run: async (t) => {
      await loadPuzzle(t, 11, 7860);
      const last = await fill(t, 1);
      await t.play((p) => p.setMode('fill', true));
      await t.wait(300);
      await t.tap(last.x, last.y); // the last square
    },
  }],
};
