// Putt Park: a round is a course of holes; closing the last hole's scorecard ends it
// (games/putt-park/GDD.md): a win when the round's strokes are at or under its par, banked over par.
// One case each: the first eight holes are written on the card, the last is played for real.
const round = (over) => async (t) => {
    await t.until((p) => p.picker && p.picker.armed, null, 15000);
    await t.key('Enter');                               // the course picker: the Meadow nine
    await t.until((p) => p.phase === 'intro', null, 20000);
    // eight holes played: `over` strokes against each hole's par (-1 birdie on the par 3s for a win)
    await t.play((p, o) => {
      p.total = 0;
      p.rows.forEach((r, k) => {
        if (k >= p.round.length - 1) return;
        const d = o > 0 ? o : r.par === 3 ? -1 : 0;
        r.strokes = r.par + d; r.holed = true; r.points = d < 0 ? 150 : d === 0 ? 100 : d === 1 ? 60 : 30;
        p.total += r.points;
      });
      p.setScore(p.total);
      p.hi = p.round.length - 1;
      p.startHole();                                    // the game's own hole loader
    }, over);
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
};
export default {
  cases: [{
    id: 'win',
    expect: 'win',
    note: 'Round over under par: eight holes at par with birdies on the par 3s (-5), the last hole holed with a tap-in on its second stroke (par 4) and the scorecard closed.',
    timeout: 120000,
    run: round(0),
  }, {
    id: 'banked',
    expect: 'banked',
    note: 'Round over above par: eight holes in double bogey (+16), the last hole holed with a tap-in and the scorecard closed; the points are kept but not a win.',
    timeout: 120000,
    run: round(2),
  }],
};
