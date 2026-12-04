// Shooting Gallery is endless: the run ends when a round's clock runs out below its goal
// (games/shooting-gallery/GDD.md).
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: "TIME UP: round 6's clock runs out with the points short of the goal.",
    timeout: 20000,
    run: async (t) => {
      await t.until((p) => p.running, null, 15000);
      await t.play((p) => {
        p.round = 6; p.quota = p.quotaFor(6);
        p.roundScore = Math.round(p.quota * 0.7); p.shots = 31; p.hits = 22;
        p.setScore(4950); p.timeLeft = 3; p.updateHud();
      });
      // a last shot at the gallery as the clock runs down
      await t.key('Space');
    },
  }],
};
