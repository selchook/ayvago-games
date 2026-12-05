// Simon Says is endless: the run ends with the third mistake (games/simon-says/GDD.md).
const KEY = ['ArrowUp', 'ArrowRight', 'ArrowDown', 'ArrowLeft'];
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'The third mistake: a wrong pad halfway through a round 9 sequence.',
    timeout: 40000,
    run: async (t) => {
      await t.until((p) => p.state === 'input', null, 15000);
      // round 9 with two mistakes behind: the game replays the long sequence
      const seq = await t.play((p) => {
        p.round = 9; p.lives = 1; p.setScore(1380);
        while (p.seq.length < 9) p.seq.push(Math.floor(Math.random() * 4));
        p.updateHud(); p.playSequence();
        return p.seq;
      });
      await t.until((p) => p.state === 'input', null, 30000);
      // the first four right, then the wrong pad
      for (let i = 0; i < 4; i++) { await t.key(KEY[seq[i]]); await t.wait(250); }
      await t.key(KEY[(seq[4] + 1) % 4]);
    },
  }],
};
