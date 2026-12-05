// Sea Battle solo has no win: victories raise the rival, the second lost battle ends the run
// (games/sea-battle/GDD.md).
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: "The second lost battle: the rival's gunner sinks the player's last ship.",
    timeout: 30000,
    run: async (t) => {
      await t.key('Enter');                               // READY with the dealt fleet
      await t.until((p) => p.phase === 'battle' && p.turn === 'aim', null, 15000);
      const miss = await t.play((p) => {
        const N = 10, SMALL = { x: 52, y: 950, cell: 26 }, BIG = { x: 100, y: 250, cell: 58 };
        const dot = (g, i, r) => p.phaseObjs.push(p.add.circle(g.x + (i % N) * g.cell + g.cell / 2, g.y + Math.floor(i / N) * g.cell + g.cell / 2, r, 0xe8f4ff).setDepth(7));
        const cells = (s) => Array.from({ length: s.len }, (_, k) => s.h ? (s.y * N + s.x + k) : ((s.y + k) * N + s.x));
        p.lives = 1; p.level = 3; p.streak = 0; p.setScore(2860); p.updateInfo();
        // my fleet: four ships sunk, the last one hit once
        const last = p.ships.length - 1;
        const g = p.gunner;
        g.level = 3;                                       // the gunner of the rival at this level
        p.ships.forEach((s, k) => {
          const cs = cells(s);
          const hit = k === last ? cs.slice(0, 1) : cs;
          s.hits = hit.length;
          for (const c of hit) { p.incoming[c] = 1; g.know[c] = k === last ? 2 : 3; p.explode(SMALL, c, false); }
          if (k !== last) p.shipImgs[k]?.setTint(0x8a4a40);
        });
        g.left = [p.ships[last].len];
        // the water round the hit is already searched; a scatter of misses elsewhere
        const lastCells = cells(p.ships[last]);
        const nb = (i) => [i - 1, i + 1, i - N, i + N].filter((c) => c >= 0 && c < N * N && (Math.abs((c % N) - (i % N)) + Math.abs(Math.floor(c / N) - Math.floor(i / N)) === 1));
        const misses = new Set(nb(lastCells[0]).filter((c) => !lastCells.includes(c) && !p.occ[c]));
        for (let i = 0; i < N * N; i++) if (!p.occ[i] && (i * 7) % 5 === 0) misses.add(i);
        for (const c of misses) { p.incoming[c] = 1; g.know[c] = 1; dot(SMALL, c, 4); }
        // my shots on the rival: two of its ships sunk, a few misses
        p.enemy.slice(0, 2).forEach((s) => {
          const cs = cells(s);
          s.hits = s.len;
          for (const c of cs) { p.enemyShots[c] = 1; p.known[c] = 3; }
          p.sinkReveal(cs);
          const k = p.enemyLeft.indexOf(s.len); if (k >= 0) p.enemyLeft.splice(k, 1);
          p.markFleetList(s.len);
        });
        let n = 0, target = -1;
        for (let i = 0; i < N * N; i++) {
          if (p.enemyOcc[i] || p.known[i]) continue;
          if ((i * 3) % 7 === 0 && n < 14) { p.enemyShots[i] = 1; p.known[i] = 1; dot(BIG, i, 9); n++; }
          else if (target < 0 && (i % N) > 2) target = i;
        }
        p.shots = 31; p.hits = 12;
        return target;
      });
      // a shot into open water: the rival's turn
      await t.play((p, i) => { p.cur = i; p.cross.setPosition(100 + (i % 10) * 58 + 29, 250 + Math.floor(i / 10) * 58 + 29); }, miss);
      await t.wait(800);
      for (let k = 0; k < 5 && (await t.play((p) => p.turn === 'aim')); k++) { await t.key('Enter'); await t.wait(600); }
    },
  }],
};
