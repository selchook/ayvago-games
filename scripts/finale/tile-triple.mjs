// Tile Triple is endless: the run ends when the tray fills up with seven tiles (games/tile-triple/GDD.md).
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'TRAY FULL!: a seventh tile with no match lands in the tray.',
    timeout: 20000,
    run: async (t) => {
      await t.play((p) => { p.level = 6; p.setScore(3480); p.undos = 0; p.shuffles = 0; p.buildLevel(); });
      await t.wait(1500);
      // six unmatched picks fill the tray (no type three times, so nothing clears)
      for (let n = 0; n < 6; n++) {
        await t.play((p) => {
          const count = (ty) => p.tray.filter((x) => x.type === ty).length;
          const tl = p.tiles.find((x) => x.onBoard && x.free && count(x.type) < 2);
          if (tl) p.pick(tl);
        });
        await t.wait(350);
      }
      // the seventh: a tap on a free tile that matches nothing twice in the tray
      const at = await t.play((p) => {
        const count = (ty) => p.tray.filter((x) => x.type === ty).length;
        const tl = p.tiles.find((x) => x.onBoard && x.free && count(x.type) < 2);
        return { x: tl.view.x, y: tl.view.y, n: p.tray.length };
      });
      await t.tap(at.x, at.y);
    },
  }],
};
