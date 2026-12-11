// THROWAWAY debug view for run-and-observe of stories 001-002 (activated by ?view=dog).
// Walks with the story 002 movement/collision against the reference boxes; the Boss
// speedMultiplier is a config stand-in. WebXR belongs to story 004.

import * as THREE from 'three';
import config from '../../../data/config.json';
import { eyeY, resolveCameraHeight } from '../../game/input/camera-height';
import { movementTuningFromConfig, stepDog, type Obstacle } from '../../game/dog/movement';
import { KeyboardMouse } from '../input/keyboard-mouse';

const FLOOR_SIZE = 12;
const PITCH_LIMIT = Math.PI / 2 - 0.05;
const REFERENCE_BOXES: Array<{ x: number; z: number; w: number; h: number; d: number; color: string }> = [
  { x: 0, z: -3, w: 0.6, h: 0.6, d: 0.6, color: '#e4572e' },
  { x: 2, z: -4, w: 0.4, h: 1.0, d: 0.4, color: '#17bebb' },
  { x: -2, z: -2, w: 1.0, h: 0.3, d: 0.5, color: '#ffc914' },
  { x: 1, z: 2, w: 0.5, h: 0.5, d: 0.5, color: '#76b041' },
];

const OBSTACLES: Obstacle[] = REFERENCE_BOXES.map((b) => ({
  minX: b.x - b.w / 2,
  maxX: b.x + b.w / 2,
  minZ: b.z - b.d / 2,
  maxZ: b.z + b.d / 2,
}));
const BOUNDS = { minX: -FLOOR_SIZE / 2, maxX: FLOOR_SIZE / 2, minZ: -FLOOR_SIZE / 2, maxZ: FLOOR_SIZE / 2 };
const tuning = movementTuningFromConfig(config);

/**
 * Builds the debug scene on the page canvas and starts its render loop.
 * Camera sits at the configured eye height; mouse looks (click the canvas to lock
 * the pointer), WASD walks at a placeholder speed.
 *
 * @example
 * startDogView(document.querySelector<HTMLCanvasElement>('#game')!);
 */
export function startDogView(canvas: HTMLCanvasElement): void {
  const height = resolveCameraHeight(config.camera_height);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(devicePixelRatio || 1);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#8fb8de');
  scene.add(new THREE.HemisphereLight('#ffffff', '#445566', 1.5));
  const sun = new THREE.DirectionalLight('#ffffff', 2);
  sun.position.set(3, 6, 2);
  scene.add(sun);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(FLOOR_SIZE, FLOOR_SIZE),
    new THREE.MeshStandardMaterial({ color: '#b08968' }),
  );
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);
  for (const b of REFERENCE_BOXES) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h, b.d), new THREE.MeshStandardMaterial({ color: b.color }));
    m.position.set(b.x, b.h / 2, b.z);
    scene.add(m);
  }

  const camera = new THREE.PerspectiveCamera(70, 1, 0.05, 100);
  camera.rotation.order = 'YXZ';
  camera.position.set(0, eyeY(0, height), 0);

  const input = new KeyboardMouse(window, {
    mouseSensitivity: config.mouse_sensitivity.value,
    isLookActive: () => document.pointerLockElement === canvas,
  });
  canvas.addEventListener('click', () => { void canvas.requestPointerLock?.(); });

  const fit = (): void => {
    renderer.setSize(innerWidth, innerHeight);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  };
  addEventListener('resize', fit);
  fit();

  let yaw = 0, pitch = 0;
  const timer = new THREE.Timer();
  timer.connect(document);
  renderer.setAnimationLoop((now: number) => {
    timer.update(now);
    const dt = Math.min(timer.getDelta(), 0.1);
    const f = input.poll(dt);
    yaw += f.turn.yaw;
    pitch = Math.max(-PITCH_LIMIT, Math.min(PITCH_LIMIT, pitch + f.turn.pitch));
    const next = stepDog(
      { x: camera.position.x, z: camera.position.z },
      { stick: f.move, yaw, speedMultiplier: config.view_boss_speed_multiplier.value },
      tuning,
      OBSTACLES,
      dt,
      BOUNDS,
    );
    camera.position.x = next.x;
    camera.position.z = next.z;
    camera.position.y = eyeY(0, height); // fixed eye height, never bobs
    camera.rotation.set(pitch, yaw, 0);
    renderer.render(scene, camera);
  });
}
