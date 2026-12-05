// Traffic Racer is endless: the run ends when the last life is lost in a crash, or when the fuel
// tank runs dry (games/traffic-racer/GDD.md).

/** Waits for GO, then makes it a late run: level 6, a few kilometres down the highway. */
async function lateRun(t) {
  await t.until((p) => p.started, null, 15000);
  await t.play((p) => {
    p.level = 6; p.dist = 8400; p.setScore(6230); p.updateHud();
  });
}

export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'Wrecked: on the last life the car rear-ends slower traffic in its lane.',
    run: async (t) => {
      await lateRun(t);
      await t.play((p) => {
        p.lives = 1; p.invuln = 0; p.updateHud();
        // a slow car just ahead in the player's lane
        const lane = Math.max(0, Math.min(3, Math.round((p.px - 180) / 120)));
        const th = p.put('car', 'car_blue_3', 180 + lane * 120, 960 - 300, 120);
        th.w = th.img.displayWidth * 0.82; th.h = th.img.displayHeight * 0.88;
      });
    },
  }, {
    id: 'fuel',
    expect: 'lose',
    note: 'OUT OF FUEL!: the tank runs dry before the next fuel can.',
    run: async (t) => {
      await lateRun(t);
      await t.play((p) => {
        p.fuel = 1.2; p.fuelT = 99;
        p.things.filter((o) => o.kind === 'fuel').forEach((o) => { o.img.destroy(); o.hit = true; o.y = 9999; });
      });
    },
  }],
};
