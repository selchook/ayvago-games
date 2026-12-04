// Bug Blaster is endless: the only ending is losing the last life (games/bug-blaster/GDD.md).
export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'The last life lost: the spider runs into the shooter on its final life.',
    run: async (t) => {
      await t.play((p) => {
        p.wave = 6; p.lives = 1; p.nextLife = 1e9; p.setScore(18420); p.updateHud();
        // a spider spawns and scuttles onto the shooter; the update loop bites
        p.spiderCd = 99;
        p.spawnSpider();
        p.spider.img.setPosition(p.player.x - 60, p.player.y);
        p.spider.vx = 300; p.spider.vy = 0;
      });
    },
  }],
};
