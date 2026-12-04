// Letter Loop is endless: the run ends when a level's time bar runs out (games/letter-loop/GDD.md).
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: "TIME'S UP!: the time bar of level 7 runs out with words still missing.",
    run: async (t) => {
      // level 7 through the game's own level maker
      await t.play((p) => { p.level = 6; p.setScore(2360); p.nextLevel(); });
      await t.until((p) => !p.locked);
      await t.play((p) => {
        // two words found, the rest still hidden; three seconds left
        p.words.slice(0, 2).forEach((gw) => p.foundWord(gw));
        p.timeLeft = 3;
      });
    },
  }],
};
