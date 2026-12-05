// Strike Alley: one game of ten frames; when the sheet is over the summary card shows and closing
// it ends the round (games/strike-alley/GDD.md): a win at 150 pins or more (WIN_PINS), banked below.
// The 3D lane renders at a few frames a second in the test browser, so the recipe runs the game's
// own update loop in steps (its testStep hook) while it waits for the bowler and the pins.
const stepUntil = async (t, fn, tries = 400) => {
  for (let i = 0; i < tries; i++) {
    if (await t.play(fn)) return true;
    await t.play((p) => p.testStep(0.25));
  }
  return false;
};
/** Nine frames on the sheet from these balls, then the tenth bowled for real, then the summary closed. */
const game = (balls) => async (t) => {
  await stepUntil(t, (p) => p.phase === 'aim' && p.canAim());
  await t.play((p, b) => {
    for (const n of b) p.sheet.add(n);
    p.setScore(p.sheet.total());
    p.card.update(p.sheet, Math.min(p.sheet.frame, 9));
    p.updateHudFrame();
  }, balls);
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
};
export default {
  cases: [{
    id: 'win',
    expect: 'win',
    note: 'Great game: nine frames worth 164 (X 7/ 9- X 8/ X X 9/ 81), the tenth bowled out and the summary closed; 150 or more is a win.',
    timeout: 60000,
    run: game([10, 7, 3, 9, 0, 10, 8, 2, 10, 10, 9, 1, 8, 1]),
  }, {
    id: 'banked',
    expect: 'banked',
    note: 'Game complete: nine open frames worth 79, the tenth bowled out (30 at most, so under 150) and the summary closed; the score is kept but not a win.',
    timeout: 60000,
    run: game([7, 2, 8, 1, 6, 3, 9, 0, 7, 2, 5, 4, 8, 1, 6, 2, 7, 1]),
  }],
};
