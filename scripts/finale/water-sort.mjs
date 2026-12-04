// Water Sort is endless: the run ends when a level's clock runs out, or when no useful pour is left
// after both helps (undos and the extra tube) are spent (games/water-sort/GDD.md).

/** Waits until the current level's clock is running. */
const running = (t) => t.until((p) => p.running && !p.busy, null, 15000);

export default {
  cases: [{
    id: 'timeup',
    expect: 'lose',
    note: "TIME'S UP!: the level's clock reaches zero before the tubes are sorted.",
    run: async (t) => {
      await running(t);
      // level 11 through the game's own level start
      await t.play((p) => { p.level = 11; p.mult = 3; p.setScore(5480); p.startLevel(); });
      await t.wait(300);
      await running(t);
      // well under way, the clock nearly out
      await t.play((p) => { p.moves = 17; p.timeLeft = 2.4; p.lastTick = 0; p.updateUi(); });
    },
  }, {
    id: 'stuck',
    expect: 'lose',
    note: 'STUCK!: the last pour corks a tube but leaves no useful move, with no undos left and the extra tube used.',
    run: async (t) => {
      await running(t);
      await t.play((p) => {
        // level 6 (six colours, two spare tubes plus the extra one). Corking the last colour-5
        // tube leaves four tubes capped by colour 4 and four single layers of four other colours:
        // nothing can pour anywhere useful.
        p.level = 6; p.hud.setLevel(6); p.mult = 1; p.setScore(2310);
        p.tubes = [
          [0, 1, 2, 4], [3, 0, 1, 4], [2, 3, 0, 4], [1, 2, 3, 4],
          [5, 5, 5],
          [0, 5], [1], [2], [3],
        ];
        p.selected = -1; p.cursor = 0;
        p.undos = 0; p.extraUsed = true; p.helped = true; p.history = [];
        p.moves = 24; p.par = 30; p.timeLeft = 46; p.lastTick = 0;
        p.buildViews(false);
        p.updateUi();
      });
      await t.wait(500);
      // pick up the sixth tube and pour its colour-5 layer onto the other three, as a player would
      await t.play((p) => { p.cursor = 5; p.drawCursor(); });
      await t.key('Space');
      await t.wait(300);
      await t.play((p) => { p.cursor = 4; p.drawCursor(); });
      await t.key('Space');
    },
  }],
};
