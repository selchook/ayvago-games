// Dots and Boxes solo: beating the last rival (Master) wins the run; a lost round that takes the
// last life loses it (games/dots-and-boxes/GDD.md).

// fills the board but for its last line: `mine` boxes for the player, the rest of the first 24 for
// the rival, the bottom-right box left with three sides
function fillBoard(p, mine) {
  const CELL = 120, LAST = 29;                   // bottom edge of the bottom-right box
  const ME = 0x3ee6ff, THEM = 0xff4fa3;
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
  p.updateHud();
}

export default {
  cases: [{
    id: 'win',
    expect: 'win',
    note: 'Master beaten: the player closes the last box for 15 to 10 against the last rival.',
    timeout: 20000,
    run: async (t) => {
      // the last rival of the ladder, two lives left
      await t.play((p) => {
        p.lives = 2; p.level = p.levels.length - 1; p.streak = 4; p.setScore(2480);
        p.updateHud();
      });
      await t.until((p) => p.state === 'player');
      // 14 boxes for the player, 10 for Master, the last one open
      await t.play((p, src) => (0, eval)(`(${src})`)(p, new Set([0, 1, 2, 3, 5, 6, 7, 8, 10, 11, 12, 15, 16, 20])), fillBoard.toString());
      await t.wait(500);
      // the player draws the last line: one box, 15 to 10, the round and the run are won
      await t.tap(600, 930);
    },
  }, {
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
      // the boxes: 10 for the player, 14 for the rival, the last one open
      await t.play((p, src) => (0, eval)(`(${src})`)(p, new Set([0, 1, 2, 5, 6, 7, 10, 11, 15, 20])), fillBoard.toString());
      await t.wait(500);
      // the player draws the last line: one box, 11 to 14, the round is lost
      await t.tap(600, 930);
    },
  }],
};
