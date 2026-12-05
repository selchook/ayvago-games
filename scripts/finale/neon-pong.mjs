// Neon Pong solo: five matches to 7 against a CPU that gets stronger (games/neon-pong/GDD.md).
// The CPU reaching 7 in any match ends the run; winning match 5 makes the player champion.
const rally = async (t, s) => {
  await t.play((p, s) => { p.round = s.round; p.myPts = s.me; p.aiPts = s.ai; p.setScore(s.score); p.updateHud(); }, s);
  await t.until((p) => p.live, null, 10000);
};
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'Match point to the CPU in match 3: the player misses the ball and the CPU reaches 7.',
    run: async (t) => {
      await rally(t, { round: 3, me: 4, ai: 6, score: 3420 });
      // the CPU's return goes to the far right; the player is on the left and cannot get there
      await t.play((p) => { p.me.x = 140; p.ball.setPosition(620, 700); p.vx = 260; p.vy = 820; p.spin = 0; });
      await t.key('ArrowLeft', 900);
    },
  }, {
    id: 'win',
    expect: 'win',
    note: 'Champion: the player wins match 5, taking the seventh point past the strongest CPU.',
    run: async (t) => {
      await rally(t, { round: 5, me: 6, ai: 4, score: 9860 });
      // a hard angled return from the player's paddle toward the corner the CPU is far from
      await t.play((p) => {
        p.ai.x = 560; p.aiTarget = 560; p.aiThink = 0.3;
        p.ball.setPosition(120, 420); p.vx = -200; p.vy = -980; p.spin = 0;
      });
    },
  }],
};
