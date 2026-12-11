// Loads a scene's assets by id with a placeholder fallback (GDD Core Rules 1, 6;
// States and Transitions). Pure orchestration, generic over the model type `T`:
// the engine layer supplies the glTF loader and the placeholder builder, so this
// file never imports three. Governed by ADR-0003, ADR-0005; TR-world-002.
import type { EventBus } from '../core/event-bus';
import type { GameEvents } from '../core/events';
import type { SceneLayout } from '../data/load-all';

/** World loading state of one scene. */
export type WorldState = 'Idle' | 'Loading' | 'Ready' | 'Degraded';

/** One placed object of data/scenes/<id>.json `objects[]`. */
export interface SceneObjectSpec {
  /** Asset id, resolved to a URL through the catalog. */
  asset: string;
  /** Declared size [w, h, d] in metres; the placeholder box has this size. */
  size: [number, number, number];
  position?: [number, number, number];
  rotationY?: number;
  scale?: number;
}

/** A built object and whether it is the placeholder. */
export interface SceneEntry<T> {
  spec: SceneObjectSpec;
  object: T;
  isPlaceholder: boolean;
}

/** A scene whose assets are built. */
export interface LoadedScene<T> {
  sceneId: string;
  state: 'Ready' | 'Degraded';
  entries: SceneEntry<T>[];
  /** Ids of assets replaced by the placeholder. */
  missingAssets: string[];
  /** Wall time from loadScene() to ready, ms (compare with SCENE_LOAD_TARGET_S on a device). */
  readyMs: number;
}

/** Dependencies, injected (no globals). */
export interface SceneAssetDeps<T> {
  /** Asset id -> URL. Built by the caller (e.g. from import.meta.glob); no path lives in this module. */
  catalog: Readonly<Record<string, string>>;
  /** Loads one model. Must reject on a missing or broken file. */
  loadModel(id: string, url: string): Promise<T>;
  /** Builds the placeholder box of the spec's size. */
  makePlaceholder(spec: SceneObjectSpec): T;
  /** Frees GPU resources of one object. */
  disposeObject(object: T): void;
  /** Warning log; receives the asset name. */
  log(message: string): void;
  bus: Pick<EventBus<GameEvents>, 'emit'>;
  /** A single asset may take this long, ms, before falling back. */
  timeoutMs: number;
  /** Clock in ms; defaults to performance.now / Date.now. */
  nowMs?: () => number;
}

function isTriple(v: unknown): v is [number, number, number] {
  return Array.isArray(v) && v.length === 3 && v.every(n => typeof n === 'number' && Number.isFinite(n));
}

/**
 * Reads `layout.objects` into specs. An entry without a string `asset` or a
 * valid `size` is skipped with a warning (a data error never stops the scene).
 */
export function parseSceneObjects(layout: SceneLayout, warn: (m: string) => void): SceneObjectSpec[] {
  const out: SceneObjectSpec[] = [];
  layout.objects.forEach((raw, i) => {
    const o = raw as Record<string, unknown> | null;
    if (!o || typeof o !== 'object' || typeof o.asset !== 'string' || o.asset === '' || !isTriple(o.size)) {
      warn(`[world] ${layout.id}: objects[${i}] needs "asset" (string) and "size" [w,h,d]; skipped`);
      return;
    }
    const spec: SceneObjectSpec = { asset: o.asset, size: o.size };
    if (isTriple(o.position)) spec.position = o.position;
    if (typeof o.rotation_y === 'number') spec.rotationY = o.rotation_y;
    if (typeof o.scale === 'number') spec.scale = o.scale;
    out.push(spec);
  });
  return out;
}

/**
 * Builds scenes' assets, falling back to a placeholder per failed asset, and
 * tracks each scene's state. Not thread-safe (single JS thread).
 *
 * @example
 * const mgr = new SceneAssetManager<Object3D>(deps);
 * const scene = await mgr.loadScene(data.scenes.kitchen); // never rejects for a bad asset
 * scene.state;           // 'Degraded' when a .glb was missing
 * mgr.unloadScene('kitchen');
 */
