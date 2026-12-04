// Astro Crew: the run ends when the hero falls (or a defended dome falls), and is won when the
// summary of mission 12, the Lava King, closes (games/astro-crew/GDD.md).
const enterRun = async (t, mission, score) => {
  // Menu -> crew screen; the game's own skip hook opens the mission past the crew, map and brief
  await t.game((g, o) => {
    const p = g.scene.getScene('Play');
    p.meta.unlocked = Math.max(p.meta.unlocked, o.mission);
    p.run.depth = o.mission - 1;
    p.skipTo({ mission: o.mission, level: 13, cards: ['twin', 'rapid', 'blades', 'buddy'] });
    p.run.score = o.score; p.setScore(o.score);
  }, { mission, score });
  await t.wait(2500);
};

// The software renderer runs this 3D game at a few frames a second, and Phaser then steps its clock
// in 1/60 s ticks: the game's own end delay could outlast the harness's wait for the result screen,
// so wait here until what is left of it fits that wait.
const settle = async (t) => {
  await t.until((p) => p.isOver, null, 150000);
  await t.until((p) => !p.scene.isActive() || p.time._active.every((e) => e.loop || e.repeatCount > 0 || (e.delay - e.elapsed) / 16.7 / Math.max(1, p.game.loop.actualFps) < 10), null, 120000);
};

export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'The hero falls: an alien blow takes the last hit point (no Guardian Angel or Hull Dome left).',
    timeout: 200000,
    run: async (t) => {
      await enterRun(t, 11, 31840);
      await t.play((p) => {
        const s = p.sim, h = s.hero;
        // the nearest alien lands the blow the hero cannot take any more
        const f = s.foes.filter((o) => o.state !== 'dead' && o.kind !== 'nest')
          .sort((a, b) => Math.hypot(a.x - h.x, a.z - h.z) - Math.hypot(b.x - h.x, b.z - h.z))[0];
        if (f) { f.x = h.x + 1.2; f.z = h.z; }
        h.hp = 3; h.invuln = 0; h.roll = 0; h.mech = 0; h.bubble = 1;
        s.hurt(40, -1, 0);
      });
      await settle(t);
    },
  }, {
    id: 'win',
    expect: 'win',
    note: 'Mission 12 won: the Lava King falls and its summary closes, "Galaxy saved!".',
    timeout: 60000,
    run: async (t) => {
      await enterRun(t, 12, 46210);
      // the guard hives fall, then the king's last hit points under the crew's fire
      await t.play((p) => {
        const s = p.sim;
        for (const n of s.foes.filter((f) => f.kind === 'nest' && f.state !== 'dead')) s.damage(n, 99999, true, 0, 0, 0, false, false);
      });
      await t.until((p) => p.sim.boss && p.sim.boss.state !== 'spawn', null, 90000);
      await t.play((p) => {
        const s = p.sim, b = s.boss, h = s.hero;
        h.x = b.x; h.z = b.z + 7; h.invuln = 5;
        s.damage(b, b.hp + 10, true, 0, -1, 2, false, false);
      });
      // the summary opens after the fanfare; the player closes it
      await t.until((p) => p.phase === 'summary' && p.panel, null, 120000);
      await t.wait(2500);
      for (let i = 0; i < 6 && !(await t.play((p) => p.isOver)); i++) { await t.key('Enter'); await t.wait(800); }
    },
  }],
};
