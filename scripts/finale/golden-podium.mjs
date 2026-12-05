// Golden Podium: a five-event cup that always ends in the podium ceremony. The player tops the
// standings (CHAMPION!, win) or finishes 2nd-4th (loss) (games/golden-podium/GDD.md).

/** Skips to the fifth event (archery) with the first four events' points in, shoots its last arrow. */
async function lastEvent(t, totals, medals) {
  await t.until((p) => p.phase === 'card' && p.panel && !p.panel.closed, null, 30000);
  await t.play((p, a) => {
    // four events done: the cup totals and medals so far
    p.entrants.forEach((e, i) => { e.total = a.totals[i]; e.medals = a.medals[i]; });
    p.setScore(p.player.total);
    // the fifth event through the game's own event flow
    p.panel.close(); p.panel = null;
    p.event?.cleanup(); p.event = null;
    p.startEvent(4);
  }, { totals, medals });
  await t.until((p) => p.phase === 'card' && p.panel && p.event?.id === 'archery', null, 20000);
  // READY on the event card (it takes keys once it has come in)
  for (let i = 0; i < 30 && !(await t.play((p) => p.phase === 'event')); i++) { await t.wait(700); await t.key('Enter'); }
  // five arrows already in the target: on to the sixth and last
  await t.play((p) => { const ev = p.event; ev.mine = [9, 10, 8, 9, 10]; ev.n = 5; ev.nextArrow(); });
  await t.until((p) => p.event.state === 'aim' && p.event.stT > 0.8, null, 20000);
  await t.key('Space');
  // the results board, then the medal table: go on from each
  await t.until((p) => p.phase === 'results', null, 20000);
  for (let i = 0; i < 40 && !(await t.play((p) => p.phase === 'podium')); i++) {
    await t.wait(900);
    if (await t.play((p) => p.panel && !p.panel.closed && (p.phase === 'results' || p.phase === 'table'))) await t.key('Enter');
  }
}

export default {
  cases: [{
    id: 'win',
    expect: 'win',
    note: 'CHAMPION!: after the fifth event the player tops the cup standings.',
    timeout: 30000,
    run: async (t) => {
      await lastEvent(t, [3480, 2860, 2710, 2590], [[3, 1, 0], [1, 1, 1], [0, 1, 2], [0, 1, 1]]);
    },
  }, {
    id: 'lose',
    expect: 'lose',
    note: 'YOU FINISHED 3rd: after the fifth event the player is off the top of the standings.',
    timeout: 30000,
    run: async (t) => {
      await lastEvent(t, [2420, 3510, 3330, 2190], [[0, 1, 2], [2, 1, 1], [2, 1, 0], [0, 1, 1]]);
    },
  }],
};
