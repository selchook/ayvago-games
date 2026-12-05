// Turkish Draughts solo never wins: the run ends with the second lost game (games/turkish-draughts/GDD.md).
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'The second lost game: the CPU\'s flying king takes the player\'s last man.',
    timeout: 30000,
    run: async (t) => {
      await t.until((p) => p.state === 'player', null, 15000);
      await t.play((p) => {
        p.level = 3; p.lives = 1; p.streak = 0; p.round = 3; p.captured = 14; p.setScore(2150);
        // the endgame: one white man against two black kings on the back rank
        p.board.fill(0);
        p.board[48] = 1;   // the player's man (row 7, column a)
        p.board[0] = -2;   // black kings on the far rank, on its column and the next
        p.board[1] = -2;
        p.draws.reset(p.board, 1); p.draws.quiet = 6;
        p.resetPieces(); p.updateHud();
        p.nextTurn(1);
      });
      await t.wait(800);
      // the player steps the man sideways (any move loses it): piece, then target
      const at = await t.play((p) => ({ a: [p.sx(48), p.sy(48)], b: [p.sx(49), p.sy(49)] }));
      await t.tap(at.a[0], at.a[1]);
      await t.wait(300);
      await t.tap(at.b[0], at.b[1]);
    },
  }],
};
