// Light Cycles, solo: best of five rounds against five rivals in turn (games/light-cycles/GDD.md).
// matchOver() (PlayScene.ts:424) ends the run on a lost match, or as CHAMPION after the fifth.
// Both cases set a 2-2 style decider in round 1 of a match (no obstacles) and let the riders ride.
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'A lost match: the player rides into the wall in the deciding round.',
    run: async (t) => {
      await t.until((p) => p.riders.length === 2 && p.phase === 'count', null, 10000);
      await t.play((p) => {
        p.rival = 2; p.pts = [2, 2]; p.round = 5; p.setScore(1460); p.updateHud();
      });
      // no steering: the cycle rides straight up into the arena wall
    },
  }, {
    id: 'win',
    expect: 'win',
    note: 'Champion: the fifth rival (Ghost) loses the deciding round of the last match.',
    run: async (t) => {
      await t.until((p) => p.riders.length === 2 && p.phase === 'count', null, 10000);
      await t.play((p) => {
        p.rival = 4; p.pts = [2, 2]; p.round = 5; p.setScore(5820); p.updateHud();
        p.heads[1].setTint(p.oppColor()); p.glows[1].setTint(p.oppColor()); p.riders[1].color = p.oppColor();
        p.live[1].setFillStyle(p.oppColor());
        // the rival reacts too late this round: it rides straight on (the tuning's lapse)
        p.tune = { ...p.tune, lapse: 1 };
      });
      // the player cuts right across the rival's lane, then up and back left behind it
      await t.until((p) => p.phase === 'run', null, 10000);
      await t.key('ArrowRight', 40);
      await t.until((p) => p.arena.cycles[0].x >= 27, null, 10000);
      await t.key('ArrowUp', 40);
      await t.until((p) => p.arena.cycles[0].y <= 37, null, 10000);
      await t.key('ArrowLeft', 40);
    },
  }],
};
