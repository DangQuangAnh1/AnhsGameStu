// Builds one playable scene from its SceneSpec (data/scenes/<id>.json) and the model cache.
// Story day-flow-scenes/004; GDD world-asset-loading rules 1, 6 (placeholder box when an asset is missing).
// Units: metres, +Y up, origin at the feet, facing -Z; yaw in degrees from the data.

import {
  AnimationAction, AnimationMixer, Box3, BoxGeometry, Color, CylinderGeometry, DirectionalLight, Group, HemisphereLight,
  LoopRepeat, Mesh, MeshBasicMaterial, Object3D, PlaneGeometry, type Material,
} from 'three';
import type { SceneSpec } from '../../game/world/scene-layout';
import { createBlobMesh, type BlobSpec } from './blob-shadow';
import { countObjectBudget } from '../world/scene-budget';
import { releaseObject } from '../world/scene-budget';
import { sampleMotion, resolveMotion, motionDuration, isBlocked, type MotionData, type MotionDef, type MotionContext } from '../../game/owner/motion';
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
  /** Fake blob shadows (data/config.json blob_shadow_*). */
  blob: {
    opacity: number;
    color: string;
    /** Radius of the NPC's blob, metres. */
    npcRadiusM: number;
    /** A floor-standing prop gets a blob when its footprint (longer side) is at least this, metres. */
    minFootprintM: number;
    /** Blob radius = half the footprint times this. */
    propRadiusScale: number;
  };
  /** Real shadow map (desktop only, data/config.json shadow_map_desktop); false on Quest. */
  shadowMap: { enabled: boolean; size: number };
  /** Owner motion data (data/owner-reactions.json) and the reduced-motion flag; absent = no motion. */
  motion?: { data: Partial<MotionData>; reduced: boolean };
  /** How many fetch ball markers to build (data/config.json fetch_visible_balls). */
  ballMarkers: number;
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
  /**
   * Starts the scripted motion of a pose (story-004): walk, turn, hop, lean, arms. Returns false when the
   * scene has no motion for it (the caller then just faces the dog).
   */
  react(pose: string, dog: { x: number; z: number }): boolean;
  /** False once a motion sent the NPC out of sight (the fleeing thief). */
  readonly visible: boolean;
}

/** A built scene; add `root` to the three.js scene and call `update` every frame. */
export interface BuiltScene {
  readonly spec: SceneSpec;
  readonly root: Group;
  readonly npc: Npc;
  /** Shows one fetch ball marker at (x, z), or none for null. */
  setBall(x: number | null, z?: number): void;
  /** Shows a marker for each ball (up to the built markers); an empty list hides them all. */
  setBalls(points: readonly { x: number; z: number }[]): void;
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

