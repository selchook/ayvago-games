// Relic Ruins: a run is the ruin map plus any number of ruins. It ends when the hearts run out in a
// ruin (loss), with END RUN on the map (the run's score banked, not a win) or by going on from
// ruin 20's summary (win)
// (games/relic-ruins/GDD.md).

/** Starts ruin n through the game's own loader and waits for play. */
async function enter(t, n, score) {
  await t.play((p, a) => { p.meta.unlocked = Math.max(p.meta.unlocked, a.n); p.setScore(a.score); p.startLevel(a.n); }, { n, score });
  await t.until((p) => p.phase === 'intro', null, 30000);
  await t.key('Space');
  await t.until((p) => p.phase === 'play', null, 20000);
  await t.wait(800);
}

export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'OUT OF HEARTS: a foe\'s blow takes the hero\'s last heart in a ruin.',
    run: async (t) => {
      await enter(t, 9, 18420);
      await t.play((p) => {
        const s = p.sim, h = s.hero;
        h.hp = 1; h.hurt = 0; h.powers.ghost = 0;
        // the nearest foe lands its blow (the sim's own damage path)
        const f = s.foes.slice().sort((a, b) => Math.hypot(a.x - h.x, a.z - h.z) - Math.hypot(b.x - h.x, b.z - h.z))[0];
        s.damage(1, f ? f.x : h.x + 1, f ? f.z : h.z + 1, f ? f.kind : 'trap');
      });
      // under load the 3D frame rate drops and the end delay runs long: wait for the result screen here
      await t.until((p) => p.isOver, null, 30000);
      await t.page.waitForFunction(() => window.__ayvago.game.scene.isActive('GameOver'), null, { timeout: 80000 });
    },
  }, {
    id: 'win',
    expect: 'win',
    note: 'EVERY RUIN EXPLORED!: the relic of ruin 20 is carried out and its summary closed.',
    timeout: 30000,
    run: async (t) => {
      await enter(t, 20, 96340);
      // beside the relic, ACT picks it up (the exit opens)
      await t.play((p) => {
        const s = p.sim, rel = s.things.find((x) => x.kind === 'relic');
        const free = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dc, dr]) => [rel.c + dc, rel.r + dr]).find(([c, r]) => !s.solid(c, r, true) && !s.hole(c, r));
        window.__rr.teleport(free[0], free[1]);
      });
      for (let i = 0; i < 8 && !(await t.play((p) => p.sim.hero.relic)); i++) { await t.key('KeyE'); await t.wait(700); }
      await t.wait(1500);
      // out through the exit stairs
      await t.play((p) => { const [c, r] = p.sim.c.exit; window.__rr.teleport(c, r); });
      await t.until((p) => p.phase === 'summary' && p.panel, null, 60000);
      for (let i = 0; i < 20 && !(await t.play((p) => p.isOver)); i++) { await t.wait(1500); await t.key('Enter'); }
    },
  }, {
    id: 'endrun',
    expect: 'banked',
    note: 'RUN OVER: the player presses END RUN on the ruin map after exploring some ruins.',
    run: async (t) => {
      await t.until((p) => p.phase === 'map' && p.panel, null, 30000);
      await t.play((p) => { p.meta.unlocked = Math.max(p.meta.unlocked, 7); p.setScore(27510); p.openMap(); });
      await t.wait(1500);
      // tap END RUN: the map's lowest, right-most button
      const at = await t.play((p) => {
        const f = p.panel.focus.map((x) => x.btn.getBounds());
        const b = f.sort((a, b) => b.centerY - a.centerY || b.centerX - a.centerX)[0];
        return [b.centerX, b.centerY];
      });
      await t.tap(at[0], at[1]);
    },
  }],
};
