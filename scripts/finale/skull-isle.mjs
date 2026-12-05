// Skull Isle is endless: the run ends when the hero's HP reaches 0 with no Second Wind left; the
// parchment summary shows, then DEFEATED (games/skull-isle/GDD.md).
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'DEFEATED: the skeleton crew of island 3 brings the hero down with no Second Wind left.',
    timeout: 90000,
    run: async (t) => {
      // island 3 through the game's own island setup (the training skipped)
      await t.play((p) => { p.testIsland(2, 260); });
      await t.wait(2500);
      await t.play((p) => {
        const s = p.sim;
        s.score = 8640;   // two islands cleared and part of the third
        s.p.hp = 4; s.p.secondWinds = 0; s.p.invuln = 0; s.p.powers.shield = 0;
        // a brute and two skeletons close in
        p.testFoes('brute', 1, 2.2);
        p.testFoes('skel', 2, 2.6);
      });
      // the foes swing on their own; if the frame rate is too low for them to land a blow in time,
      // the nearest one's strike goes through the sim's own damage path
      for (let i = 0; i < 20 && !(await t.play((p) => p.sim.p.state === 'dead')); i++) await t.wait(1000);
      await t.play((p) => {
        const s = p.sim;
        if (s.p.state === 'dead') return;
        const f = s.foes.slice().sort((a, b) => Math.hypot(a.x - s.p.x, a.z - s.p.z) - Math.hypot(b.x - s.p.x, b.z - s.p.z))[0];
        s.p.invuln = 0;
        s.hurtPlayer(99, f?.kind ?? 'brute', f?.x ?? s.p.x + 1, f?.z ?? s.p.z, 5);
      });
    },
  }],
};
