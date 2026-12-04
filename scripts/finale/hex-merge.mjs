// Hex Merge is endless: the only ending is a full board with no bomb in hand or next (games/hex-merge/GDD.md).
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'Board full: the last free hex is filled and no bomb is in the hand or next.',
    run: async (t) => {
      const target = await t.play((p) => {
        // a crowded late board: three values on the three hex colour classes, so nothing merges
        const vals = [2, 3, 5];
        let k = 0;
        p.cells.forEach((c, i) => {
          if (c.q === 1 && c.r === 0) return;          // the last free hex
          const cls = (((c.q - c.r) % 3) + 3) % 3;
          let v = vals[cls];
          if (cls === 0 && k++ % 3 === 1) v = (k % 2) ? -1 : 6;   // a few stones and sixes
          p.makePiece(i, v);
        });
        p.level = 7; p.best = 6; p.placed = 7; p.setScore(9860);
        // the hand: a 1 (no neighbour is a 1) and a 3 next, neither a bomb
        p.cur = 1; p.next = 3; p.swapUsed = false;
        p.drawPiece(p.curC, p.cur); p.drawPiece(p.nextC, p.next);
        p.updateHud();
        const e = p.cells.find((c) => c.q === 1 && c.r === 0);
        return [e.x, e.y];
      });
      await t.wait(400);
      await t.tap(target[0], target[1]);
    },
  }],
};
