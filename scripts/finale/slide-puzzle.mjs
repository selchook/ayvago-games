// Slide Puzzle: the run's only end is solving the 5x5 (solved() -> endGame at
// games/slide-puzzle/PlayScene.ts:313). The run starts at 3x3 from the size menu; the game's own
// loader then builds the 5x5 (as after solving the 3x3 and the 4x4), its board is set one slide from
// solved (the 24 next to the gap) and the player pushes it home with an arrow key.
export default {
  cases: [{
    id: 'win',
    expect: 'win',
    note: 'All solved: the last tile of the 5x5 slides home.',
    run: async (t) => {
      await t.until((p) => p.phase === 'select', null, 10000);
      await t.key('Digit1', 50);
      await t.until((p) => p.phase === 'play', null, 10000);
      await t.play((p) => { p.n = 5; p.puzzle = 3; p.setScore(3240); p.buildPuzzle(); });
      await t.wait(900);
      await t.play((p) => {
        // 1..23 in place, the gap on 24's square and 24 one to the right of it
        p.grid = [...Array(25).keys()].map((i) => i + 1);
        p.grid[23] = 0; p.grid[24] = 24;
        p.grid.forEach((v, pos) => { if (!v) return; const { x, y } = p.posXY(pos); p.tiles.get(v).c.setPosition(x, y); });
        // the run so far: the 3x3 and the 4x4 solved, a long 5x5
        p.moves = 236; p.puzzleTime = 391;
        p.refreshCorrect(); p.updateHud();
      });
      await t.wait(300);
      await t.key('ArrowLeft', 60);
    },
  }],
};
