// Pixel Runner is endless: the run ends when the last heart is lost (games/pixel-runner/GDD.md).
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'Out of hearts: the runner, on its last heart, runs into spikes.',
    run: async (t) => {
      await t.until((p) => p.grounded);
      await t.play((p) => {
        // 1,840 m into the run, 63 coins, one heart left
        p.meters = 1840; p.nextMilestone = 2000; p.coinCount = 63; p.setScore(4210);
        p.lives = 1; p.invuln = 0; p.updateHud();
        // spikes on the ground just ahead (a bee at head height where the ground ends first)
        const wx = p.scroll + 300, x = wx + 170;
        const seg = p.segs.find((s) => !s.float && s.x <= x && s.x + s.w >= x + 60);
        if (seg) { p.addEnemy('spike', x, seg.top); p.addEnemy('spike', x + 48, seg.top); }
        else p.addEnemy('bee', x, p.py);
      });
    },
  }],
};
