// Sky Jumper is endless: a climb ends with a fall out of the view or a monster's touch
// (games/sky-jumper/GDD.md).
const highClimb = async (t) => {
  await t.wait(1500);
  // a long climb behind: the altitude counts from the start
  await t.play((p) => { p.startY = p.topY + 26400; p.milestone = 5; p.bonus = 640; p.updateHud(); });
};

export default {
  cases: [{
    id: 'fell',
    expect: 'lose',
    note: 'YOU FELL!: the hero misses the platforms and drops out of the bottom of the view.',
    timeout: 20000,
    run: async (t) => {
      await highClimb(t);
      await t.play((p) => {
        const cam = p.cameras.main, h = p.scale.height, w = p.scale.width;
        // falling fast near the bottom edge, over open sky (no platform under it)
        const below = p.plats.filter((q) => q.img.active && q.img.y > cam.scrollY + h - 260);
        let x = w / 2;
        for (let k = 0; k < 20; k++) { const cx = 60 + (k / 19) * (w - 120); if (below.every((q) => Math.abs(q.img.x - cx) > 140)) { x = cx; break; } }
        p.player.setPosition(x, cam.scrollY + h - 80); p.vx = 0; p.vy = 900; p.jet = 0;
      });
    },
  }, {
    id: 'caught',
    expect: 'lose',
    note: 'CAUGHT!: a monster touches the hero from below, not a stomp.',
    timeout: 20000,
    run: async (t) => {
      await highClimb(t);
      await t.play((p) => {
        // a flying monster drifts into the hero on the way up
        p.addEnemy(p.player.y - 30, -999);
        const e = p.enemies[p.enemies.length - 1];
        e.kind = 'spikeball'; e.img.setTexture('spikeball');
        e.img.setPosition(p.player.x, p.player.y - 30); e.x0 = e.img.x;
        p.jet = 0; p.vy = Math.min(p.vy, -200);
      });
    },
  }],
};
