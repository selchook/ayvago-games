// Bubble Pop is endless: every round ends in lose() (games/bubble-pop/PlayScene.ts:549). The board
// hangs down to row 13 with one shot left before a new row; the player fires a bubble that pops
// nothing, afterShot() pushes a new row down and a bubble crosses the danger line (row 15).
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'Pushed down: the new row after a missed shot drops bubbles past the danger line.',
    run: async (t) => {
      await t.play((p) => {
        for (const row of p.grid) for (const cell of row) cell?.img.destroy();
        p.grid = []; p.parity = 0;
        for (let r = 0; r < 17; r++) p.grid.push(new Array(10).fill(null));
        // a deep, mixed board of three colours, ragged at the bottom
        for (let r = 0; r < 14; r++) for (let c = 0; c < p.rowLen(r); c++) {
          if (r >= 12 && (c + r) % 3 === 0) continue;
          p.place(r, c, (r * 2 + c + (c >> 1)) % 3);
        }
        p.level = 6; p.colors = 6; p.shotsPerRow = 3; p.misses = 2;
        p.setStage(6); p.hud.setLevel(6); p.setScore(14860);
        // the shooter holds a colour the board does not have, so the shot pops nothing
        p.cur = 3; p.next = 4; p.aim = -Math.PI / 2;
        p.refreshShooter(); p.refreshShots();
      });
      await t.wait(400);
      await t.key('Space');
    },
  }],
};
