// Moon Rover: a run is the mission map and any number of missions (games/moon-rover/GDD.md).
// Three endings: the hearts run out (loss), mission 20's escape to the rocket (campaign win) and
// END RUN on the map (the run's score banked, not a win).
const toMap = async (t, score) => {
  await t.until((p) => p.phase === 'map', null, 15000);
  await t.play((p, s) => { p.setScore(s); p.meta.unlocked = 20; p.openMap(); }, score);   // the map shows the run's score
  await t.wait(500);
};
const mission = async (t, n) => {
  await t.play((p, k) => p.startLevel(k), n);              // the map's PLAY loader
  await t.wait(300);
  await t.key('Space');                                   // skip the landing intro
  await t.until((p) => p.phase === 'play', null, 15000);
  await t.wait(1500);
};
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: "Rover wrecked: on mission 20 the escape clock runs out and the held launch costs the rover's last heart.",
    timeout: 25000,
    run: async (t) => {
      await toMap(t, 58360);
      await mission(t, 20);
      await t.play((p) => { const s = p.sim, v = s.rover; v.hp = 2; v.inv = 0; v.active.shield = 0; s.countdown = 1.2; });   // the 3D sim runs slower than real time in the test browser
    },
  }, {
    id: 'win',
    expect: 'win',
    note: 'The Moon is yours: mission 20 ends with the rover reaching the rocket before the countdown, and the mission card closes.',
    timeout: 30000,
    run: async (t) => {
      await toMap(t, 61820);
      await mission(t, 20);
      // the last stretch of the escape: the rocket just ahead
      await t.play((p) => {
        const s = p.sim, v = s.rover, r = s.c.rocket;
        s.god = true;
        const yaw = Math.atan2(r.x - v.x, r.z - v.z);
        const x = r.x - Math.sin(yaw) * 9, z = r.z - Math.cos(yaw) * 9;
        v.x = x; v.z = z; v.yaw = yaw; v.vx = v.vz = 0; v.y = s.groundUnder(x, z, yaw).h;
        p.view.snap(s);
      });
      await t.key('ArrowUp', 2500);                      // drive onto the pad
      await t.until((p) => p.phase === 'summary', null, 15000);
      await t.wait(1500);
      await t.key('Enter');                              // NEXT on the mission card
    },
  }, {
    id: 'endrun',
    expect: 'banked',
    note: 'Expedition over: the player ends the run with END RUN on the mission map.',
    run: async (t) => {
      await toMap(t, 24310);
      const [x, y] = await t.play((p) => { const f = p.panel.focus[2]; return [f.x, f.y]; });   // SHOP, PLAY, END RUN
      await t.tap(x, y);
    },
  }],
};
