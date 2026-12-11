// Story 004 (owner motion): pure sampling, data coverage, collision-free paths.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  sampleMotion, motionDuration, resolveMotion, validateMotionData, segmentClear, isBlocked, ease,
  type MotionContext, type MotionData, type MotionDef,
} from '../../../src/game/owner/motion';

const root = new URL('../../../', import.meta.url);
const read = (p: string) => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const owner = read('data/owner-reactions.json') as MotionData & { poses: string[]; scenes: Record<string, unknown> };
const config = read('data/config.json');
const SCENES = ['kitchen', 'pettown', 'yard', 'livingroom'];
const scene = (id: string) => read(`data/scenes/${id}.json`);
const blockers = (id: string) => (scene(id).colliders as { x: number; z: number; w: number; d: number; bottomY: number }[])
  .map((c) => ({ minX: c.x - c.w / 2, maxX: c.x + c.w / 2, minZ: c.z - c.d / 2, maxZ: c.z + c.d / 2, bottomY: c.bottomY }));

function ctxFor(id: string, dog = { x: 0, z: -5.5 }): MotionContext {
  const sp = scene(id).spawns.owner;
  return {
    home: { x: sp.x, z: sp.z, yaw: (sp.yawDeg * Math.PI) / 180 },
    dog, anchors: owner.motion_anchors[id] ?? {}, turnS: owner.motion_defaults.turn_s,
  };
}
const NPC_R = 0.3;

describe('owner motion data', () => {
  it('every pose has a motion in every scene and the data validates', () => {
    type Sc = { choices?: { pose: string }[]; tiers?: Record<string, { pose: string }> };
    const used: [string, string][] = [];
    for (const [id, sc] of Object.entries(owner.scenes as Record<string, Sc>)) {
      for (const e of [...(sc.choices ?? []), ...Object.values(sc.tiers ?? {})]) used.push([id, e.pose]);
    }
    expect(used.length).toBeGreaterThan(10);
    expect(validateMotionData(owner, owner.poses, SCENES, used)).toEqual([]);
  });
  it('each motion fits in the reaction duration', () => {
    const limit = config.reaction_duration_s.value as number;
    for (const sc of SCENES) for (const p of owner.poses) {
      expect(motionDuration(resolveMotion(owner, sc, p)!)).toBeLessThanOrEqual(limit + 1e-9);
    }
  });
  it('scene override wins over the global motion', () => {
    expect(resolveMotion(owner, 'livingroom', 'cheer')).toBe(owner.motions.flee);
    expect(resolveMotion(owner, 'kitchen', 'melt')).toBe(owner.motions.melt);
  });
  it('anchors and walks stay clear of colliders', () => {
    for (const sc of ['kitchen', 'livingroom']) {
      const colliders = blockers(sc);
      for (const [name, a] of Object.entries(owner.motion_anchors[sc]!)) {
        if (sc === 'livingroom' && name === 'door') continue; // outside the room, through the doorway
        expect(isBlocked(a.x, a.z, NPC_R, colliders), `${sc}/${name}`).toBe(false);
      }
    }
    const k = ctxFor('kitchen');
    for (const a of Object.values(k.anchors)) {
      expect(segmentClear(k.home.x, k.home.z, a.x, a.z, NPC_R, blockers('kitchen'))).toBe(true);
    }
  });
});

describe('sampleMotion', () => {
  const kctx = ctxFor('kitchen');
  const melt = owner.motions.melt!;

  it('starts at home and ends near the dog (kitchen melt: fetch food and come back)', () => {
    const s0 = sampleMotion(melt, 0, kctx);
    expect(s0.x).toBeCloseTo(kctx.home.x); expect(s0.z).toBeCloseTo(kctx.home.z);
    const end = sampleMotion(melt, motionDuration(melt), kctx);
    expect(Math.hypot(end.x - kctx.dog.x, end.z - kctx.dog.z)).toBeCloseTo(1.6, 1);
    expect(end.tilt).toBeGreaterThan(0.3); // bent down
  });
  it('visits the fridge on the way', () => {
    const f = kctx.anchors.fridge!;
    const mid = sampleMotion(melt, 1.4, kctx); // after the walk step
    expect(Math.hypot(mid.x - f.x, mid.z - f.z)).toBeLessThan(0.05);
  });
  it('is deterministic', () => {
    expect(sampleMotion(melt, 2.3, kctx)).toEqual(sampleMotion(melt, 2.3, kctx));
  });
  it('never returns NaN, even for odd time, amp and a missing anchor', () => {
    const odd: MotionDef = { steps: [{ dur: 1, to: 'nowhere', face: 'nowhere', bob: { amp_m: 1, hz: 2 } }] };
    for (const t of [NaN, -5, 0, 0.5, 1, 99, Infinity]) {
      for (const d of [melt, odd]) {
        const s = sampleMotion(d, t, kctx, NaN);
        for (const v of [s.x, s.z, s.yaw, s.bob, s.tilt, s.armRaise]) expect(Number.isFinite(v)).toBe(true);
      }
    }
  });
  it('holds the final pose after the end', () => {
    const d = motionDuration(melt);
    expect(sampleMotion(melt, d + 10, kctx)).toEqual(sampleMotion(melt, d, kctx));
  });
  it('thief flees out to the door and is hidden at the end', () => {
    const lctx = ctxFor('livingroom', { x: 1.6, z: -0.9 });
    const flee = resolveMotion(owner, 'livingroom', 'shock')!;
    expect(sampleMotion(flee, 0.5, lctx).visible).toBe(true);
    const end = sampleMotion(flee, motionDuration(flee), lctx);
    expect(end.visible).toBe(false);
    expect(end.x).toBeCloseTo(lctx.anchors.door!.x); expect(end.z).toBeCloseTo(lctx.anchors.door!.z);
    // runs: moved farther from the dog at mid-way than at the start
    const dogDist = (t: number) => { const s = sampleMotion(flee, t, lctx); return Math.hypot(s.x - lctx.dog.x, s.z - lctx.dog.z); };
    expect(dogDist(1.2)).toBeGreaterThan(dogDist(0));
  });
  it('shock steps back, away from the dog', () => {
    const shock = owner.motions.shock!;
    const s = sampleMotion(shock, 0.7, kctx);
    expect(s.z).toBeLessThan(kctx.home.z - 0.4);
  });
  it('reduced motion shrinks hop, lean and arms but keeps the pose different', () => {
    const cheer = owner.motions.cheer!;
    const full = sampleMotion(cheer, 1.0, kctx, 1);
    const red = sampleMotion(cheer, 1.0, kctx, owner.motion_defaults.reduced_amplitude_scale);
    expect(red.bob).toBeLessThan(full.bob + 1e-9);
    expect(Math.abs(red.tilt)).toBeLessThan(Math.abs(full.tilt));
    expect(red.armRaise).toBeGreaterThan(0.2);
  });
  it('facing the dog gives the same yaw convention as faceTowards', () => {
    const d: MotionDef = { steps: [{ dur: 1, face: 'dog' }] };
    const s = sampleMotion(d, 1, { ...kctx, dog: { x: 3, z: kctx.home.z } });
    expect(Math.abs(Math.atan2(Math.sin(s.yaw - Math.atan2(-3, 0)), Math.cos(s.yaw - Math.atan2(-3, 0))))).toBeLessThan(0.01); // dog to the +x side
  });
  it('ease maps 0..1 to 0..1', () => {
    for (const n of ['linear', 'in_out', 'out'] as const) { expect(ease(n, 0)).toBe(0); expect(ease(n, 1)).toBe(1); }
  });
});
