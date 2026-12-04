// Pinball is endless: the only ending is the last ball draining (games/pinball/PlayScene.ts:650).
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'The last ball drains down the middle between the flippers.',
    run: async (t) => {
      // the table's opening messages have played on the dot-matrix display
      await t.until((p) => p.inPlay && !p.picker && !p.msgQ.length && p.msgT <= 0, null, 20000);
      await t.play((p) => {
        p.balls = 1; p.ballNo = 3; p.mult = 2; p.setScore(21850); p.tableScore = 21850;
        p.saveArmed = false; p.ballSave = 0; p.updateDmd(); p.updateRows();
        // a shot off the slingshot that drops straight down the middle
        const b = p.world.ball;
        b.x = 340; b.y = 1700; b.vx = -40; b.vy = 900;
      });
    },
  }],
};
