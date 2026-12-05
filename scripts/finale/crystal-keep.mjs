// Crystal Keep: a map is lost when the keep's lives run out; the run is won with FINISH on the
// map-clear card of the third map, Frozen Pass, where it is the only button; FINISH after an earlier
// map banks the run (not a win) (games/crystal-keep/GDD.md).
// Menu -> map select; the game's own test hook starts Frozen Pass with the earlier maps cleared.
// One stretch of the autopilot's game, stepped by the game's own fixed-step hook (the software
// renderer is slow); the bot takes the card drafts that come between waves.
// (Steps stay under the 0.7 s after which the scene opens its draft screen, so the bot's pick
// comes first.)
const BOT = (p, done, seconds) => {
  for (let i = 0; i < seconds * 2 && !p.sim.over && !done(p); i++) {
    while (p.sim.drafts > 0) { const d = p.sim.drafts; p.bot.draft(); if (p.sim.drafts === d) p.sim.drafts--; }
    p.draftWait = 0;
    p.testStep(0.5);
  }
  p.testSync();
};

const startFrozenPass = async (t) => {
  await t.until((p) => p.phase === 'select', null, 15000);
  await t.play((p) => p.testStart(2));
  await t.wait(1500);
};

/** Plays the map the run is on to its last wave and lets the towers finish it (the map-clear card). */
const clearMap = async (t) => {
  await t.play((p, src) => {
    const s = p.sim;
    s.gold += 4000; s.lives = Math.max(s.lives, 20);
    p.testAuto(true, true);
    (0, eval)(src)(p, () => false, 5); // the autopilot builds
  }, BOT.toString());
  // with gold to spare the autopilot keeps building: the player starts the first wave (Space)
  await t.key('Space');
  await t.wait(500);
  await t.play((p, src) => {
    (0, eval)(src)(p, (q) => q.sim.wave >= q.sim.totalWaves - 1, 1500);
  }, BOT.toString());
  await t.play((p, src) => {
    (0, eval)(src)(p, (q) => q.sim.over === 'win', 600);
  }, BOT.toString());
  await t.until((p) => p.sim.over === 'win' || p.isOver, null, 60000);
  await t.play((p) => p.testAuto(false));
  await t.wait(2500); // the map-clear card counts up
};

export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'The keep falls: an enemy reaches the crystal with the last life gone.',
    timeout: 200000,
    run: async (t) => {
      await startFrozenPass(t);
      // the autopilot defends the first waves (stepped by the game's own fixed-step hook)
      await t.play((p, src) => {
        p.testAuto(true, true);
        (0, eval)(src)(p, (q) => q.sim.wave >= 4, 300);
        p.testAuto(false);
      }, BOT.toString());
      // the defence breaks: one life left and the next wave walks in; step until the first
      // enemy is at the gate, then the game runs live to the leak
      await t.play((p) => {
        const s = p.sim;
        s.lives = 1;
        // the player sold the defence for gold and calls the next wave early: nothing stands
        // between it and the keep (sold as the tower card's SELL does it)
        for (const tw of [...s.towers]) {
          s.sell(tw);
          const v = p.towersV.get(tw.id);
          if (v) { p.towersV.delete(tw.id); p.world.scene.remove(v.root); }
        }
        if (s.canCallWave()) s.callWave();
        for (let i = 0; i < 2400 && !s.over && !s.enemies.some((e) => e.alive && e.d > e.route.len - 2.5); i++) { p.draftWait = 0; p.testStep(0.1); }
        p.speed = 2; // the fast-forward button
      });
      // the 3D game runs at a few frames a second here and Phaser then steps its clock in 1/60 s
      // ticks: wait until what is left of the game's own end delay fits the harness's wait
      await t.until((p) => p.isOver, null, 90000);
      await t.until((p) => !p.scene.isActive() || p.time._active.every((e) => e.loop || e.repeatCount > 0 || (e.delay - e.elapsed) / 16.7 / Math.max(1, p.game.loop.actualFps) < 10), null, 90000);
    },
  }, {
    id: 'win',
    expect: 'win',
    note: 'Frozen Pass cleared: the last wave falls and FINISH on the map-clear card saves the crystal.',
    timeout: 200000,
    run: async (t) => {
      await startFrozenPass(t);
      // a strong defence plays the map to its last wave (the autopilot, stepped by the game)
      await t.play((p, src) => {
        const s = p.sim;
        s.gold += 4000; s.lives = Math.max(s.lives, 20);
        p.testAuto(true, true);
        (0, eval)(src)(p, (q) => q.sim.wave >= q.sim.totalWaves - 1, 1500);
      }, BOT.toString());
      // the last wave, its mothership included, falls to the towers (still stepped by the game:
      // live, the software renderer would take minutes); the game's own win opens the card
      await t.play((p, src) => {
        (0, eval)(src)(p, (q) => q.sim.over === 'win', 600);
      }, BOT.toString());
      await t.until((p) => p.sim.over === 'win' || p.isOver, null, 60000);
      await t.play((p) => p.testAuto(false));
      await t.wait(2500); // the map-clear card counts up
      await t.key('Enter'); // FINISH
      await t.until((p) => p.isOver, null, 30000);
      await t.until((p) => !p.scene.isActive() || p.time._active.every((e) => e.loop || e.repeatCount > 0 || (e.delay - e.elapsed) / 16.7 / Math.max(1, p.game.loop.actualFps) < 10), null, 60000);
    },
  }, {
    id: 'banked',
    expect: 'banked',
    note: 'Green Valley cleared: FINISH on its map-clear card banks the run (THE CRYSTAL IS SAFE!, not a win).',
    timeout: 200000,
    run: async (t) => {
      await t.until((p) => p.phase === 'select', null, 15000);
      await t.play((p) => p.testStart(0));
      await t.wait(1500);
      await clearMap(t);
      // FINISH, the stone button under NEXT MAP (Enter would press NEXT MAP): tapped where it sits
      const at = await t.play((p) => {
        const box = p.clearUi.find((o) => o.list);
        const b = box.list.find((c) => typeof c.press === 'function' && !c.getData('primary'));
        const r = b.getBounds();
        return { x: r.centerX, y: r.centerY };
      });
      await t.tap(at.x, at.y);
      await t.until((p) => p.isOver, null, 30000);
      await t.until((p) => !p.scene.isActive() || p.time._active.every((e) => e.loop || e.repeatCount > 0 || (e.delay - e.elapsed) / 16.7 / Math.max(1, p.game.loop.actualFps) < 10), null, 60000);
    },
  }],
};
