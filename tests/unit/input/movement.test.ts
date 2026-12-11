// Story 002 (TR-input-002): Boss-speed movement, dead zone, wall sliding.
import { describe, expect, it } from 'vitest';
import config from '../../../data/config.json';
import {
  movementTuningFromConfig,
  stepDog,
  stickMagnitude,
  walkSpeed,
  type DogPosition,
  type MoveRequest,
  type Obstacle,
} from '../../../src/game/dog/movement';

const TUNING = movementTuningFromConfig(config);
const DT = 1 / 60;
const LEMON_MULT = 1.3; // Chanh Vang (GDD Formulas)
const BUN_MULT = 0.7; // Banh Bao

function walk(
  start: DogPosition,
  req: MoveRequest,
  seconds: number,
  obstacles: Obstacle[] = [],
): DogPosition {
  let p = start;
  const frames = Math.round(seconds / DT);
  for (let i = 0; i < frames; i++) p = stepDog(p, req, TUNING, obstacles, DT);
  return p;
}

const forward = (mult: number, extra: Partial<MoveRequest> = {}): MoveRequest => ({
  stick: { x: 0, y: 1 },
  yaw: 0,
  speedMultiplier: mult,
  ...extra,
});

describe('movement speed (AC1)', () => {
  it('Chanh Vang full tilt for 5 s covers 10.4 m +- 0.2', () => {
    const p = walk({ x: 0, z: 0 }, forward(LEMON_MULT), 5);
    expect(Math.hypot(p.x, p.z)).toBeCloseTo(10.4, 0);
    expect(Math.abs(Math.hypot(p.x, p.z) - 10.4)).toBeLessThanOrEqual(0.2);
  });

  it('Banh Bao full tilt for 5 s covers 5.6 m +- 0.2', () => {
    const p = walk({ x: 0, z: 0 }, forward(BUN_MULT), 5);
    expect(Math.abs(Math.hypot(p.x, p.z) - 5.6)).toBeLessThanOrEqual(0.2);
  });

  it('walkSpeed matches the GDD examples', () => {
    expect(walkSpeed(1.6, 1.3, 1)).toBeCloseTo(2.08, 5);
    expect(walkSpeed(1.6, 0.7, 0.5)).toBeCloseTo(0.56, 5);
  });

  it('forward at yaw 0 is -Z and a left turn of 90 degrees faces -X', () => {
    const a = walk({ x: 0, z: 0 }, forward(1), 1);
    expect(a.z).toBeLessThan(-1);
    expect(Math.abs(a.x)).toBeLessThan(1e-9);
    const b = walk({ x: 0, z: 0 }, forward(1, { yaw: Math.PI / 2 }), 1);
    expect(b.x).toBeLessThan(-1);
  });

  it('speedBoost multiplies the speed', () => {
    const p = walk({ x: 0, z: 0 }, forward(1, { speedBoost: 1.6 }), 1);
    expect(Math.abs(Math.hypot(p.x, p.z) - 1.6 * 1.6)).toBeLessThan(0.05);
  });
});

describe('dead zone (AC2)', () => {
  it('stick at 0.1 held for 2 s leaves the position unchanged', () => {
    const req: MoveRequest = { stick: { x: 0, y: 0.1 }, yaw: 0.7, speedMultiplier: LEMON_MULT };
    const p = walk({ x: 3, z: -2 }, req, 2);
    expect(p).toEqual({ x: 3, z: -2 });
  });

  it('magnitude is 0 at the dead zone and above it passes unscaled', () => {
    expect(stickMagnitude(0, 0.15, 0.15)).toBe(0);
    expect(stickMagnitude(0, 0.5, 0.15)).toBe(0.5);
    expect(stickMagnitude(1, 1, 0.15)).toBe(1);
    expect(stickMagnitude(Number.NaN, 0, 0.15)).toBe(0);
  });
});

