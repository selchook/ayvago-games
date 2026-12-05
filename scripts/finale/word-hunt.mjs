// Word Hunt: the run is won by finding level 10's last word and lost when a level's clock runs out
// (games/word-hunt/GDD.md).
const toLevel = async (t, idx, score) => {
  await t.until((p) => !p.locked, null, 15000);
  // the game's own level loader
  await t.play((p, o) => { p.levelIdx = o.idx; p.setScore(o.score); p.buildLevel(); }, { idx, score });
  await t.until((p) => !p.locked, null, 15000);
  await t.wait(600);
};
// the player's finds: every word but `leave` is traced through the game's own selection check
const find = (t, leave) => t.play((p, leave) => {
  const open = p.words.filter((w) => !w.found);
  for (const w of open.slice(0, Math.max(0, open.length - leave))) {
    p.trySelection(w.cells[0], w.cells[w.cells.length - 1]);
  }
  const last = p.words.find((w) => !w.found);
  return last ? { a: p.center(last.cells[0]), b: p.center(last.cells[last.cells.length - 1]) } : null;
}, leave);

export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: "TIME'S UP on level 6 with words still hidden; the missed words are shown in red.",
    timeout: 20000,
    run: async (t) => {
      await toLevel(t, 5, 3870);
      await find(t, 3);
      await t.play((p) => { p.timeLeft = 3; });
    },
  }, {
    id: 'win',
    expect: 'win',
    note: 'Level 10\'s last word found: "ALL FOUND!".',
    timeout: 20000,
    run: async (t) => {
      await toLevel(t, 9, 8650);
      const last = await find(t, 1);
      await t.wait(1200);
      await t.drag(last.a[0], last.a[1], last.b[0], last.b[1], 12); // the last word traced by hand
    },
  }],
};