  const centreX = (spec.walkable.minX + spec.walkable.maxX) / 2;
  const centreZ = (spec.walkable.minZ + spec.walkable.maxZ) / 2;
  const rig = spec.look.lighting;
  let shadowLight: DirectionalLight | null = null;
  if (rig) {
    root.add(new HemisphereLight(new Color(rig.hemiSky), new Color(rig.hemiGround), rig.hemiIntensity));
    for (const l of rig.lights) {
      const light = new DirectionalLight(new Color(l.color), l.intensity);
      light.position.set(centreX + l.offset[0], l.offset[1], centreZ + l.offset[2]);
      light.target.position.set(centreX, 0, centreZ);
      root.add(light, light.target);
      shadowLight ??= light;
    }
  } else {
    // Legacy rig for a scene file without a `lighting` block.
    const hemi = new HemisphereLight(new Color(spec.look.light), new Color('#6B5B4B'), 1.6 * spec.look.lightIntensity);
    const sun = new DirectionalLight(new Color(spec.look.light), 1.4 * spec.look.lightIntensity);
    sun.position.set(centreX + 2, 6, centreZ + 3);
    root.add(hemi, sun);
    shadowLight = sun;
  }
  if (tuning.shadowMap.enabled && shadowLight) {
    // Desktop option, off by default (Quest budget). Covers the walkable area.
    const half = Math.max(spec.walkable.maxX - spec.walkable.minX, spec.walkable.maxZ - spec.walkable.minZ) / 2 + 2;
    shadowLight.castShadow = true;
    shadowLight.shadow.mapSize.set(tuning.shadowMap.size, tuning.shadowMap.size);
    const cam = shadowLight.shadow.camera;
    cam.left = -half; cam.right = half; cam.top = half; cam.bottom = -half; cam.near = 0.5; cam.far = 40;
    cam.updateProjectionMatrix();
    shadowLight.shadow.bias = -0.0005;
  }
  const blobsOn = !tuning.shadowMap.enabled;
  const blobTuning = { opacity: tuning.blob.opacity, color: tuning.blob.color };
  const propBlobs: BlobSpec[] = [];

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
    // A big prop standing on the floor gets a blob (footprint from its bounding box).
    const pb = new Box3().setFromObject(object);
    const sx = pb.max.x - pb.min.x, sz = pb.max.z - pb.min.z;
    if (Number.isFinite(sx) && pb.min.y < 0.25 && Math.max(sx, sz) >= tuning.blob.minFootprintM) {
      propBlobs.push({
        x: (pb.min.x + pb.max.x) / 2, z: (pb.min.z + pb.max.z) / 2,
        rx: (sx / 2) * tuning.blob.propRadiusScale, rz: (sz / 2) * tuning.blob.propRadiusScale,
      });
    }
  }
  if (blobsOn && propBlobs.length > 0) root.add(createBlobMesh(propBlobs, blobTuning));

  // NPC.
  const npcModel = place(spec.npc.asset, () => box(0.5, 1.7, 0.4, tuning.placeholderColor), true);
  const npcObj = npcModel.object;
  npcObj.position.set(spec.owner.x, spec.npc.y, spec.owner.z);
  npcObj.rotation.y = spec.owner.yawDeg * DEG;
  root.add(npcObj);
  const npcBlob = blobsOn
    ? createBlobMesh([{ x: 0, z: 0, rx: tuning.blob.npcRadiusM, rz: tuning.blob.npcRadiusM }], blobTuning)
    : null;
  if (npcBlob) { npcBlob.position.set(spec.owner.x, npcBlob.position.y, spec.owner.z); root.add(npcBlob); }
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
  // Scripted motion (story-004): sampled by time, applied in update().
  npcObj.rotation.order = 'YXZ';
  const md = tuning.motion?.data;
  const motionOn = !!(md && md.motions && md.motion_defaults);
  const blockers = spec.npc.behindCounter ? [] : spec.colliders;
  let run: { def: MotionDef; t: number; dur: number; ctx: MotionContext; amp: number } | null = null;
  let rest = { tilt: 0, arm: 0, visible: true };
  let swayT = 0;
  const armMeshes: Object3D[] = [];
  npcObj.traverse((o) => { if (o !== npcObj && /arm|hand|tay/i.test(o.name)) armMeshes.push(o); });
  const npc: Npc = {
    visible: true,
    react(pose, dog) {
      if (!motionOn) return false;
      const def = resolveMotion(md as MotionData, spec.id, pose);
      if (!def) return false;
      const dflt = md!.motion_defaults!;
      const ctx: MotionContext = {
        home: { x: npc.x, z: npc.z, yaw: npcObj.rotation.y }, dog,
        anchors: md!.motion_anchors?.[spec.id] ?? {}, turnS: dflt.turn_s,
      };
      run = { def, t: 0, dur: motionDuration(def), ctx, amp: tuning.motion!.reduced ? dflt.reduced_amplitude_scale : 1 };
      return true;
    },
    id: spec.npc.id,
    object: npcObj,
    x: spec.owner.x,
    z: spec.owner.z,
    topY,
    faceTowards(x, z) { npcObj.rotation.y = Math.atan2(-(x - npc.x), -(z - npc.z)); },
    setPose(pose) { play(tuning.poseClips[pose] ?? tuning.poseClips[tuning.defaultPose] ?? 'idle'); },
  };

  // Ball markers (yard): one per ball lying in the yard (data/config.json fetch_visible_balls).
  const balls: Group[] = [];
  if (spec.fetchArea) {
    for (let i = 0; i < Math.max(1, tuning.ballMarkers); i++) {
      const marker = new Group();
      const model = place('prop-bong', () => box(0.14, 0.14, 0.14, '#E4572E'), false).object;
      model.scale.setScalar(tuning.ballScale);
      const beacon = new Mesh(new CylinderGeometry(0.03, 0.03, 1.4, 6), new MeshBasicMaterial({ color: new Color('#FFD166'), transparent: true, opacity: 0.55 }));
      beacon.position.y = 0.7;
      marker.add(model, beacon);
      marker.visible = false;
      root.add(marker);
      balls.push(marker);
    }
  }

  if (tuning.shadowMap.enabled) {
    root.traverse((o) => { const m = o as Mesh; if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  }

  const counters = countObjectBudget(root);
  let t = 0;
  return {
    spec, root, npc, degraded, counters,
    setBall(x, z) { this.setBalls(x === null ? [] : [{ x, z: z ?? 0 }]); },
    setBalls(points) {
      balls.forEach((m, i) => {
        const p = points[i];
        m.visible = p !== undefined;
        if (p) m.position.set(p.x, 0, p.z);
      });
    },
    update(dtS) {
      t += dtS;
      for (const m of mixers) m.update(dtS);
      let bob = 0;
      if (run) {
        run.t += dtS;
        const sm = sampleMotion(run.def, run.t, run.ctx, run.amp);
        // Never walk into furniture: a blocked step keeps the last free spot (unless it started blocked).
        const r = tuning.blob.npcRadiusM;
        if (!isBlocked(sm.x, sm.z, r, blockers) || isBlocked(npc.x, npc.z, r, blockers)) { npc.x = sm.x; npc.z = sm.z; }
        npcObj.rotation.y = sm.yaw;
        bob = sm.bob;
        rest = { tilt: sm.tilt, arm: sm.armRaise, visible: sm.visible };
        if (run.t >= run.dur) run = null;
      }
      (npc as { visible: boolean }).visible = rest.visible;
      swayT += dtS;
      const sway = tuning.motion?.data.motion_defaults;
      npcObj.rotation.x = -rest.tilt;
      npcObj.rotation.z = sway ? rest.arm * sway.arm_sway_rad * Math.sin(swayT * sway.arm_sway_hz * 2 * Math.PI) : 0;
      for (const a of armMeshes) a.rotation.x = -rest.arm * Math.PI * 0.75;
      npcObj.visible = rest.visible;
      npcObj.position.set(npc.x, spec.npc.y + bob, npc.z);
      for (const m of balls) if (m.visible) m.rotation.y = t * 2;
      if (npcBlob) { npcBlob.position.set(npc.x, npcBlob.position.y, npc.z); npcBlob.visible = rest.visible; }
    },
    dispose() {
      releaseObject(root);
    },
  };
}
