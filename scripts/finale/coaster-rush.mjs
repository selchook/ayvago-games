// Coaster Rush never wins: a ride ends when the last train derails or happiness runs out
// (games/coaster-rush/GDD.md).
const ride = async (t) => {
  // a returning rider (tutorial done); the autopilot rides the first stretch of the park like a
  // player would (the game's own stepping hook, so the slow test renderer does not crawl)
  await t.play((p) => {
    p.testTutorial(false); p.testAuto(true, 'good');
    p.testUntil('sim.area >= 1 && Math.abs(sim.v) > 9 && sim.state === "ride"', 240);
    p.testAdvance(16); p.testSpeed = 1; p.testAuto(false);
  });
};

export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'The last train derails: it leans out of a bend too fast with no spare train left.',
    timeout: 40000,
    run: async (t) => {
      await ride(t);
      await t.play((p) => {
        const s = p.sim;
        s.score = Math.max(s.score, 8420); s.hearts = 1;
        // the lean past its limit has lasted long enough: the sim's own derail takes the last train
        s.derail();
      });
    },
  }, {
    id: 'refund',
    expect: 'lose',
    note: 'Happiness hits zero: the riders ask for their money back.',
    timeout: 40000,
    run: async (t) => {
      await ride(t);
      await t.play((p) => { const s = p.sim; s.score = Math.max(s.score, 6150); s.happy = 3; });
      // the player slams the brakes and crawls: shaken, bored riders lose the last of their happiness
      await t.page.keyboard.down('ArrowDown');
      await t.until((p) => p.sim.over || p.isOver, null, 35000).catch(() => {});
      await t.page.keyboard.up('ArrowDown');
    },
  }],
};
