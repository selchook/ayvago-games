// Mud Rally's championship never ends in a win: a 4th place costs a life, and the results panel
// with no lives left ends the run (games/mud-rally/GDD.md).
// The 3D scene renders at about one frame a second in the test browser, so the recipe fast-forwards
// the game's own timers (the fly-in, 3-2-1, the 2.2 s late-finish wait) instead of waiting them out.
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'Championship over: on the last life the three rivals cross the line first, the player is 4th.',
    timeout: 60000,
    run: async (t) => {
      await t.play((p) => { p.phase = 'count'; p.phaseT = 2.6; p.count = 3; });   // straight to GO
      await t.until((p) => p.phase === 'race', null, 30000);
      await t.play((p) => {
        // a late race on the last life, the bank full of prize money
        p.lives = 1; p.hud.setLives(1, p.tune.lives);
        p.earned = 48500; p.bank = 12500; p.setScore(p.earned);
        const tk = p.track, L = tk.length;
        p.player.lapsDone = 2; p.raceTime = 186;
        // the three rivals on their last lap, right before the line
        p.trucks.filter((tr) => !tr.isPlayer).forEach((tr, k) => {
          const q = tk.pointAt(L - 0.6 - k * 0.4, (k - 1) * 2.2);
          tr.x = q.x; tr.z = q.z; tr.heading = Math.atan2(q.tz, q.tx);
          tr.vx = q.tx * 12; tr.vz = q.tz * 12;
          tr.near = tk.nearest(q.x, q.z); tr.s = tr.near.s;
          tr.lapsDone = 3; tr.cpNext = 4;
        });
      });
      // they finish; the late-finish rule then closes the race with the player last
      await t.until((p) => p.finishOrder.length >= 3, null, 40000);
      await t.play((p) => { if (p.lateT > 0) p.lateT = 0.02; });
      await t.until((p) => p.phase === 'results', null, 40000);
      // OK on the results panel (it takes keys after 350 ms of game time: press until it does)
      for (let i = 0; i < 40 && !(await t.play((p) => p.isOver)); i++) { await t.key('Enter'); await t.wait(1500); }
    },
  }],
};
