// three.js side of asset loading: glTF loader wrapper and the placeholder box.
// The decision logic (fallback, state, event) lives in src/game/world/scene-assets.ts.
// three 0.186.1: GLTFLoader from three/addons (docs/engine-reference/web/threejs.md);
// callback form of load() is used because FileLoader.load() returns nothing since r184.
import { BoxGeometry, Color, Mesh, MeshBasicMaterial, type Object3D } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import type { SceneObjectSpec } from '../../game/world/scene-assets';

/** Minimal loader surface, so tests can inject a fake. */
export interface GltfLoaderLike {
  load(
    url: string,
    onLoad: (gltf: { scene: Object3D }) => void,
    onProgress: undefined,
    onError: (error: unknown) => void,
  ): unknown;
}

/**
 * Returns a `loadModel` function for SceneAssetDeps: resolves with the glTF
 * scene root, rejects with an Error on a missing or broken file.
 * @example
 * const loadModel = createModelLoader();
 * const root = await loadModel('env-bep', catalog['env-bep']);
 */
export function createModelLoader(
  loader: GltfLoaderLike = new GLTFLoader() as unknown as GltfLoaderLike,
): (id: string, url: string) => Promise<Object3D> {
  return (id, url) =>
    new Promise<Object3D>((resolve, reject) => {
      try {
        loader.load(
          url,
          gltf => resolve(gltf.scene),
          undefined,
          err => reject(err instanceof Error ? err : new Error(`cannot load ${id} from ${url}: ${String(err)}`)),
        );
      } catch (e) {
        reject(e instanceof Error ? e : new Error(String(e)));
      }
    });
}

/**
 * Builds the placeholder box (GDD rule 6): declared size, flat `color`, placed
 * as the spec says. The mesh is named `placeholder:<asset id>`.
 * @example
 * const box = createPlaceholderMesh({ asset: 'env-bep', size: [2, 1, 1] }, cfg.placeholderColor);
 */
export function createPlaceholderMesh(spec: SceneObjectSpec, color: string): Mesh {
  const mesh = new Mesh(new BoxGeometry(...spec.size), new MeshBasicMaterial({ color: new Color(color) }));
  mesh.name = `placeholder:${spec.asset}`;
  if (spec.position) mesh.position.set(...spec.position);
  if (spec.rotationY !== undefined) mesh.rotation.y = spec.rotationY;
  if (spec.scale !== undefined) mesh.scale.setScalar(spec.scale);
  return mesh;
}
