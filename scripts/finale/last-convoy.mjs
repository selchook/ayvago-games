// Last Convoy: a run is a chain of missions (on foot, then the convoy's drive out). It is won by
// closing mission 12's summary after missions 1-11 were won in the same run (without them that
// summary banks the run), lost when the survivor falls on foot or the convoy is wrecked on the
// drive (games/last-convoy/GDD.md). Missions start through the game's own brief/start flow
// (the __lc.skip / __lc.drive hooks call openBrief + startMission / startDrive).

/** Waits for the drive's countdown to end. */
const driving = (t) => t.until((p) => p.phase === 'drive' && p.drive?.phase === 'play', null, 90000);

/** Mission 12's drive: the convoy rolls past the town sign, then on from its summary. */
async function lastDrive(t, score, full) {
  await t.play(() => window.__lc.drive(12));
  await driving(t);
  await t.play((p, a) => {
    const d = p.drive;
    p.run.score = a.score; p.run.depth = a.full ? 11 : 0;
    // a full campaign run: missions 1-11 already won in it (the run's own record of them)
    if (a.full) for (let n = 1; n < 12; n++) p.run.missions[n] = 2000 + n * 400;
    // the last stretch: the car a few metres before the sign in the last cell, rolling on
    const k = d.cells.length - 1, c = d.cells[k];
    d.ci = k; d.x = c.x; d.z = c.z + 3; d.h = Math.PI; d.v = 10;
    d.zombies = []; d.obstacles = d.obstacles.filter((o) => Math.abs(o.cell - k) > 3);
  }, { score, full });
  // the summary card, then on from it
  await t.until((p) => p.phase === 'summary' && p.panel, null, 90000);
  for (let i = 0; i < 30 && !(await t.play((p) => p.isOver)); i++) {
    await t.wait(1500);
    await t.key('Enter');
  }
}

export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'YOU FELL: the survivor dies on foot to a zombie pack.',
    timeout: 90000,
    run: async (t) => {
      await t.play(() => window.__lc.skip({ mission: 7 }));
      await t.until((p) => p.phase === 'play', null, 30000);
      await t.wait(1500);
      await t.play((p) => {
        const s = p.sim, h = s.hero;
        p.run.score = 14820; p.setScore(p.run.score);
        // nearly spent: no Second Wind left, a pack on him at arm's length
        h.hp = 2; h.secondUsed = true; h.invuln = 0;
        s.spawnGroup(h.x + 1.5, h.z + 1.5, 6, 'hunt');
        // the pack's blow (the sim's own damage path that a zombie strike takes)
        s.hurtHero(s.zombies[s.zombies.length - 1].dmg + 2);
      });
      // under load the 3D frame rate drops and the end delay runs long: wait for the result screen here
      await t.until((p) => p.isOver, null, 30000);
      await t.page.waitForFunction(() => window.__ayvago.game.scene.isActive('GameOver'), null, { timeout: 80000 });
    },
  }, {
    id: 'wrecked',
    expect: 'lose',
    note: 'CONVOY WRECKED: the convoy\'s armour runs out on the drive out of town.',
    timeout: 90000,
    run: async (t) => {
      await t.play(() => window.__lc.drive(9));
      await driving(t);
      await t.play((p) => {
        const d = p.drive;
        p.run.score = 22640;
        // the armour nearly gone, a chubby zombie in the road just ahead of the moving car
        d.armor = d.maxArmor * 0.04; d.v = Math.max(d.v, 12);
        const fx = Math.sin(d.h), fz = Math.cos(d.h);
        const ahead = (k) => ({ x: d.x + fx * k, z: d.z + fz * k });
        for (const k of [3.5, 5, 6.5]) {
          const q = ahead(k);
          d.zombies.push({ id: d.nextId++, kind: 'chubby', x: q.x, z: q.z, face: 0, state: 'walk', t: 0, speed: 1, deadT: 0, vx: 0, vz: 0, vy: 0, y: 0 });
        }
      });
      // keep the foot down
      await t.page.keyboard.down('ArrowUp');
      await t.wait(4000);
      await t.page.keyboard.up('ArrowUp');
    },
  }, {
    id: 'win',
    expect: 'win',
    note: 'YOU GOT OUT OF NORTHDALE!: missions 1-11 won earlier in this run, then the convoy of mission 12 reaches the town sign and its summary is closed.',
    timeout: 60000,
    run: async (t) => {
      await lastDrive(t, 61380, true);
    },
  }, {
    id: 'final',
    expect: 'banked',
    note: 'FINAL MISSION CLEARED!: a fresh run goes straight to the unlocked mission 12 and wins it; only a full-campaign run is a win.',
    timeout: 60000,
    run: async (t) => {
      await lastDrive(t, 0, false);
    },
  }],
};
