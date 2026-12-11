// Vitest: the dog walks each scene of data/scenes/*.json with the real movement code and colliders
// (story world-asset-loading/005: "chó đi hết map không xuyên tường; chủ nhà/NPC không chặn lối").
// Pure: scene files and config are imported as data, no three, no file I/O at run time.
import { describe, expect, it } from 'vitest';
import config from '../../../data/config.json';
import kitchen from '../../../data/scenes/kitchen.json';
import pettown from '../../../data/scenes/pettown.json';
import yard from '../../../data/scenes/yard.json';
import livingroom from '../../../data/scenes/livingroom.json';
import { movementTuningFromConfig, stepDog, type DogPosition, type MovementConfig, type Obstacle } from '../../../src/game/dog/movement';
import { parseSceneSpec, type SceneSpec } from '../../../src/game/world/scene-layout';
import type { SceneLayout } from '../../../src/game/data/load-all';

const layouts = { kitchen, pettown, yard, livingroom } as unknown as Record<string, SceneLayout>;
const tuning = movementTuningFromConfig(config as unknown as MovementConfig);
const r = tuning.defaultRadius;
const interactRadius = (config as unknown as { interact_radius: { value: number } }).interact_radius.value;
const DT = 1 / 60;
const EPS = 1e-6;

function solid(spec: SceneSpec): Obstacle[] {
  return spec.colliders.filter((o) => (o.bottomY ?? 0) < tuning.passUnderHeight);
}

/** Distance from p to the nearest point of the box (0 when inside). */
function gap(p: DogPosition, o: Obstacle): number {
  const cx = Math.min(o.maxX, Math.max(o.minX, p.x));
  const cz = Math.min(o.maxZ, Math.max(o.minZ, p.z));
  return Math.hypot(p.x - cx, p.z - cz);
}

/** Walks the dog with yaw `yaw` for `seconds`; returns every position on the way. */
function walk(spec: SceneSpec, from: DogPosition, yawAt: (p: DogPosition) => number, seconds: number): DogPosition[] {
  const path: DogPosition[] = [];
  let p = from;
  for (let t = 0; t < seconds; t += DT) {
    p = stepDog(p, { stick: { x: 0, y: 1 }, yaw: yawAt(p), speedMultiplier: 1 }, tuning, spec.colliders, DT, spec.walkable);
    path.push(p);
  }
  return path;
}

const ids = Object.keys(layouts);

describe.each(ids)('scene %s', (id) => {
  const spec = parseSceneSpec(id, layouts);

  it('parses without warnings and spawns the dog clear of every collider, inside the walkable area', () => {
    expect(spec.warnings).toEqual([]);
    const w = spec.walkable;
    expect(spec.dog.x).toBeGreaterThanOrEqual(w.minX + r);
    expect(spec.dog.x).toBeLessThanOrEqual(w.maxX - r);
    expect(spec.dog.z).toBeGreaterThanOrEqual(w.minZ + r);
    expect(spec.dog.z).toBeLessThanOrEqual(w.maxZ - r);
    for (const o of solid(spec)) expect(gap(spec.dog, o)).toBeGreaterThanOrEqual(r);
  });

  it('spawns the dog facing the NPC (within 10 degrees)', () => {
    const want = Math.atan2(-(spec.owner.x - spec.dog.x), -(spec.owner.z - spec.dog.z));
    let d = (spec.dog.yawDeg * Math.PI) / 180 - want;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    expect(Math.abs(d)).toBeLessThan((10 * Math.PI) / 180);
  });

  it('keeps the dog inside the walkable area and out of solid colliders in eight directions', () => {
    const w = spec.walkable;
    for (let k = 0; k < 8; k++) {
      const yaw = (k * Math.PI) / 4;
      for (const p of walk(spec, spec.dog, () => yaw, 12)) {
        expect(p.x).toBeGreaterThanOrEqual(w.minX + r - EPS);
        expect(p.x).toBeLessThanOrEqual(w.maxX - r + EPS);
        expect(p.z).toBeGreaterThanOrEqual(w.minZ + r - EPS);
        expect(p.z).toBeLessThanOrEqual(w.maxZ - r + EPS);
        // 5 mm slack: where two boxes meet, the two push-out passes can leave a sub-centimetre overlap
        // (movement.ts); a wall walk-through would be a whole body radius.
        for (const o of solid(spec)) expect(gap(p, o)).toBeGreaterThanOrEqual(r - 5e-3);
      }
    }
  });

  it('reaches the NPC interaction zone by walking straight at it', () => {
    const npc = { x: spec.owner.x, z: spec.owner.z };
    const path = walk(spec, spec.dog, (p) => Math.atan2(-(npc.x - p.x), -(npc.z - p.z)), 20);
    const closest = Math.min(...path.map((p) => Math.hypot(p.x - npc.x, p.z - npc.z)));
    expect(closest).toBeLessThanOrEqual(interactRadius);
  });

  it('stands the NPC inside the walkable area and outside every solid collider (it never blocks a passage it cannot stand in)', () => {
    const w = spec.walkable;
    expect(spec.owner.x).toBeGreaterThan(w.minX);
    expect(spec.owner.x).toBeLessThan(w.maxX);
    expect(spec.owner.z).toBeGreaterThan(w.minZ);
    expect(spec.owner.z).toBeLessThan(w.maxZ);
    for (const o of solid(spec)) expect(gap(spec.owner, o)).toBeGreaterThan(0);
  });
});

describe('fetch area', () => {
  it('lies inside the yard walkable area', () => {
    const spec = parseSceneSpec('yard', layouts);
    const f = spec.fetchArea!;
    expect(f.minX).toBeGreaterThanOrEqual(spec.walkable.minX);
    expect(f.maxX).toBeLessThanOrEqual(spec.walkable.maxX);
    expect(f.minZ).toBeGreaterThanOrEqual(spec.walkable.minZ);
    expect(f.maxZ).toBeLessThanOrEqual(spec.walkable.maxZ);
  });
});
