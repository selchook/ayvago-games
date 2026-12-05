// Hex Realm: a round is one journey; every end goes through summary() and finishSession()
// (games/hex-realm/PlayScene.ts:1368-1419). The class choice and the training are skipped with the
// game's own test hook; a fight is started through the game's own loader; the fight is decided by
// the battle simulation (the autopilot's sword, or the foes' blows), advanced with the game's
// testStep() hook because the 3D arena renders at only a few frames a second in the headless
// browser; the Play scene's own update then sees the fight over and runs endFight(). The spoils,
// the draft and the summary card are passed with Enter, like a keyboard player.

/** A veteran hero: levels, renown, kills and gold of a long campaign (cannot close over: string). */
const VETERAN = `(p, a) => {
  p.testCampaign(a.level, a.quests);
  const s = p.camp.s;
  s.renown = a.renown; s.kills = 340; s.goldEarned = 5200; s.gold = 640;
  s.gear.weapon = p.camp.makeItem('weapon', a.level, 'epic');
  s.gear.armor = p.camp.makeItem('armor', a.level, 'rare');
  s.hp = p.camp.maxHp;
  p.camp.save();
  // the score is the renown this journey earned: say it has earned 640 of it so far
  p.session.renown = Math.max(0, s.renown - 640);
  p.setScore(s.renown - p.session.renown);
}`;

/** Presses Enter through the spoils, the card draft and the summary until the round ends. */
const passScreens = async (t) => {
  for (let i = 0; i < 200; i++) {
    if (await t.play((p) => p.isOver || !p.scene.isActive())) return;
    if (await t.play((p) => !!p.panel || p.phase === 'summary')) await t.page.keyboard.press('Enter');
    await t.wait(900);
  }
};

/** Runs the battle simulation (the game's own step) until the fight is decided. */
const fightOut = async (t) => {
  for (let i = 0; i < 240; i++) {
    if (await t.play((p) => { p.testStep(0.25); return !p.battle || !!p.battle.over; })) return;
    await t.wait(60);
  }
};

/** A boss room of a dungeon: the boss is worn down to its last blow and the autopilot strikes. */
const bossFight = (place, room, level, quests, renown) => async (t) => {
  await t.play((p, a) => { p.testSkipTutorial(); (0, eval)(a.v)(p, a); }, { v: VETERAN, level, quests, renown });
  await t.wait(800);
  await t.play((p, a) => p.testRoom(a.place, a.room), { place, room });
  // the boss rises from its spawn
  for (let i = 0; i < 60; i++) {
    if (await t.play((p) => { p.testStep(0.25); const b = p.battle?.bossUp; return !!b && b.state !== 'spawn'; })) break;
  }
  await t.play((p) => {
    const boss = p.battle.bossUp;
    boss.hp = Math.max(1, boss.maxHp * 0.02);
    p.testAuto(true);
  });
  await fightOut(t);
  await passScreens(t);
};

export default {
  cases: [{
    id: 'lose',
    expect: 'lose',
    note: 'Fallen in battle: the hero dies in a fight (FALLEN IN BATTLE).',
    timeout: 60000,
    run: async (t) => {
      await t.play((p, a) => { p.testSkipTutorial(); (0, eval)(a.v)(p, a); }, { v: VETERAN, level: 7, quests: ['farm', 'mine'], renown: 2350 });
      await t.wait(800);
      // the fort's yard on the last scrap of health, no potions: the skeletons do the rest
      await t.play((p) => p.testRoom('fort', 0));
      await t.play((p) => { const h = p.battle.hero; h.hp = 1; h.potions = 0; });
      await fightOut(t);
      await passScreens(t);
    },
  }, {
    id: 'chapter',
    expect: 'win',
    note: 'Chapter complete: Grukk the cave troll falls in the mine (CHAPTER COMPLETE!).',
    timeout: 60000,
    run: bossFight('mine', 2, 5, ['farm'], 1480),
  }, {
    id: 'win',
    expect: 'win',
    note: 'The realm is saved: Lord Varek falls in his throne room (THE REALM IS SAVED!).',
    timeout: 60000,
    run: bossFight('castle', 2, 13, ['farm', 'mine', 'staff', 'tower', 'port'], 6120),
  }, {
    id: 'rest',
    expect: 'banked',
    note: 'Journey saved: END THE DAY at the village inn banks the journey\'s renown (JOURNEY SAVED, not a win).',
    timeout: 20000,
    run: async (t) => {
      await t.play((p, a) => { p.testSkipTutorial(); (0, eval)(a.v)(p, a); }, { v: VETERAN, level: 6, quests: ['farm'], renown: 1720 });
      await t.wait(1000);
      // the party stands on the village: Enter opens it, the inn's END THE DAY is tapped
      await t.page.keyboard.press('Enter');
      await t.until((p) => p.panel && p.panel.focus.length >= 3, null, 10000);
      await t.wait(500);
      const at = await t.play((p) => { const f = p.panel.focus[2]; return { x: f.x, y: f.y }; });
      await t.tap(at.x, at.y);
      await t.until((p) => p.phase === 'summary', null, 10000);
      await t.wait(800);
      await t.page.keyboard.press('Enter');
    },
  }],
};
