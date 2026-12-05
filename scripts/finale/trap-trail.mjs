// Trap Trail (games/trap-trail/GDD.md): a run ends when the hero's hearts run out in a stage
// (die(), PlayScene.ts:366), when stage 20 is cleared and its summary closed (TRAIL CONQUERED!,
// :419, a win), or with END RUN on the trail map (RUN COMPLETE!, :158, the score banked, not a win). Stages are opened with the game's
// own loader (startStage through its __tt test hooks); the 3D course renders at a few frames a
// second headless, so the autopilot's run is stepped through the Play scene's own step-and-handle
// loop up to the last metres, and the frame loop finishes it.

/** The map's buttons are shop, play, end run (their focus order): taps one. */
const tapMapButton = async (t, i) => {
  const at = await t.play((p, k) => { const f = p.panel.focus[k]; return { x: f.x, y: f.y }; }, i);
  await t.tap(at.x, at.y);
};

export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'Out of hearts: the hero steps onto a spike cluster on its last half-heart.',
    run: async (t) => {
      // a stage of the second world that has spike clusters, opened from the map
      await t.until((p) => p.phase === 'map', null, 15000);
      const n = await t.play((p) => {
        window.__tt.meta({ unlocked: 12, coins: 380 });
        let n = 9;
        for (; n <= 19; n++) { window.__tt.start(n); if (p.sim.c.spikes.length) break; }
        p.setScore(9240);
        return n;
      });
      await t.until((p) => p.phase === 'play', null, 30000);
      // a few seconds into the course (the autopilot's legs, stepped like the frame loop does),
      // then the player's own hero, on its last half-heart, lands on the nearest spikes ahead
      await t.page.evaluate(() => {
        const p = window.__ayvago.game.scene.getScene('Play');
        window.__tt.auto(true);
        const s = p.sim, h = s.hero;
        for (let i = 0; i < 60 * 8 && h.state === 'play'; i++) {
          s.god = true;
          s.step(1 / 60, p.bot.input());
          p.handle(s.events, s);
          s.events.length = 0;
        }
        s.god = false;
        window.__tt.auto(false);
        p.clearBanners();
        const sp = s.c.spikes.slice().sort((a, b) => Math.hypot(a.x - h.x, a.z - h.z) - Math.hypot(b.x - h.x, b.z - h.z))[0];
        h.hp = 1; h.shield = false; h.hurtT = 0;
        h.x = sp.x; h.z = sp.z; h.y = sp.y + 0.05; h.vx = h.vy = h.vz = 0;
        p.view.snap(s);
      });
      void n;
    },
  }, {
    id: 'win',
    expect: 'win',
    note: 'Trail conquered: stage 20 cleared and its summary closed.',
    timeout: 240000,
    run: async (t) => {
      await t.until((p) => p.phase === 'map', null, 15000);
      await t.play((p) => {
        window.__tt.meta({ unlocked: 20, coins: 1240 });
        p.setScore(48600);
        window.__tt.start(20);
      });
      await t.until((p) => p.phase === 'play', null, 30000);
      // the autopilot runs the course (its traps cannot hurt it here) to the last stretch
      await t.page.evaluate(() => {
        const p = window.__ayvago.game.scene.getScene('Play');
        window.__tt.auto(true);
        const s = p.sim, g = s.c.goal, h = s.hero;
        for (let i = 0; i < 60 * 400 && h.state === 'play'; i++) {
          s.god = true;
          s.step(1 / 60, p.bot.input());
          p.handle(s.events, s);
          s.events.length = 0;
          if (Math.hypot(h.x - g.x, h.z - g.z) < 3.2 && Math.abs(h.y - g.y) < 2) break;
        }
        p.view.snap(s);
      });
      // the frame loop takes the hero over the goal line; the summary's NEXT closes the run
      await t.until((p) => p.phase === 'summary' && p.panel, null, 200000);
      await t.wait(2500);
      await t.key('Enter', 60);
    },
  }, {
    id: 'endrun',
    expect: 'banked',
    note: 'Run complete: END RUN tapped on the trail map after a few stages.',
    run: async (t) => {
      await t.until((p) => p.phase === 'map' && p.panel, null, 15000);
      await t.play((p) => {
        window.__tt.meta({ unlocked: 7, coins: 260 });
        p.setScore(12750);
        p.stageN = 7; p.openMap();
      });
      await t.wait(800);
      await tapMapButton(t, 2);
    },
  }],
};
