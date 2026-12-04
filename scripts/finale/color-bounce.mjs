// Color Bounce is endless: the only ending is a landing on the wrong colour (games/color-bounce/GDD.md).
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'Wrong colour: the ball lands on a bar of another colour and shatters.',
    run: async (t) => {
      await t.play((p) => { p.setScore(640); p.height = 42; p.hud.setRight(p.hud.rightChip.text.text.replace(/\d+$/, '42')); });
      await t.key('Space');            // the first press launches the ball at the next bar
      await t.wait(150);
      await t.key('ArrowRight');       // ... and the switch mid-air turns it to a colour the bar lacks
    },
  }],
};
