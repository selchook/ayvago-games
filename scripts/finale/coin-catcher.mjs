// Coin Catcher is endless: the only ending is the last life lost to a caught bomb
// (games/coin-catcher/PlayScene.ts:291).
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'The third bomb: a bomb falls into the basket on the last life.',
    run: async (t) => {
      await t.play((p) => {
        p.level = 6; p.catches = 80; p.lives = 1; p.setScore(3420); p.updateHud();
        p.spawnCd = 99; p.rainT = 0;
        // a bomb drops straight onto the hero; the update loop catches it
        p.spawn(p.player.x, 'bomb');
        const b = p.items[p.items.length - 1];
        b.img.y = 700; b.sway = 0;
      });
    },
  }],
};
