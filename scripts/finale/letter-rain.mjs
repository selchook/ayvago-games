// Letter Rain is endless: the only ending is a letter dropping onto a full column (games/letter-rain/GDD.md).
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'Board full: the next letter falls onto a column that is already full.',
    run: async (t) => {
      await t.play((p) => {
        p.level = 6; p.words = 41; p.levelWords = 2; p.hud.setLevel(p.level); p.refreshLevelBar();
        p.setScore(3870);
        // the rain has piled up: every column nearly full, the target column full to the top
        const ROWS = 9;
        p.cols.forEach((col, c) => {
          const want = c === p.next.col ? 99 : 6 + (c % 2);
          while (col.length < want) {
            const r = ROWS - 1 - col.length;
            if (r < 0) break;
            const tl = p.makeTile(p.bag.draw(p.boardLetters()), 'normal', c, r);
            col.push(tl);
          }
        });
        p.checkTargetAlert(true);
        p.dropT = 0;
      });
    },
  }],
};
