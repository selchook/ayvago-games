// Brick Breaker: ten levels; the win is clearing level 10, the loss the last ball lost
// (games/brick-breaker/GDD.md).
export default {
  cases: [{
    id: 'win',
    expect: 'win',
    note: 'Level 10 cleared: the last breakable brick of the final level breaks.',
    timeout: 30000,
    run: async (t) => {
      // the final level through the game's own loader
      await t.play((p) => { p.level = 9; p.lives = 2; p.setScore(18650); p.loadLevel(); });
      await t.wait(2600);
      await t.play((p) => {
        // all breakable bricks but one are gone; pick one with a clear shot from below
        const clear = (b) => !p.bricks.some((o) => o !== b && o.steel && Math.abs(o.x - b.x) < 40 && o.y > b.y);
        const last = p.bricks.filter((b) => !b.steel && clear(b)).sort((a, b) => b.y - a.y)[0];
        for (const b of [...p.bricks]) {
          if (b.steel || b === last) continue;
          b.img.destroy(); b.sh.destroy(); b.crack?.destroy();
          p.bricks.splice(p.bricks.indexOf(b), 1);
        }
        last.hp = 1; p.styleBrick(last);
        // the ball flies up into it
        const ball = p.balls[0];
        ball.stuck = false; ball.x = last.x; ball.y = last.y + 220; ball.vx = 0; ball.vy = -p.speed;
        p.hint.setVisible(false);
      });
    },
  }, {
    id: 'lose',
    expect: 'lose',
    note: 'Out of lives: the last ball falls past the paddle.',
    run: async (t) => {
      await t.play((p) => { p.level = 6; p.setScore(9120); p.loadLevel(); });
      await t.wait(2600);
      await t.play((p) => {
        p.lives = 1; p.updateHud();
        // a few bricks already broken
        p.bricks.filter((b) => !b.steel).forEach((b, i) => {
          if (i % 2) return;
          b.img.destroy(); b.sh.destroy(); b.crack?.destroy(); p.bricks.splice(p.bricks.indexOf(b), 1);
        });
        // the ball falls well wide of the paddle
        const ball = p.balls[0];
        ball.stuck = false; ball.x = p.paddle.x > 360 ? 90 : 630; ball.y = 980; ball.vx = 0; ball.vy = p.speed;
        p.hint.setVisible(false);
      });
    },
  }],
};
