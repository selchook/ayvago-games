// Sky Road is endless: the run ends when the third heart is lost to a crash or a fall
// (games/sky-road/GDD.md).
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'Out of hearts: on the last heart the car steers off the floating road and falls.',
    timeout: 60000,
    run: async (t) => {
      await t.wait(1500);
      await t.play((p) => {
        p.lives = 1; p.hud.setLives(1, 3); p.invuln = 0;
        p.coins = 186; p.setScore(1860 + Math.floor(-p.z / 1.6));   // the game scores distance + 10 per coin
      });
      // hard left until the wheels leave the road
      await t.page.keyboard.down('ArrowLeft');
      for (let i = 0; i < 30 && !(await t.play((p) => p.falling || p.isOver)); i++) await t.wait(300);
      await t.page.keyboard.up('ArrowLeft');
    },
  }],
};
