// Mine Sweeper has no win: a cleared field leads to the next. The run ends when the clock
// reaches zero (games/mine-sweeper/GDD.md).
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: "Time's up: the clock of field 4 runs out and every remaining mine goes off.",
    run: async (t) => {
      await t.play((p) => { p.level = 4; p.setScore(2650); });
      await t.key('Digit2');                       // Normal
      await t.wait(900);
      const [x, y] = await t.play((p) => { const c = p.cellPos(p.cursor); return [c.x, c.y]; });
      await t.tap(x, y);                           // the first (safe) reveal starts the clock
      await t.wait(600);
      // well into the field: a few flags down and four seconds left
      await t.play((p) => {
        let n = 0;
        p.mines.forEach((m, i) => { if (m && n < 4 && !p.flags[i]) { p.toggleFlag(i); n++; } });
        p.timeLeft = 4.2;
      });
    },
  }],
};
