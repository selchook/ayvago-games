// Merge 2048: no timer. The run ends with no moves left (a loss before 2048, a win after CONTINUE
// on the 2048 screen) or with FINISH on the 2048 screen (win) (games/merge-2048/GDD.md).

/** Lays out the board (0 = empty) through the game's own tile maker; undos used up. */
const setBoard = async (t, rows, score) => {
  await t.play((p, a) => {
    for (const row of p.grid) for (const tl of row) tl?.obj.destroy();
    let max = 2;
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
      const v = a.rows[r][c];
      p.grid[r][c] = v ? p.makeTile(r, c, v) : null;
      max = Math.max(max, v);
    }
    p.maxTile = max; p.maxTxt.setText(String(max));
    p.undoLeft = 0; p.snapshot = null; p.updateUndo();
    p.setScore(a.score);
  }, { rows, score });
  await t.wait(400);
};

// the three rows under the top one: full, no two neighbours equal
const LOW = [[32, 64, 128, 256], [4, 8, 16, 32], [2, 4, 2, 4]];

export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'NO MOVES!: the board fills up with no merge left before a 2048 tile was made.',
    run: async (t) => {
      // sliding the top row left leaves one gap; the new tile there locks the board
      await setBoard(t, [[0, 8, 16, 32], ...LOW], 3120);
      await t.key('ArrowLeft');
    },
  }, {
    id: 'win',
    expect: 'win',
    note: 'YOU WIN!: two 1024 tiles merge into 2048 and the player picks FINISH.',
    run: async (t) => {
      await setBoard(t, [[1024, 1024, 8, 16], ...LOW], 19870);
      await t.key('ArrowLeft');
      await t.until((p) => p.overlayOpen, null, 10000);
      await t.wait(1200);
      await t.tap(360, 840);
    },
  }, {
    id: 'continue',
    expect: 'win',
    note: 'YOU WIN! after CONTINUE: 2048 made, the player plays on and the board runs out of moves.',
    run: async (t) => {
      await setBoard(t, [[1024, 1024, 8, 16], ...LOW], 19870);
      await t.key('ArrowLeft');
      await t.until((p) => p.overlayOpen, null, 10000);
      await t.wait(1200);
      // CONTINUE (Enter): the board is already full and locked
      await t.key('Enter');
    },
  }],
};
