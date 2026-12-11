// Reads data/scenes/<id>.json into the typed layout the scene builder and the movement code use.
// Implements design/gdd/world-asset-loading.md (scene layout files) for story day-flow-scenes/004.
// Pure TypeScript, no three import. A scene may borrow another scene's shell/layout with `reuse`
// (Pet Town and the night living room reuse the kitchen shell with a tint).

import type { Obstacle, WalkBounds } from '../dog/movement';
import type { SceneLayout } from '../data/load-all';

/** A floor point with a facing, metres and degrees. */
export interface Spawn {
  x: number;
  z: number;
  yawDeg: number;
}

/** One prop placed in a scene. */
export interface PropPlacement {
  asset: string;
  position: [number, number, number];
  yawDeg: number;
  /** Uniform scale of the model (default 1), e.g. a smaller sofa (story world-asset-loading/005). */
  scale: number;
}

/** The single NPC of a scene (owner, shopkeeper, thief). */
export interface NpcSpec {
  id: string;
  asset: string;
  /**
   * Height of the model origin above the floor, metres (default 0). A half-body model
   * (the shopkeeper behind the counter, story world-asset-loading/005) sets it so the cut
   * sits below the counter top.
   */
  y: number;
  /** True when the NPC stands behind a counter: the interact radius grows by config npc_behind_counter_radius_bonus_m. */
  behindCounter?: boolean;
}

/** Look of a scene on top of its shell. */
export interface SceneLook {
  /** Colour multiplied onto the shell and prop materials. */
  tint: string;
  /** Colour of the lights. */
  light: string;
  lightIntensity: number;
  /** Sky or void colour behind the walls. */
  background: string;
}

/**
 * A flat light ceiling drawn under the shell's own (story world-asset-loading/005: the shells'
 * dark ceilings filled a third of the dog's view). Rectangle in floor coordinates, metres.
 */
export interface CeilingSpec extends WalkBounds {
  /** Height of the panel, just under the shell's ceiling. */
  y: number;
  /** Unlit colour of the panel. */
  color: string;
}

/** Everything the loop needs to build and walk one scene. */
export interface SceneSpec {
  id: string;
  /** Asset id of the environment shell (e.g. "env-bep"), or null for none (placeholder floor). */
  shell: string | null;
  walkable: WalkBounds;
  colliders: Obstacle[];
  dog: Spawn;
  owner: Spawn;
  props: PropPlacement[];
  npc: NpcSpec;
  look: SceneLook;
  /** Area where fetch balls may appear (yard only). */
  fetchArea: WalkBounds | null;
  /** Light ceiling panel, or null for none (outdoor scenes). */
  ceiling: CeilingSpec | null;
  /** Ids of data warnings (fell back to a default). */
  warnings: string[];
}

const DEFAULT_LOOK: SceneLook = { tint: '#FFFFFF', light: '#FFFFFF', lightIntensity: 1, background: '#8FB8DE' };
const DEFAULT_WALK: WalkBounds = { minX: -2, maxX: 2, minZ: -5, maxZ: 0 };
const DEFAULT_NPC: NpcSpec = { id: 'owner', asset: 'npc-chu-nha', y: 0 };

type Raw = Record<string, unknown>;
const isObj = (v: unknown): v is Raw => typeof v === 'object' && v !== null && !Array.isArray(v);
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const isHex = (v: unknown): v is string => typeof v === 'string' && /^#[0-9A-Fa-f]{6}$/.test(v);

function bounds(raw: unknown): WalkBounds | null {
  if (!isObj(raw) || !isNum(raw.minX) || !isNum(raw.maxX) || !isNum(raw.minZ) || !isNum(raw.maxZ)) return null;
  return { minX: raw.minX, maxX: raw.maxX, minZ: raw.minZ, maxZ: raw.maxZ };
}

function ceiling(raw: unknown): CeilingSpec | null {
  const b = bounds(raw);
  if (!b || !isObj(raw) || !isNum(raw.y) || !isHex(raw.color)) return null;
  return { ...b, y: raw.y, color: raw.color };
}

function spawn(raw: unknown): Spawn | null {
  if (!isObj(raw) || !isNum(raw.x) || !isNum(raw.z)) return null;
  return { x: raw.x, z: raw.z, yawDeg: isNum(raw.yawDeg) ? raw.yawDeg : 0 };
}

