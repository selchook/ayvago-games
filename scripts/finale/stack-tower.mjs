// Stack Tower is endless: the only ending is the third complete miss (miss() -> endGame at
// games/stack-tower/PlayScene.ts:252). A 26-floor tower is built with the game's own drop() (each
// block let go close over the one below, some perfect, most trimmed), then on the last life the
// player taps Space while the sliding block is clear of the tower: it misses and falls.
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'Tower down: the third miss, the sliding block dropped clear of the tower.',
    run: async (t) => {
      await t.play((p) => {
        for (let k = 0; k < 26; k++) {
          const top = p.stack[p.stack.length - 1];
          p.armT = 0;
          p.cur.x = top.x + (k % 4 === 0 ? 3 : (k % 2 ? 14 : -14));
          p.drop();
        }
        p.lives = 1; p.updateHud();
      });
      await t.until((p) => {
        const top = p.stack[p.stack.length - 1];
        return !p.dead && p.armT === 0 && Math.abs(p.cur.x - top.x) > top.w + 70;
      }, null, 15000);
      await t.key('Space', 40);
    },
  }],
};
