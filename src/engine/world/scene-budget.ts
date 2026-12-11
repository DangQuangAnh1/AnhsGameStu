// Scene budget counters and release on leaving a scene (ADR-0008, TR-world-001/003).
// three.js side: counts triangles/draw calls, estimates memory, disposes resources.
// Limit checks are in src/game/world/scene-budget.ts. Numbers measured here say
// nothing about 72 fps: that needs a Quest (not measured).
import type { BufferGeometry, Material, Mesh, Object3D, Texture } from 'three';
import type { SceneCounters } from '../../game/world/scene-budget';

/** The slice of `WebGLRenderer.info` we read (fakeable in tests). */
export interface RendererInfoLike {
  render: { calls: number; triangles: number };
  memory: { geometries: number; textures: number };
}

/** What `releaseObject` freed. */
export interface ReleaseStats {
  geometries: number;
  materials: number;
  textures: number;
}

function isMesh(o: Object3D): o is Mesh {
  return (o as Mesh).isMesh === true;
}

function materialsOf(mesh: Mesh): Material[] {
  return Array.isArray(mesh.material) ? mesh.material : [mesh.material];
}

function trianglesOf(g: BufferGeometry): number {
  const count = g.index ? g.index.count : (g.getAttribute('position')?.count ?? 0);
  return Math.floor(count / 3);
}

/**
 * Static count of a scene graph: sceneTriangles = sum of mesh triangles, and
 * sceneDrawCalls = one per (mesh, material) pair (GDD Formulas). Works without a renderer.
 * @example
 * const { triangles, drawCalls } = countObjectBudget(sceneRoot);
 */
export function countObjectBudget(root: Object3D): SceneCounters {
  let triangles = 0;
  let drawCalls = 0;
  root.traverse(o => {
    if (!isMesh(o) || !o.visible) return;
    triangles += trianglesOf(o.geometry);
    drawCalls += materialsOf(o).length;
  });
  return { triangles, drawCalls };
}

/**
 * Counters of the last rendered frame from `renderer.info.render`
 * (the in-game counter, shown with ?perf=1). Read after render(); the
 * values reset each frame unless `renderer.info.autoReset` is off.
 */
export function readRendererCounters(info: RendererInfoLike): SceneCounters {
  return { triangles: info.render.triangles, drawCalls: info.render.calls };
}

/** Resource count (geometries + textures) the renderer holds: the unit for the release check. */
export function residentResourceCount(info: RendererInfoLike): number {
  return info.memory.geometries + info.memory.textures;
}

function texturesOf(material: Material): Texture[] {
  const out: Texture[] = [];
  for (const value of Object.values(material)) {
    if (value && (value as Texture).isTexture === true) out.push(value as Texture);
  }
  return out;
}

/**
 * Estimated texture + mesh bytes of an object (unique geometries/textures counted once).
 * Textures are assumed RGBA8 with no mipmaps (art bible: nearest, no mipmap).
 */
export function estimateObjectBytes(root: Object3D): number {
  const geos = new Set<BufferGeometry>();
  const texs = new Set<Texture>();
  root.traverse(o => {
    if (!isMesh(o)) return;
    geos.add(o.geometry);
    for (const m of materialsOf(o)) for (const t of texturesOf(m)) texs.add(t);
  });
  let bytes = 0;
  for (const g of geos) {
    for (const name of Object.keys(g.attributes)) bytes += g.attributes[name].array.byteLength;
    if (g.index) bytes += g.index.array.byteLength;
  }
  for (const t of texs) {
    const img = t.image as { width?: number; height?: number } | undefined;
    bytes += (img?.width ?? 0) * (img?.height ?? 0) * 4;
  }
  return bytes;
}

/**
 * Disposes every geometry, material and texture under `root` (each once) and
 * detaches `root` from its parent. Use as `disposeObject` of SceneAssetDeps.
 * @example
 * const stats = releaseObject(kitchenRoot); // { geometries, materials, textures }
 */
export function releaseObject(root: Object3D): ReleaseStats {
  const geos = new Set<BufferGeometry>();
  const mats = new Set<Material>();
  const texs = new Set<Texture>();
  root.traverse(o => {
    if (!isMesh(o)) return;
    geos.add(o.geometry);
    for (const m of materialsOf(o)) {
      mats.add(m);
      for (const t of texturesOf(m)) texs.add(t);
    }
  });
  for (const t of texs) t.dispose();
  for (const m of mats) m.dispose();
  for (const g of geos) g.dispose();
  root.removeFromParent();
  return { geometries: geos.size, materials: mats.size, textures: texs.size };
}
