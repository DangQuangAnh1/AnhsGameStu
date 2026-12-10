// The page: screen, input, sound, scenes and the loop, drawn in WebXR with the Immersive Web
// SDK (IWSDK, @iwsdk/core). The rules are in game/rules.ts; what the checks drive is in
// hook.ts. IWSDK draws the field as a floor in front of the player, in the browser and in a
// headset; the words sit in a plain HTML layer over the canvas, which a headset does not show.
//
// ?xr=emulate installs a Meta Quest 3 emulator (iwer) before the world starts and enters VR,
// so a desktop browser, Playwright and page-shot.sh see the headset's view with no headset.

import { World, Color, Mesh, PlaneGeometry, BoxGeometry, MeshStandardMaterial, HemisphereLight, DirectionalLight, Group } from '@iwsdk/core';
import config from '../data/config.json';
import { FIELD, STEP, makeRng, newState, update, type State, type Tuning } from './game/rules';
import { audioContext, clock, install, manual, params, seedFrom } from './hook';

// ---- Values: data/config.json holds every tuning value ----------------------------------
const tuning: Tuning = { speed: config.speed.value };
const W = FIELD.w, H = FIELD.h, S = FIELD.size;
const M = 0.01; // metres per field pixel: the 320 x 180 field is a 3.2 m x 1.8 m floor
const FONT = 'sans-serif';
const TITLE = document.title.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); // shown as HTML below
const CONTROLS = ['Arrows or thumbstick: move', 'P or B: pause', 'M: mute', 'V: enter VR'];

// ---- Emulator: before the world, so IWSDK finds the emulated navigator.xr -----------------
if (params.get('xr') === 'emulate') {
  const { XRDevice, metaQuest3 } = await import('iwer');
  // forceInstall: desktop Chromium has a native navigator.xr with no headset behind it
  new XRDevice(metaQuest3).installRuntime({ forceInstall: true });
}

// ---- Screen: IWSDK makes its own canvas; it takes the scaffold's id, so checks find #game --
document.querySelector('#game')?.remove();
const world = await World.create(document.body, {
  xr: { offer: 'none' }, // entered on a gesture: V, the button, or the trigger
  render: { camera: { position: [0, 1.6, 0], lookAt: [0, 0, -2.6] } },
});
const { renderer, scene: view } = world;
renderer.domElement.id = 'game';
view.background = new Color('#000');
view.add(new HemisphereLight('#ffffff', '#223344', 1.2));
const sun = new DirectionalLight('#ffffff', 2);
sun.position.set(-1, 3, 0);
view.add(sun);
const field = new Group(); // field pixels in, metres out; the field's x and y are x and z
field.scale.setScalar(M);
field.position.set(-W / 2 * M, 0, -1.7 - H * M);
view.add(field);
const floor = new Mesh(new PlaneGeometry(W, H), new MeshStandardMaterial({ color: '#1b2233' }));
floor.rotation.x = -Math.PI / 2;
floor.position.set(W / 2, 0, H / 2);
field.add(floor);
const player = new Mesh(new BoxGeometry(S, S, S), new MeshStandardMaterial({ color: '#44ccff' }));
field.add(player);

const words = document.createElement('div');
words.style.cssText = `position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;
  justify-content:center;gap:0.4em;color:#fff;font:20px ${FONT};pointer-events:none;text-align:center`;
document.body.appendChild(words);
let shown = '';
function say(html: string): void { if (html !== shown) { words.innerHTML = html; shown = html; } } // only on change

const vr = document.createElement('button'); // shown only where a VR session can start
vr.textContent = 'Enter VR';
vr.style.cssText = `position:fixed;right:12px;bottom:12px;font:16px ${FONT};padding:8px 14px;display:none`;
vr.onclick = () => enterVR();
document.body.appendChild(vr);
let canVR = false;
void navigator.xr?.isSessionSupported('immersive-vr').then(ok => { canVR = ok; });
function enterVR(): void { startAudio(); if (!world.session) world.launchXR(); }

// ---- Input: keys by position (event.code), OS key repeat ignored; controllers mapped -------
const down = new Set<string>(), hit = new Set<string>();
const pressed = (code: string): boolean => hit.has(code); // true for one step after the key goes down
addEventListener('keydown', e => {
  startAudio();
  if (!e.repeat) { down.add(e.code); hit.add(e.code); }
  if (e.code === 'KeyV') enterVR();
  if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
});
addEventListener('keyup', e => down.delete(e.code));
addEventListener('pointerup', () => startAudio()); // a touch's pointerdown does not count as a gesture
addEventListener('blur', () => down.clear());
/** A controller drives the same keys: thumbstick = arrows, trigger or A = Enter, B = P. */
function readControllers(): { dx: number; dy: number } {
  const pad = world.input.xr.gamepads.right ?? world.input.xr.gamepads.left;
  if (!pad) return { dx: 0, dy: 0 };
  if (pad.getButtonDown('xr-standard-trigger') || pad.getButtonDown('a-button')) hit.add('Enter');
  if (pad.getButtonDown('b-button')) hit.add('KeyP');
  const a = pad.getAxesValues('xr-standard-thumbstick') ?? { x: 0, y: 0 };
  const dead = (v: number): number => (Math.abs(v) < 0.3 ? 0 : Math.sign(v));
  return { dx: dead(a.x), dy: dead(a.y) };
}

