// Neon Ronin: a run is lost when the last life goes ("FLATLINED"), banked with MAP on a results
// screen ("RUN BANKED": the score is kept, not a win) and won by beating the Overlord, the last boss
// ("CITY LIBERATED") (games/neon-ronin/GDD.md). Menu -> map; the game's own skip hook starts a level as a run.
const skip = async (t, level, score) => {
  await t.game((g, o) => {
    window.__neon.skip(o.level, { cards: ['overclock', 'vampire'] });
    const p = g.scene.getScene('Play');
    p.run.score = o.score; p.setScore(o.score);
  }, { level, score });
  await t.until((p) => p.phase === 'play', null, 15000);
  await t.wait(800);
};
// the hero walks onto the open exit; the level's results screen follows
const toExit = async (t) => {
  await t.play((p) => {
    const s = p.sim, ex = s.props.find((o) => o.kind === 'exit');
    s.p.x = ex.x - 0.3; s.p.y = ex.y; s.p.vx = 0; s.p.vy = 0;
  });
  await t.until((p) => p.phase === 'results' && p.panel, null, 30000);
  await t.wait(1500);
};

// The software renderer runs this 3D game at a few frames a second, and Phaser then steps its clock
// in 1/60 s ticks: the game's own end delay would outlast the harness's wait for the result screen,
// so wait here until what is left of it fits that wait.
const settle = async (t) => {
  await t.until((p) => p.isOver, null, 150000);
  await t.until((p) => !p.scene.isActive() || p.time._active.every((e) => e.loop || e.repeatCount > 0 || (e.delay - e.elapsed) / 16.7 / Math.max(1, p.game.loop.actualFps) < 10), null, 120000);
};

export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'Flatlined: the hero dies on the last life.',
    timeout: 200000,
    run: async (t) => {
      await skip(t, 6, 18640);
      await t.play((p) => {
        const s = p.sim;
        p.run.lives = 1; s.p.hp = 1; s.p.iframes = 0;
        // a brute lands its blow on the hero
        window.__neon.foe('brute', 1.2);
        s.hurt(3, 1);
      });
      await settle(t);
    },
  }, {
    id: 'banked',
    expect: 'banked',
    note: 'Run banked: MAP on the results screen after a cleared level.',
    timeout: 200000,
    run: async (t) => {
      await skip(t, 5, 15210);
      await toExit(t);
      await t.key('ArrowLeft'); // focus NEXT -> MAP
      await t.wait(300);
      await t.key('Enter');
      await settle(t);
    },
  }, {
    id: 'win',
    expect: 'win',
    note: 'City liberated: the Overlord (level 4-4, the last boss) falls and NEXT closes its end card.',
    timeout: 200000,
    run: async (t) => {
      await skip(t, 15, 61480); // the 16th and last level
      // the fight's last blow on the Overlord
      await t.play((p) => {
        const s = p.sim, b = s.foes.find((f) => f.kind === 'boss');
        s.bossOn = true;
        s.damage(b, b.hp + 1, 'melee', null, 0);
      });
      await t.wait(1500);
      await toExit(t);
      await t.key('Enter'); // NEXT
      await t.until((p) => p.panel && p.panel.constructor.name !== 'ResultScreen', null, 10000).catch(() => {});
      await t.wait(1500);
      for (let i = 0; i < 4 && !(await t.play((p) => p.isOver)); i++) { await t.key('Enter'); await t.wait(1000); }
      await settle(t);
    },
  }],
};
