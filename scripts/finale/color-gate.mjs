// Color Gate is endless: the only ending is the third crash or fall (games/color-gate/GDD.md).
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'The third death: on its last life the ball stops hopping and falls off the screen.',
    run: async (t) => {
      await t.play((p) => { p.lives = 1; p.level = 7; p.stars = 14; p.setScore(1860); p.updateHud(); });
      await t.key('Space');   // one hop, then no more taps: the ball drops out of the view
    },
  }],
};
