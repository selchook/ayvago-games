// Secret Word is endless: the run ends with the third missed word, by running out of guesses or
// time (games/secret-word/GDD.md).
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: "The third miss: TIME'S UP on a word with the last life, the answer revealed.",
    timeout: 20000,
    run: async (t) => {
      await t.until((p) => !p.busy, null, 15000);
      await t.play((p) => {
        p.lives = 1; p.hud.setLives(1, 3);
        p.solves = 11; p.wordNum = 13; p.setScore(6280);
        p.timeLeft = 4;
      });
      // the player is still typing a guess when the clock runs out
      for (const k of ['KeyS', 'KeyA']) { await t.key(k); await t.wait(150); }
    },
  }],
};
