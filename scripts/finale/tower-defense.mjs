// Tower Defense: 15 waves (games/tower-defense/GDD.md). The base falls when lives reach 0
// (leak(), PlayScene.ts:519); it is saved when wave 15, with the giant tank, is cleared
// (waveCleared(), :639). Both cases build a late-game defence with the game's own actAt() and
// start the wave early with N, like a player.

/** Builds `n` towers of mixed types on free cells next to the road (runs in the page). */
const BUILD = `(p, n) => {
  p.gold = 5000;
  const cells = [];
  for (let r = 0; r < p.grid.length; r++) for (let c = 0; c < p.grid[r].length; c++) {
    if (p.grid[r][c] !== 0) continue;
    const road = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dc, dr]) => p.grid[r + dr]?.[c + dc] === 1);
    if (road) cells.push({ c, r });
  }
  const step = Math.max(1, Math.floor(cells.length / n));
  for (let i = 0; i < n && i * step < cells.length; i++) {
    p.selType = i % 3; p.selTower = null;
    p.actAt(cells[i * step].c, cells[i * step].r, false);
  }
  p.selTower = null;
}`;

export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'The base falls: an enemy reaches the gate on the last life.',
    run: async (t) => {
      await t.play((p, src) => {
        (0, eval)(src)(p, 6);
        p.wave = 7; p.nextQueue = p.buildWave(8);
        p.lives = 1; p.gold = 140; p.setScore(21400); p.updateHud(); p.refreshUi();
      }, BUILD);
      await t.key('KeyN', 60);
      // the wave's first runner slips past the towers onto the last stretch before the gate
      await t.until((p) => p.enemies.some((e) => !e.air), null, 15000);
      await t.play((p) => {
        const e = p.enemies.find((q) => !q.air);
        const last = p.pts.length - 1, a = p.pts[last - 1], b = p.pts[last];
        e.wp = last; e.dist = 9999;
        e.spr.setPosition(a.x + (b.x - a.x) * 0.6, a.y + (b.y - a.y) * 0.6);
        e.hp = e.max * 50;
      });
    },
  }, {
    id: 'win',
    expect: 'win',
    note: 'Base saved: the final wave 15 and its giant tank are destroyed with lives left.',
    timeout: 60000,
    run: async (t) => {
      await t.play((p, src) => {
        (0, eval)(src)(p, 14);
        p.wave = 14; p.nextQueue = p.buildWave(15);
        p.lives = 7; p.gold = 320; p.setScore(68500); p.updateHud(); p.refreshUi();
      }, BUILD);
      await t.key('KeyN', 60);
      // the towers' fire (the game's own damage()) takes each enemy down once it is on the field
      for (let i = 0; i < 400; i++) {
        const done = await t.play((p) => {
          if (p.isOver) return true;
          for (const e of p.enemies) if (e.alive && e.dist > 60) p.damage(e, e.hp);
          return p.isOver;
        });
        if (done) break;
        await t.wait(100);
      }
    },
  }],
};
