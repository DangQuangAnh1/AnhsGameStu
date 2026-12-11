// Vitest: scene budget counters and release on leaving a scene (story world-asset-loading/003).
// Real three geometry objects (pure CPU, no renderer, no I/O); renderer.info is faked.
import { describe, expect, it, vi } from 'vitest';
import { BoxGeometry, Mesh, MeshBasicMaterial, Group, Texture } from 'three';
import {
  countObjectBudget, estimateObjectBytes, readRendererCounters, releaseObject, residentResourceCount,
} from '../../../src/engine/world/scene-budget';
import { createPlaceholderMesh } from '../../../src/engine/world/asset-loader';
import {
  evaluateSceneBudget, formatCounters, isPerfMode, isWithinMemoryBudget, loadTimeVerdict, releasedFraction,
} from '../../../src/game/world/scene-budget';

const limits = { maxTriangles: 25000, maxDrawCalls: 100 };

describe('scene budget math', () => {
  it('within limits is ok; exceeding warns per limit', () => {
    expect(evaluateSceneBudget({ triangles: 22400, drawCalls: 78 }, limits).ok).toBe(true);
    const r = evaluateSceneBudget({ triangles: 25001, drawCalls: 101 }, limits, 'kitchen');
    expect(r.ok).toBe(false);
    expect(r.warnings).toHaveLength(2);
    expect(evaluateSceneBudget({ triangles: 25000, drawCalls: 100 }, limits).ok).toBe(true);
  });
  it('releasedFraction', () => {
    expect(releasedFraction(10, 100, 12)).toBeCloseTo(88 / 90);
    expect(releasedFraction(10, 100, 50)).toBeCloseTo(50 / 90);
    expect(releasedFraction(10, 10, 10)).toBe(1);
  });
  it('load time is NOT_MEASURED until measured', () => {
    expect(loadTimeVerdict(undefined, 3)).toBe('NOT_MEASURED');
    expect(loadTimeVerdict(3000, 3)).toBe('PASS');
    expect(loadTimeVerdict(3001, 3)).toBe('FAIL');
  });
  it('memory budget, perf mode, overlay text', () => {
    expect(isWithinMemoryBudget(128 * 1024 * 1024, 128)).toBe(true);
    expect(isWithinMemoryBudget(128 * 1024 * 1024 + 1, 128)).toBe(false);
    expect(isPerfMode('?perf=1')).toBe(true);
    expect(isPerfMode('?perf=0')).toBe(false);
    expect(formatCounters({ triangles: 5, drawCalls: 2 }, limits)).toBe('tris 5/25000  draws 2/100');
  });
});

describe('three-side counters', () => {
  it('counts triangles and draw calls of a graph (box = 12 tris)', () => {
    const g = new Group();
    g.add(new Mesh(new BoxGeometry(1, 1, 1), new MeshBasicMaterial()));
    g.add(new Mesh(new BoxGeometry(1, 1, 1), [new MeshBasicMaterial(), new MeshBasicMaterial()]));
    expect(countObjectBudget(g)).toEqual({ triangles: 24, drawCalls: 3 });
  });
  it('hidden meshes are not counted', () => {
    const g = new Group();
    const m = new Mesh(new BoxGeometry(1, 1, 1), new MeshBasicMaterial());
    m.visible = false;
    g.add(m);
    expect(countObjectBudget(g)).toEqual({ triangles: 0, drawCalls: 0 });
  });
  it('reads renderer.info', () => {
    const info = { render: { calls: 7, triangles: 99 }, memory: { geometries: 3, textures: 2 } };
    expect(readRendererCounters(info)).toEqual({ triangles: 99, drawCalls: 7 });
    expect(residentResourceCount(info)).toBe(5);
  });
  it('estimates bytes, counting shared geometry once', () => {
    const geo = new BoxGeometry(1, 1, 1);
    const g = new Group();
    g.add(new Mesh(geo, new MeshBasicMaterial()), new Mesh(geo, new MeshBasicMaterial()));
    const one = new Group();
    one.add(new Mesh(geo, new MeshBasicMaterial()));
    expect(estimateObjectBytes(g)).toBe(estimateObjectBytes(one));
    expect(estimateObjectBytes(g)).toBeGreaterThan(0);
  });
});

describe('releaseObject', () => {
  it('disposes geometry, material and texture once each and detaches', () => {
    const geo = new BoxGeometry(1, 1, 1);
    const tex = new Texture();
    const mat = new MeshBasicMaterial({ map: tex });
    const root = new Group();
    const parent = new Group();
    parent.add(root);
    root.add(new Mesh(geo, mat), new Mesh(geo, mat));
    const gs = vi.spyOn(geo, 'dispose');
    const ms = vi.spyOn(mat, 'dispose');
    const ts = vi.spyOn(tex, 'dispose');
    expect(releaseObject(root)).toEqual({ geometries: 1, materials: 1, textures: 1 });
    expect([gs, ms, ts].map(s => s.mock.calls.length)).toEqual([1, 1, 1]);
    expect(root.parent).toBeNull();
  });
});

describe('placeholder mesh', () => {
  it('has declared size, colour, name and placement', () => {
    const m = createPlaceholderMesh({ asset: 'env-bep', size: [2, 1, 3], position: [1, 2, 3], rotationY: 0.5, scale: 2 }, '#EADBC3');
    expect(m.name).toBe('placeholder:env-bep');
    expect((m.material as MeshBasicMaterial).color.getHexString()).toBe('eadbc3'.toLowerCase());
    expect(m.geometry.parameters).toMatchObject({ width: 2, height: 1, depth: 3 });
    expect(m.position.toArray()).toEqual([1, 2, 3]);
    expect(m.scale.x).toBe(2);
  });
});
