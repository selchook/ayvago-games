// Star Squadron loops forever: the run ends when the hull reaches zero; the wreck drifts, the run
// summary shows, and the round ends at 5.1 s (games/star-squadron/GDD.md).
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'SHIP DOWN: an enemy hit takes the last of the hull in sector 3.',
    // the 5.1 s death sequence counts frame time; the software renderer runs this 3D game at a few
    // frames a second
    timeout: 180000,
    run: async (t) => {
      await t.wait(2500);
      await t.play((p) => {
        p.testSector(2);
        p.testCards(['rapidFire', 'heavyRounds', 'plating', 'magnet']);
        const s = p.sim;
        s.score = 18460;
        const pl = s.player;
        pl.shield = 0; pl.inv = 0; pl.hull = 1; s.phoenix = 0; s.shieldT = 0;
        s.hurt(12); // an enemy shot through the last plate
      });
    },
  }],
};
