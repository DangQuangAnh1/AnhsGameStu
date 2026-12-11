// Interact zones and the movement lock (TR-input-003).
// Pure logic, no three import (ADR-0002). Radius arrives by DI from data/config.json.
// Design: design/gdd/dog-controller-xr-input.md Core Rules 8 and 9, States Free/Locked.

import type { EventBus } from '../core/event-bus';
import type { GameEvents } from '../core/events';
import type { DogPosition } from './movement';

/** Events the zone tracker emits (a subset of the shared GameEvents). */
export type InteractZoneEvents = Pick<GameEvents, 'zone:entered' | 'zone:left'>;

/** An NPC that has a situation. */
export interface ZoneNpc {
  id: string;
  x: number;
  z: number;
}

/** Slice of data/config.json read here. */
export interface InteractZoneConfig {
  interact_radius: { value: number };
}

/** Reads INTERACT_RADIUS from config. */
export function interactRadiusFromConfig(c: InteractZoneConfig): number {
  return c.interact_radius.value;
}

/** Handle returned by createInteractZones. */
export interface InteractZones {
  /**
   * Call once per frame with the dog position and the current NPC list. Emits
   * zone:entered / zone:left on edges only. Distance <= radius counts as inside.
   */
  update(pos: DogPosition, npcs: readonly ZoneNpc[]): void;
  /** Lock or unlock locomotion (Owner Reaction, ending screen). Pointing is unaffected. */
  setLocked(locked: boolean): void;
  /** True while locomotion is locked. */
  isLocked(): boolean;
  /**
   * Filters a MoveRequest stick: returns zero while Locked, the stick otherwise.
   * Pointing and confirm do not pass through here, so they keep working.
   */
  gateStick(stick: { x: number; y: number }): { x: number; y: number };
  /** Forgets which zones the dog is in (scene change); next update re-emits entries. */
  reset(): void;
}

/**
 * Creates a zone tracker.
 *
 * @param bus injected event bus
 * @param radius INTERACT_RADIUS in metres
 * @example
 * const zones = createInteractZones(bus, interactRadiusFromConfig(config));
 * zones.update(dogPos, [{ id: 'mom', x: 2, z: 0 }]);
 * const stick = zones.gateStick(frame.move);
 */
export function createInteractZones(bus: EventBus<InteractZoneEvents>, radius: number): InteractZones {
  const inside = new Set<string>();
  let locked = false;
  return {
    update(pos, npcs) {
      const present = new Set<string>();
      for (const n of npcs) {
        present.add(n.id);
        const d = Math.hypot(pos.x - n.x, pos.z - n.z);
        if (d <= radius) {
          if (!inside.has(n.id)) {
            inside.add(n.id);
            bus.emit('zone:entered', { npc: n.id });
          }
        } else if (inside.delete(n.id)) {
          bus.emit('zone:left', { npc: n.id });
        }
      }
      // An NPC that vanished while the dog was inside counts as left.
      for (const id of [...inside]) {
        if (!present.has(id)) {
          inside.delete(id);
          bus.emit('zone:left', { npc: id });
        }
      }
    },
    setLocked(l) {
      locked = l;
    },
    isLocked() {
      return locked;
    },
    gateStick(stick) {
      return locked ? { x: 0, y: 0 } : stick;
    },
    reset() {
      inside.clear();
    },
  };
}
