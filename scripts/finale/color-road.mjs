// Color Road is endless: the only ending is rolling into a block of another colour (games/color-road/GDD.md).
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'Wrong colour: the ball is in a lane with a block of another colour when the row arrives.',
    run: async (t) => {
      await t.play((p) => {
        p.tweens.killTweensOf(p.hint); p.hint.setAlpha(0);   // the start hint is long gone in a late game
        p.level = 6; p.speed = Math.min(7.2, 3.2 + 0.4 * 5); p.passedRows = 62; p.setScore(2140); p.updateHud();
        // the next row: the lane the ball rolls in holds a block of a colour the ball will not have
        const row = p.rows.filter((r) => !r.done && r.z > 1.2).sort((a, b) => a.z - b.z)[0];
        const ahead = p.gates.filter((g) => !g.done && g.z > 1 && g.z < row.z).flatMap((g) => g.cols);
        const bad = [0, 1, 2, 3, 4].find((c) => c !== p.colour && !ahead.includes(c));
        const slot = Math.floor(row.n / 2);
        row.cells[slot] = bad;
        row.imgs[slot]?.destroy();
        row.imgs[slot] = p.add.image(0, 0, `sym-${bad}`).setDepth(6);
        // roll to the middle lane (the ball only moves with the player's input)
        p.bx = 0;
      });
    },
  }],
};
