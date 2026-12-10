// The page: a low-poly Vietnamese kitchen seen from a dog's eyes, drawn in WebXR with the
// Immersive Web SDK (@iwsdk/core). The rules are in game/rules.ts; what the checks drive is in
// hook.ts. Words are drawn on canvas textures in the 3D scene, so they show in a headset too.
//
// ?xr=emulate installs a Meta Quest 3 emulator (iwer) before the world starts and enters VR,
// so a desktop browser, Playwright and page-shot.sh see the headset's view with no headset.

import {
  World, Color, Mesh, Group, BoxGeometry, CylinderGeometry, PlaneGeometry, IcosahedronGeometry,
  MeshStandardMaterial, MeshBasicMaterial, HemisphereLight, DirectionalLight, CanvasTexture, SRGBColorSpace,
  Euler, Quaternion, Box3, Vector3, NearestFilter, AnimationMixer, AssetManager, AssetType,
  type AnimationClip, type Material, type Object3D,
} from '@iwsdk/core';
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import config from '../data/config.json';
import { IDLE, STEP, makeRng, nearDoor, newState, update, type Input, type Room, type Scenario, type State, type Tuning } from './game/rules';
import { audioContext, clock, install, manual, params, seedFrom } from './hook';

// ---- Values: data/config.json holds every tuning value and every line of text ------------
const tuning: Tuning = {
  reactSeconds: config.reactSeconds.value, walkSpeed: config.walkSpeed.value,
  turnSpeed: config.turnSpeed.value, talkRadius: config.talkRadius.value,
  jumpSpeed: config.jumpSpeed.value, gravity: config.gravity.value,
};
const PITCH_MAX = 1.05; // radians: how far the dog looks up or down in the browser
const MOUSE = 0.0025; // radians per pixel of mouse movement
const SNAP = Math.PI / 6; // a VR snap turn
const scenario: Scenario = config.scenario;
const EYE = config.dogEyeHeight.value; // metres: the dog's eyes, in the browser and in VR

// ---- Emulator: before the world, so IWSDK finds the emulated navigator.xr -----------------
if (params.get('xr') === 'emulate') {
  const { XRDevice, metaQuest3 } = await import('iwer');
  // forceInstall: desktop Chromium has a native navigator.xr with no headset behind it
  new XRDevice(metaQuest3).installRuntime({ forceInstall: true });
}

// ---- Models: every .glb in assets/models, bundled by Vite, loaded by IWSDK before the start --
const MODEL_URLS = import.meta.glob('../assets/models/*.glb', { query: '?url', import: 'default', eager: true }) as Record<string, string>;
const modelName = (path: string): string => path.split('/').pop()!.replace(/\.glb$/, '');
const assets = Object.fromEntries(Object.entries(MODEL_URLS).map(([path, url]) =>
  [modelName(path), { url, type: AssetType.GLTF, priority: 'critical' as const }]));

// ---- World: IWSDK makes its own canvas; it takes the scaffold's id, so checks find #game --
document.querySelector('#game')?.remove();
const world = await World.create(document.body, {
  assets,
  xr: { offer: 'none' }, // entered on a gesture: V, the button, or the trigger
  render: { fov: 70, far: 80, camera: { position: [0, EYE, 0], lookAt: [0, 0.6, -2] } }, // a wide, low view: a dog's
});
const { renderer, scene: view } = world;
renderer.domElement.id = 'game';
document.querySelector('#loading')?.remove(); // index.html shows it until the world is up
view.background = new Color('#9fd3f0'); // the sky, seen from the yard
view.add(new HemisphereLight('#fff6e8', '#7a6a55', 1.7));
const sun = new DirectionalLight('#fff1d6', 1.6);
sun.position.set(6, 8, 3);
view.add(sun);
const gltf = (name: string): GLTF => {
  const g = AssetManager.getGLTF(name);
  if (!g) throw new Error(`model not loaded: ${name} (is assets/models/${name}.glb there?)`);
  return g;
};