// ---- Sound: started on the first gesture, scheduled on the audio clock, mute on M --------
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
function tone(freq: number, dur: number, type: OscillatorType = 'square', vol = 0.3): void {
  if (!audio || muted) return;
  const t = audio.ac.currentTime, o = audio.ac.createOscillator(), g = audio.ac.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(audio.out); o.start(t); o.stop(t + dur);
}

// ---- Scenes ---------------------------------------------------------------------------
type Scene = { update(dt: number): void; draw(): void };
let scene = '', state: State = newState(), rng = makeRng(seedFrom(config.seed)), stick = { dx: 0, dy: 0 };
function reset(): void {
  rng = makeRng(seedFrom(config.seed)); // every gameplay random call reads rng(), never Math.random
  state = newState();
}
function render(): void {
  player.position.set(state.x + S / 2, S / 2, state.y + S / 2);
  player.visible = scene !== 'title';
  const button = canVR && !world.session ? 'block' : 'none'; // hidden in VR, back after it
  if (vr.style.display !== button) vr.style.display = button;
}
const scenes: Record<string, Scene> = {
  title: {
    update() { if (pressed('Enter') || pressed('Space')) { reset(); tone(440, 0.1); scene = 'play'; } },
    draw() {
      say(`<div style="font-size:40px">${TITLE}</div>${CONTROLS.map(c => `<div>${c}</div>`).join('')}<div>Enter or trigger to start</div>`);
      render();
    },
  },
  play: {
    update(dt) {
      if (pressed('KeyP') || pressed('Escape')) { scene = 'pause'; return; }
      const dx = Math.max(-1, Math.min(1, (down.has('ArrowRight') ? 1 : 0) - (down.has('ArrowLeft') ? 1 : 0) + stick.dx));
      const dy = Math.max(-1, Math.min(1, (down.has('ArrowDown') ? 1 : 0) - (down.has('ArrowUp') ? 1 : 0) + stick.dy));
      update(state, { dx, dy }, tuning, dt);
    },
    draw() {
      say(`<div style="position:fixed;left:12px;top:8px">${state.score}</div>`);
      render();
    },
  },
  pause: {
    update() { if (pressed('KeyP') || pressed('Escape')) scene = 'play'; },
    draw() { say('<div style="font-size:30px">Paused</div>'); render(); },
  },
};

// ---- Loop: this replaces IWSDK's own loop, so the game steps at a fixed rate --------------
// Each frame runs IWSDK's systems once (input, locomotion, grab), then the game's fixed steps,
// then draws. world.update must run every frame for controller and head poses to update.
let worldTime = 0;
function frame(dt: number): void {
  worldTime += dt;
  world.update(dt, worldTime);
  const xrFrame = renderer.xr.getFrame?.();
  if (xrFrame) world.runXRFrameCallbacks(xrFrame, dt, worldTime);
}
function step(): void {
  if (pressed('KeyM')) setMuted(!muted);
  scenes[scene].update(STEP);
  hit.clear();
}
let last = clock.now(), acc = 0;
function tick(): void {
  const now = clock.now();
  const dt = Math.min(now - last, 0.25); // a stall never fast-forwards the game
  last = now;
  frame(dt);
  stick = readControllers();
  acc += dt;
  while (acc >= STEP) { step(); acc -= STEP; }
  scenes[scene].draw();
  renderer.render(view, world.camera);
}
// A headless browser on a time budget runs timers but almost no animation frames, so a
// screenshot after its wait would show the first frame. A timer ticks when no frame has come
// for 100 ms on a visible page; a hidden tab stays paused. In VR the headset drives the frames.
function fallback(): void { if (!world.session && document.visibilityState === 'visible' && clock.now() - last > 0.1) tick(); }

install({
  get scene() { return scene; },
  get state() { return state; },
  press(code) { hit.add(code); },
  hold(code, on) { if (on) down.add(code); else down.delete(code); },
  step(n = 1, draw = true) {
    for (let i = 0; i < n; i++) { frame(STEP); step(); }
    if (draw) { scenes[scene].draw(); renderer.render(view, world.camera); }
  },
});

reset();
const asked = params.get('scene');
scene = asked && asked in scenes ? asked : 'title';
renderer.setAnimationLoop(null); // IWSDK's loop off: ours below, or none with ?manual=1
if (manual) { scenes[scene].draw(); renderer.render(view, world.camera); } // ?manual=1: only window.game.step() moves the game
else { renderer.setAnimationLoop(tick); setInterval(fallback, 50); }
if (params.get('xr') === 'emulate') world.launchXR(); // the emulator needs no gesture: a capture sees the headset's view