function colliders(raw: unknown, warnings: string[], id: string): Obstacle[] {
  if (!Array.isArray(raw)) return [];
  const out: Obstacle[] = [];
  raw.forEach((c, i) => {
    if (!isObj(c) || !isNum(c.x) || !isNum(c.z) || !isNum(c.w) || !isNum(c.d)) {
      warnings.push(`${id}: colliders[${i}] needs x, z, w, d; skipped`);
      return;
    }
    out.push({
      minX: c.x - c.w / 2, maxX: c.x + c.w / 2, minZ: c.z - c.d / 2, maxZ: c.z + c.d / 2,
      bottomY: isNum(c.bottomY) ? c.bottomY : 0,
    });
  });
  return out;
}

function props(raw: unknown, warnings: string[], id: string): PropPlacement[] {
  if (!Array.isArray(raw)) return [];
  const out: PropPlacement[] = [];
  raw.forEach((p, i) => {
    const pos = isObj(p) ? p.position : undefined;
    if (!isObj(p) || typeof p.asset !== 'string' || !Array.isArray(pos) || pos.length !== 3 || !pos.every(isNum)) {
      warnings.push(`${id}: props[${i}] needs asset and position [x,y,z]; skipped`);
      return;
    }
    out.push({
      asset: p.asset, position: [pos[0], pos[1], pos[2]], yawDeg: isNum(p.yawDeg) ? p.yawDeg : 0,
      scale: isNum(p.scale) && p.scale > 0 ? p.scale : 1,
    });
  });
  return out;
}

/**
 * Builds the SceneSpec of `id`. `layouts` holds every loaded scene file; a scene with `reuse`
 * takes the shell, walkable area, colliders, spawns and props of that scene and only
 * overrides its look and NPC. Missing pieces fall back to defaults with a warning; never throws.
 *
 * @example
 * const kitchen = parseSceneSpec('kitchen', data.scenes);
 * kitchen.dog; // { x: 0, z: -0.8, yawDeg: 0 }
 */
export function parseSceneSpec(id: string, layouts: Readonly<Record<string, SceneLayout>>): SceneSpec {
  const warnings: string[] = [];
  const own = (layouts[id] ?? {}) as Raw;
  if (!layouts[id]) warnings.push(`${id}: no scene layout file, using defaults`);
  const reuseId = typeof own.reuse === 'string' ? own.reuse : undefined;
  const base = reuseId ? ((layouts[reuseId] ?? {}) as Raw) : own;
  if (reuseId && !layouts[reuseId]) warnings.push(`${id}: reuse "${reuseId}" not found`);

  const walkable = bounds(base.walkable) ?? (warnings.push(`${id}: no walkable area, using default`), DEFAULT_WALK);
  const dog = spawn(isObj(base.spawns) ? base.spawns.dog : undefined)
    ?? (warnings.push(`${id}: no dog spawn, using area centre`), {
      x: (walkable.minX + walkable.maxX) / 2, z: walkable.maxZ - 0.5, yawDeg: 0,
    });
  const owner = spawn(isObj(base.spawns) ? base.spawns.owner : undefined)
    ?? (warnings.push(`${id}: no owner spawn, using far end`), {
      x: (walkable.minX + walkable.maxX) / 2, z: walkable.minZ + 0.6, yawDeg: 180,
    });

  const npcRaw = own.npc;
  const npc: NpcSpec = isObj(npcRaw) && typeof npcRaw.id === 'string' && typeof npcRaw.asset === 'string'
    ? { id: npcRaw.id, asset: npcRaw.asset, y: isNum(npcRaw.y) ? npcRaw.y : 0, behindCounter: npcRaw.behindCounter === true } : DEFAULT_NPC;

  const look: SceneLook = {
    tint: isHex(own.tint) ? own.tint : DEFAULT_LOOK.tint,
    light: isHex(own.light) ? own.light : DEFAULT_LOOK.light,
    lightIntensity: isNum(own.light_intensity) ? own.light_intensity : DEFAULT_LOOK.lightIntensity,
    background: isHex(own.background) ? own.background : DEFAULT_LOOK.background,
  };

  return {
    id,
    shell: typeof base.shell === 'string' ? base.shell : null,
    walkable,
    colliders: colliders(base.colliders, warnings, id),
    dog,
    owner,
    props: props(base.props, warnings, id),
    npc,
    look,
    fetchArea: bounds(own.fetchArea),
    ceiling: ceiling(own.ceiling),
    warnings,
  };
}
