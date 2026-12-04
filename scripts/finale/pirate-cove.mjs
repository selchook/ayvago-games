// Pirate Cove: the voyage is lost when the hull reaches 0 and won by clearing wave 10, the final
// battle with the ghost galleon (games/pirate-cove/GDD.md).
const toWave = async (t, i, score) => {
  // the game's own wave loader, then the wave's card is dismissed
  await t.until((p) => p.phase === 'card' || p.phase === 'play', null, 15000);
  await t.play((p, o) => { p.testWave(o.i); p.setScore(o.score); p.gold = 640; }, { i, score });
  await t.until((p) => p.phase === 'card' || p.phase === 'play', null, 15000);
  await t.wait(800);
  await t.play((p) => p.testGo());
};

// The software renderer runs this 3D game at a few frames a second, and Phaser then steps its clock
// in 1/60 s ticks: the game's own end delay would outlast the harness's wait for the result screen,
// so wait here until what is left of it fits that wait.
const settle = async (t) => {
  await t.until((p) => p.isOver, null, 150000);
  await t.until((p) => !p.scene.isActive() || p.time._active.every((e) => e.loop || e.repeatCount > 0 || (e.delay - e.elapsed) / 16.7 / Math.max(1, p.game.loop.actualFps) < 10), null, 120000);
};

export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'Shipwrecked: an enemy ball takes the last plank of the hull and the ship sinks.',
    timeout: 200000,
    run: async (t) => {
      await toWave(t, 6, 9420);
      await t.play((p) => p.testStep(4)); // the enemy is in sight
      await t.play((p) => {
        p.hull = 1; p.invuln = 0; p.hud.setLives(1, p.tune.hull);
        p.damagePlayer(false); // a ball through the planks
      });
      await settle(t);
    },
  }, {
    id: 'win',
    expect: 'win',
    note: 'Wave 10 won: the ghost galleon sinks with its escorts and the voyage ends "MASTER OF THE SEAS!".',
    timeout: 200000,
    run: async (t) => {
      await toWave(t, 9, 21980);
      await t.play((p) => p.testStep(4)); // the galleon sails in
      await t.until((p) => !!p.boss, null, 20000);
      await t.play((p) => {
        // late in the battle: the reinforcements came and went down, the galleon has one hit left
        p.pending = [];
        for (const f of p.foes) if (f !== p.boss && f.ship.sinking < 0) p.sinkFoe(f);
        const b = p.boss.ship;
        b.hp = 1; p.boss.summoned = true; p.boss.enraged = true;
        // the last broadside's ball strikes home
        p.hitFoe(p.boss, { x: b.x, y: b.waterY + 2, z: b.z });
      });
      await settle(t);
    },
  }],
};
