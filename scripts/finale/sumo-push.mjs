// Sumo Push solo is an endless ladder of rivals: the run ends with the first lost match (best of five
// bouts) (games/sumo-push/GDD.md). A win exists only online, which the finale does not play.
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'MATCH LOST: the rival pushes the player out of the ring in the deciding bout.',
    timeout: 40000,
    run: async (t) => {
      await t.until((p) => p.phase === 'live', null, 20000);
      await t.play((p) => {
        // the third rival leads 2-1 in bouts: this bout decides the match
        p.level = 2; p.skill = Math.min(p.tune.cap, p.tune.base + 2 * p.tune.step); p.setScore(1460);
        p.kMe = 1; p.kOp = 2; p.bout = 4; p.updateBoard();
        // the player backed up against the rope, the rival square in front, charging
        const cx = 360, cy = 700;   // the ring's centre
        const ang = Math.atan2(p.me.y - cy, p.me.x - cx) || Math.PI / 2;
        const r = p.ring - 30;
        p.me.x = cx + Math.cos(ang) * r; p.me.y = cy + Math.sin(ang) * r; p.me.vx = p.me.vy = 0;
        p.op.x = cx + Math.cos(ang) * (r - 110); p.op.y = cy + Math.sin(ang) * (r - 110);
        p.op.vx = Math.cos(ang) * 260; p.op.vy = Math.sin(ang) * 260;
      });
      // the player gives way under the charge
      const out = await t.play((p) => { const a = Math.atan2(p.me.y - p.op.y, p.me.x - p.op.x); return Math.abs(Math.cos(a)) > Math.abs(Math.sin(a)) ? (Math.cos(a) > 0 ? 'ArrowRight' : 'ArrowLeft') : (Math.sin(a) > 0 ? 'ArrowDown' : 'ArrowUp'); });
      for (let i = 0; i < 20 && !(await t.play((p) => p.phase !== 'live')); i++) {
        if (i >= 4) await t.key(out, 250); else await t.wait(300);
      }
    },
  }],
};
