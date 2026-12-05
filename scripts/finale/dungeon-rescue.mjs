// Dungeon Rescue: a run is the map plus any number of levels. It ends when the hearts run out in a
// level (loss), when level 20 is cleared (win) or when the player presses END RUN on the map (the
// run's score banked, not a win)
// (games/dungeon-rescue/GDD.md).

/** Starts level n from the map through the game's own loader and waits for the play phase. */
async function enter(t, n, score) {
  await t.play((p, a) => { p.meta.unlocked = Math.max(p.meta.unlocked, a.n); p.setScore(a.score); p.startLevel(a.n); }, { n, score });
  await t.until((p) => p.phase === 'intro', null, 30000);
  await t.key('Space');
  await t.until((p) => p.phase === 'play', null, 15000);
  await t.wait(600);
}

export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'Out of hearts: a guard catches the knight on his last heart.',
    run: async (t) => {
      await enter(t, 12, 21480);
      await t.play((p) => {
        const s = p.sim, h = s.hero;
        h.hp = 1; h.invul = 0;
        // the knight walks into a guard: the guard's own catch takes the last heart
        const g = s.guards.find((x) => !x.boss && x.state !== 'sleep') ?? s.guards[0];
        h.x = g.x + Math.sin(g.yaw) * 0.6; h.z = g.z + Math.cos(g.yaw) * 0.6; h.vx = h.vz = 0;
        g.susp = 1; g.state = 'chase'; g.target = -1; g.seen = [h.x, h.z]; g.seenT = 0; g.mark = '!';
        p.view.snap(s);
      });
    },
  }, {
    id: 'win',
    expect: 'win',
    note: 'The campaign won: level 20 (the Jailer Chief) cleared and its level card closed.',
    timeout: 30000,
    run: async (t) => {
      await enter(t, 20, 84250);
      await t.play((p) => {
        const s = p.sim;
        // the Chief already outwitted (his key ring stolen): the exit gate opens, the alarm rings
        const boss = s.guards.find((g) => g.boss);
        if (boss) s.outwit(boss, 'steal');
        // every prisoner freed and following the knight
        const h = s.hero;
        s.followers.forEach((f, i) => { f.mode = 'trail'; f.x = h.x + Math.cos(i * 1.9) * 1.2; f.z = h.z + Math.sin(i * 1.9) * 1.2; f.path = []; });
      });
      await t.wait(1200);
      // the knight and his crew reach the exit stairs
      await t.play((p) => {
        const s = p.sim, ex = s.c.exit;
        window.__dr.teleport(ex[0], ex[1]);
        const h = s.hero;
        s.followers.forEach((f, i) => { f.x = h.x + Math.cos(i * 1.9) * 0.9; f.z = h.z + Math.sin(i * 1.9) * 0.9; });
      });
      // the level-clear card, then NEXT on it
      await t.until((p) => p.phase === 'summary' && p.panel, null, 45000);
      await t.wait(1500);
      await t.key('Enter');
    },
  }, {
    id: 'endrun',
    expect: 'banked',
    note: 'Run over: the player presses END RUN on the dungeon map after clearing some levels.',
    run: async (t) => {
      await t.play((p) => { p.meta.unlocked = Math.max(p.meta.unlocked, 9); p.setScore(31760); p.openMap(); });
      await t.wait(1500);
      // tap END RUN on the map
      const at = await t.play((p) => {
        const f = p.panel.focus.map((x) => x.btn.getBounds());
        const b = f.sort((a, b) => b.centerY - a.centerY || b.centerX - a.centerX)[0];
        return [b.centerX, b.centerY];
      });
      await t.tap(at[0], at[1]);
    },
  }],
};
