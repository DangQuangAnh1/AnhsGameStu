// The dog's two front paws in the first-person view (figma moodboard: both paws poke in from the
// bottom edge of the screen). Low-poly, faceted, one shared material tinted per Boss; attached to the
// camera so they always stay in view. Placement and walk bob come from data/config.json (paw_*).
// three 0.186.1: mergeGeometries lives in three/addons/utils/BufferGeometryUtils.js (checked in
// node_modules; not covered by docs/engine-reference/web/threejs.md — UNVERIFIED there).

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/** Placement and bob of the paws (data/config.json `paw_*`). */
export interface PawTuning {
  /** Half the gap between the paws, metres (x in camera space). */
  spreadM: number;
  /** Height below the eye, metres (negative). */
  offsetYM: number;
  /** Distance in front of the eye, metres (negative = forward). */
  offsetZM: number;
  /** Forward-down tilt, degrees. */
  tiltDeg: number;
  /** Uniform scale. */
  scale: number;
  /** Walk bob height, metres. */
  bobAmplitudeM: number;
  /** Bob cycles per metre walked. */
  bobStepsPerM: number;
  /** True: no bob (prefers-reduced-motion). */
  reducedMotion: boolean;
}

/** Reads {@link PawTuning} from data/config.json values via `num(key)`. */
export function pawTuningFrom(num: (key: string) => number, reducedMotion: boolean): PawTuning {
  return {
    spreadM: num('paw_spread_m'), offsetYM: num('paw_offset_y_m'), offsetZM: num('paw_offset_z_m'),
    tiltDeg: num('paw_tilt_deg'), scale: num('paw_scale'),
    bobAmplitudeM: num('paw_bob_amplitude_m'), bobStepsPerM: num('paw_bob_steps_per_m'), reducedMotion,
  };
}

/**
 * One paw as a single geometry, pointing along -Z: a 6-sided forearm, a flattened 7x5 pad and four
 * toe beans. About 170 triangles.
 */
export function buildPawGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const leg = new THREE.CylinderGeometry(0.034, 0.04, 0.14, 6, 1);
  leg.rotateX(Math.PI / 2 + 0.45); // +Y (top) -> back toward the camera and down, out of the bottom edge
  leg.translate(0, -0.025, 0.035);
  parts.push(leg);
  const pad = new THREE.SphereGeometry(0.05, 7, 5);
  pad.scale(1.05, 0.55, 1.1);
  pad.translate(0, -0.004, -0.07);
  parts.push(pad);
  for (const x of [-0.033, -0.011, 0.011, 0.033]) {
    const toe = new THREE.SphereGeometry(0.017, 5, 3);
    toe.scale(1, 0.75, 1.1);
    toe.translate(x, -0.006, -0.112 + Math.abs(x) * 0.35);
    parts.push(toe);
  }
  const merged = mergeGeometries(parts, false);
  parts.forEach((g) => g.dispose());
  if (!merged) throw new Error('paws: geometry merge failed');
  return merged;
}

/** The two first-person paws. Add {@link FirstPersonPaws.root} to the camera. */
export class FirstPersonPaws {
  /** Parent of both paws; attach to the camera. */
  readonly root = new THREE.Group();
  private readonly material: THREE.MeshStandardMaterial;
  private readonly geometry: THREE.BufferGeometry;
  private readonly paws: THREE.Mesh[] = [];
  private phase = 0;
  private walking = 0; // 0..1, eases toward 1 while moving so the bob fades in and out

  constructor(private readonly tuning: PawTuning, color: string) {
    this.geometry = buildPawGeometry();
    // A little self-light keeps the Boss colour readable in dim rooms (night living room).
    this.material = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.28, flatShading: true, roughness: 0.95, metalness: 0 });
    for (const side of [-1, 1]) {
      const m = new THREE.Mesh(this.geometry, this.material);
      m.position.set(side * tuning.spreadM, tuning.offsetYM, tuning.offsetZM);
      m.rotation.set(-(tuning.tiltDeg * Math.PI) / 180, side * -0.08, 0, 'YXZ');
      m.scale.setScalar(tuning.scale);
      m.frustumCulled = false; // camera-space viewmodel: always on screen
      this.paws.push(m);
      this.root.add(m);
    }
    this.root.name = 'first-person-paws';
  }

  /** Sets the paw colour (the Boss `pawColor`). */
  setColor(color: string): void { this.material.color.set(color); this.material.emissive.set(color); }

  /** Shows or hides both paws (hidden on title / Boss select / ending). */
  setVisible(on: boolean): void { this.root.visible = on; }

  /**
   * Advances the walk bob by the distance walked this step. `movedM` is metres moved, `dtS` the
   * step length; frame-rate independent because the phase follows distance, not frames.
   */
  update(movedM: number, dtS: number): void {
    const t = this.tuning;
    const target = movedM > 1e-5 ? 1 : 0;
    this.walking += (target - this.walking) * Math.min(1, dtS * 8);
    this.phase += movedM * t.bobStepsPerM * Math.PI * 2;
    const amp = t.reducedMotion ? 0 : t.bobAmplitudeM * this.walking;
    this.paws.forEach((m, i) => {
      const s = Math.sin(this.phase + i * Math.PI);
      m.position.y = t.offsetYM + amp * Math.max(0, s);
      m.position.z = t.offsetZM - amp * 0.8 * s;
    });
  }

  /** Releases the geometry and material. */
  dispose(): void { this.geometry.dispose(); this.material.dispose(); }
}
