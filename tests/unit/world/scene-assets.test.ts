// Vitest: asset loading by id with placeholder fallback (story world-asset-loading/002).
// Fakes only; no real I/O.
import { describe, expect, it, vi } from 'vitest';
import { EventBus } from '../../../src/game/core/event-bus';
import type { GameEvents } from '../../../src/game/core/events';
import { SceneAssetManager, parseSceneObjects, type SceneObjectSpec } from '../../../src/game/world/scene-assets';
import { readWorldConfig } from '../../../src/game/world/world-config';
import type { SceneLayout } from '../../../src/game/data/load-all';

const layout: SceneLayout = {
  id: 'kitchen',
  objects: [
    { asset: 'env-bep', size: [2, 1, 1] },
    { asset: 'char-chanh-vang', size: [0.5, 0.5, 0.5] },
  ],
};

function setup(loadModel: (id: string, url: string) => Promise<string>, timeoutMs = 50) {
  const bus = new EventBus<GameEvents>();
  const ready = vi.fn();
  bus.on('world:sceneReady', ready);
  const log = vi.fn();
  const disposed: string[] = [];
  const mgr = new SceneAssetManager<string>({
    catalog: { 'env-bep': 'a/bep.glb', 'char-chanh-vang': 'a/cv.glb' },
    loadModel,
    makePlaceholder: (s: SceneObjectSpec) => `box:${s.asset}`,
    disposeObject: o => disposed.push(o),
    log, bus, timeoutMs,
  });
  return { mgr, ready, log, disposed };
}

describe('SceneAssetManager', () => {
  it('loads all assets by id: Ready, no placeholder, event not degraded', async () => {
    const { mgr, ready } = setup(async id => `model:${id}`);
    const s = await mgr.loadScene(layout);
    expect(s.state).toBe('Ready');
    expect(s.entries.map(e => e.object)).toEqual(['model:env-bep', 'model:char-chanh-vang']);
    expect(mgr.getState('kitchen')).toBe('Ready');
    expect(ready).toHaveBeenCalledWith({ sceneId: 'kitchen', degraded: false, missingAssets: [] });
  });

  it('a missing file becomes a placeholder, logs the asset name, state Degraded', async () => {
    const { mgr, ready, log } = setup(async id => {
      if (id === 'env-bep') throw new Error('404');
      return `model:${id}`;
    });
    const s = await mgr.loadScene(layout);
    expect(s.state).toBe('Degraded');
    expect(s.entries[0]).toMatchObject({ object: 'box:env-bep', isPlaceholder: true });
    expect(s.entries[1].isPlaceholder).toBe(false);
    expect(log.mock.calls.some(c => String(c[0]).includes('env-bep'))).toBe(true);
    expect(ready).toHaveBeenCalledWith({ sceneId: 'kitchen', degraded: true, missingAssets: ['env-bep'] });
  });

  it('an id absent from the catalog falls back too', async () => {
    const { mgr } = setup(async id => id);
    const s = await mgr.loadScene({ id: 'x', objects: [{ asset: 'nope', size: [1, 1, 1] }] });
    expect(s.state).toBe('Degraded');
    expect(s.missingAssets).toEqual(['nope']);
  });

  it('a hanging load is replaced after the timeout and never blocks', async () => {
    const { mgr } = setup(() => new Promise<string>(() => {}), 10);
    const s = await mgr.loadScene(layout);
    expect(s.state).toBe('Degraded');
    expect(s.missingAssets).toEqual(['env-bep', 'char-chanh-vang']);
  });

  it('repeated loadScene returns the same scene and emits once', async () => {
    const { mgr, ready } = setup(async id => id);
    const [a, b] = await Promise.all([mgr.loadScene(layout), mgr.loadScene(layout)]);
    expect(a).toBe(b);
    await mgr.loadScene(layout);
    expect(ready).toHaveBeenCalledTimes(1);
  });

  it('unloadScene disposes every object and returns to Idle', async () => {
    const { mgr, disposed } = setup(async id => id);
    await mgr.loadScene(layout);
    expect(mgr.unloadScene('kitchen')).toBe(2);
    expect(disposed).toEqual(['env-bep', 'char-chanh-vang']);
    expect(mgr.getState('kitchen')).toBe('Idle');
    expect(mgr.getScene('kitchen')).toBeUndefined();
    expect(mgr.unloadScene('kitchen')).toBe(0);
  });
});

describe('parseSceneObjects', () => {
  it('skips invalid entries with a warning and keeps optional fields', () => {
    const warn = vi.fn();
    const out = parseSceneObjects(
      { id: 's', objects: [{ asset: 'a', size: [1, 1, 1], position: [1, 2, 3], rotation_y: 1, scale: 2 }, { asset: 'b' }, null] },
      warn,
    );
    expect(out).toEqual([{ asset: 'a', size: [1, 1, 1], position: [1, 2, 3], rotationY: 1, scale: 2 }]);
    expect(warn).toHaveBeenCalledTimes(2);
  });
});

describe('readWorldConfig', () => {
  const e = (value: number) => ({ value });
  const cfg = {
    seed: 1, scene_tri_budget: e(25000), scene_draw_budget: e(100), texture_mem_budget_mb: e(128),
    scene_load_target_s: e(3), asset_load_timeout_s: e(8), scene_release_min_fraction: e(0.8),
    placeholder_color: '#EADBC3',
  };
  it('reads values', () => {
    expect(readWorldConfig(cfg).placeholderColor).toBe('#EADBC3');
  });
  it('names a missing key', () => {
    expect(() => readWorldConfig({ ...cfg, scene_draw_budget: undefined })).toThrow(/scene_draw_budget/);
  });
  it('rejects a bad colour', () => {
    expect(() => readWorldConfig({ ...cfg, placeholder_color: 'red' })).toThrow(/placeholder_color/);
  });
});
