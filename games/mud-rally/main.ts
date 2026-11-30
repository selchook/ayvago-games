import { launch, loadAudio, steeringOption, touchScreen, isLandscape, type GameMeta } from '@core';
import { World3D, THREE, loadKenney3d, loadMiniCharacter } from '@core/three';
import meta from './game.json';
import { PlayScene } from './PlayScene';
import { STRINGS } from './strings';
import { Truck, TRUCK_MODELS } from './truck';
import { noise2 } from './terrain';
import { SPECTATORS } from './scenery';
import { MUD_THEME } from './theme';

/** A dirt mound with flat-shaded facets, for the menu stage. */
function mound(radius: number, seed: number): THREE.Mesh {
  const geo = new THREE.CylinderGeometry(radius * 0.72, radius, radius * 0.42, 18, 3);
  const pos = geo.getAttribute('position') as THREE.BufferAttribute;
  const cols: number[] = [];
  const dirt = new THREE.Color(0xb27a4b), dark = new THREE.Color(0x8a5a35), c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const n = noise2(x * 1.3 + 10, z * 1.3, seed);
    if (y > -radius * 0.2) pos.setY(i, y + (n - 0.5) * 0.18);
    c.copy(dirt).lerp(dark, y > radius * 0.2 ? n * 0.4 : 0.7).toArray(cols, i * 3);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
  m.userData.ownMaterial = true;
  m.receiveShadow = true;
  m.castShadow = true;
  return m;
}

/** Portrait menu: the trucks' height, either side of PLAY. */
const PORTRAIT_Y = 0.75;

