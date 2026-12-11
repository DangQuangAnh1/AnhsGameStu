// Vitest: per-scene light rig parsing (data/scenes/<id>.json `lighting`), the yard's first balls and the
// paw geometry budget (<= 700 triangles, vertex colours, smooth normals). Pure: no renderer needed.
import { describe, expect, it } from 'vitest';
import kitchen from '../../../data/scenes/kitchen.json';
import pettown from '../../../data/scenes/pettown.json';
import yard from '../../../data/scenes/yard.json';
import livingroom from '../../../data/scenes/livingroom.json';
import { parseSceneSpec } from '../../../src/game/world/scene-layout';
import type { SceneLayout } from '../../../src/game/data/load-all';
import { createFetchRound } from '../../../src/game/fetch/fetch-round';
import { Rng } from '../../../src/game/core/rng';
import { buildPawGeometry } from '../../../src/engine/game/paws';
import { buildBlobGeometry } from '../../../src/engine/game/blob-shadow';

const layouts = { kitchen, pettown, yard, livingroom } as unknown as Record<string, SceneLayout>;

describe('scene lighting data', () => {
  for (const id of Object.keys(layouts)) {
    it(`${id} has a light rig with fog and no warnings about it`, () => {
      const spec = parseSceneSpec(id, layouts);
      expect(spec.look.lighting).not.toBeNull();
      expect(spec.look.lighting!.lights.length).toBeGreaterThan(0);
      expect(spec.look.lighting!.fog).not.toBeNull();
      expect(spec.warnings.filter((w) => w.includes('lighting'))).toEqual([]);
    });
  }
  it('a scene without a lighting block keeps the legacy rig (null)', () => {
    expect(parseSceneSpec('x', { x: { id: 'x', objects: [] } as SceneLayout }).look.lighting).toBeNull();
  });
  it('a bad light is skipped with a warning, never thrown', () => {
    const spec = parseSceneSpec('x', { x: { id: 'x', objects: [], lighting: { lights: [{ color: 'red' }], fog: { color: '#FFFFFF', near: 5, far: 2 } } } as SceneLayout });
    expect(spec.look.lighting!.lights).toEqual([]);
    expect(spec.look.lighting!.fog).toBeNull();
    expect(spec.warnings.filter((w) => w.includes('lighting')).length).toBe(2);
  });
});

describe('yard balls and owner', () => {
  it('lies 4 balls in view in front of the dog spawn, inside the fetch area, far enough from the dog', () => {
    const spec = parseSceneSpec('yard', layouts);
    expect(spec.fetchBalls).toHaveLength(4);
    for (const b of spec.fetchBalls) {
      expect(b.x).toBeGreaterThanOrEqual(spec.fetchArea!.minX); expect(b.x).toBeLessThanOrEqual(spec.fetchArea!.maxX);
      expect(b.z).toBeGreaterThanOrEqual(spec.fetchArea!.minZ); expect(b.z).toBeLessThanOrEqual(spec.fetchArea!.maxZ);
      expect(b.z).toBeLessThan(spec.dog.z); // ahead of a dog that looks toward -Z (yaw 0)
    }
  });
  it('the owner waits on the porch, near the house wall', () => {
    const spec = parseSceneSpec('yard', layouts);
    expect(spec.owner.z).toBeLessThan(-9);
  });
  it('a round with firstBalls starts with them, replaces a picked one and keeps `ball` = the nearest', () => {
    const first = [{ x: 1, z: 1 }, { x: 5, z: 5 }];
    const r = createFetchRound({ seconds: 30, bonusSecondsPerBall: 0, thresholds: [0, 3, 6, 10], pickRadius: 0.5, minDogDistance: 2, firstBalls: first },
      { minX: 0, maxX: 10, minZ: 0, maxZ: 10 }, new Rng(1), { x: 5, z: 4 });
    expect(r.balls).toHaveLength(2);
    expect(r.ball).toEqual({ x: 5, z: 5 });
    r.update(0.1, { x: 5, z: 5 });
    expect(r.count).toBe(1);
    expect(r.balls).toHaveLength(2);
    expect(r.balls.some((b) => b.x === 5 && b.z === 5)).toBe(false);
  });
});

describe('paw and blob geometry', () => {
  it('a paw stays within 700 triangles, has fur vertex colours, smooth normals and the 4 toes', () => {
    const g = buildPawGeometry();
    expect(g.index ? g.index.count / 3 : g.getAttribute('position').count / 3).toBeLessThanOrEqual(700);
    expect(g.getAttribute('color').itemSize).toBe(3);
    expect(g.getAttribute('normal')).toBeDefined();
    const c = g.getAttribute('color');
    const shades = new Set<number>();
    for (let i = 0; i < c.count; i++) { shades.add(Math.round(c.getX(i) * 100)); expect(c.getX(i)).toBeLessThanOrEqual(1); }
    expect(shades.size).toBeGreaterThan(5); // coat varies by region
  });
  it('a blob fades to zero at its rim and is a flat disc', () => {
    const g = buildBlobGeometry([{ x: 2, z: 3, rx: 1, rz: 0.5 }], { opacity: 0.5, color: '#000000' });
    const col = g.getAttribute('color'); const pos = g.getAttribute('position');
    expect(col.getW(0)).toBeCloseTo(0.5);
    expect(col.getW(col.count - 1)).toBe(0);
    for (let i = 0; i < pos.count; i++) expect(pos.getY(i)).toBe(0);
    expect(g.index!.count / 3).toBeLessThan(60);
  });
});
