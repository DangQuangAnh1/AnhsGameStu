// GameSession: wires Day Flow, hints, choice sessions, owner reaction and the ending into one
// pure object (story day-flow-scenes/004; ADR-0002: modules talk through one EventBus).
// No three import, no DOM: the engine layer feeds it zone/UI events and reads its state.
// Design: design/gdd/day-flow-scenes.md rules 1-5, ending-collection.md, owner-reaction.md.

import { EventBus } from '../core/event-bus';
import type { GameEvents } from '../core/events';
import type { ConfigData } from '../data/load-all';
import type { OwnerData } from '../data/load-game';
import { createDay, readDayTuning, type DayEvents, type DayFlow, type DaySceneDef } from './day-flow';
import { createHints, readHintTuning, type HintEvents, type Hints } from './hints';
import { connectDayToEnding } from './results';
import { createChoiceSession, getEnding, type ChoiceSceneDef, type ChoiceSession } from '../situation/choice';
import { createOwnerReaction, type OwnerEvents, type OwnerReaction } from '../owner/reaction';
import { computeAffinity, affinityLabel } from '../owner/affinity';
import { endingId, type EndingRules, type SceneResult } from '../ending/tier';
import { lookupEnding, type EndingsData } from '../ending/endings';

/** A story scene as the session reads it. */
export type SessionScene = DaySceneDef & Partial<ChoiceSceneDef> & { chip?: string; headline?: string; intro?: string; fetchSeconds?: number };

/** What the ending screen shows. */
export interface EndingView {
  bossId: string;
  dayScore: number;
  /** 0 is best. */
  tier: number;
  secret: boolean;
  endingId: string;
  title: string;
  text: string;
  /** 0..100 */
  affinity: number;
  affinityLabel: string;
  results: (SceneResult | null)[];
}

/** The owner's reaction to show now, with the Boss-specific card text when there is one. */
export interface ReactionView {
  sceneId: string;
  line: string;
  pose: string;
  bossTitle: string | null;
  bossText: string | null;
}

/** Dependencies of createGameSession (everything injected). */
export interface SessionDeps {
  story: { scenes: SessionScene[] };
  config: ConfigData;
  owner: OwnerData;
  rules: EndingRules;
  endings: EndingsData;
  bossId: string;
  /** Debug: start the day at this scene index (earlier scenes count as missing). Default 0. */
  startIndex?: number;
  bus?: EventBus<GameEvents>;
  warn?: (message: string) => void;
}

/** Handle of a running day. */
export interface GameSession {
  readonly bus: EventBus<GameEvents>;
  readonly day: DayFlow;
  readonly hints: Hints;
  readonly reaction: OwnerReaction;
  /** The scene Day Flow is in, or undefined before start / after the end. */
  readonly scene: SessionScene | undefined;
  readonly lastReaction: ReactionView | null;
  readonly ending: EndingView | null;
  /** Seconds of simulated time since start. */
  readonly now: number;
  /** Starts the day. */
  start(): void;
  /** Advances every module by dtS seconds. */
  update(dtS: number): void;
  /** The fetch round finished: emits `scene:outcome` (choiceIndex = points). */
  completeFetch(points: number): void;
  dispose(): void;
}

/** Creates a day for one Boss. */
export function createGameSession(deps: SessionDeps): GameSession {
  const bus = deps.bus ?? new EventBus<GameEvents>();
  const warn = deps.warn ?? (() => {});
  const all = deps.story.scenes;
  const first = Math.min(Math.max(deps.startIndex ?? 0, 0), Math.max(all.length - 1, 0));
  const scenes = all.slice(first);
  let t = 0;
  const clock = { now: () => t };

  // The modules take narrower event maps than GameEvents; the one bus serves all of them.
  const day = createDay({ bus: bus as unknown as EventBus<DayEvents>, story: { scenes }, clock, tuning: readDayTuning(deps.config) });
  const hints = createHints({ bus: bus as unknown as EventBus<HintEvents>, story: { scenes }, clock, tuning: readHintTuning(deps.config) });
  const reactionDuration = (deps.config.reaction_duration_s as { value: number }).value;
  const reaction = createOwnerReaction({
    bus: bus as unknown as import('../core/event-bus').EventBus<OwnerEvents>,
    data: deps.owner, durationS: reactionDuration, warn,
  });

  let choice: ChoiceSession | null = null;
  let lastReaction: ReactionView | null = null;
  let ending: EndingView | null = null;
  const byId = (id: string): SessionScene | undefined => all.find((s) => s.id === id);

  bus.on('day:handover', (p) => {
    const s = byId(p.sceneId);
    choice = p.kind === 'choice' && s?.choices ? createChoiceSession(s as ChoiceSceneDef, bus) : null;
  });
  bus.on('ui:choiceSelected', (p) => {
    if (choice && day.state === 'Situation' && day.sceneIndex >= 0 && scenes[day.sceneIndex]?.id === p.sceneId) choice.choose(p.choiceIndex);
  });
  bus.on('owner:reactionShown', (p) => {
    const s = byId(p.sceneId);
    const card = s?.choices ? getEnding(s as ChoiceSceneDef, p.choiceIndex, deps.bossId) : null;
    lastReaction = { sceneId: p.sceneId, line: p.line, pose: p.pose, bossTitle: card?.title ?? null, bossText: card?.text ?? null };
  });
  connectDayToEnding(bus, all.map((s) => s.id), deps.rules, ({ results, outcome }) => {
    const id = endingId(deps.bossId, outcome);
    const found = lookupEnding(deps.endings, id);
    found.warnings.forEach(warn);
    const affinity = computeAffinity(results.map((r) => r?.points ?? 0));
    ending = {
      bossId: deps.bossId, dayScore: outcome.dayScore, tier: outcome.tier, secret: outcome.secretMatch, endingId: id,
      title: found.ending.title, text: found.ending.text, affinity,
      affinityLabel: affinityLabel(affinity, deps.owner.affinity_levels), results,
    };
  });

  return {
    bus, day, hints, reaction,
    get scene() { return day.sceneIndex >= 0 ? scenes[day.sceneIndex] : undefined; },
    get lastReaction() { return lastReaction; },
    get ending() { return ending; },
    get now() { return t; },
    start() { day.start(); },
    update(dtS) {
      t += dtS;
      day.update();
      hints.update();
      reaction.update(dtS);
    },
    completeFetch(points) {
      const s = scenes[day.sceneIndex];
      if (s && day.state === 'Fetch') bus.emit('scene:outcome', { sceneId: s.id, choiceIndex: points, points });
    },
    dispose() { day.dispose(); hints.dispose(); },
  };
}
