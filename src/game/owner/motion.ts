// Owner / NPC scripted motion (production/epics/owner-reaction/story-004-owner-motion.md,
// design/gdd/owner-reaction.md). Pure TypeScript, no three import: the NPC models are static
// meshes (no rig, no clips), so a reaction is a short script of waypoints, turns, hops, leans
// and arm raises sampled by time. All numbers live in data/owner-reactions.json
// (`motions`, `scene_motions`, `motion_anchors`, `motion_defaults`).

/** Where a move step goes: a name ("home", "dog", or a scene anchor) or [dx, dz] relative to home. */
export type MotionTarget = string | [number, number];

/** How a step's progress is shaped. */
export type EaseName = 'linear' | 'in_out' | 'out';

/** One step of a motion. Steps run one after another; unset tilt/arm carry over from the previous step. */
export interface MotionStep {
  /** Step length, seconds (> 0). */
  dur: number;
  /** Walk to this target during the step (omit = stand still). */
  to?: MotionTarget;
  /** Stop this far short of the target (metres), e.g. in front of the dog. */
  stop_short_m?: number;
  /** Facing: "dog", "home", "travel" (direction of the move), an anchor name, or "keep" (default). */
  face?: string;
  ease?: EaseName;
  /** Hops: height = amp_m * |sin(2*pi*hz*t)| over the step. */
  bob?: { amp_m: number; hz: number };
  /** Forward lean at the end of the step, degrees (negative = lean back). */
  tilt_deg?: number;
  /** Arm raise at the end of the step, 0..1. */
  arm?: number;
  /** Hide the NPC from this step on (a thief that left through the door). */
  hide?: boolean;
}

/** A named motion: its steps. */
export interface MotionDef {
  steps: MotionStep[];
}

/** Shape of the motion part of data/owner-reactions.json. */
export interface MotionData {
  /** turn_s: facing change time; reduced_amplitude_scale: factor on hops/lean/arms with reduced motion; arm_sway_*: the roll that stands in for arms on a rig-less model. */
  motion_defaults: { turn_s: number; reduced_amplitude_scale: number; arm_sway_rad: number; arm_sway_hz: number };
  motion_anchors: Record<string, Record<string, { x: number; z: number }>>;
  motions: Record<string, MotionDef>;
  /** scene id -> pose (or "*") -> a motion, or the name of one in `motions`. */
  scene_motions?: Record<string, Record<string, MotionDef | string>>;
}

/** World facts a motion is resolved against. */
export interface MotionContext {
  home: { x: number; z: number; yaw: number };
  dog: { x: number; z: number };
  anchors: Record<string, { x: number; z: number }>;
  /** Seconds a facing change takes (motion_defaults.turn_s). */
  turnS: number;
}

/** One sampled instant. */
export interface MotionSample {
  x: number;
  z: number;
  /** Facing, radians, same convention as Npc.faceTowards (atan2(-dx, -dz)). */
  yaw: number;
  /** Height above the floor, metres. */
  bob: number;
  /** Forward lean, radians. */
  tilt: number;
  /** Arm raise 0..1. */
  armRaise: number;
  visible: boolean;
}

/** Yaw that looks from (ax, az) at (bx, bz). */
export function yawTo(ax: number, az: number, bx: number, bz: number): number {
  return Math.atan2(-(bx - ax), -(bz - az));
}

/** Shortest signed angle from a to b, radians. */
export function angleDelta(a: number, b: number): number {
  return Math.atan2(Math.sin(b - a), Math.cos(b - a));
}

/** Eases 0..1 progress. */
export function ease(name: EaseName | undefined, u: number): number {
  const x = Math.min(1, Math.max(0, Number.isFinite(u) ? u : 0));
  if (name === 'in_out') return x * x * (3 - 2 * x);
  if (name === 'out') return 1 - (1 - x) * (1 - x);
  return x;
}

/** Total length of a motion, seconds. */
export function motionDuration(def: MotionDef): number {
  return def.steps.reduce((s, st) => s + Math.max(0, st.dur), 0);
}