// ---- Boxes for what no model covers: walls, floor, the yard -------------------------------
const mat = (c: string): MeshStandardMaterial => new MeshStandardMaterial({ color: c, flatShading: true });
function box(w: number, h: number, d: number, c: string | Material, x: number, y: number, z: number, parent: Object3D = view): Mesh {
  const m = new Mesh(new BoxGeometry(w, h, d), typeof c === 'string' ? mat(c) : c);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
/** A tiled floor on one plane: a canvas checker, one texel per tile. */
function tiles(w: number, d: number, a: string, b: string, x: number, z: number): void {
  const c = document.createElement('canvas'); c.width = w; c.height = d;
  const g = c.getContext('2d')!;
  for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i, j, 1, 1); }
  const tex = new CanvasTexture(c); tex.magFilter = NearestFilter; tex.colorSpace = SRGBColorSpace;
  const floor = new Mesh(new PlaneGeometry(w, d), new MeshStandardMaterial({ map: tex }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(x, 0, z);
  view.add(floor);
}
// The house: x -5..5, z -6..2. The door is in the right wall at z -1.6..-0.4.
const H = 2.8, WALL = '#cfe6d6', WALL2 = '#b9dcc6';
tiles(10, 8, '#e2d2b0', '#b9563f', 0, -2);
box(10, 0.1, 0.1, '#8b5a3c', 0, 0.05, -5.95); // skirting
box(10.2, H, 0.1, WALL, 0, H / 2, -6.0);       // back wall
box(10.2, H, 0.1, WALL, 0, H / 2, 2.0);        // front wall
box(0.1, H, 8, WALL2, -5.0, H / 2, -2);        // left wall
box(0.1, H, 4.4, WALL2, 5.0, H / 2, -3.8);     // right wall, behind the door
box(0.1, H, 2.4, WALL2, 5.0, H / 2, 0.8);      // right wall, before the door
box(0.1, H - 2.15, 1.2, WALL2, 5.0, 2.15 + (H - 2.15) / 2, -1.0); // above the door
box(10.4, 0.15, 8.4, '#f1e8da', 0, H + 0.075, -2); // the roof, and the ceiling under it
// The yard: x 5..12, grass, a fence, two trees, a doghouse.
box(7.2, 0.02, 8, '#7fb85a', 8.5, -0.01, -2);
for (let x = 5.3; x <= 12; x += 0.6) for (const z of [-6, 2]) box(0.08, 0.9, 0.08, '#f3ead8', x, 0.45, z);
for (let z = -6; z <= 2; z += 0.6) box(0.08, 0.9, 0.08, '#f3ead8', 12, 0.45, z);
for (const y of [0.35, 0.75]) { box(7, 0.06, 0.04, '#f3ead8', 8.5, y, -6); box(7, 0.06, 0.04, '#f3ead8', 8.5, y, 2); box(0.04, 0.06, 8, '#f3ead8', 12, y, -2); }
function tree(x: number, z: number): void {
  box(0.25, 1.4, 0.25, '#7a5236', x, 0.7, z);
  const leaves = new Mesh(new IcosahedronGeometry(0.9, 0), mat('#4f9a46'));
  leaves.position.set(x, 2.0, z); view.add(leaves);
}
tree(8, 0.8); tree(11, -1.5);
box(1.0, 0.8, 1.0, '#c0603f', 10.55, 0.4, -4.55); // doghouse
box(0.4, 0.5, 0.05, '#3a2a20', 10.55, 0.25, -4.03);
const roof = box(1.2, 0.08, 0.75, '#6b3a2a', 10.55, 1.0, -4.8); roof.rotation.x = 0.6;
const roof2 = box(1.2, 0.08, 0.75, '#6b3a2a', 10.55, 1.0, -4.3); roof2.rotation.x = -0.6;

// ---- Furniture: models from data/config.json; a solid one's footprint becomes an obstacle -----
const room: Room = { ...config.room, obstacles: [...config.room.obstacles] };
type Item = { model: string; x: number; z: number; y?: number; h?: number; w?: number; rot?: number; solid?: boolean };
const DEG = Math.PI / 180, bb = new Box3(), size = new Vector3(), mid = new Vector3();
/** Scales an object to height h (or width w), turns it, stands it on y at (x, z). */
function fit(o: Object3D, it: Item): void {
  o.rotation.y = (it.rot ?? 0) * DEG;
  bb.setFromObject(o).getSize(size);
  o.scale.multiplyScalar(it.h ? it.h / size.y : (it.w ?? 1) / Math.max(size.x, size.z));
  o.updateMatrixWorld(true);
  bb.setFromObject(o).getCenter(mid);
  o.position.x += it.x - mid.x; o.position.z += it.z - mid.z; o.position.y += (it.y ?? 0) - bb.min.y;
  o.updateMatrixWorld(true);
}
for (const it of config.layout.items as Item[]) {
  const o = gltf(it.model).scene.clone(true);
  view.add(o); fit(o, it);
  if (it.solid === false) continue;
  bb.setFromObject(o);
  room.obstacles.push({ minX: bb.min.x + 0.02, maxX: bb.max.x - 0.02, minZ: bb.min.z + 0.02, maxZ: bb.max.z - 0.02 });
}

// ---- The door: a model on a hinge at z -1.6, swinging out into the yard ---------------------
const hinge = new Group();
hinge.position.set(5.0, 0, -1.6);
view.add(hinge);
{
  const leaf = gltf(config.layout.door.model).scene.clone(true);
  hinge.add(leaf);
  const measure = (): Box3 => { hinge.updateMatrixWorld(true); return bb.setFromObject(leaf).getSize(size) && bb; };
  measure();
  if (size.z < size.x) leaf.rotation.y = Math.PI / 2; // the leaf spans z, along the wall
  measure();
  leaf.scale.multiplyScalar(config.layout.door.h / size.y);
  measure();
  const across = 1.2 / size.z; // stretched along z to fill the 1.2 m opening
  if (leaf.rotation.y) leaf.scale.x *= across; else leaf.scale.z *= across;
  const box = measure(); // world space, with the hinge where it stands
  leaf.position.set(hinge.position.x - (box.min.x + box.max.x) / 2, -box.min.y, hinge.position.z - box.min.z);
}
let doorAngle = 0; // eased toward 0 (shut) or 90 degrees (open), per drawn frame

// ---- The owner: an animated character who faces the dog and reacts to the choice -----------
const ownerG = gltf(config.layout.owner.model);
const owner = ownerG.scene;
view.add(owner);
fit(owner, { model: '', x: room.owner.x, z: room.owner.z, h: config.layout.owner.h });
owner.traverse(o => { // the pack's characters are black-skinned on purpose; this owner is not
  const m = (o as Mesh).material as MeshStandardMaterial | undefined;
  if (m && m.name === 'Skin') { (o as Mesh).material = m.clone(); ((o as Mesh).material as MeshStandardMaterial).color.set(config.layout.owner.skin); }
});
const mixer = new AnimationMixer(owner);
const clip = (g: GLTF, name: string): AnimationClip => g.animations.find(a => a.name === name) ?? g.animations[0];
let acting = '';
function act(name: string): void { // cross-fades to a looping animation, once per change
  if (name === acting) return;
  const next = mixer.clipAction(clip(ownerG, name));
  const prev = acting ? mixer.clipAction(clip(ownerG, acting)) : null;
  next.reset().play();
  if (prev) next.crossFadeFrom(prev, 0.3, false);
  acting = name;
}
act('Idle');

// ---- A husky in the yard, resting --------------------------------------------------------
const yd = config.layout.yardDog;
const huskyG = gltf(yd.model);
view.add(huskyG.scene);
fit(huskyG.scene, { model: '', x: yd.x, z: yd.z, h: yd.h, rot: yd.rot });
const huskyMixer = new AnimationMixer(huskyG.scene);
huskyMixer.clipAction(clip(huskyG, yd.animation)).play();

// ---- The bowl, beside the owner, and how full it is -------------------------------------------
const bowl = new Mesh(new CylinderGeometry(0.14, 0.1, 0.07, 10), mat('#c43d3d'));
bowl.position.set(-0.35, 0.035, -3.55);
view.add(bowl);
const food = new Mesh(new CylinderGeometry(0.12, 0.12, 0.04, 10), mat('#a8743c'));
food.position.set(-0.35, 0.05, -3.55);
view.add(food);

// ---- The dog's own paws, at the bottom of the view -----------------------------------------
for (const x of [-0.09, 0.09]) {
  const paw = new Mesh(new BoxGeometry(0.05, 0.035, 0.11), mat('#d9a066'));
  paw.position.set(x * 1.1, -0.19, -0.42);
  world.camera.add(paw);
}

// ---- Words: canvas textures on planes, so they show in a headset ---------------------------
type Panel = { mesh: Mesh; draw(paint: (c: CanvasRenderingContext2D, w: number, h: number) => void): void };
const ui = new Group(); // the words: placed in front of the dog when the owner starts talking
view.add(ui);
function panel(w: number, h: number, px = 512): Panel {
  const canvas = document.createElement('canvas');
  canvas.width = px; canvas.height = Math.round(px * h / w);
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  // depthTest off and drawn last: a wall or the counter never hides the words
  const mesh = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false }));
  mesh.renderOrder = 10;
  ui.add(mesh);
  const c = canvas.getContext('2d')!;
  return {
    mesh,
    draw(paint) { c.clearRect(0, 0, canvas.width, canvas.height); paint(c, canvas.width, canvas.height); tex.needsUpdate = true; },
  };
}
function card(c: CanvasRenderingContext2D, w: number, h: number, fill: string, edge: string): void {
  c.fillStyle = fill; c.strokeStyle = edge; c.lineWidth = 10;
  c.beginPath(); c.roundRect(6, 6, w - 12, h - 12, 28); c.fill(); c.stroke();
}
function wrap(c: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, lineH: number): void {
  let line = '';
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (c.measureText(next).width > maxW && line) { c.fillText(line, x, y); y += lineH; line = word; } else line = next;
  }
  c.fillText(line, x, y);
}
const FONT = '"Segoe UI", Roboto, "Noto Sans", sans-serif';
const top = panel(1.0, 0.55, 1024); // the question, the owner's line, or the ending
top.mesh.position.set(-0.6, 0.9, -1.15);
top.mesh.rotation.y = 0.4; // turned toward the dog
const doorSign = panel(0.8, 0.22); // over the door, on whichever side the dog is
view.add(doorSign.mesh);
const choiceCards = scenario.choices.map((_, i) => {
  const p = panel(0.26, 0.18);
  p.mesh.position.set((i - 1.5) * 0.28, 0.42, -0.62);
  p.mesh.rotation.x = -0.12;
  return p;
});