export class SceneAssetManager<T> {
  private readonly states = new Map<string, WorldState>();
  private readonly scenes = new Map<string, LoadedScene<T>>();
  private readonly pending = new Map<string, Promise<LoadedScene<T>>>();

  constructor(private readonly deps: SceneAssetDeps<T>) {}

  /** Current state of a scene; Idle when never loaded. */
  getState(sceneId: string): WorldState {
    return this.states.get(sceneId) ?? 'Idle';
  }

  /** The built scene, or undefined unless Ready/Degraded. */
  getScene(sceneId: string): LoadedScene<T> | undefined {
    return this.scenes.get(sceneId);
  }

  /**
   * Loads every object of the layout. Resolves (never rejects because of an
   * asset) with state Ready, or Degraded when at least one asset was replaced.
   * Emits `world:sceneReady` once. A repeated call returns the same scene.
   */
  loadScene(layout: SceneLayout): Promise<LoadedScene<T>> {
    const existing = this.scenes.get(layout.id);
    if (existing) return Promise.resolve(existing);
    const inflight = this.pending.get(layout.id);
    if (inflight) return inflight;
    const p = this.build(layout).finally(() => this.pending.delete(layout.id));
    this.pending.set(layout.id, p);
    return p;
  }

  /** Disposes every object of the scene and returns it to Idle. Returns the number of objects disposed. */
  unloadScene(sceneId: string): number {
    const scene = this.scenes.get(sceneId);
    this.states.set(sceneId, 'Idle');
    if (!scene) return 0;
    for (const e of scene.entries) this.deps.disposeObject(e.object);
    this.scenes.delete(sceneId);
    return scene.entries.length;
  }

  private now(): number {
    return (this.deps.nowMs ?? (() => (typeof performance !== 'undefined' ? performance.now() : Date.now())))();
  }

  private async build(layout: SceneLayout): Promise<LoadedScene<T>> {
    const start = this.now();
    this.states.set(layout.id, 'Loading');
    const specs = parseSceneObjects(layout, this.deps.log);
    const entries = await Promise.all(specs.map(spec => this.buildOne(layout.id, spec)));
    const missing = [...new Set(entries.filter(e => e.isPlaceholder).map(e => e.spec.asset))];
    const state = missing.length > 0 ? 'Degraded' : 'Ready';
    const scene: LoadedScene<T> = {
      sceneId: layout.id, state, entries, missingAssets: missing, readyMs: this.now() - start,
    };
    this.scenes.set(layout.id, scene);
    this.states.set(layout.id, state);
    this.deps.bus.emit('world:sceneReady', {
      sceneId: layout.id, degraded: state === 'Degraded', missingAssets: [...missing],
    });
    return scene;
  }

  private async buildOne(sceneId: string, spec: SceneObjectSpec): Promise<SceneEntry<T>> {
    const url = this.deps.catalog[spec.asset];
    let reason: string | undefined;
    if (url === undefined) {
      reason = 'not in the asset catalog';
    } else {
      let timer: ReturnType<typeof setTimeout> | undefined;
      const timeout = new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error(`no response after ${this.deps.timeoutMs} ms`)), this.deps.timeoutMs);
      });
      try {
        const object = await Promise.race([this.deps.loadModel(spec.asset, url), timeout]);
        return { spec, object, isPlaceholder: false };
      } catch (e) {
        reason = e instanceof Error ? e.message : String(e);
      } finally {
        clearTimeout(timer);
      }
    }
    this.deps.log(`[world] ${sceneId}: asset "${spec.asset}" missing or broken (${reason}); using placeholder box`);
    return { spec, object: this.deps.makePlaceholder(spec), isPlaceholder: true };
  }
}