/** Picks the motion for a pose in a scene (scene override, scene "*", then the global one). Null if none. */
export function resolveMotion(data: MotionData, sceneId: string, pose: string): MotionDef | null {
  const byName = (v: MotionDef | string | undefined): MotionDef | null =>
    v === undefined ? null : typeof v === 'string' ? data.motions[v] ?? null : v;
  const sc = data.scene_motions?.[sceneId];
  return byName(sc?.[pose]) ?? byName(sc?.['*']) ?? data.motions[pose] ?? null;
}

function resolveTarget(t: MotionTarget | undefined, ctx: MotionContext): { x: number; z: number } | null {
  if (t === undefined) return null;
  if (Array.isArray(t)) return { x: ctx.home.x + (Number(t[0]) || 0), z: ctx.home.z + (Number(t[1]) || 0) };
  if (t === 'home') return ctx.home;
  if (t === 'dog') return ctx.dog;
  return ctx.anchors[t] ?? ctx.home;
}

/**
 * Samples a motion at time `t` seconds (clamped to [0, duration]; after the end it holds the last pose).
 * Deterministic and never NaN. `amp` scales hops, lean and arms (reduced motion), not the walking.
 * @example
 * const s = sampleMotion(def, 1.2, ctx, reduced ? 0.35 : 1);
 */
export function sampleMotion(def: MotionDef, t: number, ctx: MotionContext, amp = 1): MotionSample {
  const a = Number.isFinite(amp) ? amp : 1;
  let x = ctx.home.x, z = ctx.home.z, yaw = ctx.home.yaw, tilt = 0, arm = 0, visible = true, bob = 0;
  let left = Number.isFinite(t) ? Math.max(0, t) : 0;
  for (const st of def.steps) {
    const dur = Math.max(1e-4, st.dur);
    const local = Math.min(left, dur);
    const u = local / dur;
    const k = ease(st.ease, u);
    // Move.
    const sx = x, sz = z;
    let ex = sx, ez = sz;
    const target = resolveTarget(st.to, ctx);
    if (target) {
      const dx = target.x - sx, dz = target.z - sz, d = Math.hypot(dx, dz);
      const short = Math.max(0, st.stop_short_m ?? 0);
      const reach = d > short ? (d - short) / d : 0;
      ex = sx + dx * reach; ez = sz + dz * reach;
    }
    x = sx + (ex - sx) * k; z = sz + (ez - sz) * k;
    // Face.
    let want = yaw;
    const face = st.face ?? 'keep';
    if (face === 'travel') { if (Math.hypot(ex - sx, ez - sz) > 0.05) want = yawTo(sx, sz, ex, ez); }
    else if (face === 'dog') want = yawTo(ex, ez, ctx.dog.x, ctx.dog.z);
    else if (face === 'home') want = ctx.home.yaw;
    else if (face !== 'keep' && ctx.anchors[face]) want = yawTo(ex, ez, ctx.anchors[face]!.x, ctx.anchors[face]!.z);
    const turnU = ease('in_out', Math.min(1, local / Math.max(1e-3, Math.min(dur, ctx.turnS))));
    const yawEnd = yaw + angleDelta(yaw, want);
    const nextYaw = yaw + (yawEnd - yaw) * turnU;
    // Lean / arms / hop / hide.
    const tiltEnd = st.tilt_deg === undefined ? tilt : (st.tilt_deg * Math.PI) / 180 * a;
    const armEnd = st.arm === undefined ? arm : Math.min(1, Math.max(0, st.arm * a));
    const nextTilt = tilt + (tiltEnd - tilt) * k;
    const nextArm = arm + (armEnd - arm) * k;
    bob = st.bob ? Math.abs(Math.sin(2 * Math.PI * st.bob.hz * local)) * st.bob.amp_m * a : 0;
    if (st.hide && u >= 1) visible = false;
    yaw = nextYaw; tilt = nextTilt; arm = nextArm;
    left -= dur;
    if (left <= 0) {
      // At or inside this step: the sampled values are the state at `local`.
      return finish(x, z, yaw, bob, tilt, arm, visible, ctx);
    }
    // Step finished: carry its end state (bob is a hop, it lands).
    bob = 0;
    if (st.hide) visible = false;
  }
  return finish(x, z, yaw, 0, tilt, arm, visible, ctx);
}