const hint = document.createElement('div'); // the browser's controls, while walking; a headset never shows it
hint.style.cssText = 'position:fixed;left:12px;bottom:12px;color:#3a2a20;background:#fffaf0cc;padding:6px 10px;border-radius:8px;font:15px sans-serif';
const WALK_HINT = 'W A S D / ↑ ↓: đi · Space: nhảy · Q E: xoay · R F: ngẩng/cúi · bấm vào màn hình rồi di chuột để nhìn · lại gần chủ để nói chuyện · cửa ra sân ở tường bên phải';
hint.textContent = WALK_HINT;
document.body.appendChild(hint);
const vr = document.createElement('button'); // shown only where a VR session can start
vr.textContent = 'Enter VR';
vr.style.cssText = 'position:fixed;right:12px;bottom:12px;font:16px sans-serif;padding:8px 14px;display:none';
vr.onclick = () => enterVR();
document.body.appendChild(vr);
let canVR = false;
void navigator.xr?.isSessionSupported('immersive-vr').then(ok => { canVR = ok; });
function enterVR(): void { startAudio(); if (!world.session) world.launchXR(); }

// ---- Input: keys by position; a controller drives the same keys ----------------------------
const down = new Set<string>(), hit = new Set<string>();
const pressed = (code: string): boolean => hit.has(code); // true for one step after the key goes down
addEventListener('keydown', e => {
  startAudio();
  if (!e.repeat) { down.add(e.code); hit.add(e.code); }
  if (e.code === 'KeyV') enterVR();
  if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
});
addEventListener('keyup', e => down.delete(e.code));
let lookAcc = 0; // radians of mouse look and snap turns, spent by the next step
renderer.domElement.addEventListener('click', () => { // a framed page may refuse pointer lock: Q E and R F still turn
  if (!world.session) Promise.resolve(renderer.domElement.requestPointerLock?.()).catch(() => {});
});
let userPitch = 0; // the browser's look up and down; the rules never need it
addEventListener('mousemove', e => {
  if (document.pointerLockElement !== renderer.domElement) return;
  lookAcc -= e.movementX * MOUSE;
  userPitch = Math.max(-PITCH_MAX, Math.min(PITCH_MAX, userPitch - e.movementY * MOUSE));
});
addEventListener('pointerup', () => startAudio());
addEventListener('blur', () => down.clear());
let stickWas = 0, walk = { forward: 0, strafe: 0 };
/** Left stick walks; right stick snap-turns while walking and picks while asked; trigger or A = Enter. */
function readControllers(): void {
  const { left, right } = world.input.xr.gamepads;
  const ls = left?.getAxesValues('xr-standard-thumbstick') ?? { x: 0, y: 0 };
  const dead = (v: number): number => (Math.abs(v) < 0.2 ? 0 : v);
  walk = { forward: -dead(ls.y), strafe: dead(ls.x) };
  for (const pad of [left, right]) if (pad?.getButtonDown('xr-standard-trigger') || pad?.getButtonDown('a-button')) hit.add('Enter');
  if (right?.getButtonDown('b-button') || left?.getButtonDown('y-button')) hit.add('XRJump');
  const x = right?.getAxesValues('xr-standard-thumbstick')?.x ?? 0;
  const now = Math.abs(x) < 0.5 ? 0 : Math.sign(x);
  if (now && now !== stickWas) {
    if (state.phase === 'roam') lookAcc -= now * SNAP;
    else hit.add(now > 0 ? 'ArrowRight' : 'ArrowLeft');
  }
  stickWas = now;
}
const held = (...codes: string[]): number => (codes.some(c => down.has(c)) ? 1 : 0);
const camQ = new Quaternion(), camE = new Euler(0, 0, 0, 'YXZ');
/** In VR, how far the head is turned from the body; walking follows the head. */
function headYaw(): number {
  if (!world.session) return 0;
  world.camera.getWorldQuaternion(camQ);
  camE.setFromQuaternion(camQ, 'YXZ');
  return camE.y - state.heading;
}
function input(): Input {
  const digit = ['Digit1', 'Digit2', 'Digit3', 'Digit4'].findIndex(pressed);
  const i: Input = {
    ...IDLE,
    forward: Math.max(-1, Math.min(1, held('KeyW', 'ArrowUp') - held('KeyS', 'ArrowDown') + walk.forward)),
    strafe: Math.max(-1, Math.min(1, held('KeyD') - held('KeyA') + walk.strafe)),
    turn: held('KeyE', 'ArrowRight') - held('KeyQ', 'ArrowLeft'),
    look: lookAcc,
    headYaw: headYaw(),
    move: (pressed('ArrowRight') ? 1 : 0) - (pressed('ArrowLeft') ? 1 : 0),
    confirm: pressed('Enter') || (state.phase !== 'roam' && pressed('Space')),
    direct: digit,
    jump: pressed('Space') || pressed('XRJump'),
  };
  lookAcc = 0;
  userPitch = Math.max(-PITCH_MAX, Math.min(PITCH_MAX, userPitch + (held('KeyR') - held('KeyF')) * 1.5 * STEP));
  return i;
}

