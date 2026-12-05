// Pipe Flow is endless: a grid whose water cannot reach the drain costs a life, and the last
// life ends the run (games/pipe-flow/GDD.md).
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'Water blocked on the last life: the flow starts on grid 7 and stops before the drain.',
    timeout: 30000,
    run: async (t) => {
      await t.play((p) => {
        p.level = 7; p.lives = 1; p.setScore(5240);
        p.buildLevel();                                   // the game's own level loader
      });
      await t.wait(1200);
      await t.play((p) => {
        // the top half is laid right; the pipe into the drain still points the wrong way
        const half = Math.floor(p.rows / 2) * p.cols;
        for (let i = 0; i < half; i++) { p.cells[i].r = p.solution[i]; p.cells[i].c.setAngle(p.solution[i] * 90); }
        const last = (p.rows - 1) * p.cols + p.cd;
        for (let r = 0; r < 4; r++) {
          p.cells[last].r = r;
          if (![1, 2, 4, 8].some((d) => (p.mask(last) & d) && p.isDrainExit(last, d))) break;
        }
        p.cells[last].c.setAngle(p.cells[last].r * 90);
        p.refreshLinks(false);
        p.countdown = 2.5;                                // the build clock runs out, the water goes
      });
    },
  }],
};
