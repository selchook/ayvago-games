// Asteroid Storm is endless: the only ending is the last life lost (games/asteroid-storm/GDD.md).
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'The last life lost: a rock rams the ship with no lives left.',
    run: async (t) => {
      await t.wait(1500); // let the opening wave banner clear
      await t.play((p) => {
        p.wave = 7; p.setScore(18450); p.nextLife = 20000;
        p.lives = 1; p.invuln = 0; p.updateHud();
        // a big rock drifting onto the ship; the update's collision check does the rest
        p.spawnRock(p.ship.x + 140, p.ship.y, 0);
        const r = p.rocks[p.rocks.length - 1];
        r.vx = -260; r.vy = 0;
      });
    },
  }],
};
