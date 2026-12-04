// Snack Shack is endless: days go on until the hearts run out, each heart lost to a customer who
// gives up waiting (games/snack-shack/GDD.md).
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'Shack closed: on the last heart a seated customer runs out of patience on day 7.',
    timeout: 120000,
    run: async (t) => {
      await t.play((p) => p.testDay(7));                 // the day loop with the bot's upgrades, to day 7
      await t.until((p) => p.phase === 'intro', null, 10000);
      await t.wait(500);
      await t.key('Enter');                              // open the shack
      await t.until((p) => p.phase === 'play', null, 30000);
      // the rush: wait for a customer at a table, then the last heart rides on them
      await t.until((p) => p.sim.customers.some((c) => c.phase === 'seated'), null, 90000);
      await t.play((p) => {
        const s = p.sim;
        s.hearts = 1; p.hud.setLives(1, s.tune.maxHearts);
        s.score = Math.max(s.score, 6840); p.setScore(s.score);
        const c = s.customers.filter((q) => q.phase === 'seated').sort((a, b) => a.patience - b.patience)[0];
        c.patience = Math.min(c.patience, 0.4);
      });
    },
  }],
};
