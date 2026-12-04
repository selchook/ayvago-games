// Jetpack Rush is endless: the run ends on a zapper or missile hit without a shield
// (games/jetpack-rush/GDD.md).
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'CRASHED!: the hero flies into a zapper without a shield.',
    run: async (t) => {
      // fly up off the floor for a moment
      await t.key('Space', 350);
      await t.play((p) => {
        // 1,350 m into the lab with 74 coins
        p.dist = 1350 * 40; p.coins = 74; p.updateHud();
        p.shield = false; p.bubble.setVisible(false); p.invuln = 0;
        // a floor-to-ceiling zapper just ahead: no way past it
        p.addZap(270 + 260, (92 + 636) / 2, 636 - 92 - 20, Math.PI / 2);
      });
    },
  }],
};
