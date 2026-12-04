// Plinko Drop is endless: a board whose goal is met leads to the next; the run ends when the last
// ball lands with the score below the goal (games/plinko-drop/GDD.md).
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'Goal missed: the last ball of board 6 lands and the board score stays under its goal.',
    timeout: 40000,
    run: async (t) => {
      await t.play((p) => { p.setScore(8740); p.boardN = 6; p.clearBoard(() => p.startBoard()); });   // the next-board path
      await t.until((p) => p.round?.cfg.n === 6 && !p.between, null, 15000);
      await t.wait(400);
      // the board is nearly played out: one ball left, well short of the goal
      await t.play((p) => {
        const r = p.round;
        r.queue = [r.queue[0] ?? 'normal'];
        r.score = Math.floor(r.cfg.goal * 0.45);
        p.updateHud();
      });
      await t.key('Space');                               // drop the last ball
    },
  }],
};
