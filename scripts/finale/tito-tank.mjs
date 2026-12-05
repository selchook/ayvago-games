// Tito Tank vs the computer: a match is won by the first to destroy the other tank three times
// (games/tito-tank/GDD.md). Both cases start the match's deciding round at 2-1 / 1-2.
// A shot is aimed with the game's own ballistics (world.ts `fly`, the same function `fire()` uses),
// then fired through the game's own charge-and-release path, as holding and releasing SPACE does.
const lastRound = async (t, scores, score) => {
  await t.until((p) => p.phase === 'aim' && p.turn === p.mySeat, null, 60000);
  await t.play((p, a) => {
    p.scores = a.scores; p.round = 3; p.shotNo += 6;   // the fourth round (2-1 after three)
    p.setScore(a.score);
    p.updateBoard();
  }, { scores, score });
};
/** Picks an angle and power for my tank: `want` 'kill' hits the CPU, 'miss' lands far from both. */
const shoot = (t, want) => t.play(async (p, want) => {
  const w = await import('/games/tito-tank/world.ts');
  const me = p.tanks[p.mySeat], other = p.tanks[1 - p.mySeat];
  const xs = p.tanks.map((o) => o.x);
  const dir = other.x > me.x ? 1 : -1;
  const ok = (deg, pw) => {
    const s = w.fly(p.heights, xs, me.x, deg, pw, p.wind);
    if (want === 'kill') return s.kill === other.seat;
    return s.kill === null && s.kind === 'ground' && Math.abs(s.x - me.x) > 260 && Math.abs(s.x - other.x) > 260;
  };
  let pick = null;
  for (let e = want === 'kill' ? 35 : 60; e <= 80 && !pick; e += 1) {
    const deg = dir > 0 ? e : 180 - e;
    for (let pw = 20; pw <= 98 && !pick; pw += 1) {
      // a kill that also holds one point of power either side
      if (ok(deg, pw) && (want !== 'kill' || (ok(deg, pw - 1) && ok(deg, pw + 1)))) pick = { deg, pw };
    }
  }
  if (!pick) return 'none';
  p.setDeg(me, pick.deg);
  p.startCharge();                                   // SPACE down
  p.chargeT = ((pick.pw - 10) / 90) * 1700;          // held to that power
  p.release();                                       // SPACE up: the game's own fire()
  return JSON.stringify(pick);
}, want);

export default {
  cases: [{
    id: 'win',
    expect: 'win',
    note: 'Match won: at 2-1 the player destroys the CPU tank for the third time ("CHAMPION!").',
    timeout: 60000,
    run: async (t) => {
      await lastRound(t, [2, 1], 2350);
      const r = await shoot(t, 'kill');
      if (r === 'none') console.log('      no killing shot found');
    },
  }, {
    id: 'lose',
    expect: 'lose',
    note: 'Match lost: at 1-2 the CPU destroys the player tank for the third time ("DEFEATED!").',
    timeout: 150000,
    run: async (t) => {
      await lastRound(t, [1, 2], 1480);
      // the player's shells keep falling short; the CPU, sharper with every shot, finds its range
      for (let i = 0; i < 8; i++) {
        await shoot(t, 'miss');
        await t.until((p) => p.isOver || p.phase === 'roundEnd' || p.phase === 'done' || (p.phase === 'aim' && p.turn === p.mySeat), null, 60000);
        if (await t.play((p) => p.isOver || p.phase !== 'aim')) break;
      }
    },
  }],
};
