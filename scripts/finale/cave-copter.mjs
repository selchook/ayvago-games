// Cave Copter is endless: the run ends on the third hit (games/cave-copter/GDD.md).
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'The third hit: the helicopter, on its last hit point, drops into the cave floor.',
    run: async (t) => {
      // take off, then fly a while further into the cave
      await t.key('Space', 300);
      await t.play((p) => { p.camX += 4200; p.bonus = 500; p.hp = 1; p.invuln = 0; p.updateHud(); });
      await t.wait(1500);
      // keep the rotor from lifting: the copter sinks into the floor (or a spike) by itself
    },
  }],
};
