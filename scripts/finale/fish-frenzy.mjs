// Fish Frenzy is endless: the only ending is the third bite (games/fish-frenzy/GDD.md).
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'The third bite: a fish bigger than the player swims into it on its last life.',
    run: async (t) => {
      await t.play((p) => {
        p.lives = 1; p.invuln = 0; p.updateHud();
        // the next spawn is a big fish; put it on the player and let the update bite
        p.spawnFish(false, p.player.x);
        const f = p.fish[p.fish.length - 1];
        f.size = p.size * 1.6; f.img.setScale(f.size / f.baseW);
        f.img.setPosition(p.player.x, p.player.y);
      });
    },
  }],
};
