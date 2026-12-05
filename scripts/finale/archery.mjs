// Archery is endless: every run ends with ROUND FAILED (games/archery/GDD.md).
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'Round failed: the last arrow of round 6 cannot reach the points the round needs.',
    run: async (t) => {
      await t.until((p) => p.phase === 'aim');
      // round 6 through the game's own round setup
      await t.play((p) => { p.round = 5; p.setScore(1460); p.nextRound(); });
      await t.wait(400);
      await t.until((p) => p.phase === 'aim');
      await t.play((p) => {
        // four arrows shot, the fifth (last) one left, 14 points short: no arrow can save it
        p.arrowsLeft = 1; p.roundScore = p.need - 14; p.updatePanel();
      });
      // draw and loose the last arrow with the keyboard
      await t.key('Space', 600);
    },
  }],
};
