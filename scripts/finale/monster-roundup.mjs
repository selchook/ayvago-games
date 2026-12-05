// Monster Roundup: a run is mech select, the station map and any number of levels
// (games/monster-roundup/GDD.md). Four endings: the hull runs out (loss), level 20's boss is
// banked after levels 1-19 were cleared in the same run (campaign win), level 20 cleared without the
// rest of the campaign in that run (banked) and END RUN on the map (the run's score banked, not a win).
const deploy = async (t, score) => {
  await t.play((p, s) => p.setScore(s), score);
  await t.key('Enter');                                   // DEPLOY on the mech select
  await t.until((p) => p.phase === 'map', null, 15000);
  await t.wait(400);
};
const level = async (t, n) => {
  await t.play((p, k) => p.startLevel(k), n);              // the map's PLAY loader
  await t.wait(300);
  await t.key('Space');                                   // skip the intro swoop
  await t.until((p) => p.phase === 'play', null, 15000);
  await t.wait(1500);
};
/** Level 20 from the map: the Big Alien stunned through its last phase and towed into its field, then NEXT. */
const lastLevel = async (t) => {
  await t.play((p) => { p.meta.unlocked = 20; });
  await level(t, 20);
  // the boss's third bar is nearly empty: one more stun makes it dizzy
  const info = await t.play((p) => {
    const s = p.sim, v = s.mech, b = s.mons.find((m) => m.boss);
    s.god = true;                                  // nothing interrupts the tow
    b.phase = 2; b.bar = 1; b.state = 'b-idle'; b.attack = null; b.stun = 1;
    s.bossHit(b, 4, true);
    // the mech stands right by the dizzy boss, facing it
    v.x = b.x + b.radius + 1.6; v.z = b.z; v.vx = v.vz = 0; v.yaw = -Math.PI / 2;
    p.view.snap(s);
    return { state: b.state, total: s.c.total, field: s.c.field };
  });
  console.log('      boss', JSON.stringify(info));
  await t.wait(300);
  await t.key('KeyE');                              // TOW
  await t.until((p) => p.sim.mech.towing.length > 0, null, 5000);
  // walk the beam into the containment field
  await t.play((p) => {
    const s = p.sim, v = s.mech, f = s.c.field;
    v.x = f.x; v.z = f.z; v.vx = v.vz = 0;
    p.view.snap(s);
  });
  // the level ends by itself; the summary card opens, then NEXT
  await t.until((p) => p.phase === 'summary', null, 15000);
  await t.wait(1500);
  await t.key('Enter');
};
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'Mech down: the last hull heart is lost in a level (sector 3).',
    timeout: 20000,
    run: async (t) => {
      await deploy(t, 31480);
      await level(t, 13);
      // the last heart: a monster's hit lands through the game's own damage code
      await t.play((p) => {
        const s = p.sim, v = s.mech;
        v.hp = 1; v.safe = 0; v.active.shield = 0;
        const m = s.mons.find((q) => !q.boss && s.loose(q)) ?? s.mons[0];
        s.hurt(1, 'bite', m ? m.x : v.x + 1, m ? m.z : v.z);
      });
    },
  }, {
    id: 'win',
    expect: 'win',
    note: "Station secure: levels 1-19 cleared earlier in this run, then level 20's Big Alien is stunned through its last phase, towed into its field, and the level card closes.",
    timeout: 30000,
    run: async (t) => {
      await deploy(t, 96240);
      // the run so far: every level before the last cleared once (the run's own record of them)
      await t.play((p) => { for (let n = 1; n < 20; n++) { p.runScore.begin(n); p.runScore.add(3500 + n * 100); p.runScore.clear(); } });
      await lastLevel(t);
    },
  }, {
    id: 'final',
    expect: 'banked',
    note: 'Final level cleared: a fresh run goes straight to the unlocked level 20 and captures the Big Alien; only a full-campaign run is a win.',
    timeout: 30000,
    run: async (t) => {
      await deploy(t, 0);
      await lastLevel(t);
    },
  }, {
    id: 'endrun',
    expect: 'banked',
    note: 'Run over: the player ends the run with END RUN on the station map.',
    run: async (t) => {
      await t.play((p) => { p.meta.unlocked = 9; p.levelN = 8; });
      await deploy(t, 22870);
      const [x, y] = await t.play((p) => { const f = p.panel.focus[2]; return [f.x, f.y]; });
      await t.tap(x, y);
    },
  }],
};
