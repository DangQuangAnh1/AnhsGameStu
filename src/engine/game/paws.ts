// The dog's two front paws in the first-person view (figma moodboard: both paws poke in from the
// bottom edge of the screen). Low-poly, smooth-shaded, fur shade by region (vertex colours), one shared material tinted per Boss; attached to the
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
  /** Self-light so the Boss colour reads in dim rooms (data/config.json paw_emissive). */
  emissive: number;
}

/** Reads {@link PawTuning} from data/config.json values via `num(key)`. */
export function pawTuningFrom(num: (key: string) => number, reducedMotion: boolean): PawTuning {
  return {
    spreadM: num('paw_spread_m'), offsetYM: num('paw_offset_y_m'), offsetZM: num('paw_offset_z_m'),
    tiltDeg: num('paw_tilt_deg'), scale: num('paw_scale'),
    bobAmplitudeM: num('paw_bob_amplitude_m'), bobStepsPerM: num('paw_bob_steps_per_m'), reducedMotion, emissive: num('paw_emissive'),
  };
}

/** Fur shade of a vertex by region: multiplies the Boss colour (all <= 1, so the colour stays the Boss's). */
function furShade(region: 'leg-top' | 'leg-bottom' | 'back' | 'toe' | 'claw' | 'valley', x: number, y: number, z: number): number {
  const base = { 'leg-top': 0.9, 'leg-bottom': 1.0, back: 0.97, toe: 1.0, claw: 0.72, valley: 0.7 }[region];
  // Deterministic speckle (no Math.random: same paw every run), about +-5 %.
  const n = Math.sin(x * 311.7 + y * 183.3 + z * 97.1) * 43758.5453;
  return Math.min(1, base * (0.95 + 0.1 * (n - Math.floor(n))));
}

/** Writes a per-vertex `color` attribute (fur shade by region) onto `g`. */
function paintFur(g: THREE.BufferGeometry, region: (y: number, z: number) => Parameters<typeof furShade>[0]): THREE.BufferGeometry {
  const pos = g.getAttribute('position');
  const colors = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const v = furShade(region(pos.getY(i), pos.getZ(i)), pos.getX(i), pos.getY(i), pos.getZ(i));
    colors[i * 3] = v; colors[i * 3 + 1] = v; colors[i * 3 + 2] = v;
  }
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return g;
}

/**
 * One paw as a single smooth-shaded geometry, pointing along -Z: a tapered 8-sided forearm, a
 * flattened paw back, four toes with small claws and a toe pad under each. Fur colour varies by
 * region through vertex colours (multiplied onto the one material). About 330 triangles (limit 400).
 */
export function buildPawGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const leg = new THREE.CylinderGeometry(0.032, 0.041, 0.15, 8, 1);
  leg.rotateX(Math.PI / 2 + 0.45); // +Y (top) -> back toward the camera and down, out of the bottom edge
  leg.translate(0, -0.025, 0.035);
  parts.push(paintFur(leg, (_y, z) => (z > 0.08 ? 'leg-top' : 'leg-bottom')));
  const back = new THREE.SphereGeometry(0.056, 10, 6);
  back.scale(1.05, 0.58, 1.15);
  back.translate(0, -0.004, -0.066);
  parts.push(paintFur(back, () => 'back'));
  const toeX = [-0.04, -0.0135, 0.0135, 0.04];
  for (const x of toeX) {
    const reach = -0.118 + Math.abs(x) * 0.7; // outer toes sit a little further back (a fan)
    const toe = new THREE.SphereGeometry(0.0235, 8, 5);
    toe.scale(0.95, 0.85, 1.3);
    toe.translate(x, -0.007, reach);
    parts.push(paintFur(toe, (y, z) => (y < -0.017 || z < reach - 0.03 ? 'valley' : 'toe')));
    const claw = new THREE.ConeGeometry(0.0075, 0.022, 5);
    claw.rotateX(-Math.PI / 2); // tip toward -Z
    claw.translate(x, -0.014, reach - 0.036);
    parts.push(paintFur(claw, () => 'claw'));
    const pad = new THREE.SphereGeometry(0.0125, 6, 4); // toe pad on the underside
    pad.scale(1, 0.45, 1.1);
    pad.translate(x, -0.021, reach + 0.006);
    parts.push(paintFur(pad, () => 'valley'));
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
    this.material = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: tuning.emissive, flatShading: false, vertexColors: true, fog: false, roughness: 0.95, metalness: 0 });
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