describe('wall collision (AC3)', () => {
  // A wall along X at z in [-3.2, -3.0], long enough to slide along.
  const wall: Obstacle = { minX: -20, maxX: 20, minZ: -3.2, maxZ: -3.0 };
  const radius = 0.3;

  it('walking diagonally into a wall slides along it and never enters it', () => {
    // yaw so that motion heads (+x, -z): forward -z mixed with strafe right +x.
    const req: MoveRequest = { stick: { x: 1, y: 1 }, yaw: 0, speedMultiplier: 1, bodyRadius: radius };
    let p: DogPosition = { x: 0, z: -2 };
    for (let i = 0; i < 300; i++) {
      p = stepDog(p, req, TUNING, [wall], DT);
      expect(p.z).toBeGreaterThanOrEqual(-3.0 + radius - 1e-9);
    }
    expect(p.x).toBeGreaterThan(3); // kept moving along the wall
    expect(p.z).toBeCloseTo(-3.0 + radius, 3);
  });

  it('uses the Boss bodyRadius: a bigger dog stops farther from the wall', () => {
    const run = (r: number): number => {
      const req: MoveRequest = { stick: { x: 0, y: 1 }, yaw: 0, speedMultiplier: 1, bodyRadius: r };
      return walk({ x: 0, z: -2 }, req, 3, [wall]).z;
    };
    expect(run(0.3)).toBeCloseTo(-3.0 + 0.3, 3);
    expect(run(0.25)).toBeCloseTo(-3.0 + 0.25, 3);
  });

  it('falls back to dog_radius when bodyRadius is missing', () => {
    const p = walk({ x: 0, z: -2 }, forward(1), 3, [wall]);
    expect(p.z).toBeCloseTo(-3.0 + TUNING.defaultRadius, 3);
  });

  it('does not tunnel through a thin wall at boosted speed with a big step', () => {
    const thin: Obstacle = { minX: -5, maxX: 5, minZ: -3.01, maxZ: -3.0 };
    const req = forward(1.5, { speedBoost: 1.6 });
    let p: DogPosition = { x: 0, z: -2.9 };
    for (let i = 0; i < 20; i++) p = stepDog(p, req, TUNING, [thin], 0.1);
    expect(p.z).toBeGreaterThanOrEqual(-3.0 + TUNING.defaultRadius - 1e-9);
  });

  it('walks under an obstacle whose underside is at least 0.5 m high', () => {
    const table: Obstacle = { minX: -1, maxX: 1, minZ: -4, maxZ: -3, bottomY: 0.6 };
    const p = walk({ x: 0, z: -2 }, forward(1), 3, [table]);
    expect(p.z).toBeLessThan(-4);
  });

  it('is blocked by an obstacle with a low underside', () => {
    const low: Obstacle = { minX: -1, maxX: 1, minZ: -4, maxZ: -3, bottomY: 0.3 };
    const p = walk({ x: 0, z: -2 }, forward(1), 3, [low]);
    expect(p.z).toBeGreaterThanOrEqual(-3 + TUNING.defaultRadius - 1e-9);
  });

  it('stays inside the walkable bounds', () => {
    const bounds = { minX: -1, maxX: 1, minZ: -1, maxZ: 1 };
    let p: DogPosition = { x: 0, z: 0 };
    for (let i = 0; i < 300; i++) p = stepDog(p, forward(1.3), TUNING, [], DT, bounds);
    expect(p.z).toBeCloseTo(-1 + TUNING.defaultRadius, 5);
  });
});

describe('wedged dog (edge case)', () => {
  it('is pushed out at most unstickPushMax per frame, no teleport', () => {
    const box: Obstacle = { minX: -1, maxX: 1, minZ: -1, maxZ: 1 };
    const idle: MoveRequest = { stick: { x: 0, y: 0 }, yaw: 0, speedMultiplier: 1 };
    const start: DogPosition = { x: 0.9, z: 0 };
    const next = stepDog(start, idle, TUNING, [box], DT);
    expect(Math.hypot(next.x - start.x, next.z - start.z)).toBeLessThanOrEqual(TUNING.unstickPushMax + 1e-9);
    expect(next.x).toBeGreaterThan(start.x);
    let p = start;
    for (let i = 0; i < 60; i++) p = stepDog(p, idle, TUNING, [box], DT);
    expect(p.x).toBeGreaterThanOrEqual(1 + TUNING.defaultRadius - 1e-9);
  });

  it('a wedged dog that walks into the box is still moved gradually, never snapped out', () => {
    const box: Obstacle = { minX: -1, maxX: 1, minZ: -1, maxZ: 1 };
    const start: DogPosition = { x: 0.9, z: 0 }; // 0.1 m inside the +X face
    // Walk deeper into the box (toward -X: yaw so forward is -X).
    const req = forward(1, { yaw: Math.PI / 2 });
    const next = stepDog(start, req, TUNING, [box], DT);
    // One frame: walk distance plus a few capped push-outs, far below the full 0.35 m exit.
    expect(Math.abs(next.x - start.x)).toBeLessThan(TUNING.unstickPushMax * 4 + TUNING.baseWalkSpeed * DT);
    expect(next.x).toBeLessThan(1 + TUNING.defaultRadius - 0.1); // not teleported to the face
  });

  it('ignores a NaN dt or speedMultiplier instead of poisoning the position', () => {
    const a = stepDog({ x: 1, z: 1 }, forward(1), TUNING, [], Number.NaN);
    const b = stepDog({ x: 1, z: 1 }, forward(Number.NaN), TUNING, [], DT);
    expect(a).toEqual({ x: 1, z: 1 });
    expect(b).toEqual({ x: 1, z: 1 });
  });

  it('does not mutate its input position', () => {
    const start: DogPosition = { x: 1, z: 1 };
    stepDog(start, forward(1), TUNING, [], DT);
    expect(start).toEqual({ x: 1, z: 1 });
  });
});
