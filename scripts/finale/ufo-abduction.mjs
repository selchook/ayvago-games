// UFO Abduction is endless: the run ends on the saucer's third hit (games/ufo-abduction/GDD.md).
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'The third hit: a homing missile catches the twice-damaged saucer.',
    run: async (t) => {
      await t.wait(800);
      await t.play((p) => {
        // level 5, half the quota beamed up, the saucer already hit twice
        p.level = 5; p.quota = p.quotaFor(5); p.caught = Math.floor(p.quota / 2); p.setScore(2140);
        p.hp = 1; p.invuln = 0; p.ufo.setTexture('ufo2'); p.updateHud();
        // a missile already climbing just under it
        const img = p.add.image(p.ufo.x + 30, p.ufo.y + 220, 'missile').setDepth(25).setScale(1.4);
        p.missiles.push({ img, vx: 0, vy: -(330 + 5 * 22), life: 5 });
      });
    },
  }],
};
