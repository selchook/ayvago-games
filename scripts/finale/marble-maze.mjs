// Marble Maze: 24 levels with no clock. A run ends when the last marble is lost (loss), when the
// player presses FINISH on the level select (banked, not a win) or with NEXT on level 24's clear
// card, ALL CLEAR! (win) (games/marble-maze/GDD.md).

/** Unlocks levels 1..n (stars on the ones before) the way clearing them would. */
const unlockTo = (n) => async (t) => {
  await t.page.evaluate((k) => {
    localStorage.setItem('ayvago:marble-maze:progress', JSON.stringify({ stars: Array.from({ length: k }, (_, i) => 2 + (i % 2)), times: [] }));
  }, n);
};

/** Starts level i (0-based) from the select with earlier levels of the run banked, waits for play. */
async function level(t, i) {
  await t.play((p, a) => {
    // the run so far: the best score of each level played
    for (let k = Math.max(0, a.i - 6); k < a.i; k++) p.runBest.set(k, 260 + k * 14);
    p.setScore([...p.runBest.values()].reduce((x, y) => x + y, 0));
    p.focus = a.i; p.startLevel(a.i);
  }, { i });
  await t.until((p) => p.phase === 'play', null, 30000);
  await t.wait(500);
}

/** Rolls the marble into the cup: the sim's own goal check finishes the level. */
async function toGoal(t) {
  await t.play((p) => {
    const s = p.sim, g = s.L.goal;
    s.keys = s.L.keys.length;
    s.x = g.x + 0.05; s.y = g.y + 0.05; s.vx = 0; s.vy = 0;
  });
  await t.until((p) => p.phase === 'clear' && p.panelKeys.next, null, 30000);
  await t.wait(1500);
}

export default {
  start: async (t) => {
    await unlockTo(23)(t);
    await t.page.keyboard.press('Enter');
  },
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'OUT OF MARBLES: the last marble drops through a hole.',
    run: async (t) => {
      await level(t, 13);
      await t.play((p) => {
        p.marbles = 1; p.hud.setLives(1, 3);
        const s = p.sim, ho = s.L.holes.find((h) => s.tile(h.cx, h.cy) !== undefined) ?? null;
        if (ho) { s.x = ho.x; s.y = ho.y; s.vx = 0.4; s.vy = 0; }
        else {
          // no hole on this board: roll off the edge into the void
          s.x = -0.4; s.y = s.L.start.y; s.vx = -1; s.vy = 0;
        }
      });
    },
  }, {
    id: 'finish',
    expect: 'banked',
    note: 'RUN COMPLETE: after clearing a level the player presses FINISH on the level select.',
    run: async (t) => {
      await level(t, 7);
      await toGoal(t);
      // LEVELS on the clear card, then FINISH under the grid
      await t.key('KeyL');
      await t.until((p) => p.phase === 'select', null, 10000);
      await t.wait(1200);
      const at = await t.play((p) => { const land = p.scale.width > p.scale.height; return [land ? 960 : p.scale.width / 2, land ? p.scale.height - 74 : 1150]; });
      await t.tap(at[0], at[1]);
    },
  }, {
    id: 'win',
    expect: 'win',
    note: 'ALL CLEAR!: level 24 cleared and NEXT pressed on its clear card.',
    run: async (t) => {
      await level(t, 23);
      await toGoal(t);
      await t.key('Enter');
    },
  }],
};
