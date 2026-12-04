// City Defender is endless: the only ending is the last city ruined (games/city-defender/GDD.md).
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'The last city ruined: a warhead gets through to the only city left standing.',
    timeout: 20000,
    run: async (t) => {
      await t.wait(1200);
      await t.play((p) => {
        p.wave = 8; p.setScore(23750);
        const cities = p.sites.filter((s) => s.kind === 'city');
        // earlier waves took all but one city
        for (const c of cities.slice(1)) { c.alive = false; c.img.setTexture('ruin'); }
        p.updateHud?.();
        // a warhead low over the last city, too close to stop
        p.spawnMissile(cities[0].x + 60, 1000, cities[0]);
      });
    },
  }],
};
