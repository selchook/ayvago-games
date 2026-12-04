// Ultimate Tic-Tac-Toe, solo: the run ends when the third round is lost (finish() -> endGame at
// games/ultimate-tictactoe/PlayScene.ts:411); solo has no win. On the last life a late position is
// set up: O holds the two top-left big boards and two in a row on the top-right one; the player (X)
// must play the last cell of the middle-right board, which sends the CPU to the top-right board,
// where its own search completes the big line.
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'The third lost round: the CPU completes a line of three big boards on the last life.',
    run: async (t) => {
      await t.until((p) => p.turn === 'player', null, 15000);
      await t.play((p) => {
        const X = 1, O = 2;
        const marks = {
          0: { [O]: [0, 1, 2], [X]: [4, 6] },
          1: { [O]: [3, 4, 5], [X]: [0, 8] },
          2: { [O]: [0, 1], [X]: [4, 6] },
          3: { [X]: [1], [O]: [7] },
          4: { [X]: [0, 4, 8], [O]: [2, 6] },
          5: { [X]: [0, 3, 7, 8], [O]: [1, 4, 5, 6] },
          6: { [X]: [4], [O]: [0] },
          7: { [X]: [2], [O]: [3] },
          8: { [X]: [2, 5, 8], [O]: [0, 3] },
        };
        const st = p.st;
        for (const [b, byWho] of Object.entries(marks)) for (const [who, cells] of Object.entries(byWho)) for (const c of cells) {
          const m = Number(b) * 9 + c;
          st.cells[m] = Number(who);
          p.marks[m] = p.add.image(p.cx(m), p.cy(m), Number(who) === X ? 'ut-x' : 'ut-o').setDisplaySize(54, 54).setDepth(10);
        }
        [[0, O], [1, O], [4, X], [8, X]].forEach(([b, how]) => { st.macro[b] = how; p.closeBoard(b, how); });
        st.next = 5; st.turn = X; st.winner = 0;
        p.moveNo = 38; p.myMoves = 19; p.round = 5; p.lives = 1; p.level = 3; p.streak = 0;
        p.setScore(1120); p.updateHud();
        p.cur = 5 * 9 + 2; p.setTurn('player');
      });
      await t.wait(500);
      await t.key('Enter', 60);
    },
  }],
};
