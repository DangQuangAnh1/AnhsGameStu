// Boss signature traits. Implements design/gdd/boss-traits.md Core Rules 3-5 and
// Formulas "Thoi gian nhat bong hieu dung"; story boss-traits/002 (TR-boss-003).
// Pure TypeScript: no three import, no globals; the bus and tuning are injected.
// Animation is only a flag/event; the engine layer draws it later.

import type { EventBus } from '../core/event-bus';
import type { GameEvents } from '../core/events';
import type { ConfigData } from '../data/load-all';
import type { BossRecord } from './boss-data';

/** Tuning values read from data/config.json (boss_* keys) and the owning GDDs. */
export interface TraitConfig {
  /** Seconds standing still before the tail-chase starts (FIDGET_AFTER_S). */
  fidgetAfterS: number;
  /** Length of the tail-chase animation in seconds. */
  fidgetDurationS: number;
  /** Extra interact radius in metres for the guard Boss (GUARD_RADIUS_BONUS). */
  guardRadiusBonus: number;
  /** Base interact radius in metres (Dog Controller INTERACT_RADIUS). */
  interactRadius: number;
}

/** Events this module emits (a subset of the shared GameEvents). */
export type BossEvents = Pick<GameEvents, 'boss:fidgetStarted' | 'boss:fidgetEnded' | 'zone:entered' | 'zone:left'>;

/** Reads the trait tuning from data/config.json; throws when a key is missing (no hidden literals). */
export function traitConfigFromConfig(config: ConfigData): TraitConfig {
  const get = (key: string): number => {
    const v = (config[key] as { value?: unknown } | undefined)?.value;
    if (typeof v !== 'number' || !Number.isFinite(v)) throw new Error(`config.json: missing numeric "${key}.value"`);
    return v;
  };
  return {
    fidgetAfterS: get('boss_fidget_after_s'),
    fidgetDurationS: get('boss_fidget_duration_s'),
    guardRadiusBonus: get('boss_guard_radius_bonus'),
    interactRadius: get('interact_radius'),
  };
}

/**
 * Effective ball-fetch time: `baseSeconds + bonusSeconds * ballsBroughtBack`.
 * Ball Fetch calls this each time a ball is brought back.
 *
 * @example effectiveSeconds(60, 1, 5) // 65
 */
export function effectiveSeconds(baseSeconds: number, bonusSeconds: number, ballsBroughtBack: number): number {
  return baseSeconds + bonusSeconds * ballsBroughtBack;
}

/**
 * Interact radius for `boss` in `sceneId`: the base radius, plus the guard bonus
 * only when the Boss lists that scene in `guardScenes` (Thay Do in the dark scene).
 */
export function interactRadiusFor(boss: BossRecord, sceneId: string, cfg: TraitConfig): number {
  return boss.guardScenes.includes(sceneId) ? cfg.interactRadius + cfg.guardRadiusBonus : cfg.interactRadius;
}

/**
 * Tail-chase state for a Boss with the `fidget` signature. Call `update` every
 * frame. It never locks control: `fidgeting` is only a visual flag, so the
 * caller keeps processing movement input as usual.
 * States: Idle (timer counting) -> Fidgeting (flag set) -> Idle.
 */
export class FidgetTracker {
  private idleS = 0;
  private fidgetS = 0;
  private active = false;

  constructor(
    private readonly boss: BossRecord,
    private readonly cfg: TraitConfig,
    private readonly bus: EventBus<BossEvents>,
  ) {}

  /** True while the tail-chase animation should play. */
  get fidgeting(): boolean {
    return this.active;
  }

  /**
   * Advances the tracker.
   * @param dt seconds since last frame.
   * @param hasInput true when the player gives movement (analog) input this frame.
   */
  update(dt: number, hasInput: boolean): void {
    if (this.boss.signature !== 'fidget') return;
    if (hasInput) {
      this.idleS = 0;
      this.stop();
      return;
    }
    if (this.active) {
      this.fidgetS += dt;
      if (this.fidgetS >= this.cfg.fidgetDurationS) {
        this.stop();
        this.idleS = 0;
      }
      return;
    }
    this.idleS += dt;
    if (this.idleS >= this.cfg.fidgetAfterS) {
      this.active = true;
      this.fidgetS = 0;
      this.bus.emit('boss:fidgetStarted', { boss: this.boss.id });
    }
  }

  /** Cuts the animation at once (GDD Edge Cases: entering an interact zone) and restarts the idle timer. */
  interrupt(): void {
    this.idleS = 0;
    this.stop();
  }

  private stop(): void {
    if (!this.active) return;
    this.active = false;
    this.fidgetS = 0;
    this.bus.emit('boss:fidgetEnded', { boss: this.boss.id });
  }
}

/**
 * Emits `zone:entered` once when the dog first comes within the Boss's
 * interact radius of an NPC, and `zone:left` when it leaves (payload `{ npc }`, the same events Day Flow listens to). Uses the
 * Boss- and scene-adjusted radius, so Thay Do triggers from farther in the dark scene.
 * An optional FidgetTracker is interrupted on entry.
 */
export class InteractZoneTracker {
  private readonly inside = new Set<string>();

  constructor(
    private readonly boss: BossRecord,
    private readonly cfg: TraitConfig,
    private readonly bus: EventBus<BossEvents>,
    private readonly fidget?: FidgetTracker,
  ) {}

  /** Forgets which zones the dog is in (call on scene change); the next update re-emits entries. */
  reset(): void {
    this.inside.clear();
  }

  /**
   * Reports the current distance (metres) to NPC `npcId` in scene `sceneId`.
   * Inside means distance <= radius.
   */
  update(npcId: string, sceneId: string, distance: number): void {
    const radius = interactRadiusFor(this.boss, sceneId, this.cfg);
    const isInside = distance <= radius;
    const was = this.inside.has(npcId);
    if (isInside && !was) {
      this.inside.add(npcId);
      this.fidget?.interrupt();
      this.bus.emit('zone:entered', { npc: npcId });
    } else if (!isInside && was) {
      this.inside.delete(npcId);
      this.bus.emit('zone:left', { npc: npcId });
    }
  }
}
