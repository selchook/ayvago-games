// Rooftop Courier is endless: the shift ends when the last heart goes, by a fall into the alley
// or a parcel whose clock runs out; the summary shows, then the result (games/rooftop-courier/GDD.md).
const lateShift = async (t) => {
  await t.play((p) => {
    p.testTutorial(false);                              // a returning courier: no first-run lessons
    const s = p.sim;
    s.hearts = 1; s.score = 18450; s.stamps = 42;
    s.stats.deliveries = 9; s.stats.distance = 1540; s.stats.bestChain = 4;
  });
};
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'Shift over: on the last heart the courier runs off a roof edge and falls into the alley.',
    timeout: 120000,
    run: async (t) => {
      await lateShift(t);
      // the next roof is across a wide gap; no jump comes
      await t.play((p) => {
        const s = p.sim, c = s.course;
        c.ensure(s.s + 800);
        const b = c.blocks.filter((q) => q.link === 'gap' && q.s0 > s.s + 20).sort((a, b2) => b2.gap - a.gap)[0];
        const prev = c.blocks.find((q) => q.i === b.i - 1);
        p.testPlace(Math.max(prev.s0 + 1, prev.s1 - 5), 0);
        const q = s.parcel;
        if (q) { q.total = Math.max(q.total, 40); q.left = 40; }
      });
      await t.until((p) => p.sim.over, null, 90000);
      const why = await t.play((p) => p.sim.overReason);
      if (why !== 'fell') console.log(`      the shift ended by '${why}', not 'fell'`);
    },
  }, {
    id: 'late',
    expect: 'lose',
    note: "Shift over: on the last heart the parcel's clock runs out before the drop.",
    timeout: 120000,
    run: async (t) => {
      await lateShift(t);
      // a long roof to run along, the drop still far off, and the parcel's clock nearly out
      await t.play((p) => {
        const s = p.sim, c = s.course;
        c.ensure(s.s + 400);
        const b = c.blocks.find((q) => q.s0 > s.s + 20 && q.s1 - q.s0 > 2.5 * c.speedAt(q.s0) && q.link !== 'zip') ?? c.blocks.find((q) => q.s0 > s.s + 20);
        p.testPlace(b.s0 + 1, 0);
        const q = s.parcel;
        if (q) q.left = Math.min(q.left, 1);
      });
      await t.until((p) => p.sim.over, null, 90000);
      const why = await t.play((p) => p.sim.overReason);
      if (why !== 'late') console.log(`      the shift ended by '${why}', not 'late'`);
    },
  }],
};
