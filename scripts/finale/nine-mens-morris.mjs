// Nine Men's Morris solo has no win: a won game raises the rival, a lost one costs one of three
// lives, and the third lost game ends the run (games/nine-mens-morris/GDD.md).
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'The third lost game: the rival closes a mill and takes the player down to two stones.',
    timeout: 20000,
    run: async (t) => {
      await t.until((p) => p.turn === 'player', null, 10000);
      await t.play((p) => {
        // a late run: rival level 4, last life, the player (light) flying with three stones
        p.lives = 1; p.level = 3; p.streak = 0; p.setScore(1460);
        const board = new Int8Array(24);
        for (const i of [0, 10, 23]) board[i] = p.mine;
        for (const i of [3, 4, 13, 16, 17, 19]) board[i] = 3 - p.mine;   // 13 -> 5 closes the 3-4-5 mill
        p.st = { board, hand: [0, 0, 0], turn: 3 - p.mine, quiet: 14 };
        p.stones.forEach((s) => s?.destroy());
        p.stones = [];
        for (let i = 0; i < 24; i++) {
          p.stones[i] = board[i] ? p.add.image(p.px(i), p.py(i), p.texOf(board[i])).setDisplaySize(66, 66).setDepth(10) : null;
        }
        p.updateHud();
        p.setTurn('ai');                                   // the rival to move
      });
    },
  }],
};