// ---- Sound: started on the first gesture, mute on M -----------------------------------
let audio: { ac: AudioContext; out: GainNode } | null = null, muted = false;
function startAudio(): void {
  if (!audio) {
    const ac = audioContext();
    const out = ac.createGain(); out.gain.value = muted ? 0 : config.volume.value;
    out.connect(ac.destination); audio = { ac, out };
  }
  if (audio.ac.state === 'suspended') void audio.ac.resume();
}
function setMuted(m: boolean): void { muted = m; if (audio) audio.out.gain.value = m ? 0 : config.volume.value; }
function tone(freq: number, dur: number, type: OscillatorType = 'square', vol = 0.2): void {
  if (!audio || muted) return;
  const t = audio.ac.currentTime, o = audio.ac.createOscillator(), g = audio.ac.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(audio.out); o.start(t); o.stop(t + dur);
}

// ---- The game: one scene; the rules' phase decides what is drawn ---------------------------
let state: State = newState(), rng = makeRng(seedFrom(config.seed)), drawnKey = '', bowlFull = 10;
function reset(): void {
  rng = makeRng(seedFrom(config.seed)); // every gameplay random call reads rng(), never Math.random
  state = newState();
}
function step(): void {
  if (pressed('KeyM')) setMuted(!muted);
  const before = state.phase, cursor = state.cursor;
  update(state, input(), scenario, room, tuning, STEP);
  if (state.phase === 'ask' && before !== 'ask') { ui.position.set(state.x, 0, state.z); ui.rotation.y = state.heading; }
  if (state.phase === 'end' && before !== 'end') bowlFull = scenario.choices[state.pick].fullness;
  if (state.cursor !== cursor && state.phase === 'ask') tone(520, 0.05);
  if (state.phase !== before) tone(state.phase === 'react' ? 660 : state.phase === 'end' ? 880 : 440, 0.15, 'triangle');
  hit.clear();
}
function drawWords(): void {
  const atDoor = state.phase === 'roam' && nearDoor(state, room);
  const key = `${state.phase}|${state.cursor}|${state.pick}|${atDoor}|${state.doorOpen}`;
  if (key === drawnKey) return; // canvases redraw only on change
  drawnKey = key;
  top.mesh.visible = state.phase !== 'roam';
  hint.style.display = state.phase === 'roam' ? 'block' : 'none';
  const doorWord = state.doorOpen ? 'đóng cửa' : 'mở cửa';
  hint.textContent = atDoor ? `Enter: ${doorWord}` : WALK_HINT;
  doorSign.mesh.visible = atDoor;
  if (atDoor) doorSign.draw((c, w, h) => {
    card(c, w, h, '#fffaf0', '#8b5a3c');
    c.fillStyle = '#3a2a20'; c.textAlign = 'center'; c.font = `bold 36px ${FONT}`;
    c.fillText(`Enter / trigger: ${doorWord}`, w / 2, h / 2 + 15);
  });
  if (state.phase === 'roam') { choiceCards.forEach(p => { p.mesh.visible = false; }); return; }
  const pick = scenario.choices[state.pick];
  top.draw((c, w, h) => {
    card(c, w, h, '#fffaf0', '#8b5a3c');
    c.fillStyle = '#3a2a20'; c.textAlign = 'center';
    if (state.phase === 'ask') {
      c.font = `bold 60px ${FONT}`; wrap(c, scenario.question, w / 2, 170, w - 120, 76);
      c.font = `30px ${FONT}`; c.fillStyle = '#7a6a55';
      c.fillText('← → hoặc cần analog để chọn', w / 2, h - 90);
      c.fillText('Enter / trigger để xác nhận', w / 2, h - 45);
    } else if (state.phase === 'react') {
      c.font = `bold 60px ${FONT}`; wrap(c, pick.react, w / 2, 230, w - 120, 76);
    } else {
      c.font = `bold 40px ${FONT}`; c.fillStyle = '#b9563f'; c.fillText('KẾT CỤC', w / 2, 90);
      c.font = `bold 62px ${FONT}`; c.fillStyle = '#3a2a20'; wrap(c, pick.ending, w / 2, 175, w - 100, 72);
      c.font = `40px ${FONT}`; wrap(c, pick.text, w / 2, 290, w - 140, 54);
      c.font = `30px ${FONT}`; c.fillStyle = '#7a6a55'; c.fillText('Enter / trigger: đi tiếp', w / 2, h - 45);
    }
  });
  choiceCards.forEach((p, i) => {
    p.mesh.visible = state.phase === 'ask';
    p.draw((c, w, h) => {
      const on = i === state.cursor;
      card(c, w, h, on ? '#ffd166' : '#fffaf0', on ? '#e0703a' : '#8b5a3c');
      c.fillStyle = '#3a2a20'; c.textAlign = 'center';
      c.font = `bold 40px ${FONT}`; c.fillText(String(i + 1), w / 2, 60);
      c.font = `bold 38px ${FONT}`; wrap(c, scenario.choices[i].label, w / 2, 130, w - 50, 46);
    });
  });
}
const toward = (x: number, z: number): number => Math.atan2(x - owner.position.x, z - owner.position.z);
let ownerYaw = 0;
function pose(): void { // the owner, the door and the bowl follow the game; time is the game's own
  const talking = state.phase !== 'roam';
  act(state.phase === 'react' ? config.layout.reactions[state.pick] : state.phase === 'end' ? config.layout.endings[state.pick] : 'Idle');
  const want = talking ? toward(state.x, state.z) : 0; // faces the dog while they talk, the room otherwise
  ownerYaw += Math.atan2(Math.sin(want - ownerYaw), Math.cos(want - ownerYaw)) * 0.12;
  owner.rotation.y = ownerYaw;
  doorAngle += ((state.doorOpen ? 90 : 0) - doorAngle) * 0.12;
  const inside = state.x < room.door!.x;
  doorSign.mesh.position.set(room.door!.x + (inside ? -0.35 : 0.35), 0.75, room.door!.z); // at a dog's eye level
  doorSign.mesh.rotation.y = inside ? -Math.PI / 2 : Math.PI / 2;
  hinge.rotation.y = doorAngle * DEG;
  const full = bowlFull;
  food.visible = full > 0;
  food.scale.y = Math.max(0.01, Math.min(full, 120) / 50);
  food.position.y = 0.03 + 0.02 * food.scale.y;
  const button = canVR && !world.session ? 'block' : 'none'; // hidden in VR, back after it
  if (vr.style.display !== button) vr.style.display = button;
}
const basePitch = world.camera.rotation.x; // the browser camera's own tilt, from render.camera.lookAt
let pitch = 0;
/** In the browser the dog looks up at the owner while they talk; in VR the head does it. */
function lookUp(): void {
  if (world.session) return;
  const want = state.phase === 'roam' ? 0 : 0.22;
  pitch += (want - pitch) * 0.15; // eased, per drawn frame
  world.camera.rotation.x = basePitch + pitch + userPitch;
}
function draw(): void { drawWords(); pose(); lookUp(); }

