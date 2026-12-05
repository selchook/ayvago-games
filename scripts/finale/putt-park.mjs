// Putt Park: a round is a course of holes; closing the last hole's scorecard ends it, always as
// a win, whatever the score (games/putt-park/GDD.md). The only ending, so one case.
export default {
  cases: [{
    id: 'win',
    expect: 'win',
    note: "Round over: the last hole of the Meadow nine is holed and its scorecard is closed.",
    timeout: 120000,
    run: async (t) => {
      await t.until((p) => p.picker && p.picker.armed, null, 15000);
      await t.key('Enter');                               // the course picker: the Meadow nine
      await t.until((p) => p.phase === 'intro', null, 20000);
      // eight holes played: par on most, a birdie or two
      await t.play((p) => {
        const pts = { 2: 150, 1: 100 };
        p.total = 0;
        p.rows.forEach((r, k) => {
          if (k >= p.round.length - 1) return;
          const birdie = k === 2 || k === 5;
          r.strokes = r.par - (birdie ? 1 : 0); r.holed = true; r.points = birdie ? pts[2] : pts[1];
          p.total += r.points;
        });
        p.setScore(p.total);
        p.hi = p.round.length - 1;
        p.startHole();                                    // the game's own hole loader
      });
      await t.wait(500);
      await t.key('Space');                               // skip the fly-over
      await t.until((p) => p.phase === 'aim', null, 30000);
      // a tap-in: the second stroke, the ball a short way from the cup
      await t.play((p) => {
        p.strokes = 1; p.updateInfo();
        // a spot on the green 0.3 m from the cup with a clear, level line to it
        const f = p.field, D = 0.3;
        const ok = (a) => {
          for (let k = 0; k <= 10; k++) {
            const d = D * (k / 10) + 0.07 * (1 - k / 10);
            const x = p.cup.x - Math.sin(a) * d, z = p.cup.z + Math.cos(a) * d;
            if (!f.clearAt(x, z) || Math.abs(f.floorAt(x, z) - p.cup.y) > 0.02) return false;
          }
          return true;
        };
        const tee = Math.atan2(p.cup.x - p.ball.x, -(p.cup.z - p.ball.z));
        let a = tee;
        for (let k = 0; k < 32 && !ok(a); k++) a = tee + Math.PI * 2 * ((k + 1) >> 1) / 32 * (k % 2 ? 1 : -1);
        p.ball.x = p.cup.x - Math.sin(a) * D; p.ball.z = p.cup.z + Math.cos(a) * D;
        p.ball.y = f.floorAt(p.ball.x, p.ball.z);
        p.placeBall();
        p.beginAim(true);
        p.power = 0.1;
      });
      // putt until it drops (a putt that stays short is just putted again)
      for (let i = 0; i < 6; i++) {
        await t.until((p) => p.phase === 'aim' || p.phase === 'sink' || p.phase === 'card', null, 40000);
        if (await t.play((p) => p.phase !== 'aim')) break;
        await t.play((p) => { p.aim = Math.atan2(p.cup.x - p.ball.x, -(p.cup.z - p.ball.z)); p.setAimGoal(true); });
        await t.wait(300);
        await t.key('Space');
        await t.wait(1000);
      }
      // the scorecard: FINISH (it comes up after the hole's call; press until it closes)
      for (let i = 0; i < 60 && !(await t.play((p) => p.isOver)); i++) { await t.key('Enter'); await t.wait(1500); }
    },
  }],
};
