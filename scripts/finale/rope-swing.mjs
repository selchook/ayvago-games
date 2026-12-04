// Rope Swing is endless: a run ends in a fall into a pit or on spikes (games/rope-swing/GDD.md).
// A long run so far: the distance is counted from where the run started.
const longRun = (t) => t.play((p) => { p.startX = p.px - 50 * 640; p.coinCount = 38; });

export default {
  cases: [{
    id: 'pit',
    expect: 'lose',
    note: 'YOU FELL!: a swing that comes up short drops the hero into a pit.',
    timeout: 20000,
    run: async (t) => {
      await t.until((p) => p.started, null, 10000);
      await longRun(t);
      await t.play((p) => {
        // the hero let go of the rope too early over the next gap
        const gs = [...p.grounds].sort((a, b) => a.x - b.x);
        const i = gs.findIndex((g, k) => k + 1 < gs.length && g.x + g.w > p.px && gs[k + 1].x - (g.x + g.w) > 120);
        const g = gs[Math.max(0, i)], gap = g.x + g.w;
        if (p.attached) p.releaseRope();
        p.px = gap + 30; p.py = g.top - 120; p.vx = 160; p.vy = 120; p.grounded = false;
      });
    },
  }, {
    id: 'spiked',
    expect: 'lose',
    note: 'SPIKED!: the hero runs onto ground spikes.',
    timeout: 20000,
    run: async (t) => {
      await t.until((p) => p.started, null, 10000);
      await longRun(t);
      await t.play((p) => {
        // further along the course, where the ground has a spike bed (the course is built ahead
        // of the camera as the hero runs on)
        const spiked = () => p.grounds.find((o) => o.spikeB > o.spikeA && o.spikeA > p.px + 200 && o.spikeA - 140 > o.x + 40);
        for (let k = 0; k < 30 && !spiked(); k++) {
          const last = p.grounds[p.grounds.length - 1];
          p.px = last.x + 40; p.py = last.top - 46; p.grounded = true;
          p.cameras.main.scrollX = p.px - 300;
          p.generate();
        }
        const g = spiked();
        if (p.attached) p.releaseRope();
        p.px = Math.max(g.x + 40, g.spikeA - 140); p.py = g.top - 46; p.grounded = true; p.vx = p.runSpeed; p.vy = 0;
        p.startX = p.px - 50 * 640;
      });
    },
  }],
};
