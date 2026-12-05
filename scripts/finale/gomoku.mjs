// Gomoku solo is an endless ladder against the computer: the run ends when the third round is lost
// (games/gomoku/GDD.md). A win exists only online, which the finale does not play.
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'Out of lives: the computer makes five in a row in the round that takes the last life.',
    run: async (t) => {
      await t.until((p) => p.state === 'player');
      await t.play((p) => {
        const N = 15;
        // a late run: rival level 4, two rounds lost already
        p.level = 4; p.lives = 1; p.round = 7; p.setScore(1840); p.updateHud();
        // the board: white (the computer) has an open four on row 6 the player has not blocked
        const put = (c, r, who) => {
          const i = r * N + c;
          p.board[i] = who;
          p.stones[i] = p.add.image(p.px(i), p.py(i), who === 1 ? 'gm-b' : 'gm-w').setDisplaySize(40, 40).setDepth(10);
        };
        const ai = 3 - p.mine;
        for (const [c, r] of [[4, 6], [5, 6], [6, 6], [7, 6], [6, 8], [9, 9]]) put(c, r, ai);
        for (const [c, r] of [[5, 7], [6, 7], [7, 7], [4, 8], [8, 9], [7, 5]]) put(c, r, p.mine);
        p.moves = p.moveNo = 12; p.playerMoves = 6;
        // the cursor away from the four: the player's move does not block it
        p.cur = 9 * N + 3; p.placeCursor();
      });
      await t.wait(400);
      await t.key('Enter');
    },
  }],
};
