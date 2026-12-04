// Platform Hopper: ten levels. Touching the raised flag of level 10 wins; losing the third life
// loses (games/platform-hopper/GDD.md).
export default {
  cases: [{
    id: 'win',
    expect: 'win',
    note: 'Level 10 cleared: every gem taken, the hero runs into the raised flag.',
    timeout: 30000,
    run: async (t) => {
      // the last level through the game's own loader
      await t.play((p) => { p.level = 9; p.lives = 2; p.setScore(11840); p.loadLevel(); });
      await t.until((p) => p.state === 'play', null, 15000);
      await t.play((p) => {
        // every gem collected; the flag goes up
        for (const g of [...p.gems]) p.collectGem(g);
        // the hero lands just left of the flag
        const pb = p.player.body;
        pb.reset(p.flag.x - 110, p.flag.y - 30);
      });
      await t.wait(500);
      const dir = await t.play((p) => (p.flag.x >= p.player.x ? 'ArrowRight' : 'ArrowLeft'));
      await t.key(dir, 1200);
    },
  }, {
    id: 'lose',
    expect: 'lose',
    note: 'Out of lives: the hero, on the last life, drops onto spikes (or into a pit).',
    run: async (t) => {
      await t.play((p) => { p.level = 6; p.setScore(7350); p.loadLevel(); });
      await t.until((p) => p.state === 'play', null, 15000);
      await t.play((p) => {
        p.lives = 1; p.updateHud();
        const pb = p.player.body, h = p.hazards[0];
        // a short hop onto the nearest spikes; a level without spikes: off the edge into the pit
        if (h) pb.reset(h.x + h.w / 2, h.y - 60);
        else pb.reset(p.player.x, 700);
      });
    },
  }],
};