launch({
  meta: meta as GameMeta,
  background: '#24324a',
  physics: 'none',
  preload(scene) {
    const l = scene.load;
    for (const name of Object.values(TRUCK_MODELS)) loadKenney3d(l, name, 'toy-car-kit', name);
    for (const [key, name] of [['barrier', 'barrierWall'], ['fence', 'fenceStraight'], ['stand', 'grandStandCovered'], ['light', 'lightPostLarge']]) {
      loadKenney3d(l, key, 'racing-kit', name);
    }
    // the newer, textured Racing Kit: start arch, barrel rows, tents and flags
    for (const [key, name] of [['arch', 'overhead-arch-striped'], ['barrels', 'barrels'], ['tentBig', 'tent-roof-large'],
      ['tentWide', 'tent-open-wide'], ['flagG', 'flag-green-tall'], ['flagY', 'flag-yellow-tall']]) {
      loadKenney3d(l, key, 'racing-kit-ea', name);
    }
    for (const name of SPECTATORS) loadMiniCharacter(l, name);
    for (const [key, name] of [['treeA', 'tree_default'], ['treeB', 'tree_oak'], ['treeC', 'tree_pineRoundA'], ['rock', 'stone_largeA'],
      ['cactus', 'cactus_tall'], ['bush', 'plant_bushDetailed'], ['grass', 'grass_large']]) {
      loadKenney3d(l, key, 'nature-kit', name);
    }
    loadKenney3d(l, 'coin', 'platformer-kit', 'coinGold');
    loadKenney3d(l, 'barrel', 'platformer-kit', 'barrel');
    const J = 'oga/junkala-sfx/';
    loadAudio(l, 'engine', J + 'movement/vehicles/sfx-vehicle-carloop1');
    loadAudio(l, 'beep', J + 'general-sounds/simple-bleeps/sfx-sounds-blip2');
    loadAudio(l, 'go', J + 'general-sounds/positive-sounds/sfx-sounds-powerup2');
    loadAudio(l, 'nitro', J + 'movement/portals-and-transitions/sfx-movement-portal3');
    loadAudio(l, 'bump', J + 'general-sounds/impacts/sfx-sounds-impact3');
    loadAudio(l, 'wall', J + 'general-sounds/simple-damage-sounds/sfx-damage-hit3');
    loadAudio(l, 'jump', J + 'movement/jumping-and-landing/sfx-movement-jump9');
    loadAudio(l, 'land', J + 'movement/jumping-and-landing/sfx-movement-jump12-landing');
    loadAudio(l, 'splash', J + 'explosions/shortest/sfx-exp-shortest-soft2');
    loadAudio(l, 'cash', J + 'general-sounds/coins/sfx-coin-double2');
    loadAudio(l, 'nitroPick', J + 'general-sounds/positive-sounds/sfx-sounds-powerup4');
    loadAudio(l, 'lap', J + 'general-sounds/weird-sounds/sfx-sound-bling');
    loadAudio(l, 'finish', J + 'general-sounds/fanfares/sfx-sounds-fanfare1');
    loadAudio(l, 'lose', J + 'general-sounds/negative-sounds/sfx-sounds-negative1');
    loadAudio(l, 'buy', J + 'general-sounds/coins/sfx-coin-cluster3');
    loadAudio(l, 'nope', J + 'general-sounds/negative-sounds/sfx-sounds-error2');
    loadAudio(l, 'move', J + 'general-sounds/menu-sounds/sfx-menu-move2');
    loadAudio(l, 'skid', J + 'movement/vehicles/sfx-vehicle-breaks');
  },
  menuDecor(scene) {
    // two trucks turning slowly on dirt mounds, either side of the menu (landscape) or, smaller,
    // either side of PLAY (portrait, where the logo fills the width)
    const land = isLandscape();
    const world = new World3D(scene, { background: null, shadows: true, fov: 36 });
    world.addLights({ ambient: 1.7, intensity: 2.3, extent: 16, dir: [-0.4, 1, 0.6] });
    const stages: THREE.Group[] = [];
    const trucks: Truck[] = [];
    const looks: [number, number][] = [[0x2f7dff, 0], [0xe8402f, 1]];
    looks.forEach(([color, i]) => {
      const stage = new THREE.Group();
      const hill = mound(3.2, 4 + i);
      hill.position.y = -0.67;
      const truck = new Truck(i ? 'pickup' : 'monster', color, false);
      truck.root.position.y = 0.03;
      truck.root.scale.setScalar(1.15);
      trucks.push(truck);
      truck.root.rotation.y = i ? 0.6 : -0.6;
      stage.add(hill, truck.root);
      // the switches beside PLAY push the trucks wide (wider still on touch screens, where the
      // steering switch joins the difficulty switch)
      const x = land ? (touchScreen(scene) ? 12.9 : 11.8) : 3.65;
      if (!land) stage.scale.setScalar(0.3);
      stage.position.set(i ? x : -x, land ? -0.5 : PORTRAIT_Y, 0);
      world.scene.add(stage);
      stages.push(stage);
    });
    world.camera.position.set(0, 5.5, 26);
    world.camera.lookAt(0, 0.6, 0);
    world.onFrame = (dt) => {
      stages[0].rotation.y += dt * 0.5;
      stages[1].rotation.y -= dt * 0.5;
      const t = performance.now() / 700;
      const y0 = land ? -0.5 : PORTRAIT_Y;
      stages[0].position.y = y0 + Math.sin(t) * 0.07;
      stages[1].position.y = y0 + Math.sin(t + 1.5) * 0.07;
      trucks.forEach((tr, i) => tr.idle(performance.now() / 1000 + i * 2.1));
    };
  },
  difficulty: true,
  menuOption: steeringOption,
  // muddy steel plates, a tyre tread and chequered flags round the screen, a monster truck behind the logo (theme.ts)
  menuTheme: MUD_THEME,
  // desktop key help (pause strip, the menu's how-to, the first-time keys at the start)
  keyHelp: [
    { keys: ['A D', 'Left Right'], label: 'kh_steer' },
    { keys: ['W', 'Up'], label: 'kh_gas' },
    { keys: ['S', 'Down'], label: 'kh_brake' },
    { keys: ['Space', 'Z', 'Enter'], label: 'kh_nitro' },
    { keys: ['C'], label: 'kh_camera' },
    { keys: ['Esc'], label: 'kh_pause' },
  ],
  scenes: [PlayScene],
  strings: STRINGS,
});
