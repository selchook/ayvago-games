// Whack-a-Mole: endless 30-second rounds with a rising quota. The run ends when a round's time runs
// out short of the quota, or when the third bomb is hit (games/whack-a-mole/GDD.md).
const round5 = async (t, s) => {
  await t.until((p) => p.playing, null, 20000);
  await t.play((p, s) => {
    p.round = 5; p.quota = 10 + 4 * 4; p.hits = s.hits; p.lives = s.lives;
    p.timeLeft = s.time; p.combo = 3;
    p.setScore(1840);
    p.updateHud();
  }, s);
};
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: "Time's up: round 5's 30 seconds run out with the quota not reached.",
    run: async (t) => {
      await round5(t, { hits: 19, lives: 2, time: 1.5 });
    },
  }, {
    id: 'bombs',
    expect: 'lose',
    note: 'Bombs: the third bomb of the run is whacked.',
    timeout: 60000,
    run: async (t) => {
      await round5(t, { hits: 14, lives: 1, time: 22 });
      await t.until((p) => p.holes.some((h) => h.kind === 'bomb' && h.up), null, 40000);
      // the fuse has sparked for a moment; the player taps the bomb
      await t.wait(150);
      const at = await t.play((p) => { const h = p.holes.find((q) => q.kind === 'bomb' && q.up); return { x: h.x, y: h.y - 60 }; });
      await t.tap(at.x, at.y);
    },
  }],
};
