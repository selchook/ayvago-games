// Bomb Maze is endless: the only ending is the last life lost to flame (games/bomb-maze/GDD.md).
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'The last life lost: the player stands in the flame of their own bomb.',
    timeout: 20000,
    run: async (t) => {
      await t.play((p) => {
        p.level = 6; p.buildLevel();
        p.setScore(14600); p.lives = 1; p.updateStats();
      });
      await t.wait(1800); // the new level's spawn shield runs out
      await t.play((p) => { p.player.invuln = 0; });
      await t.key('Space'); // drop a bomb and stay on it
    },
  }],
};
