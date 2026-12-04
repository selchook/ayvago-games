// Alien Invaders is endless: it ends on the last life lost to a bomb, or when the fleet reaches the
// ship line (games/alien-invaders/GDD.md).
const lateGame = (p) => {
  // a level-6 fleet thinned out by the player
  p.level = 6; p.hud.setLevel(6);
  p.setScore(7420);
  p.aliens.forEach((a, i) => { if (i % 3 !== 0 && a.row < 3) { a.alive = false; a.img.setVisible(false); } });
};

export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'Out of lives: an alien bomb hits the ship on its last life.',
    run: async (t) => {
      await t.play((p, fn) => {
        (0, eval)(`(${fn})`)(p);
        p.lives = 1; p.updateLives(); p.invuln = 0;
        // a bomb just above the ship: the update moves it into the ship and calls playerHit()
        const img = p.add.image(p.player.x, p.player.y - 60, 'bomb').setScale(0.55).setDepth(8);
        p.bombs.push({ img, vy: 360 });
      }, lateGame.toString());
    },
  }, {
    id: 'invaded',
    expect: 'lose',
    note: 'Invaded: the fleet marches down to the ship line, ending the run whatever lives remain.',
    run: async (t) => {
      await t.play((p, fn) => {
        (0, eval)(`(${fn})`)(p);
        p.lives = 2; p.updateLives();
        // the lowest living row 1045 px down, the fleet at the right edge: the next march step drops it
        const low = Math.max(...p.aliens.filter((a) => a.alive).map((a) => a.row));
        p.fy = 1045 - low * 62; p.fx = 190; p.dir = 1; p.frozen = 0; p.stepCd = 0.4;
        for (const a of p.aliens) a.img.setPosition(p.fx + a.col * 72, p.fy + a.row * 62);
      }, lateGame.toString());
    },
  }],
};
