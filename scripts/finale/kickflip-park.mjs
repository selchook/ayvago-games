// Kickflip Park: the only end is the session clock. The result says win when a goal was completed
// for the first time in that session (games/kickflip-park/GDD.md).

/** Starts the session (the first-time setup's START), with the tutorial and the hint card done. */
async function session(t) {
  await t.until((p) => p.phase === 'play' || p.setup, null, 20000);
  await t.play((p) => { if (p.setup) p.testStart(); });
  await t.until((p) => p.phase === 'play' && p.sim, null, 20000);
  await t.wait(800);
  await t.play((p) => { p.testTutorial(false); p.testHint(false); });
  await t.wait(300);
}

export default {
  cases: [{
    id: 'win',
    expect: 'win',
    note: 'Session over with a new goal: the fifth mixtape (a Plaza goal) is grabbed in the last second of the clock.',
    timeout: 150000,
    run: async (t) => {
      await session(t);
      await t.play((p) => {
        const s = p.sim;
        // late in a Plaza session: four of the five mixtapes found, a second on the clock
        s.score = 4350;
        s.tapes = s.park.tapes.map((_, i) => i !== 1);
        // the rider rolls along the long rail's side, under the last tape
        p.testPlace(12.4, -1.2, Math.PI, 2);
        s.timeLeft = 0.15;
      });
    },
  }, {
    id: 'lose',
    expect: 'lose',
    note: 'Session over with no new goal: the two-minute clock runs out.',
    timeout: 150000,
    run: async (t) => {
      await session(t);
      await t.play((p) => {
        p.sim.score = 3150; p.sim.timeLeft = 0.15;
        // the rider rolls along while the clock runs out
        p.sim.speed = 4;
      });
    },
  }],
};
