// Zombie Survivor: endless waves; the run ends when health reaches 0 in hurt()
// (games/zombie-survivor/GDD.md).
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'Health gone: on wave 9 the horde closes in and bites the survivor on the last heart.',
    timeout: 40000,
    run: async (t) => {
      // the first wave is in and its banner has gone
      await t.until((p) => p.elapsed > 3.5 && p.zombies.countActive() >= 3, null, 20000);
      await t.play((p) => {
        p.wave = 9; p.hp = 1; p.maxHp = 5; p.invuln = 0;
        p.rate = 0.26; p.multi = 2;                          // a few upgrades picked along the way
        p.toSpawn = 30;                                       // wave 9's horde is still coming
        p.setScore(7420);
        p.updateHud();
        // the wave's brutes and runners have surrounded the survivor (spawned by the game's own spawner)
        for (const k of ['brute', 'brute', 'brute', 'runner', 'brute', 'runner', 'brute', 'brute']) p.spawnZombie(k);
        const h = p.hero, zs = p.zombies.getChildren().filter((z) => z.active);
        zs.forEach((z, i) => {
          const a = (i / zs.length) * Math.PI * 2 + 0.4;
          const r = 70 + (i % 2) * 30;
          z.setPosition(h.x + Math.cos(a) * r, h.y + Math.sin(a) * r);
        });
      });
    },
  }],
};
