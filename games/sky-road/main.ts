import { launch, loadAudio, steeringOption, isLandscape, type GameMeta } from '@core';
import { World3D, THREE, loadKenney3d, model, grounded } from '@core/three';
import meta from './game.json';
import { PlayScene } from './PlayScene';
import { SKY_THEME } from './theme';

launch({
  meta: meta as GameMeta,
  background: '#5aa9e6',
  physics: 'none',
  // desktop: the keys on the first drive and along the bottom of the pause (src/core/key-help.ts)
  keyHelp: [
    { keys: ['A D', 'Left Right'], label: 'kh_steer' },
    { keys: ['Space', 'W', 'Up'], label: 'kh_jump' },
    { keys: ['Esc'], label: 'kh_pause' },
  ],
  preload(scene) {
    const l = scene.load;
    loadKenney3d(l, 'car', 'car-kit', 'race');
    loadKenney3d(l, 'block', 'platformer-kit', 'block');
    loadKenney3d(l, 'coin', 'platformer-kit', 'coinGold');
    loadKenney3d(l, 'crate', 'platformer-kit', 'crate');
    loadKenney3d(l, 'spikes', 'platformer-kit', 'spikes');
    loadKenney3d(l, 'heart', 'platformer-kit', 'heart');
    loadKenney3d(l, 'tree', 'platformer-kit', 'tree');
    loadKenney3d(l, 'rocks', 'platformer-kit', 'rocks');
    const J = 'oga/junkala-sfx/';
    loadAudio(l, 'jump', J + 'movement/jumping-and-landing/sfx-movement-jump12');
    loadAudio(l, 'land', J + 'movement/jumping-and-landing/sfx-movement-jump12-landing');
    loadAudio(l, 'coin', J + 'general-sounds/coins/sfx-coin-single2');
    loadAudio(l, 'heart', J + 'general-sounds/positive-sounds/sfx-sounds-powerup4');
    loadAudio(l, 'crash', J + 'explosions/short/sfx-exp-short-hard2');
    loadAudio(l, 'fall', J + 'movement/falling-sounds/sfx-sounds-falling3');
    loadAudio(l, 'respawn', J + 'movement/portals-and-transitions/sfx-movement-portal1');
    loadAudio(l, 'level', J + 'general-sounds/fanfares/sfx-sounds-fanfare2');
  },
  menuDecor(scene) {
    // the car turning slowly on a floating block: in portrait in the free band between the how-to
    // card and the bottom row (the themed logo and its emblem fill the top), in landscape beside the logo
    const world = new World3D(scene, { background: null, shadows: true, fov: 40 });
    world.addLights({ ambient: 1.8, intensity: 2.2, extent: 4 });
    const stage = new THREE.Group();
    const block = grounded(model('block'));
    // a squat block keeps the stage clear of the best score under it
    block.scale.set(1.9, 0.9, 1.9);
    block.position.y = -0.9;
    const car = grounded(model('car'));
    car.scale.setScalar(0.9);
    stage.add(block, car);
    stage.scale.setScalar(0.5);
    world.scene.add(stage);
    if (isLandscape()) {
      // landscape: the how-to card fills the band over the bottom row, so the car turns in the free
      // sky left of the logo; the camera pans right (position and look point alike) and comes
      // nearer so the car keeps its portrait size on the shorter screen
      stage.scale.setScalar(0.8);
      world.camera.position.set(4.7, 0.2, 13);
      world.camera.lookAt(4.7, -1.4, 0);
    } else {
      // portrait: looking above the car puts it in the lower part of the screen, over the bottom row
      world.camera.position.set(0, 1.6, 16);
      world.camera.lookAt(0, 4.15, 0);
    }
    world.onFrame = (dt) => {
      stage.rotation.y += dt * 0.6;
      stage.position.y = Math.sin(performance.now() / 700) * 0.08;
    };
  },
  // touch screens choose ARROWS | WHEEL | TILT under PLAY (the shared driving-game switch)
  menuOption: steeringOption,
  // glossy road signs, clouds round the screen, a winged car on a floating road behind the logo (theme.ts)
  menuTheme: SKY_THEME,
  scenes: [PlayScene],
  strings: {
    tr: { levelUp: 'HIZ ARTIYOR!', jump: 'ZIPLA', kh_steer: 'Direksiyon', kh_jump: 'Zıpla' },
    en: { levelUp: 'SPEED UP!', jump: 'JUMP', kh_steer: 'Steer', kh_jump: 'Jump' },
  },
});
