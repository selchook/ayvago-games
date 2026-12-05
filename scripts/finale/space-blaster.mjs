// Space Blaster is endless: the only ending is the last life lost to an enemy shot or ram
// (games/space-blaster/GDD.md).
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'The last life: an enemy laser hits the ship on its final life.',
    run: async (t) => {
      await t.until((p) => p.elapsed > 2.6);              // the wave ribbon has flown past (game time)
      await t.play((p) => {
        p.lives = 1; p.wave = 8; p.shield = 0; p.invuln = 0; p.setScore(12850); p.updateHud();
        // a laser fired at the ship from just above it; the physics overlap does the rest
        const b = p.enemyShots.create(p.ship.x, p.ship.y - 140, 'elaser');
        b.setBlendMode(1);   // ADD
        b.setVelocity(0, p.tune.shot).setRotation(0);
      });
    },
  }],
};
