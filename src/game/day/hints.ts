// Situation trigger locking and find-NPC hints (design/gdd/day-flow-scenes.md rules 4 and 6,
// TR-day-002, TR-day-003, ADR-0002). Pure TypeScript, no three import.
// Listens to Day Flow events; the arrow shape and NPC walk animation are engine-layer (out of scope).
//
// Timeline per scene (clock seconds from `day:sceneChanged`, no zone entry yet):
//   >= findHintAfterS  -> emits `hint:arrow` visible=true (once)
//   >= autoLeadAfterS  -> emits `hint:autoLead` (once)
// Zone entry (`day:handover`) hides the arrow, stops the timers, and for a choice scene
// emits `dog:lock` locked=true so the dog cannot leave the zone while Situation is open.
// The lock is released on the next `day:sceneChanged` or on `day:ended`.

import type { EventBus } from '../core/event-bus';
import type { GameEvents } from '../core/events';
import type { ConfigData } from '../data/load-all';
import type { Clock, DayEvents, DayStory } from './day-flow';

/** Events the hint module listens to and emits (a subset of the shared GameEvents). */
export type HintEvents = DayEvents & Pick<GameEvents, 'hint:arrow' | 'hint:autoLead' | 'dog:lock'>;

/** Tuning values, read from data/config.json. */
export interface HintTuning {
  findHintAfterS: number;
  autoLeadAfterS: number;
}

/** Reads hint tuning from config; throws when a key is missing or the order is invalid. */
export function readHintTuning(config: ConfigData): HintTuning {
  const get = (key: string): number => {
    const v = (config[key] as { value?: unknown } | undefined)?.value;
    if (typeof v !== 'number') throw new Error(`config.json: missing numeric "${key}.value"`);
    return v;
  };
  const tuning = { findHintAfterS: get('find_hint_after_s'), autoLeadAfterS: get('auto_lead_after_s') };
  if (tuning.autoLeadAfterS < tuning.findHintAfterS) {
    throw new Error('config.json: auto_lead_after_s must be >= find_hint_after_s');
  }
  return tuning;
}

/** Dependencies of createHints. */
export interface HintDeps {
  bus: EventBus<HintEvents>;
  story: DayStory;
  clock: Clock;
  tuning: HintTuning;
}

/** Handle of the hint module. */
export interface Hints {
  /** Checks timers against the clock; call once per frame. */
  update(): void;
  /** True while dog movement is locked by an open Situation. */
  readonly locked: boolean;
  /** Stops listening to the bus. */
  dispose(): void;
}

/** Creates the hint/lock module. */
export function createHints(deps: HintDeps): Hints {
  const { bus, story, clock, tuning } = deps;
  let sceneId: string | null = null;
  let sceneStart = 0;
  let waiting = false; // scene started, zone not entered yet
  let arrowShown = false;
  let autoLed = false;
  let locked = false;

  const npcOf = (id: string): string | undefined => story.scenes.find((s) => s.id === id)?.npc;

  const setLock = (value: boolean, id: string): void => {
    if (locked === value) return;
    locked = value;
    bus.emit('dog:lock', { locked: value, sceneId: id });
  };

  const onSceneChanged = (p: { sceneId: string }): void => {
    if (locked && sceneId !== null) setLock(false, sceneId);
    sceneId = p.sceneId;
    sceneStart = clock.now();
    waiting = true;
    arrowShown = false;
    autoLed = false;
  };
  const onHandover = (p: { sceneId: string; kind: 'choice' | 'fetch' }): void => {
    waiting = false;
    if (arrowShown) {
      arrowShown = false;
      bus.emit('hint:arrow', { sceneId: p.sceneId, npc: npcOf(p.sceneId), visible: false });
    }
    // Fetch moves the dog around the yard, so only Situation (choice) locks it.
    if (p.kind === 'choice') setLock(true, p.sceneId);
  };
  const onEnded = (): void => {
    waiting = false;
    if (sceneId !== null) setLock(false, sceneId);
  };
  bus.on('day:sceneChanged', onSceneChanged);
  bus.on('day:handover', onHandover);
  bus.on('day:ended', onEnded);

  return {
    update(): void {
      if (!waiting || sceneId === null) return;
      const elapsed = clock.now() - sceneStart;
      if (!arrowShown && elapsed >= tuning.findHintAfterS) {
        arrowShown = true;
        bus.emit('hint:arrow', { sceneId, npc: npcOf(sceneId), visible: true });
      }
      if (!autoLed && elapsed >= tuning.autoLeadAfterS) {
        autoLed = true;
        bus.emit('hint:autoLead', { sceneId, npc: npcOf(sceneId) });
      }
    },
    get locked(): boolean { return locked; },
    dispose(): void {
      bus.off('day:sceneChanged', onSceneChanged);
      bus.off('day:handover', onHandover);
      bus.off('day:ended', onEnded);
    },
  };
}
