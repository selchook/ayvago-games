// Mangala solo is an endless ladder against the computer: the run ends when the second game is lost
// (games/mangala/GDD.md). A win exists only online, which the finale does not play.
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'Out of lives: the player empties their side with the last stone but the computer\'s store holds more.',
    run: async (t) => {
      await t.until((p) => p.state === 'player');
      await t.play((p) => {
        // a late run: rival level 3, one game lost already
        p.level = 3; p.lives = 1; p.round = 6; p.setScore(980); p.updateInfo();
        // the end of a game: one stone left on the player's side, next to their store
        const mine = p.mine, b = new Array(14).fill(0);
        const P = mine === 0 ? [0, 1, 2, 3, 4, 5] : [7, 8, 9, 10, 11, 12];
        const Q = mine === 0 ? [7, 8, 9, 10, 11, 12] : [0, 1, 2, 3, 4, 5];
        const myStore = mine === 0 ? 6 : 13, theirStore = mine === 0 ? 13 : 6;
        b[P[5]] = 1; b[myStore] = 15;
        b[Q[1]] = 2; b[Q[4]] = 1; b[Q[5]] = 1; b[theirStore] = 28;
        p.board = b; p.syncSprites();
        p.cur = P[5]; p.placeCursor(); p.showMarks();
      });
      await t.wait(400);
      // the player's last stone goes into their store: their side is empty, the game is over
      await t.key('Enter');
    },
  }],
};
