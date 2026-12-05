// Axe Throw is endless: the run ends on the third clash (games/axe-throw/GDD.md).
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'The third clash: an axe hits one already in the log on the last life.',
    run: async (t) => {
      // stage 8 through the game's own stage setup
      await t.play((p) => { p.stage = 8; p.setScore(1340); p.setupStage(); });
      await t.until((p) => !p.busy);
      await t.play((p) => {
        p.lives = 1; p.hud.setLives(1);
        // three axes of this stage already thrown
        for (let i = 0; i < 3; i++) { p.thrown++; p.icons[i]?.setTint(0x333333); p.addStuck(i * 2.1 + 0.4, true); }
        // a steady spin, and an axe where the next throw will land (the flight takes ~0.146 s)
        p.pattern = 'steady'; p.speed = p.baseSpeed * p.dirSign;
        const phi = Math.PI / 2 - (p.logC.rotation + p.speed * 0.16);
        p.addStuck(phi, true);
      });
      await t.key('Space');
    },
  }],
};
