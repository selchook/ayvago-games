// Paint Roll: every finished run is a win (games/paint-roll/GDD.md): levelClear() ends it after
// the fifth clear of a set (SET COMPLETE!) or after level 60 (ALL PAINTED!), PlayScene.ts:470-474.
// Each case opens a level with the game's own loader, paints the floor but one straight lane
// from the ball, and the last slide is rolled with an arrow key; move() calls levelClear().

/** Paints all but one slide's lane; returns the arrow key that rolls it (runs in the page). */
const SETUP = `(p, a) => {
  p.startLevel(a.level);
  p.cleared = a.cleared; p.setScore(a.score); p.drawPips(); p.updateInfo();
  const lv = p.lv, DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  let best = null;
  DIRS.forEach(([dx, dy], d) => {
    const step = dy * lv.w + dx, path = [];
    let q = p.pos;
    while (lv.floor[q + step]) { q += step; path.push(q); }
    if (path.length && (!best || path.length > best.path.length)) best = { d, path };
  });
  const lane = new Set(best.path);
  lv.floor.forEach((f, i) => {
    if (!f || lane.has(i)) return;
    p.painted.add(i);
    p.paintRects.get(i)?.setVisible(true);
  });
  p.moves = Math.max(1, lv.par - 1);
  p.updateInfo();
  return ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'][best.d];
}`;

const finish = (level, cleared, score) => async (t) => {
  // the level select is up: the game's own loader opens the level
  await t.until((p) => p.phase === 'select', null, 10000);
  const key = await t.play((p, a) => (0, eval)(a.src)(p, a), { src: SETUP, level, cleared, score });
  await t.wait(900);
  await t.key(key, 60);
};

export default {
  cases: [{
    id: 'set',
    expect: 'win',
    note: 'Set complete: the fifth level of the set is painted (SET COMPLETE!).',
    run: finish(14, 4, 3380),
  }, {
    id: 'win',
    expect: 'win',
    note: 'All painted: the last level, 60, is painted (ALL PAINTED!).',
    run: finish(60, 2, 2150),
  }],
};
