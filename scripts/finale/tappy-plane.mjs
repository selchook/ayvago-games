// Tappy Plane is endless: the run ends when the plane touches a rock or the ground / ceiling band
// (games/tappy-plane/GDD.md).
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'CRASHED!: after 27 gaps the plane stops flapping and drops onto the ground band.',
    run: async (t) => {
      // take off
      await t.key('Space');
      await t.play((p) => { p.gaps = 27; p.updateHud(); p.setScore(27 * 10 + 175); });
      // no more taps: gravity takes the plane into the ground (or the next rock)
    },
  }],
};
