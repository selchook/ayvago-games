// Tank Arena: endless waves; the round ends when the last life is lost (games/tank-arena/GDD.md).
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'Last life lost: an enemy tank on wave 7 shells the player tank on its last life.',
    timeout: 40000,
    run: async (t) => {
      // the first wave's tanks have rolled in and its banner has gone
      await t.until((p) => p.enemies.length > 0 && p.elapsed > 4, null, 20000);
      await t.play((p) => {
        p.wave = 7; p.lives = 1; p.shield = 0; p.invuln = 0; p.rapid = 0; p.triple = 0;
        p.setScore(9640);
        p.updateHud();
        // one enemy has driven up beside the player, turret on target and gun loaded: its own AI fires
        const pl = p.player.b, e = p.enemies[0];
        e.b.setPosition(pl.x + 150, pl.y + 10);
        e.gx = e.b.x; e.gy = e.b.y; e.thinkCd = 5;
        e.aim = Math.atan2(pl.y - e.b.y, pl.x - e.b.x);
        e.fireCd = 0.05;
        for (const o of p.enemies.slice(1)) o.fireCd = 5;
      });
    },
  }],
};
