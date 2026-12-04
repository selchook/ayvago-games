// Fruit Slash is endless with two losses (games/fruit-slash/GDD.md): the blade touches a bomb
// (hitBomb, PlayScene.ts:299) or the third fruit falls unsliced (miss, PlayScene.ts:317).
export default {
  cases: [{
    id: 'bomb',
    expect: 'lose',
    note: 'BOOM: the blade slices through a lit bomb.',
    run: async (t) => {
      await t.play((p) => {
        p.wave = 14; p.sliced = 212; p.misses = 1; p.setScore(3760);
        p.missMarks[0]?.setTint(0xff3b3b);
        // no further waves: just this bomb tossed up the middle
        p.waveTimer = 99; p.waveDur = 99;
        for (const it of [...p.items]) p.removeItem(it);
        p.spawn(null, 360, false);
      });
      // the keyboard blade waits on the bomb's arc and Space slashes as it flies in
      await t.key('ArrowUp', 40);
      await t.until((p) => p.items.length && p.items[0].vy > -500, null, 5000);
      await t.play((p) => {
        const b = p.items[0];
        p.bx = b.img.x + b.vx * 0.12; p.by = b.img.y + b.vy * 0.12 - 20;
        p.blade.setPosition(p.bx, p.by);
      });
      await t.key('Space', 400);
    },
  }, {
    id: 'misses',
    expect: 'lose',
    note: 'Three fruit missed: a frenzy wave falls back past the bottom unsliced on the last miss.',
    run: async (t) => {
      await t.play((p) => {
        for (const it of [...p.items]) p.removeItem(it);
        p.sliced = 168; p.misses = 2; p.setScore(2940);
        p.missMarks.slice(0, 2).forEach((m) => m.setTint(0xff3b3b));
        // the game's own wave builder throws wave 12, a fruit-only frenzy; nobody slices it
        p.wave = 11; p.launchWave();
      });
    },
  }],
};
