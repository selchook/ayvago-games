// Hoop Shot is endless: a run only ends when a round closes below its target (games/hoop-shot/GDD.md).
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: "Time's up in round 5 with the points short of the target.",
    timeout: 30000,
    run: async (t) => {
      // the game's own round loader: round 5, after four rounds passed
      await t.until((p) => p.phase === 'shoot', null, 15000);
      await t.play((p) => { p.round = 5; p.setScore(3420); p.startRound(); });
      await t.until((p) => p.phase === 'shoot', null, 15000);
      await t.play((p) => {
        // most of the round played: a few short of the target with three seconds left
        p.pts = Math.max(0, p.rules.need - 6); p.updateBoard();
        p.timeLeft = 3;
      });
    },
  }],
};
