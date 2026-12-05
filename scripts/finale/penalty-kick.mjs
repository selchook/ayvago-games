// Penalty Kick solo: a cup of three shoot-outs. Losing a shoot-out knocks the player out; winning the
// final (match 3) makes them champions (games/penalty-kick/PlayScene.ts:866/873, GDD.md).

/** The final's shoot-out under way: the kicks so far, the player to shoot next. */
const shootout = (you, them, score) => async (t) => {
  await t.until((p) => p.phase === 'aim', null, 30000);
  await t.play((p, a) => {
    p.match = 3; p.hud.setRight('3/3');
    p.you = a.you; p.them = a.them; p.drawBoard();
    p.setScore(a.score);
  }, { you, them, score });
  await t.wait(500);
};

export default {
  cases: [{
    id: 'win',
    expect: 'win',
    note: 'CHAMPIONS!: the player wins the final shoot-out (match 3 of 3).',
    timeout: 30000,
    run: async (t) => {
      // 3-1 after three kicks each: one more goal (or one more miss by the rival) wins the cup
      await shootout([true, true, true], [false, false, true], 2350)(t);
      // play the shoot-out out: shoot for the top corners; as keeper, stay big in the middle
      const corners = [[150, 372], [570, 372], [160, 520], [560, 520]];
      for (let i = 0; i < 40 && !(await t.play((p) => p.isOver)); i++) {
        if (await t.play((p) => p.phase === 'aim')) {
          const [x, y] = corners[i % corners.length];
          await t.tap(x, y);
        }
        await t.wait(700);
      }
    },
  }, {
    id: 'lose',
    expect: 'lose',
    note: 'KNOCKED OUT!: the player blazes the last kick of the shoot-out over the bar.',
    run: async (t) => {
      // 2-3 after four kicks each: the fifth kick must go in
      await shootout([true, false, false, true], [true, true, false, true], 2050)(t);
      await t.tap(360, 240);
    },
  }],
};