// ---- Loop: replaces IWSDK's own loop, so the game steps at a fixed rate --------------------
// Each frame runs IWSDK's systems once (input, poses), then the game's fixed steps, then draws.
let worldTime = 0;
function frame(dt: number): void {
  worldTime += dt;
  // The dog's place moves the XR origin. In VR the headset gives the person's real height:
  // the origin goes down so the eyes sit at a dog's.
  world.player.position.set(state.x, (world.session ? EYE - 1.6 : 0) + state.y, state.z);
  world.player.rotation.y = state.heading;
  world.update(dt, worldTime);
  mixer.update(dt); huskyMixer.update(dt);
  const xrFrame = renderer.xr.getFrame?.();
  if (xrFrame) world.runXRFrameCallbacks(xrFrame, dt, worldTime);
}
let last = clock.now(), acc = 0;
function tick(): void {
  const now = clock.now();
  const dt = Math.min(now - last, 0.25); // a stall never fast-forwards the game
  last = now;
  frame(dt);
  readControllers();
  acc += dt;
  while (acc >= STEP) { step(); acc -= STEP; }
  draw();
  renderer.render(view, world.camera);
}
// A headless browser runs timers but almost no animation frames; a timer ticks when no frame
// has come for 100 ms on a visible page. In VR the headset drives the frames.
function fallback(): void { if (!world.session && document.visibilityState === 'visible' && clock.now() - last > 0.1) tick(); }

