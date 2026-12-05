// Solitaire (Klondike, draw one, three passes) has three endings (games/solitaire/GDD.md): all four
// foundations full (win(), PlayScene.ts:502), no moves left (stuck(), :529) and giving up (:556).
// The deal on the table is replaced by a late-game layout; ids are suit * 13 + rank - 1 (suits
// 1 and 2 are red) and the layout is drawn with the game's own layout().

/** Lays out a deal (runs in the page): foundations by length, columns [[id, up], ...], stock, waste. */
const DEAL = `(p, d) => {
  const F0 = 2, T0 = 6;
  p.piles = Array.from({ length: 13 }, () => []);
  p.up = new Array(52).fill(false);
  d.found.forEach((n, s) => { for (let r = 0; r < n; r++) { const id = s * 13 + r; p.piles[F0 + s].push(id); p.up[id] = true; } });
  d.cols.forEach((col, c) => col.forEach(([id, up]) => { p.piles[T0 + c].push(id); p.up[id] = up; }));
  p.piles[0] = d.stock.slice();
  p.piles[1] = d.waste.slice(); d.waste.forEach((id) => { p.up[id] = true; });
  p.passes = d.passes; p.moves = d.moves; p.history = [];
  p.setScore(d.score);
  p.layout({ dur: 0 }); p.refreshInfo(); p.updateAuto();
}`;

const id = (s, r) => s * 13 + r - 1;

const deal = (t, d) => t.play((p, a) => (0, eval)(a.src)(p, a.d), { src: DEAL, d });

export default {
  cases: [{
    id: 'win',
    expect: 'win',
    note: 'Solved: the last king goes up to its foundation and all four hold 13 cards.',
    timeout: 20000,
    run: async (t) => {
      await t.until((p) => !p.busy, null, 10000);
      // every card home but the king of the fourth suit, left alone in a column
      await deal(t, { found: [13, 13, 13, 12], cols: [[], [], [], [[id(3, 13), true]], [], [], []], stock: [], waste: [], passes: 2, moves: 182, score: 905 });
      const at = await t.play((p) => p.posOf(9, 0));
      await t.wait(300);
      await t.tap(at[0], at[1]);
    },
  }, {
    id: 'stuck',
    expect: 'lose',
    note: 'No moves left: the last stock card is drawn on the third pass and nothing can move.',
    run: async (t) => {
      await t.until((p) => !p.busy, null, 10000);
      // foundations: clubs/spades-like suit 0 to 3, suit 1 to 2, suit 2 to 4, suit 3 to 1
      const found = [3, 2, 4, 1];
      // seven black cards face up, none of them fits a foundation or another column
      const tops = [id(0, 9), id(0, 11), id(3, 7), id(3, 10), id(0, 6), id(3, 12), id(0, 13)];
      const last = id(3, 9);
      const used = new Set([...tops, last]);
      found.forEach((n, s) => { for (let r = 1; r <= n; r++) used.add(id(s, r)); });
      const hidden = [...Array(52).keys()].filter((i) => !used.has(i));
      const cols = tops.map((top, c) => {
        const n = c + 3 <= hidden.length ? Math.min(c + 2, 6) : 0;
        return [...hidden.splice(0, n).map((h) => [h, false]), [top, true]];
      });
      // whatever face-down cards are left go under the last columns
      while (hidden.length) cols[6 - (hidden.length % 3)].unshift([hidden.pop(), false]);
      await deal(t, { found, cols, stock: [last], waste: [], passes: 3, moves: 141, score: 215 });
      await t.wait(400);
      // Space turns the last stock card
      await t.key('Space', 60);
    },
  }, {
    id: 'giveup',
    expect: 'lose',
    note: 'Gave up: GIVE UP pressed twice (N) on a deal that is going nowhere.',
    run: async (t) => {
      await t.until((p) => !p.busy, null, 10000);
      await t.play((p) => { p.moves = 64; p.setScore(120); p.refreshInfo(); });
      await t.key('KeyN', 60);
      await t.wait(500);
      await t.key('KeyN', 60);
    },
  }],
};
