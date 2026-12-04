// Reversi solo is an endless ladder against the computer: the run ends when the second round is lost
// (games/reversi/GDD.md). A win exists only online, which the finale does not play.
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'Out of lives: the player fills the last square, the board is full and the computer has more discs.',
    run: async (t) => {
      await t.until((p) => p.state === 'player' && p.mine === 1);
      await t.play((p) => {
        // a late run: rival level 4, one round lost already
        p.level = 3; p.lives = 1; p.round = 5; p.streak = 0; p.setScore(1560);
        // the end of a round: one square left (top left); the player's move there flips the top row
        const N = 8;
        p.discs.forEach((d) => d?.destroy());
        p.board.fill(0); p.discs.fill(null);
        let seed = 7;
        const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
        for (let i = 1; i < 64; i++) {
          const r = Math.floor(i / N), c = i % N;
          let who;
          if (r === 0) who = c === 7 ? 1 : 2;              // W W W W W W B along the top
          else if (c === 0 || r === c) who = 2;            // the column and diagonal from the corner: white to the edge
          else who = rnd() < 0.38 ? 1 : 2;
          p.putDisc(i, who, false);
        }
        p.updateHud();
        p.cur = 0; p.placeCursor(); p.showHints(true);
      });
      await t.wait(500);
      await t.key('Enter');
    },
  }],
};