function finish(x: number, z: number, yaw: number, bob: number, tilt: number, armRaise: number, visible: boolean, ctx: MotionContext): MotionSample {
  const ok = (n: number, fb: number): number => (Number.isFinite(n) ? n : fb);
  return { x: ok(x, ctx.home.x), z: ok(z, ctx.home.z), yaw: ok(yaw, ctx.home.yaw), bob: ok(bob, 0), tilt: ok(tilt, 0), armRaise: ok(armRaise, 0), visible };
}

/** Axis-aligned blocker for NPC paths (same fields as the parsed scene colliders). */
export interface Blocker { minX: number; maxX: number; minZ: number; maxZ: number; bottomY?: number }

/** True when a disc at (x, z) with `radius` touches a blocker that cannot be walked under (bottomY < 0.5). */
export function isBlocked(x: number, z: number, radius: number, blockers: readonly Blocker[]): boolean {
  for (const b of blockers) {
    if ((b.bottomY ?? 0) >= 0.5) continue;
    if (x > b.minX - radius && x < b.maxX + radius && z > b.minZ - radius && z < b.maxZ + radius) return true;
  }
  return false;
}

/** True when the straight segment a->b stays clear of every blocker (sampled every ~5 cm). */
export function segmentClear(ax: number, az: number, bx: number, bz: number, radius: number, blockers: readonly Blocker[]): boolean {
  const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 0.05));
  for (let i = 0; i <= n; i++) {
    const f = i / n;
    if (isBlocked(ax + (bx - ax) * f, az + (bz - az) * f, radius, blockers)) return false;
  }
  return true;
}

/** Lists problems in the motion data (empty = fine): a pose without motion, bad durations, anchors missing in a scene that plays the motion (`used` = the scene/pose pairs in the reaction data; omitted = all). */
export function validateMotionData(data: MotionData, poses: readonly string[], sceneIds: readonly string[], used?: readonly (readonly [string, string])[]): string[] {
  const out: string[] = [];
  const checkSteps = (label: string, def: MotionDef): void => {
    if (!def.steps?.length) { out.push(`${label}: no steps`); return; }
    def.steps.forEach((s, i) => {
      if (!(s.dur > 0) || !Number.isFinite(s.dur)) out.push(`${label}[${i}]: dur must be > 0`);
    });
  };
  for (const [name, def] of Object.entries(data.motions)) checkSteps(`motions.${name}`, def);
  for (const [sc, table] of Object.entries(data.scene_motions ?? {})) {
    for (const [pose, v] of Object.entries(table)) {
      if (typeof v === 'string') { if (!data.motions[v]) out.push(`scene_motions.${sc}.${pose}: unknown motion "${v}"`); }
      else checkSteps(`scene_motions.${sc}.${pose}`, v);
    }
  }
  for (const sc of sceneIds) {
    const known = new Set(['home', 'dog', ...Object.keys(data.motion_anchors?.[sc] ?? {})]);
    for (const p of poses) {
      const def = resolveMotion(data, sc, p);
      if (!def) { out.push(`no motion for ${sc}/${p}`); continue; }
      if (used && !used.some(([us, up]) => us === sc && up === p)) continue; // never played here: anchors not needed
      for (const st of def.steps) {
        if (typeof st.to === 'string' && !known.has(st.to)) out.push(`${sc}/${p}: unknown anchor "${st.to}"`);
        if (st.face && !['keep', 'travel', 'dog', 'home'].includes(st.face) && !known.has(st.face)) out.push(`${sc}/${p}: unknown face "${st.face}"`);
      }
    }
  }
  return out;
}
