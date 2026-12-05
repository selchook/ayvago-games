// Backgammon: a match to 5 points (games/backgammon/PlayScene.ts gameWon -> endGame at :999).
// Each case sets a 4-point match lead and a bear-off race one checker from the end, then the last
// checker is borne off by real play: the player's own key presses (win) or the CPU's own turn (lose).

/** A late race: `side` has only one checker left, on its 1-point; the other side is mostly home.
 *  Runs in the page (as a string), since t.play() functions cannot close over anything. */
const RACE = `(p, side) => {
  const a = new Array(26).fill(0), b = new Array(26).fill(0);
  a[1] = 1; a[0] = 14;
  b[1] = 2; b[2] = 3; b[3] = 2; b[5] = 1; b[0] = 7;
  p.pos = { p: side === 0 ? [a, b] : [b, a] };
  p.history = [];
  p.sync(0);
}`;

export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'The CPU bears off its last checker and takes its fifth match point.',
    timeout: 30000,
    run: async (t) => {
      // play my turns with Enter until the CPU is about to roll, then hand it the last checker
      for (let i = 0; i < 60; i++) {
        const s = await t.play((p) => p.state);
        if (s === 'ai') break;
        if (s === 'move' || s === 'done') await t.page.keyboard.press('Enter');
        await t.wait(300);
      }
      await t.play((p, race) => {
        p.match[p.mine] = 3; p.match[1 - p.mine] = 4; p.level = 3;
        p.setScore(640); p.gameNo = 7; p.updatePanel(); p.drawHud();
        (0, eval)(race)(p, 1 - p.mine);
      }, RACE);
    },
  }, {
    id: 'win',
    expect: 'win',
    note: 'You bear off your last checker and take your fifth match point.',
    timeout: 30000,
    run: async (t) => {
      // if the CPU opened, its turns run until mine comes
      await t.until((p) => p.state === 'move' && p.turn === p.mine, null, 60000);
      await t.play((p, race) => {
        p.match[p.mine] = 4; p.match[1 - p.mine] = 2; p.level = 4;
        p.setScore(1180); p.gameNo = 6; p.updatePanel(); p.drawHud();
        (0, eval)(race)(p, p.mine);
        p.startPick();
      }, RACE);
      await t.wait(300);
      // pick up the last checker, then bear it off; the game confirms the turn itself
      await t.page.keyboard.press('Enter');
      await t.wait(300);
      await t.page.keyboard.press('Enter');
    },
  }],
};
