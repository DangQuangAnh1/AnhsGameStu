// Model catalog and cache for the playable loop (story day-flow-scenes/004; ADR-0003, ADR-0005).
// The .glb files are imported by the bundler (so the single-file build inlines them); a missing or
// broken file yields null and the scene builder draws a placeholder box instead (no console error).
// three 0.186.1: GLTFLoader and SkeletonUtils come from three/addons (docs/engine-reference/web/threejs.md).

import { AnimationClip, LinearMipmapLinearFilter, NearestFilter, Object3D, type Material, type Mesh, type Texture } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';

const files = import.meta.glob('../../../assets/models/*.glb', { query: '?url', import: 'default', eager: true }) as Record<string, string>;

/** Asset id ("env-bep") -> URL. Built from the files the bundler found, no path in game code. */
export const CATALOG: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(files).map(([path, url]) => [path.replace(/^.*\//, '').replace(/\.glb$/, ''), url]),
);

/** A loaded model: its scene root and animation clips. */
export interface ModelEntry {
  scene: Object3D;
  animations: AnimationClip[];
}

/** Loaded models by asset id; a failed one is absent. */
export type ModelCache = Map<string, ModelEntry>;

function pixelate(root: Object3D): void {
  root.traverse((o) => {
    const m = (o as Mesh).material as Material | Material[] | undefined;
    for (const mat of Array.isArray(m) ? m : m ? [m] : []) {
      // A repeating floor texture ("…-tile" material, e.g. env-bep gạch hoa) keeps mipmaps: crisp up
      // close, no shimmer far away. Palette textures stay nearest without mipmaps.
      const tiled = mat.name.toLowerCase().includes('tile');
      for (const v of Object.values(mat)) {
        if (v && (v as Texture).isTexture) {
          const t = v as Texture;
          t.magFilter = NearestFilter;
          t.minFilter = tiled ? LinearMipmapLinearFilter : NearestFilter;
          t.generateMipmaps = tiled;
          t.needsUpdate = true;
        }
      }
    }
  });
}

function loadOne(loader: GLTFLoader, url: string, timeoutMs: number): Promise<ModelEntry> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`no response after ${timeoutMs} ms`)), timeoutMs);
    loader.load(
      url,
      (gltf) => { clearTimeout(timer); pixelate(gltf.scene); resolve({ scene: gltf.scene, animations: gltf.animations }); },
      undefined,
      (err) => { clearTimeout(timer); reject(err instanceof Error ? err : new Error(String(err))); },
    );
  });
}

/**
 * Loads every catalog model once. Never rejects: a failed model is logged with `log` and left out.
 * @example
 * const cache = await preloadModels(8000, (m) => console.info(m));
 */
export async function preloadModels(timeoutMs: number, log: (m: string) => void): Promise<ModelCache> {
  const loader = new GLTFLoader();
  const cache: ModelCache = new Map();
  await Promise.all(Object.entries(CATALOG).map(async ([id, url]) => {
    try {
      cache.set(id, await loadOne(loader, url, timeoutMs));
    } catch (e) {
      log(`[world] asset "${id}" missing or broken (${e instanceof Error ? e.message : String(e)}); using placeholder box`);
    }
  }));
  return cache;
}

/** A fresh copy (skeletons cloned correctly) of a cached model, or null when it is not loaded. */
export function instantiate(cache: ModelCache, id: string): { object: Object3D; animations: AnimationClip[] } | null {
  const e = cache.get(id);
  return e ? { object: clone(e.scene), animations: e.animations } : null;
}
