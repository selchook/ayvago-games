// Hex Bridge solo never wins: the run ends with the third lost round (games/hex-bridge/GDD.md).
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'The third round lost: the AI (blue) closes its chain across a bridge the player can only half block.',
    timeout: 30000,
    run: async (t) => {
      await t.until((p) => p.turn === 'player', null, 15000);
      await t.play((p) => {
        const N = 11, at = (r, c) => r * N + c;
        p.level = 4; p.lives = 1; p.round = 5; p.streak = 0; p.setScore(2860);
        // late in the round: blue runs top to bottom with a two-way bridge left at row 5
        const blue = [0, 1, 2, 3, 4].map((r) => at(r, 5)).concat([6, 7, 8, 9, 10].map((r) => at(r, 4)));
        const red = [at(1, 0), at(1, 1), at(1, 2), at(1, 3), at(8, 6), at(8, 7), at(8, 8), at(8, 9), at(8, 10), at(3, 8)];
        for (const [list, who, tex] of [[red, 1, 'hx-red'], [blue, 2, 'hx-blue']]) {
          for (const i of list) {
            p.board[i] = who;
            p.stones[i] = p.add.image(p.px(i), p.py(i), tex).setDisplaySize(46, 46).setDepth(10);
          }
        }
        p.moveNo = red.length + blue.length; p.myStones = red.length;
        p.lastMark.setPosition(p.px(at(10, 4)), p.py(at(10, 4))).setVisible(true);
        p.cur = at(5, 5); p.placeCursor(); p.updateHud();
      });
      await t.wait(600);
      // the player blocks one side of the bridge; the AI takes the other
      await t.key('Space');
    },
  }],
};
