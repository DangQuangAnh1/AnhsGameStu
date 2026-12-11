// Fake contact shadows: soft dark discs on the floor under characters and big props.
// ADR-0008 / Quest budget: no shadow map on Quest (data/config.json shadow_map_desktop = 0), so a
// scene gets two draw calls for all blobs (one merged mesh of props, one for the moving NPC).
// Fade is baked into an RGBA vertex-colour attribute (centre = opacity, rim = 0): no texture.
// three 0.186.1: itemSize-4 `color` attribute + vertexColors gives per-vertex alpha with
// `transparent: true` (checked by running, see production/qa/evidence/graphics-review/review.md;
// not covered by docs/engine-reference/web/threejs.md).

import { BufferGeometry, Color, Float32BufferAttribute, Mesh, MeshBasicMaterial } from 'three';

/** One shadow disc: centre on the floor and the two radii, metres. */
export interface BlobSpec {
  x: number;
  z: number;
  rx: number;
  rz: number;
}

/** Visual tuning of the blobs (data/config.json blob_shadow_*). */
export interface BlobTuning {
  /** Alpha at the centre of a disc, 0..1. */
  opacity: number;
  /** Colour of the shadow (hex). */
  color: string;
}

const SEGMENTS = 14;
/** Rings from the centre outward: radius fraction and the alpha fraction at that ring. */
const RINGS: readonly { r: number; a: number }[] = [{ r: 0.5, a: 0.75 }, { r: 1, a: 0 }];

/** Merged geometry of many discs at floor height 0 (world x/z), about 42 triangles each. */
export function buildBlobGeometry(blobs: readonly BlobSpec[], tuning: BlobTuning): BufferGeometry {
  const c = new Color(tuning.color);
  const pos: number[] = [];
  const col: number[] = [];
  const idx: number[] = [];
  for (const b of blobs) {
    const base = pos.length / 3;
    pos.push(b.x, 0, b.z);
    col.push(c.r, c.g, c.b, tuning.opacity);
    for (const ring of RINGS) {
      for (let i = 0; i < SEGMENTS; i++) {
        const t = (i / SEGMENTS) * Math.PI * 2;
        pos.push(b.x + Math.cos(t) * b.rx * ring.r, 0, b.z + Math.sin(t) * b.rz * ring.r);
        col.push(c.r, c.g, c.b, tuning.opacity * ring.a);
      }
    }
    const at = (ring: number, i: number): number => base + 1 + ring * SEGMENTS + (i % SEGMENTS);
    for (let i = 0; i < SEGMENTS; i++) {
      idx.push(base, at(0, i + 1), at(0, i)); // winding: faces +Y
      idx.push(at(0, i), at(0, i + 1), at(1, i), at(0, i + 1), at(1, i + 1), at(1, i));
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new Float32BufferAttribute(col, 4));
  g.setIndex(idx);
  return g;
}

/**
 * A mesh of discs lying `lift` metres above the floor (avoids z-fighting). Draws after opaque
 * geometry, never writes depth. Dispose with `releaseObject` like any scene mesh.
 * @example
 * const npcBlob = createBlobMesh([{ x: 0, z: 0, rx: 0.35, rz: 0.35 }], { opacity: 0.45, color: '#1E140A' });
 */
export function createBlobMesh(blobs: readonly BlobSpec[], tuning: BlobTuning, lift = 0.012): Mesh {
  const mat = new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false });
  const mesh = new Mesh(buildBlobGeometry(blobs, tuning), mat);
  mesh.position.y = lift;
  mesh.renderOrder = 1;
  mesh.name = 'blob-shadow';
  mesh.frustumCulled = false;
  return mesh;
}
