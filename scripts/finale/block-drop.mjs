// Block Drop is endless: the round ends on a top-out (games/block-drop/GDD.md). The stack is built
// up to the top visible row; the falling piece is hard-dropped with Space and locks entirely in the
// two hidden spawn rows, so lock() calls gameOver() itself (lock-out, PlayScene.ts:386).
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'Top-out: the last piece locks above the visible well (lock-out).',
    run: async (t) => {
      await t.play((p) => {
        const W = 10, H = 22, holes = [0, 9, 1, 8, 7, 2];
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
          // every visible row is full but for one hole away from the spawn columns
          p.grid[y][x] = y >= 2 && x !== holes[y % holes.length] ? (x * 3 + y) % 7 : -1;
        }
        p.level = 9; p.lines = 84; p.setScore(31250); p.updateHud();
        p.active.rot = 0; p.active.x = 3; p.active.y = 0;
        p.renderBoard(); p.render(); p.checkDanger();
      });
      await t.wait(400);
      await t.key('Space');
    },
  }],
};
