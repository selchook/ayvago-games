// Okey: a match of five hands against three bots; after the last hand RESULTS ends the match,
// won only when the player's total is the single highest (games/okey/GDD.md).
// Both cases deal the fifth hand with the game's own startHand(), the player as its dealer.
const lastHand = async (t, scores) => {
  await t.play((p, sc) => {
    p.scores = sc; p.hand = p.handsPerMatch - 1; p.startDealer = p.me;
    p.startHand();
  }, scores);
  await t.until((p) => p.turn === p.me && p.phase === 'discard' && p.rack.filter((x) => x !== null).length === 15, null, 15000);
  await t.wait(900);
};
const results = async (t) => {
  // the hand panel: RESULTS (Enter) once it shows
  await t.until((p) => p.panelOpen, null, 30000);
  await t.wait(1200);
  await t.key('Enter');
};
export default {
  cases: [{
    id: 'win',
    expect: 'win',
    note: 'Match won: the player finishes the fifth hand and ends the match with the single highest total.',
    timeout: 30000,
    run: async (t) => {
      await lastHand(t, [6, 4, 4, 2]);
      await t.play((p) => {
        // the player's fifteen tiles: three runs and a set, plus one spare to throw
        const faces = [[0, 1], [0, 2], [0, 3], [0, 4], [1, 5], [1, 6], [1, 7], [2, 9], [2, 10], [2, 11], [0, 12], [1, 12], [2, 12], [3, 12], [3, 2]];
        const mine = p.hands[p.me];
        const want = [];
        for (const [c, n] of faces) {
          const id = [c * 13 + n - 1, 52 + c * 13 + n - 1].find((k) => k !== p.indicator && !want.includes(k));
          want.push(id);
        }
        // swap the wanted tiles in from wherever the deal put them
        for (const id of want) {
          if (mine.includes(id)) continue;
          const old = mine.find((k) => !want.includes(k));
          const holder = [...p.hands.filter((h) => h !== mine), p.pile].find((h) => h.includes(id));
          holder[holder.indexOf(id)] = old;
          mine[mine.indexOf(old)] = id;
        }
        // the rack shows the new tiles
        for (const id of p.rack) if (id !== null) { p.sprites.get(id)?.destroy(); p.sprites.delete(id); }
        p.rack = new Array(p.rack.length).fill(null);
        mine.forEach((id, i) => { p.rack[i] = id; const s = p.slotPos(i); p.tileSprite(id, s.x, s.y); });
        p.selected = null;
        p.sortRack('runs');
        p.refresh();
      });
      await t.wait(800);
      await t.key('KeyF');                               // FINISH
      await results(t);
    },
  }, {
    id: 'lose',
    expect: 'lose',
    note: 'Match lost: the middle pile runs out in the fifth hand and a bot ends the match with the highest total.',
    timeout: 30000,
    run: async (t) => {
      await lastHand(t, [2, 6, 4, 2]);
      // the middle pile is down to its last tile late in the hand
      await t.play((p) => { p.pile.splice(0, p.pile.length - 1); p.refresh(); });
      await t.key('ArrowRight');                         // pick a tile
      await t.wait(300);
      await t.key('Space');                              // throw it
      await results(t);
    },
  }],
};
