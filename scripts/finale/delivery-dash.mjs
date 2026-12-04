// Delivery Dash: a shift ends when its clock runs out; it is won with the one-star earnings target
// or more ("SHIFT n DONE!") and lost below it ("TIME'S UP!") (games/delivery-dash/GDD.md).
// The default mode is the shift (Rush is a separate menu choice).
const workShift = async (t, earn) => {
  await t.play((p, earn) => {
    p.testSkipTutorial();
    // the courier works the shift (the game's autopilot, stepped by its own hook: the test
    // renderer is slow), then the last seconds tick away live
    p.testAuto(true, 'good');
    p.testStep(Math.max(0, p.sim.clock - 40));
    p.testAuto(false);
    const s = p.sim, tg = s.shift.targets;
    s.earnings = earn === 'win' ? Math.max(s.earnings, Math.round((tg[0] + tg[1]) / 2)) : Math.min(s.earnings, Math.round(tg[0] * 0.7));
    // a losing courier is stuck in traffic for the last seconds (holding the brake), so no last
    // delivery lifts the earnings over the target
    if (earn !== 'win') p.testInput = { brake: 1 };
    s.clock = 3;
  }, earn);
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
    note: "Time's up below the one-star target: the shift must be replayed.",
    timeout: 200000,
    run: async (t) => { await workShift(t, 'lose'); await settle(t); },
  }, {
    id: 'win',
    expect: 'win',
    note: 'The shift clock runs out with the one-star target earned: "SHIFT n DONE!".',
    timeout: 200000,
    run: async (t) => { await workShift(t, 'win'); await settle(t); },
  }],
};
