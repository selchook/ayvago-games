// Snow Express, Journey (the default mode; Holiday Rush is a separate mode): finish()
// (games/snow-express/PlayScene.ts:614) ends a level as a win when every train of the timetable has
// left the board with hearts left, or as a loss when the hearts run out. A journey's progress is
// saved (stars per level, the level picked on the map) and the Play scene restarts on it, as when
// the player picks that level. The simulation is advanced with the game's own testStep() (the 3D
// board renders at a few frames a second headless); the Play scene's update then sees the level
// over and runs finish().

/** Saves a journey with two stars on every level before `level` and restarts Play on `level`. */
const loadLevel = async (t, level) => {
  const stars = {};
  for (let i = 1; i < level; i++) stars[i] = 2;
  const old = await t.page.evaluate(([lv, st]) => {
    localStorage.setItem('ayvago:snow-express:meta', JSON.stringify({ mode: 'journey', level: lv, stars: st, rushRuns: 0, tutorial: true, keysSeen: true }));
    const p = window.__ayvago.game.scene.getScene('Play');
    window.__oldSim = p.sim;
    p.scene.restart();
  }, [level, stars]);
  void old;
  await t.page.waitForFunction(() => {
    const g = window.__ayvago.game, p = g.scene.getScene('Play');
    return g.scene.isActive('Play') && p.sim && p.sim !== window.__oldSim;
  }, null, { timeout: 30000, polling: 200 });
  await t.wait(1500);
  await t.play((p) => p.testSkipTutorial());
};

/** Steps the simulation in small chunks until it is over or `stop` (a function source) holds. */
const stepUntil = (t, stop) => t.page.evaluate(async (src) => {
  const p = window.__ayvago.game.scene.getScene('Play');
  const done = (0, eval)(`(${src})`);
  for (let i = 0; i < 800 && !p.sim.over && !done(p); i++) { p.testStep(0.5); await new Promise((r) => setTimeout(r, 15)); }
}, stop);

export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'Level failed: the last heart is lost to a train sent to the wrong station.',
    timeout: 120000,
    run: async (t) => {
      await loadLevel(t, 12);
      await t.play((p) => { p.sim.hearts = 1; });
      // nobody throws the switches: the next wrong delivery costs the last heart
      await stepUntil(t, '(p) => false');
    },
  }, {
    id: 'win',
    expect: 'win',
    note: 'The last level (24) cleared: every train of the timetable delivered with hearts left.',
    timeout: 150000,
    run: async (t) => {
      await loadLevel(t, 24);
      // the autopilot works the switches through the whole timetable
      await t.play((p) => p.testAuto(true));
      await stepUntil(t, '(p) => false');
    },
  }],
};
