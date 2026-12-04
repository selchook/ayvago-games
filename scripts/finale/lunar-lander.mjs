// Lunar Lander is endless: the run ends when the third crash takes the last life
// (games/lunar-lander/GDD.md).
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'Out of lives: the module, out of fuel on its last life, falls and crashes.',
    run: async (t) => {
      // level 6 through the game's own level setup
      await t.play((p) => { p.level = 5; p.setScore(1975); p.nextLevel(); });
      await t.wait(800);
      await t.play((p) => {
        p.lives = 1; p.updateLives();
        // the tank is dry and the module is drifting sideways, too fast to land
        p.fuel = 0; p.vx = 70; p.vy = 140;
      });
    },
  }],
};
