// Builds one playable scene from its SceneSpec (data/scenes/<id>.json) and the model cache.
// Story day-flow-scenes/004; GDD world-asset-loading rules 1, 6 (placeholder box when an asset is missing).
// Units: metres, +Y up, origin at the feet, facing -Z; yaw in degrees from the data.

import {
  AnimationAction, AnimationMixer, Box3, BoxGeometry, Color, CylinderGeometry, DirectionalLight, Group, HemisphereLight,
  LoopRepeat, Mesh, MeshBasicMaterial, Object3D, PlaneGeometry, type Material,
} from 'three';
import type { SceneSpec } from '../../game/world/scene-layout';
import { countObjectBudget } from '../world/scene-budget';
import { releaseObject } from '../world/scene-budget';
import { instantiate, type ModelCache } from './models';

const DEG = Math.PI / 180;

/** Scene-builder tuning from data/config.json. */
export interface BuildTuning {
  placeholderColor: string;
  ballScale: number;
  /** Owner pose -> animation clip name (data/owner-reactions.json pose_clips). */
  poseClips: Record<string, string>;
  defaultPose: string;
  /** Opacity of every model material whose name contains "glass" (data/config.json glass_opacity). */
  glassOpacity: number;
}

/** The scene's NPC: position, facing and pose. */
export interface Npc {
  readonly id: string;
  readonly object: Object3D;
  x: number;
  z: number;
  /** World Y of the top of the NPC model (its head), measured once at build time. */
  readonly topY: number;
  /** Turns to face the floor point. */
  faceTowards(x: number, z: number): void;
  /** Plays the clip of a pose name (falls back to idle). */
  setPose(pose: string): void;
}

/** A built scene; add `root` to the three.js scene and call `update` every frame. */
export interface BuiltScene {
  readonly spec: SceneSpec;
  readonly root: Group;
  readonly npc: Npc;
  /** Moves the fetch ball marker; hidden until first called. */
  setBall(x: number | null, z?: number): void;
  /** True when any model was replaced by a placeholder. */
  readonly degraded: boolean;
  readonly counters: { triangles: number; drawCalls: number };
  update(dtS: number): void;
  dispose(): void;
}

/** Multiplies `tint` onto every material under `root` (materials are cloned first, the cache stays untouched). */
export function tintAll(root: Object3D, tint: string): void {
  const c = new Color(tint);
  root.traverse((o) => {
    const mesh = o as Mesh;
    if (!mesh.isMesh) return;
    const mats = (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).map((m: Material) => {
      const n = m.clone();
      (n as Material & { color?: Color }).color?.multiply(c);
      return n;
    });
    mesh.material = Array.isArray(mesh.material) ? mats : mats[0]!;
  });
}

/**
 * Makes every material whose name contains "glass" see-through (cloned, the cache stays untouched):
 * transparent, `opacity`, no depth write so what is behind/inside the glass still draws.
 * Exception to "one material per asset" (decision log 2026-12-11): glass panes are material slot 2.
 * @example
 * applyGlass(counter, 0.35);
 */
export function applyGlass(root: Object3D, opacity: number): void {
  root.traverse((o) => {
    const mesh = o as Mesh;
    if (!mesh.isMesh) return;
    const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    if (!list.some((m) => m.name.toLowerCase().includes('glass'))) return;
    const mats = list.map((m: Material) => {
      if (!m.name.toLowerCase().includes('glass')) return m;
      const n = m.clone();
      n.transparent = true;
      n.opacity = opacity;
      n.depthWrite = false;
      return n;
    });
    mesh.material = Array.isArray(mesh.material) ? mats : mats[0]!;
  });
}

function box(w: number, h: number, d: number, color: string): Mesh {
  const m = new Mesh(new BoxGeometry(w, h, d), new MeshBasicMaterial({ color: new Color(color) }));
  m.position.y = h / 2;
  return m;
}

/**
 * Builds the scene: lights, shell, props, NPC, and (yard) the ball. Never throws for a missing model.
 * @example
 * const built = buildScene(spec, cache, tuning);
 * threeScene.add(built.root);
 */
