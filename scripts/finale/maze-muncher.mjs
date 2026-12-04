// Maze Muncher is endless: the only ending is being caught with no lives left (games/maze-muncher/GDD.md).
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'Caught by a ghost on the last life; the death animation plays, then the round ends.',
    timeout: 20000,
    run: async (t) => {
      await t.until((p) => p.phase === 'play', null, 15000);
      await t.play((p) => {
        p.level = 4; p.lives = 1; p.setScore(12480); p.extraGiven = true;
        // most of the board already eaten (the dots in the top two thirds)
        for (const [key, d] of [...p.dots]) if (Number(key.split(',')[1]) < 16) { d.destroy(); p.dots.delete(key); p.eatenDots++; }
        p.updateHud();
        // a ghost out of the house, right on the muncher's heels
        const g = p.ghosts.find((o) => o.state === 'active') ?? p.ghosts[0];
        g.state = 'active'; g.scared = false; p.fright = 0;
        g.x = p.me.x; g.y = p.me.y; g.dx = -p.me.dx || 1; g.dy = -p.me.dy;
      });
    },
  }],
};
