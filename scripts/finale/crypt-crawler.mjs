// Crypt Crawler is endless: the only ending is the last heart lost (games/crypt-crawler/GDD.md).
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'The last heart lost: an enemy on a deep floor lands the final blow.',
    timeout: 120000,
    run: async (t) => {
      // the game's own floor loader takes the run deep into the crypt
      await t.play((p) => { p.jumpFloor(7); });
      await t.until((p) => p.phase === 'play', null, 15000);
      // the hero walks on into the next fight: the game's autopilot plays it through the game's
      // own fast-forward hook (the test renderer is slow)
      await t.play((p) => {
        p.auto(true);
        p.ff(90, (q) => q.sim.enemies.filter((e) => e.alive && e.state !== 'spawn').length >= 3);
        p.auto(false);
      });
      await t.play((p) => {
        const s = p.sim, h = s.hero;
        s.goldRun = Math.max(s.goldRun, 214);
        h.hp = 1; h.shield = 0; h.inv = 0;
        // the nearest enemies close in on the hero, who stands still
        const foes = s.enemies.filter((e) => e.alive && e.state !== 'spawn');
        foes.sort((a, b) => Math.hypot(a.x - h.x, a.z - h.z) - Math.hypot(b.x - h.x, b.z - h.z));
        for (const [i, e] of foes.slice(0, 3).entries()) { const a = i * 2.1; e.x = h.x + Math.cos(a) * 1.6; e.z = h.z + Math.sin(a) * 1.6; }
      });
      // the software renderer runs this 3D game at a few frames a second and Phaser then steps its
      // clock in 1/60 s ticks, so the game's own 1.7 s death delay takes far longer than the
      // harness waits for the result screen: wait here until what is left of that delay fits the harness's wait
      await t.until((p) => p.isOver, null, 60000);
      await t.until((p) => !p.scene.isActive() || p.time._active.every((e) => e.loop || e.repeatCount > 0 || (e.delay - e.elapsed) / 16.7 / Math.max(1, p.game.loop.actualFps) < 10), null, 90000);
    },
  }],
};
