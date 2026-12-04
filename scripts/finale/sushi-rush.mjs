// Sushi Rush is endless: a met goal leads to the next day. The run ends when a day's clock runs
// out short of its coin goal, or when the last heart goes (games/sushi-rush/GDD.md).
// The 3D bar draws a few frames a second in the headless browser, so the day's own simulation is run
// ahead with the game's test hook (`fast`) to an open bar with customers, then the last moment plays live.
// The result screen opens 1.4 s of game time after the end, which can take longer than the harness's
// 20 s wait at that frame rate: `settle` lets the game's own delay run on before handing back.
const settle = async (t) => {
  await t.until((p) => p.isOver, null, 60000);
  for (let i = 0; i < 24 && !(await t.active('GameOver')); i++) await t.wait(500);
};
const day6 = async (t) => {
  await t.play((p) => p.skipToDay({ day: 6 }));         // the game's own start of a day
  await t.until((p) => p.phase === 'play' && !p.day.frozen, null, 15000);
  await t.play((p) => {
    for (let i = 0; i < 30 && !p.day.customers.some((c) => c.state === 'wait'); i++) p.fastForward(1);
    p.day.hearts = Math.max(p.day.hearts, 1);
    p.run.earned = Math.max(p.run.earned, 1860);
    p.setScore(Math.max(p.score, 1860));
  });
};
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: "Goal missed: day 6's clock runs out with the day's coins below the goal.",
    timeout: 90000,
    run: async (t) => {
      await day6(t);
      await t.play((p) => {
        const d = p.day;
        for (const c of d.customers) c.patience = Math.max(c.patience, 0.8);
        d.time = d.length - 0.15;
        d.coins = Math.floor(d.goal * 0.6);
        p.refreshHud();
      });
      await settle(t);
    },
  }, {
    id: 'hearts',
    expect: 'lose',
    note: 'Out of hearts: on day 6 a waiting customer gives up on the last heart.',
    timeout: 90000,
    run: async (t) => {
      await day6(t);
      await t.play((p) => {
        const d = p.day;
        d.hearts = 1; d.coins = Math.floor(d.goal * 0.45);
        d.time = Math.min(d.time, d.length * 0.6);
        const c = d.customers.filter((q) => q.state === 'wait').sort((a, b) => a.patience - b.patience)[0];
        c.patience = 0.001;
        p.refreshHud();
      });
      await settle(t);
    },
  }],
};
