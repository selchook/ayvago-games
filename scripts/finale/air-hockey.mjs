// Air Hockey: first to 7 goals wins (games/air-hockey/GDD.md, finish() at PlayScene.ts:423).
// Both cases set a 6-6 match-point score in solo play, wait for the puck to go live and send it
// into one goal mouth; stepPuck() and scored() call finish(), which ends the round itself.
const matchPoint = async (t, top) => {
  await t.until((p) => p.phase === 'live' && p.pucks[0].alive, null, 15000);
  await t.play((p, top) => {
    p.myGoals = 6; p.opGoals = 6; p.level = 7; p.setScore(2860); p.uiDirty = true;
    const k = p.pucks[0];
    // a hard shot already inside the mouth's line: the next sub-step crosses it
    k.x = 372; k.y = top ? 140 + 30 : 1236 - 30; k.vx = -60; k.vy = top ? -1900 : 1900;
  }, top);
};
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'The CPU scores its seventh goal first: a hard shot into your goal at 6-6.',
    run: (t) => matchPoint(t, false),
  }, {
    id: 'win',
    expect: 'win',
    note: 'Your seventh goal at 6-6 match point: the puck flies into the CPU goal.',
    run: (t) => matchPoint(t, true),
  }],
};
