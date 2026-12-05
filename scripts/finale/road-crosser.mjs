// Road Crosser is endless: the only ending is the last life lost (die() -> endGame at
// games/road-crosser/PlayScene.ts:383). On the last life the frog hops onto the first road lane
// just as a car comes down it; the update's hazard check runs it over.
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'The last life lost: the frog hops in front of a car.',
    run: async (t) => {
      await t.until((p) => p.alive && !p.hopping, null, 10000);
      await t.play((p) => {
        p.lives = 1; p.level = 5; p.setScore(6420);
        // two homes already filled this level
        [1, 3].forEach((b) => { p.homes[b] = true; p.homeImgs[b].setVisible(true); });
        p.updateHud();
        // the nearest car of the first road lane (it drives left) comes up just right of the frog
        const lane = p.lanes.find((l) => l.row === 11);
        for (const o of lane.objs) if (Math.abs(o.x - p.fx) < 260) o.x += 520;
        const car = lane.objs.reduce((a, o) => (o.x > p.fx && (!a || o.x < a.x) ? o : a), null);
        car.x = p.fx + 170; p.placeObj(lane, car);
      });
      await t.key('ArrowUp', 60);
    },
  }],
};
