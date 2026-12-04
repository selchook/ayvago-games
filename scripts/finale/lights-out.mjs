// Lights Out is endless: the run ends the third time the move limit is reached with a lamp lit
// (games/lights-out/GDD.md).
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'Out of moves for the third time: the last move leaves lamps lit.',
    timeout: 20000,
    run: async (t) => {
      await t.play((p) => { p.level = 7; p.setScore(4230); p.buildLevel(); });
      await t.wait(1200);
      await t.play((p) => {
        p.lives = 1;
        p.moves = p.maxMoves - 1; // a long struggle: one move left
        // the cursor rests on a lamp the solution does not need, so pressing it cannot solve the board
        p.cursor = p.need.findIndex((v) => !v); p.showCursor = true; p.moveCursor();
        p.updateHud();
      });
      await t.wait(400);
      await t.key('Space');
    },
  }],
};
