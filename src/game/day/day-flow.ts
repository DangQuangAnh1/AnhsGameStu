// Day Flow state machine (design/gdd/day-flow-scenes.md, TR-day-001, ADR-0002).
// Pure TypeScript, no three import. Order of scenes is the order of story.scenes
// (Bep, Cua-hang, San, Phong-khach); after the last one the day ends (Ending).
// Out of scope here: Situation triggering and hints (story 002), results (story 003).

import type { EventBus } from '../core/event-bus';
import type { GameEvents, SceneOutcomePayload } from '../core/events';
import type { ConfigData } from '../data/load-all';

/** Day states of one day (GDD "States and Transitions", in-day part). */
export type DayState = 'Idle' | 'SceneIntro' | 'Explore' | 'Situation' | 'Fetch' | 'SceneEnd' | 'Ending';

/** One scene of the story; only the fields Day Flow needs. */
export interface DaySceneDef {
  id: string;
  /** 'choice' (default) opens Situation, 'fetch' opens Fetch. */
  kind?: 'choice' | 'fetch';
  /** Id of the scene's single NPC; zone events of other NPCs are ignored when set. */
  npc?: string;
  [key: string]: unknown;
}

/** Story data subset used by Day Flow. */
export interface DayStory {
  scenes: DaySceneDef[];
}

/** Injected time source, seconds, monotonic. Tests pass a fake. */
export interface Clock {
  now(): number;
}

/** Events Day Flow listens to (zone:entered, scene:outcome, scene:reactionDone) and emits (day:*). */
export type DayEvents = Pick<
  GameEvents,
  'zone:entered' | 'scene:outcome' | 'scene:reactionDone' | 'day:sceneChanged' | 'day:handover' | 'day:ended'
>;

/** Result of one scene. */
export type SceneOutcome = SceneOutcomePayload;

/** Tuning values, read from data/config.json. */
export interface DayTuning {
  sceneEndDelayS: number;
  sceneIntroS: number;
}

/** Reads tuning from config; throws when a key is missing (no hidden literals). */
export function readDayTuning(config: ConfigData): DayTuning {
  const get = (key: string): number => {
    const v = (config[key] as { value?: unknown } | undefined)?.value;
    if (typeof v !== 'number') throw new Error(`config.json: missing numeric "${key}.value"`);
    return v;
  };
  return { sceneEndDelayS: get('scene_end_delay_s'), sceneIntroS: get('scene_intro_s') };
}

/** Dependencies of createDay. */
export interface DayDeps {
  bus: EventBus<DayEvents>;
  story: DayStory;
  clock: Clock;
  tuning: DayTuning;
}

/** Handle of a running day. */
export interface DayFlow {
  /** Starts scene 0. Ignored unless state is Idle or Ending (a new day). */
  start(): void;
  /** Advances timers from the clock; call once per frame. */
  update(): void;
  /** Stops listening to the bus. The handle is inert afterwards. */
  dispose(): void;
  /** Current day state (see DayState). */
  readonly state: DayState;
  /** Index of the current scene, -1 before start. */
  readonly sceneIndex: number;
  /** Outcomes of the scenes finished so far in this day. */
  readonly outcomes: readonly SceneOutcome[];
}

/** Creates the day state machine. Transition table: see `TRANSITIONS`. */
export function createDay(deps: DayDeps): DayFlow {
  const { bus, story, clock, tuning } = deps;
  let state: DayState = 'Idle';
  let index = -1;
  let outcomes: SceneOutcome[] = [];
  let timerStart = 0;
  let pendingOutcome: SceneOutcome | null = null;
  let reactionDone = false;
  let endAt: number | null = null;

  const scene = (): DaySceneDef | undefined => story.scenes[index];

  const beginScene = (i: number): void => {
    index = i;
    state = 'SceneIntro';
    timerStart = clock.now();
    pendingOutcome = null;
    reactionDone = false;
    endAt = null;
    bus.emit('day:sceneChanged', { index: i, sceneId: story.scenes[i].id, total: story.scenes.length });
  };

  const checkSceneEnd = (): void => {
    if (state !== 'Situation' && state !== 'Fetch') return;
    if (pendingOutcome && reactionDone) {
      outcomes.push(pendingOutcome);
      state = 'SceneEnd';
      endAt = clock.now() + tuning.sceneEndDelayS;
    }
  };

  const onZone = (p: { npc: string }): void => {
    // Edge: entering the zone during the objective card starts the scene at once.
    if (state !== 'SceneIntro' && state !== 'Explore') return;
    const s = scene();
    if (!s || (s.npc !== undefined && s.npc !== p.npc)) return;
    const kind = s.kind ?? 'choice';
    state = kind === 'fetch' ? 'Fetch' : 'Situation';
    bus.emit('day:handover', { sceneId: s.id, kind });
  };
  const onOutcome = (p: SceneOutcome): void => {
    if ((state !== 'Situation' && state !== 'Fetch') || p.sceneId !== scene()?.id || pendingOutcome) return;
    pendingOutcome = { sceneId: p.sceneId, choiceIndex: p.choiceIndex, points: p.points };
    checkSceneEnd();
  };
  const onReaction = (p: { sceneId: string }): void => {
    if ((state !== 'Situation' && state !== 'Fetch') || p.sceneId !== scene()?.id) return;
    reactionDone = true;
    checkSceneEnd();
  };
  bus.on('zone:entered', onZone);
  bus.on('scene:outcome', onOutcome);
  bus.on('scene:reactionDone', onReaction);

  return {
    start(): void {
      if (state !== 'Idle' && state !== 'Ending') return;
      outcomes = [];
      if (story.scenes.length === 0) {
        state = 'Ending';
        bus.emit('day:ended', { outcomes: [] });
        return;
      }
      beginScene(0);
    },
    dispose(): void {
      bus.off('zone:entered', onZone);
      bus.off('scene:outcome', onOutcome);
      bus.off('scene:reactionDone', onReaction);
    },
    update(): void {
      const now = clock.now();
      if (state === 'SceneIntro' && now - timerStart >= tuning.sceneIntroS) {
        state = 'Explore';
      } else if (state === 'SceneEnd' && endAt !== null && now >= endAt) {
        if (index + 1 < story.scenes.length) {
          beginScene(index + 1);
        } else {
          state = 'Ending';
          bus.emit('day:ended', { outcomes: [...outcomes] });
        }
      }
    },
    get state(): DayState { return state; },
    get sceneIndex(): number { return index; },
    get outcomes(): readonly SceneOutcome[] { return outcomes; },
  };
}
