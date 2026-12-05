// Orbit Hop is endless and every ending is a loss, named by its cause (games/orbit-hop/GDD.md):
// a collapsing red orbit, a crash into a planet, a comet hit, or drifting off into space.
const lateClimb = (t) => t.play((p) => {
  p.reached = 23; p.stars = 9; p.level = 4; p.setScore(318); p.updateHud();
  p.cometTimer = 99; // no random comet spoils the staged ending
});
const nextPlanet = (p) => p.planets.filter((q) => q !== p.cur && q.y < p.cur.y).sort((a, b) => b.y - a.y)[0];

export default {
  cases: [{
    id: 'burned',
    expect: 'lose',
    note: 'ORBIT COLLAPSED!: a red orbit shrinks onto its planet before the player jumps.',
    timeout: 20000,
    run: async (t) => {
      await lateClimb(t);
      await t.play((p) => {
        // a red (shrinking) planet, its orbit nearly closed
        const c = p.cur;
        c.kind = 'shrink'; p.started = true; p.tweens.killTweensOf(p.hint); p.hint.setAlpha(0);
        c.orbit = Math.min(c.orbit, c.r + 16); p.drawRing(c);
      });
    },
  }, {
    id: 'comet',
    expect: 'lose',
    note: 'COMET HIT!: a comet crosses the ship in flight.',
    timeout: 20000,
    run: async (t) => {
      await lateClimb(t);
      await t.key('Space'); // the jump
      await t.play((p) => {
        p.spawnComet();
        const c = p.comets[p.comets.length - 1];
        if (!c) return;
        // a comet on a crossing course with the ship's flight
        const s = p.ship, k = 0.35;
        const ax = s.x + p.vx * k, ay = s.y + p.vy * k;
        c.delay = 0; c.warn?.destroy(); c.img.setVisible(true); c.trail.start();
        c.img.setPosition(ax - 120, ay); c.vx = 120 / k; c.vy = 0;
      });
    },
  }, {
    id: 'lost',
    expect: 'lose',
    note: 'LOST IN SPACE!: a jump that misses every planet carries the ship off the screen.',
    timeout: 20000,
    run: async (t) => {
      await lateClimb(t);
      // the player lets go while the ship points sideways, away from every planet
      await t.until((p) => {
        const h = p.ang + (p.dir > 0 ? Math.PI / 2 : -Math.PI / 2);
        return Math.abs(Math.cos(h)) > 0.97;
      }, null, 20000);
      await t.key('Space');
    },
  }, {
    id: 'crashed',
    expect: 'lose',
    note: 'CRASHED!: the flying ship touches a planet\'s surface.',
    timeout: 15000,
    run: async (t) => {
      await lateClimb(t);
      await t.key('Space');
      // the best a player can do: fly dead at the next planet's centre
      await t.play((p, src) => {
        const q = (0, eval)(src)(p), s = p.ship;
        const a = Math.atan2(q.y - s.y, q.x - s.x), v = Math.hypot(p.vx, p.vy);
        p.vx = Math.cos(a) * v; p.vy = Math.sin(a) * v;
      }, nextPlanet.toString());
    },
  }],
};
