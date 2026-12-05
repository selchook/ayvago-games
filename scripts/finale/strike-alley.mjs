// Strike Alley: one game of ten frames; when the sheet is over the summary card shows and closing
// it ends the round, always as a win (games/strike-alley/GDD.md). The only ending, so one case.
// The 3D lane renders at a few frames a second in the test browser, so the recipe runs the game's
// own update loop in steps (its testStep hook) while it waits for the bowler and the pins.
const stepUntil = async (t, fn, tries = 400) => {
  for (let i = 0; i < tries; i++) {
    if (await t.play(fn)) return true;
    await t.play((p) => p.testStep(0.25));
  }
  return false;
};
export default {
  cases: [{
    id: 'win',
    expect: 'win',
    note: 'Game complete: the tenth frame is bowled out and the score summary is closed.',
    timeout: 60000,
    run: async (t) => {
      await stepUntil(t, (p) => p.phase === 'aim' && p.canAim());
      // nine frames on the sheet: X 7/ 9- X 8/ X X 9/ 81
      await t.play((p) => {
        for (const n of [10, 7, 3, 9, 0, 10, 8, 2, 10, 10, 9, 1, 8, 1]) p.sheet.add(n);
        p.setScore(p.sheet.total());
        p.card.update(p.sheet, Math.min(p.sheet.frame, 9));
        p.updateHudFrame();
      });
      // the tenth frame: bowl each ball down the bot's line to the pocket
      for (let ball = 0; ball < 3; ball++) {
        if (await t.play((p) => p.sheet.over)) break;
        await stepUntil(t, (p) => (p.phase === 'aim' && p.canAim()) || p.sheet.over);
        if (await t.play((p) => p.sheet.over)) break;
        await t.play((p) => p.testBot(10, 8, 0.6));
        await t.wait(300);
        await stepUntil(t, (p) => p.phase !== 'approach' && p.phase !== 'roll');
      }
      await stepUntil(t, (p) => p.phase === 'summary' && p.summary);
      // the summary card: OK
      for (let i = 0; i < 20 && !(await t.play((p) => p.isOver)); i++) { await t.wait(700); await t.key('Enter'); }
    },
  }],
};
