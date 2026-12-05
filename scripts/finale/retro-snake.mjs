// Retro Snake is endless: a run ends when the head runs into the body or a rock (or, in WALLS mode,
// the border). The default mode is CLASSIC, where the snake wraps round the edges
// (games/retro-snake/GDD.md).
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'The head turns into its own coiled body.',
    timeout: 20000,
    run: async (t) => {
      // the mode chooser: CLASSIC (the default) with Enter
      await t.key('Enter');
      await t.until((p) => p.started, null, 10000);
      await t.play((p) => {
        p.level = 6; p.eaten = 30; p.interval = Math.max(0.06, 0.16 - (p.level - 1) * 0.012);
        p.setScore(1540); p.updateHud();
        // a long snake coiled on itself, the head going up beside its own loop
        const cells = [[8, 12], [8, 13], [9, 13], [10, 13], [10, 12], [9, 12], [9, 11], [8, 11], [7, 11], [6, 11], [5, 11], [4, 11], [4, 12], [4, 13], [4, 14], [4, 15], [5, 15], [6, 15], [7, 15], [8, 15], [9, 15], [10, 15], [11, 15], [12, 15], [12, 14]];
        p.snake = cells.map(([x, y]) => ({ x, y }));
        p.grow = 0; p.queue = []; p.dir = { x: 0, y: -1 };
        p.drawSnake();
      });
      await t.key('ArrowRight'); // the turn into the loop
    },
  }],
};
