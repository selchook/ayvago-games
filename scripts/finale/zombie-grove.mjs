// Zombie Grove (games/zombie-grove/GDD.md): every end goes through finish() (PlayScene.ts:1006).
// The night is won at dawn (END THE NIGHT), the endless night after KEEP GOING ends as a win when
// the hero falls, and a hero who falls before dawn loses. The game's own test hooks set a late
// night (testTime / testDawn, the clock the director catches up to) and a fitting kit; the horde
// and the dawn then run in the frame loop, and the dawn's choice is made with the keys.

/** A late-night kit: weapons, passives, level and kills of a long night (runs in the page). */
const KIT = `(p) => {
  p.testKit([['blade', 5, true], ['bow', 4], ['torch', 3], ['wards', 2]], [['armor', 3], ['reach', 2]]);
  p.sim.level = 17; p.sim.run.kills = 1240; p.sim.score = Math.max(p.sim.score, 1480);
}`;

const kit = (t) => t.play((p, src) => (0, eval)(src)(p), KIT);

/** Dawn: the clock is set a moment before sunrise; returns once the dawn's choice is up. */
const dawn = async (t) => {
  await kit(t);
  await t.play((p) => { p.sim.player.hp = p.sim.player.maxHp; p.testDawn(); });
  await t.until((p) => p.testChoice, null, 90000);
  await t.wait(600);
};

/** The last scrap of health and a horde all round: the zombies do the rest. The game's own
 *  testSpeed runs the sim 4x, because the headless 3D frame rate (~3 fps) would make the death's
 *  slow motion and 2.4 s fall take minutes of real time. */
const fall = (t) => t.play((p) => { p.sim.player.inv = 0; p.testHp(0.02); p.testHorde(40); p.testSpeed = 4; });

export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'Night over: the survivor falls to the horde before dawn.',
    timeout: 150000,
    run: async (t) => {
      await t.play((p) => p.testTime(372));
      await kit(t);
      await fall(t);
    },
  }, {
    id: 'win',
    expect: 'win',
    note: 'You survived: dawn breaks and the player picks END THE NIGHT.',
    timeout: 150000,
    run: async (t) => {
      await dawn(t);
      await t.key('ArrowDown', 60);
      await t.wait(300);
      await t.key('Enter', 60);
    },
  }, {
    id: 'endless',
    expect: 'win',
    note: 'The endless night is over: after KEEP GOING at dawn the survivor finally falls.',
    timeout: 150000,
    run: async (t) => {
      await dawn(t);
      await t.key('Enter', 60);
      await t.until((p) => p.sim.endless && p.sim.phase === 'night' && p.sim.player.inv <= 0, null, 90000);
      await fall(t);
    },
  }],
};
