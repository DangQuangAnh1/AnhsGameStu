// Dog locomotion: analog speed from the Boss, dead zone, slide along walls (TR-input-002).
// Pure logic, no three import (ADR-0002). All tuning arrives as parameters (DI); the
// caller builds them from data/config.json with movementTuningFromConfig().
// Design: design/gdd/dog-controller-xr-input.md Core Rules 3 and 6, Formulas "Tốc độ đi", Edge Cases.

/** Floor position of the dog (metres, world X and Z). */
export interface DogPosition {
  x: number;
  z: number;
}

/**
 * An axis-aligned obstacle footprint on the floor. `bottomY` is the height of its
 * underside: 0 for something standing on the floor, higher for a table top. The dog
 * walks under it when `bottomY` is at least `passUnderHeight` (GDD: 0.5 m).
 */
export interface Obstacle {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  /** Underside height in metres; omitted means 0 (solid to the floor). */
  bottomY?: number;
}

/** Walkable area; the dog centre stays at least bodyRadius inside it. */
export interface WalkBounds {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

/** Fixed tuning for movement, from data/config.json. */
export interface MovementTuning {
  /** BASE_WALK_SPEED, m/s. */
  baseWalkSpeed: number;
  /** Stick magnitude at or below this reads as 0. */
  deadzone: number;
  /** DOG_RADIUS fallback when a Boss gives no bodyRadius. */
  defaultRadius: number;
  /** Max push-out per frame when wedged inside an obstacle, metres. */
  unstickPushMax: number;
  /** Obstacle undersides at or above this height are walked under, metres. */
  passUnderHeight: number;
}

/** Per-frame movement inputs. */
export interface MoveRequest {
  /** Stick: x strafe right +1, y forward +1 (InputFrame.move). */
  stick: { x: number; y: number };
  /** Facing yaw in radians, left turn is +. At yaw 0 forward is world -Z. */
  yaw: number;
  /** Boss speedMultiplier (Boss Traits). */
  speedMultiplier: number;
  /** Boss bodyRadius in metres, or undefined for the default. */
  bodyRadius?: number;
  /** Extra factor, e.g. Ball Fetch speedBoost while Chasing. Default 1. */
  speedBoost?: number;
}

/** Shape of one tuning entry in data/config.json. */
interface ConfigEntry {
  value: number;
}

/** The slice of data/config.json that movement reads. */
export interface MovementConfig {
  base_walk_speed: ConfigEntry;
  stick_deadzone: ConfigEntry;
  dog_radius: ConfigEntry;
  unstick_push_max: ConfigEntry;
  pass_under_height: ConfigEntry;
}

/**
 * Builds MovementTuning from the config file.
 *
 * @example
 * const tuning = movementTuningFromConfig(config);
 */
export function movementTuningFromConfig(c: MovementConfig): MovementTuning {
  return {
    baseWalkSpeed: c.base_walk_speed.value,
    deadzone: c.stick_deadzone.value,
    defaultRadius: c.dog_radius.value,
    unstickPushMax: c.unstick_push_max.value,
    passUnderHeight: c.pass_under_height.value,
  };
}

/**
 * Stick magnitude after the dead zone: 0 at or below the dead zone, else the raw
 * magnitude clamped to 1 (no rescale, so half tilt stays 0.5 as in the GDD example).
 *
 * @example
 * stickMagnitude(0.1, 0, 0.15); // 0
 */
export function stickMagnitude(x: number, y: number, deadzone: number): number {
  const m = Math.hypot(x, y);
  if (!Number.isFinite(m) || m <= deadzone) return 0;
  return Math.min(1, m);
}

/**
 * walkSpeed = baseWalkSpeed x speedMultiplier x stickMagnitude (m/s).
 *
 * @example
 * walkSpeed(1.6, 1.3, 1); // 2.08
 */
export function walkSpeed(baseWalkSpeed: number, speedMultiplier: number, magnitude: number): number {
  return baseWalkSpeed * speedMultiplier * magnitude;
}

/**
 * Pushes the circle at `p` (radius `r`) out of one box along the shortest way, moving it
 * by at most `maxPush` metres. Mutates `p`; returns nothing.
 */
function pushOut(p: DogPosition, r: number, o: Obstacle, maxPush: number): void {
  const cx = Math.min(o.maxX, Math.max(o.minX, p.x));
  const cz = Math.min(o.maxZ, Math.max(o.minZ, p.z));
  const dx = p.x - cx;
  const dz = p.z - cz;
  const dist = Math.hypot(dx, dz);
  if (dist >= r) return;
  let nx: number;
  let nz: number;
  let depth: number;
  if (dist > 1e-9) {
    nx = dx / dist;
    nz = dz / dist;
    depth = r - dist;
  } else {
    // Centre inside the box: leave through the nearest face.
    const left = p.x - o.minX;
    const right = o.maxX - p.x;
    const near = p.z - o.minZ;
    const far = o.maxZ - p.z;
    const m = Math.min(left, right, near, far);
    nx = 0;
    nz = 0;
    if (m === left) nx = -1;
    else if (m === right) nx = 1;
    else if (m === near) nz = -1;
    else nz = 1;
    depth = m + r;
  }
  const d = Math.min(depth, maxPush);
  p.x += nx * d;
  p.z += nz * d;
}

function overlaps(p: DogPosition, r: number, o: Obstacle): boolean {
  const cx = Math.min(o.maxX, Math.max(o.minX, p.x));
  const cz = Math.min(o.maxZ, Math.max(o.minZ, p.z));
  return Math.hypot(p.x - cx, p.z - cz) < r;
}

function blocking(obstacles: readonly Obstacle[], passUnder: number): Obstacle[] {
  return obstacles.filter((o) => (o.bottomY ?? 0) < passUnder);
}

function clampBounds(p: DogPosition, r: number, b: WalkBounds | undefined): void {
  if (!b) return;
  p.x = Math.min(b.maxX - r, Math.max(b.minX + r, p.x));
  p.z = Math.min(b.maxZ - r, Math.max(b.minZ + r, p.z));
}

/**
 * Advances the dog by one frame. Pure: returns a new position, mutates nothing.
 * Direction follows the yaw; speed follows walkSpeed(). Motion is split into sub-steps
 * no longer than half the body radius so a fast dog cannot tunnel through a thin wall,
 * and each sub-step is pushed out of any obstacle along its normal, which slides the
 * dog along walls. A dog already wedged inside an obstacle (spawn, moving box) is
 * pushed out by at most `unstickPushMax` per frame, never teleported.
 *
 * Not thread-safe; allocates one small object per call (a few per frame is fine).
 *
 * @param pos current floor position
 * @param req stick, yaw and Boss values
 * @param tuning fixed tuning from config
 * @param obstacles box footprints (tables, chairs, walls)
 * @param dt seconds since the last frame
 * @param bounds optional walkable rectangle
 * @example
 * const next = stepDog({ x: 0, z: 0 }, { stick: { x: 0, y: 1 }, yaw: 0, speedMultiplier: 1.3 },
 *   tuning, boxes, 1 / 60);
 */
export function stepDog(
  pos: DogPosition,
  req: MoveRequest,
  tuning: MovementTuning,
  obstacles: readonly Obstacle[],
  dt: number,
  bounds?: WalkBounds,
): DogPosition {
  if (!Number.isFinite(dt) || !Number.isFinite(req.speedMultiplier)) return { x: pos.x, z: pos.z };
  const r = req.bodyRadius !== undefined && req.bodyRadius > 0 ? req.bodyRadius : tuning.defaultRadius;
  const solid = blocking(obstacles, tuning.passUnderHeight);
  const p: DogPosition = { x: pos.x, z: pos.z };

  // Wedged at frame start: gentle capped push-out only.
  for (const o of solid) pushOut(p, r, o, tuning.unstickPushMax);
  // Still overlapping an obstacle after the capped push: the dog started wedged, so its
  // sub-steps must not snap it out (no teleport); only step-caused overlap is fully resolved.
  const wedged = solid.some((o) => overlaps(p, r, o));
  const stepPush = wedged ? tuning.unstickPushMax : Infinity;

  const mag = stickMagnitude(req.stick.x, req.stick.y, tuning.deadzone);
  if (mag > 0 && dt > 0) {
    const raw = Math.hypot(req.stick.x, req.stick.y);
    const sx = req.stick.x / raw;
    const sy = req.stick.y / raw;
    const sin = Math.sin(req.yaw);
    const cos = Math.cos(req.yaw);
    // Forward = (-sin, -cos); right = (cos, -sin).
    const dirX = -sin * sy + cos * sx;
    const dirZ = -cos * sy - sin * sx;
    const speed = walkSpeed(tuning.baseWalkSpeed, req.speedMultiplier, mag) * (req.speedBoost ?? 1);
    const dist = speed * dt;
    const steps = Math.max(1, Math.ceil(dist / (r * 0.5)));
    const sd = dist / steps;
    for (let i = 0; i < steps; i++) {
      p.x += dirX * sd;
      p.z += dirZ * sd;
      // Two passes settle corners where two faces meet.
      for (let k = 0; k < 2; k++) for (const o of solid) pushOut(p, r, o, stepPush);
      clampBounds(p, r, bounds);
    }
  }
  return p;
}
