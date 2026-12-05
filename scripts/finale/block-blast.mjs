// Block Blast is endless: the only ending is a tray where no piece fits (checkStuck(),
// games/block-blast/PlayScene.ts:382). A late board full of single holes, a tray of one single
// block and two 3x3 squares; the player drags the single into a hole and checkStuck() ends it.
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'No room left: after the last placement none of the tray pieces fits anywhere.',
    run: async (t) => {
      const drop = await t.play((p) => {
        const N = 8, CELL = 78, LEFT = (720 - N * CELL) / 2, TOP = 176;
        const hole = (r, c) => (r * 3 + c) % 5 === 0;
        for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
          p.tiles[r][c]?.destroy(); p.tiles[r][c] = null; p.board[r][c] = -1;
          if (hole(r, c)) continue;
          const col = (r * 5 + c * 3) % 6;
          p.board[r][c] = col;
          p.tiles[r][c] = p.add.image(LEFT + c * CELL + CELL / 2, TOP + r * CELL + CELL / 2, `blk${col}`).setDepth(4).setDisplaySize(CELL - 4, CELL - 4);
        }
        // a hole whose row and column keep another hole, so the single clears nothing
        let target = null;
        for (let r = 0; r < N && !target; r++) for (let c = 0; c < N && !target; c++) {
          if (!hole(r, c)) continue;
          const rowHoles = [...Array(N).keys()].filter((x) => hole(r, x)).length;
          const colHoles = [...Array(N).keys()].filter((y) => hole(y, c)).length;
          if (rowHoles > 1 && colHoles > 1) target = { r, c };
        }
        p.tray.forEach((pc) => pc?.box.destroy());
        const sq = []; for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) sq.push([x, y]);
        p.tray = [p.makePiece([[0, 0]], 0), p.makePiece(sq, 1), p.makePiece(sq.map(([x, y]) => [x, y]), 2)];
        p.combo = 0; p.sinceClear = 2; p.level = 6; p.setScore(7840); p.updateHud();
        // the pointer spot that makes follow() land the 1x1 piece on target
        return { x: LEFT + target.c * CELL + CELL / 2, y: TOP + target.r * CELL + CELL + 70 };
      });
      await t.wait(300);
      await t.drag(130, 1010, drop.x, drop.y, 12);
    },
  }],
};
