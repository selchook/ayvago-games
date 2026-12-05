// Color Wheel is endless: the only ending is the first wrong colour (lose(),
// games/color-wheel/PlayScene.ts:381). The game's own wave builder brings the ring to wave 7
// (six colours); the next dot heads for a segment of another colour and the update resolves it.
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'Wrong colour: a dot strikes a ring segment that does not match it.',
    run: async (t) => {
      await t.until((p) => p.state === 'play', null, 15000);
      await t.play((p) => {
        while (p.wave < 7) p.nextWave();
        for (const d of p.dots) d.c.destroy();
        p.dots = []; p.plan = [];
        p.streak = 23; p.best = 31; p.hits = 160; p.updateMult(false); p.setScore(4180);
        // a dot two seconds out, on a segment of a different colour
        const ang = 2.5 * p.stepDeg;
        const seg = p.segAt(ang);
        p.waveTime = 0;
        p.spawn({ arrive: p.travel, ang, col: p.cols[(seg + 2) % p.segs] });
      });
    },
  }],
};
