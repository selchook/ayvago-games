import Phaser from 'phaser';
import { launch, loadAudio, loadSfx, type GameMeta } from '@core';
import meta from './game.json';
import { PlayScene } from './PlayScene';
import { TalentScene } from './talentsui';
import { STRINGS } from './strings';
import { loadKit } from './kit';
import { makeArt } from './art';
import { View } from './view';
import { Sim, NO_INPUT } from './sim';
import { Bot, SKILL } from './bot';
import { setFieldShape } from './defs';
import { STAR_THEME, talentsButton } from './theme';

launch({
  meta: meta as GameMeta,
  background: '#0a0d1f',
  physics: 'none',
  difficulty: true,
  music: { play: 'level2' },
  preload(scene) {
    const l = scene.load;
    loadKit(l);
    const J = 'oga/junkala-sfx/';
    const K = 'sfx-sci-fi/audio/';
    loadSfx(l, 'shot', K + 'lasersmall_001');
    loadSfx(l, 'eshot', K + 'laserretro_000');
    loadSfx(l, 'bigShot', K + 'laserlarge_000');
    loadSfx(l, 'shieldUp', K + 'forcefield_000');
    loadSfx(l, 'bomb', K + 'lowfrequency_explosion_000');
    loadSfx(l, 'boom', K + 'explosioncrunch_000');
    loadSfx(l, 'boomMid', K + 'explosioncrunch_002');
    loadSfx(l, 'clink', K + 'impactmetal_001');
    loadAudio(l, 'missile', J + 'weapons/lasers/sfx-wpn-laser6');
    loadAudio(l, 'hit', J + 'general-sounds/simple-damage-sounds/sfx-damage-hit3');
    loadAudio(l, 'crit', J + 'general-sounds/simple-damage-sounds/sfx-damage-hit8');
    loadAudio(l, 'boomBig', J + 'explosions/medium-length/sfx-exp-medium4');
    loadAudio(l, 'bossBoom', J + 'explosions/long/sfx-exp-long3');
    loadAudio(l, 'partBoom', J + 'explosions/medium-length/sfx-exp-medium7');
    loadAudio(l, 'death', J + 'explosions/long/sfx-exp-long1');
    loadAudio(l, 'nova', J + 'explosions/various/sfx-exp-various4');
    loadAudio(l, 'overdrive', J + 'general-sounds/positive-sounds/sfx-sounds-powerup5');
    loadAudio(l, 'hurt', J + 'general-sounds/negative-sounds/sfx-sounds-damage1');
    loadAudio(l, 'deflect', J + 'general-sounds/simple-damage-sounds/sfx-damage-hit1');
    loadAudio(l, 'coin', J + 'general-sounds/coins/sfx-coin-single3');
    loadAudio(l, 'pickup', J + 'general-sounds/positive-sounds/sfx-sounds-powerup2');
    loadAudio(l, 'ready', J + 'general-sounds/menu-sounds/sfx-menu-select3');
    loadAudio(l, 'alarm', J + 'general-sounds/alarms/alarms/sfx-alarm-loop3');
    loadAudio(l, 'lowHull', J + 'general-sounds/alarms/low-health-alarms/sfx-lowhealth-alarmloop2');
    loadAudio(l, 'waveStart', J + 'movement/portals-and-transitions/sfx-movement-portal2');
    loadAudio(l, 'waveClear', J + 'general-sounds/positive-sounds/sfx-sounds-powerup12');
    loadAudio(l, 'warp', J + 'movement/portals-and-transitions/sfx-movement-portal5');
    loadAudio(l, 'fanfare', J + 'general-sounds/fanfares/sfx-sounds-fanfare2');
    loadAudio(l, 'phoenix', J + 'general-sounds/fanfares/sfx-sounds-fanfare1');
    loadAudio(l, 'reflex', J + 'general-sounds/weird-sounds/sfx-sound-depressurizing');
    loadAudio(l, 'chain', J + 'weapons/lasers/sfx-wpn-laser10');
    loadAudio(l, 'mine', J + 'explosions/shortest/sfx-exp-shortest-soft3');
    loadAudio(l, 'cardPick', J + 'general-sounds/positive-sounds/sfx-sounds-powerup10');
    loadAudio(l, 'epic', J + 'general-sounds/weird-sounds/sfx-sound-bling');
    loadAudio(l, 'move', J + 'general-sounds/menu-sounds/sfx-menu-move2');
    loadAudio(l, 'error', J + 'general-sounds/negative-sounds/sfx-sounds-error3');
    loadAudio(l, 'talent', J + 'general-sounds/positive-sounds/sfx-sounds-powerup13');
    loadAudio(l, 'refund', J + 'general-sounds/weird-sounds/sfx-sound-shutdown1');
    loadAudio(l, 'star', J + 'general-sounds/coins/sfx-coin-double4');
    loadAudio(l, 'dust', J + 'general-sounds/coins/sfx-coin-cluster5');
    loadAudio(l, 'offer', J + 'general-sounds/menu-sounds/sfx-menu-select1');
    loadAudio(l, 'slowIn', J + 'general-sounds/pause-sounds/sfx-sounds-pause3-in');
    loadAudio(l, 'slowOut', J + 'general-sounds/pause-sounds/sfx-sounds-pause3-out');
    const C = 'sfx-casino/audio/';
    loadSfx(l, 'cardFan', C + 'cardfan1');
    loadSfx(l, 'cardFlip', C + 'cardplace1');
    loadSfx(l, 'cardSlide', C + 'cardslide3');
    loadSfx(l, 'reroll', C + 'cardshuffle');
  },
  menuDecor(scene) {
    makeArt(scene);
    // an endless fight behind the menu: the autopilot flies an Easy run. Building it here also
    // compiles every shader the Play scene uses (View in menu mode keeps the programs).
    // landscape: the backdrop fight uses the whole wide field, as play does
    setFieldShape(scene.scale.width / scene.scale.height);
    const view = new View(scene, { menu: true });
    let seed = 11;
    let sim = new Sim('easy', seed);
    let bot = new Bot(sim, SKILL.good);
    // the backdrop's darkening is the menu theme's (frame.dim in theme.ts): one full-screen layer
    let acc = 0;
    view.world.onFrame = (dt) => {
      acc += dt;
      while (acc > 1 / 60) {
        acc -= 1 / 60;
        sim.takeAll((cards) => bot.choose(cards));
        sim.step(1 / 60, sim.over ? NO_INPUT : bot.input(1 / 60));
        for (const ev of sim.events) {
          view.handle(ev, sim);
          if (ev.type === 'sector') view.scenery.show(ev.n);
        }
        sim.events.length = 0;
        if (sim.over && sim.phaseT < -1.5) {
          seed++;
          sim = new Sim('easy', seed);
          bot = new Bot(sim, SKILL.good);
          view.reset();
          view.scenery.show(0);
        }
      }
      view.speed = sim.phase === 'warp' ? 40 : 5;
      view.sync(sim, dt);
    };
  },
  // the talent board: a button under the difficulty switch (T on the keyboard), in the theme's skin
  menuOption: {
    build(scene, x, y) {
      const open = () => {
        if (!scene.scene.isActive()) return;
        scene.scene.pause();
        scene.scene.launch('Talents', { from: scene.scene.key });
      };
      // landscape: a little higher, clear of the how-to card under it
      const btn = talentsButton(scene, x, y + (scene.scale.width > scene.scale.height ? -10 : 6), open);
      scene.events.on('talents-closed', btn.refresh);
      scene.input.keyboard?.on('keydown-T', open);
      scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off('talents-closed', btn.refresh));
    },
  },
  // brushed-metal plates, a HUD frame and a squadron badge behind the logo (theme.ts)
  menuTheme: STAR_THEME,
  // the keyboard controls (desktop): the pause strip, the menu's how-to and the first-time keys
  keyHelp: [
    { keys: ['W A S D', 'Up Down Left Right'], label: 'kh_fly' },
    { keys: ['J', 'Space'], label: 'kh_bomb' },
    { keys: ['K'], label: 'kh_shield' },
    { keys: ['L'], label: 'kh_overdrive' },
    { keys: ['E', '1 2 3', 'R'], label: 'kh_cards' },
    { keys: ['Esc'], label: 'kh_pause' },
  ],
  scenes: [PlayScene, TalentScene],
  strings: STRINGS,
});