export function buildScene(spec: SceneSpec, cache: ModelCache, tuning: BuildTuning): BuiltScene {
  const root = new Group();
  root.name = `scene:${spec.id}`;
  let degraded = false;
  const mixers: AnimationMixer[] = [];

  const hemi = new HemisphereLight(new Color(spec.look.light), new Color('#6B5B4B'), 1.6 * spec.look.lightIntensity);
  const sun = new DirectionalLight(new Color(spec.look.light), 1.4 * spec.look.lightIntensity);
  sun.position.set((spec.walkable.minX + spec.walkable.maxX) / 2 + 2, 6, (spec.walkable.minZ + spec.walkable.maxZ) / 2 + 3);
  root.add(hemi, sun);

  const place = (id: string, fallback: () => Object3D, tint: boolean): { object: Object3D; animations: import('three').AnimationClip[] } => {
    const inst = instantiate(cache, id);
    if (!inst) { degraded = true; return { object: fallback(), animations: [] }; }
    if (tint && spec.look.tint !== '#FFFFFF') tintAll(inst.object, spec.look.tint);
    applyGlass(inst.object, tuning.glassOpacity);
    return inst;
  };

  // Shell (or a flat placeholder floor over the walkable area).
  const shell = spec.shell ? place(spec.shell, () => new Group(), true) : null;
  if (shell) root.add(shell.object);
  if (!spec.shell || degraded) {
    const w = spec.walkable;
    const floor = new Mesh(new PlaneGeometry(w.maxX - w.minX, w.maxZ - w.minZ), new MeshBasicMaterial({ color: new Color(tuning.placeholderColor) }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.set((w.minX + w.maxX) / 2, 0, (w.minZ + w.maxZ) / 2);
    root.add(floor);
  }

  // Light ceiling panel under the shell's dark one (data/scenes/<id>.json "ceiling"), facing down.
  if (spec.ceiling) {
    const c = spec.ceiling;
    const panel = new Mesh(new PlaneGeometry(c.maxX - c.minX, c.maxZ - c.minZ), new MeshBasicMaterial({ color: new Color(c.color) }));
    panel.rotation.x = Math.PI / 2;
    panel.position.set((c.minX + c.maxX) / 2, c.y, (c.minZ + c.maxZ) / 2);
    root.add(panel);
  }

  for (const p of spec.props) {
    const { object } = place(p.asset, () => box(0.3, 0.3, 0.3, tuning.placeholderColor), true);
    object.position.set(...p.position);
    object.rotation.y = p.yawDeg * DEG;
    object.scale.multiplyScalar(p.scale);
    root.add(object);
  }

  // NPC.
  const npcModel = place(spec.npc.asset, () => box(0.5, 1.7, 0.4, tuning.placeholderColor), true);
  const npcObj = npcModel.object;
  npcObj.position.set(spec.owner.x, spec.npc.y, spec.owner.z);
  npcObj.rotation.y = spec.owner.yawDeg * DEG;
  root.add(npcObj);
  const npcBox = new Box3().setFromObject(npcObj);
  const topY = Number.isFinite(npcBox.max.y) ? npcBox.max.y : spec.npc.y + 1.7;
  const mixer = npcModel.animations.length > 0 ? new AnimationMixer(npcObj) : null;
  if (mixer) mixers.push(mixer);
  let action: AnimationAction | null = null;
  const play = (clipName: string): void => {
    if (!mixer) return;
    const clip = npcModel.animations.find((c) => c.name === clipName) ?? npcModel.animations.find((c) => c.name === 'idle');
    if (!clip) return;
    const next = mixer.clipAction(clip);
    if (next === action) return;
    next.reset().setLoop(LoopRepeat, Infinity).play();
    if (action) action.crossFadeTo(next, 0.2, false);
    action = next;
  };
  play('idle');
  const npc: Npc = {
    id: spec.npc.id,
    object: npcObj,
    x: spec.owner.x,
    z: spec.owner.z,
    topY,
    faceTowards(x, z) { npcObj.rotation.y = Math.atan2(-(x - npc.x), -(z - npc.z)); },
    setPose(pose) { play(tuning.poseClips[pose] ?? tuning.poseClips[tuning.defaultPose] ?? 'idle'); },
  };

  // Ball marker (yard).
  let ball: Group | null = null;
  if (spec.fetchArea) {
    ball = new Group();
    const model = place('prop-bong', () => box(0.14, 0.14, 0.14, '#E4572E'), false).object;
    model.scale.setScalar(tuning.ballScale);
    const beacon = new Mesh(new CylinderGeometry(0.03, 0.03, 1.4, 6), new MeshBasicMaterial({ color: new Color('#FFD166'), transparent: true, opacity: 0.55 }));
    beacon.position.y = 0.7;
    ball.add(model, beacon);
    ball.visible = false;
    root.add(ball);
  }

  const counters = countObjectBudget(root);
  let t = 0;
  return {
    spec, root, npc, degraded, counters,
    setBall(x, z) {
      if (!ball) return;
      ball.visible = x !== null;
      if (x !== null) ball.position.set(x, 0, z ?? 0);
    },
    update(dtS) {
      t += dtS;
      for (const m of mixers) m.update(dtS);
      npcObj.position.set(npc.x, spec.npc.y, npc.z);
      if (ball?.visible) ball.rotation.y = t * 2;
    },
    dispose() {
      releaseObject(root);
    },
  };
}
