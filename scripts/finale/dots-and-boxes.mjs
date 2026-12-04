// Dots and Boxes solo has no win: a won round raises the rival and play goes on. The run ends
// when a lost round takes the last life (games/dots-and-boxes/GDD.md).
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'The last life lost: the rival ends the round with more boxes and no lives remain.',
    timeout: 20000,
    run: async (t) => {
      // a late run: rival level 4, one life left
      await t.play((p) => {
        p.lives = 1; p.level = 3; p.streak = 0; p.setScore(1540);
        p.updateHud();
      });
      // wait for the player's turn of this round, then fill the board but for the last line
      await t.until((p) => p.state === 'player');
      await t.play((p) => {
        const B = 5, CELL = 120, BX = (720 - B * CELL) / 2, BY = 330;
        const LAST = 29;                         // bottom edge of the bottom-right box
        const ME = 0x3ee6ff, THEM = 0xff4fa3;
        // the boxes: 10 for the player, 14 for the rival, the last one open
        const mine = new Set([0, 1, 2, 5, 6, 7, 10, 11, 15, 20]);
        for (let b = 0; b < 24; b++) p.claim(b, mine.has(b) ? 1 : 2, 0);
        for (let l = 0; l < 60; l++) {
          if (l === LAST || p.lines[l]) continue;
          p.lines[l] = 1;
          const [x1, y1, x2, y2] = p.ends(l);
          const h = l < 30;
          const color = l % 3 ? THEM : ME;
          p.lineGfx[l] = p.add.rectangle((x1 + x2) / 2, (y1 + y2) / 2, h ? CELL : 12, h ? 12 : CELL, color).setDepth(10);
          p.add.rectangle((x1 + x2) / 2, (y1 + y2) / 2, h ? CELL : 30, h ? 30 : CELL, color, 0.25).setDepth(9).setBlendMode('ADD');
        }
        void BX; void BY;
        p.updateHud();
      });
      await t.wait(500);
      // the player draws the last line: one box, 11 to 14, the round is lost
      await t.tap(600, 930);
    },
  }],
};
