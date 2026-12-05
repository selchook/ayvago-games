// Memory Match solo has one ending: the clock runs out (games/memory-match/GDD.md).
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: "Time's up on the level 7 board with pairs still hidden.",
    timeout: 30000,
    run: async (t) => {
      await t.play((p) => { p.level = 7; p.setScore(5640); p.buildLevel(); });
      await t.until((p) => p.phase === 'play', null, 20000);
      await t.play((p) => {
        // half the pairs already found
        const by = {};
        for (const c of p.cards) (by[c.animal] ??= []).push(c);
        const pairs = Object.values(by).slice(0, Math.floor(Object.keys(by).length / 2));
        for (const [a, b] of pairs) for (const c of [a, b]) { c.done = true; p.flip(c, true, false); c.face.setTint(0xc8ffd0); }
        p.matched = pairs.length;
        p.timeLeft = 3;
        p.updateHud();
      });
    },
  }],
};
