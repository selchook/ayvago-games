// Gem Match: ten levels, each a score target in a number of moves (games/gem-match/GDD.md).
// Both cases load level 10 with the game's own loader and leave one move.
const toLastLevel = async (t, share) => {
  await t.play((p) => { p.level = 9; p.setScore(21480); p.startLevel(); });
  await t.until((p) => !p.busy, null, 15000);
  await t.play((p, k) => { p.moves = 1; p.levelScore = Math.floor(p.target * k); p.updateUi(); }, share);
  await t.wait(500);
};
const swap = async (t) => {
  const [a, b] = await t.play((p) => { const m = p.findMove(); return [[p.px(m[0].c), p.py(m[0].r)], [p.px(m[1].c), p.py(m[1].r)]]; });
  await t.drag(a[0], a[1], b[0], b[1]);
};
export default {
  cases: [{
    id: 'win',
    expect: 'win',
    note: 'Level 10 cleared: the last move lifts the level score over its target.',
    run: async (t) => { await toLastLevel(t, 0.99); await swap(t); },
  }, {
    id: 'lose',
    expect: 'lose',
    note: 'Out of moves: the last move of level 10 leaves the score below the target.',
    run: async (t) => { await toLastLevel(t, 0.6); await swap(t); },
  }],
};