install({
  get scene() { return state.phase; },
  get state() { return state; },
  press(code) { hit.add(code); },
  hold(code, on) { if (on) down.add(code); else down.delete(code); },
  step(n = 1, redraw = true) {
    for (let i = 0; i < n; i++) { frame(STEP); step(); }
    if (redraw) { draw(); renderer.render(view, world.camera); }
  },
});

reset();
void rng;
const asked = params.get('pick'); // ?pick=1..4 starts on that choice's reaction, for captures
if (asked) { // walk the dog up to the owner, then pick
  state.x = room.owner.x; state.z = room.owner.z + tuning.talkRadius - 0.1;
  update(state, IDLE, scenario, room, tuning, STEP);
  update(state, { ...IDLE, direct: Number(asked) - 1 }, scenario, room, tuning, STEP);
  ui.position.set(state.x, 0, state.z); ui.rotation.y = state.heading;
}
if (params.get('scene') === 'end' && state.pick >= 0) { state.phase = 'end'; state.inPhase = 0; bowlFull = scenario.choices[state.pick].fullness; }
frame(0); // the dog's place, before the first picture
renderer.setAnimationLoop(null); // IWSDK's loop off: ours below, or none with ?manual=1
if (manual) { draw(); renderer.render(view, world.camera); } // ?manual=1: only window.game.step() moves the game
else { renderer.setAnimationLoop(tick); setInterval(fallback, 50); }
if (params.get('xr') === 'emulate') world.launchXR(); // the emulator needs no gesture
