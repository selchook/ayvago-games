// Connect Four, solo: the run ends when the third round is lost (finishRound -> endGame at
// games/connect-four/PlayScene.ts:314); solo has no win. On the last life the CPU has three in a
// column; the player drops elsewhere with a key and the CPU's own move completes the four.
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'The third lost round: the CPU connects four on the last life.',
    run: async (t) => {
      await t.until((p) => p.state === 'player', null, 15000);
      await t.play((p) => {
        const ROWS = 6;
        const put = (c, r, who) => {
          const idx = c * ROWS + r;
          p.cells[idx] = who;
          const chip = p.add.image(p.cellX(c), p.cellY(r), who === 1 ? 'chip-p' : 'chip-ai').setDisplaySize(84, 84).setDepth(10);
          if (who === 2) chip.setTint(0xffd23f);
          p.chips[idx] = chip;
        };
        for (const [c, r] of [[1, 0], [3, 0], [4, 0], [3, 1]]) put(c, r, 1);
        for (const [c, r] of [[2, 0], [2, 1], [2, 2], [4, 1]]) put(c, r, 2);
        p.lives = 1; p.level = 4; p.streak = 0; p.round = 7; p.playerMoves = 2;
        p.setScore(1450); p.updateHud();
        p.hoverCol = 6; p.placeHover();
      });
      await t.wait(400);
      await t.key('Space');
    },
  }],
};
