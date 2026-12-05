// Sudoku: the run is won by solving the EXPERT puzzle and lost with the third mistake in a puzzle
// (games/sudoku/GDD.md). The level select is in the Play scene: keys 1-4 pick a difficulty.
// Fills the grid's empty cells with the solution (all but `leave`), as the player's correct
// entries do, then selects the next empty cell.
const fill = (t, leave) => t.play((p, leave) => {
  const empty = [];
  for (let i = 0; i < 81; i++) if (!p.grid[i]) empty.push(i);
  for (const i of empty.slice(0, Math.max(0, empty.length - leave))) p.place(i, p.solution[i], false);
  p.sel = empty[Math.max(0, empty.length - leave)];
  p.puzzleTime = 742; p.refresh();
  return { sel: p.sel, digit: p.solution[p.sel] };
}, leave);

export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: '3 MISTAKES!: a wrong digit with two mistakes already made, the missing digits revealed.',
    timeout: 20000,
    run: async (t) => {
      await t.until((p) => p.phase === 'select', null, 15000);
      await t.key('Digit3'); // HARD
      await t.until((p) => p.phase === 'play', null, 15000);
      await t.play((p) => { p.setScore(1840); p.puzzleNo = 3; p.mistakes = 2; p.hintsLeft = 0; p.hintsUsed = 3; });
      const c = await fill(t, 14);
      await t.wait(300);
      await t.key(`Digit${(c.digit % 9) + 1}`); // the wrong digit
    },
  }, {
    id: 'win',
    expect: 'win',
    note: 'The EXPERT puzzle solved: "ALL SOLVED!".',
    timeout: 20000,
    run: async (t) => {
      await t.until((p) => p.phase === 'select', null, 15000);
      await t.key('Digit4'); // EXPERT
      await t.until((p) => p.phase === 'play', null, 15000);
      await t.play((p) => { p.mistakes = 1; p.setScore(0); });
      const c = await fill(t, 1);
      await t.wait(300);
      await t.key(`Digit${c.digit}`); // the last digit
    },
  }],
};
