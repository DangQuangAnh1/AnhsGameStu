// Day results -> Ending hand-over. Implements design/gdd/day-flow-scenes.md
// (Interactions: "Ending & Collection: gui mang ket qua 4 buoi"), story
// day-flow-scenes/story-003, TR-day-004. Pure logic, no three import.
// Ending never learns about scenes: it only receives SceneResult[] in scene order.

import type { EventBus } from '../core/event-bus';
import type { GameEvents, SceneOutcomePayload } from '../core/events';
import { evaluateDay, type DayOutcome, type EndingRules, type SceneResult } from '../ending/tier';

/**
 * Orders outcomes by the story's scene order and drops the scene id.
 * A scene with no outcome becomes `null` (Ending counts it as 0 points, choice -1);
 * if a scene has several outcomes the first one wins; unknown scene ids are ignored.
 */
export function toSceneResults(
  outcomes: readonly SceneOutcomePayload[],
  sceneIds: readonly string[],
): (SceneResult | null)[] {
  return sceneIds.map((id) => {
    const o = outcomes.find((x) => x.sceneId === id);
    return o ? { points: o.points, choiceIndex: o.choiceIndex } : null;
  });
}

/** What the Ending side receives when a day ends. */
export interface DayResultsReady {
  /** One entry per scene in story order; null when the scene had no outcome. */
  results: (SceneResult | null)[];
  outcome: DayOutcome;
}

/**
 * Listens to `day:ended` and hands the ordered results (and their evaluation) to `onResults`.
 * @returns a function that stops listening.
 */
export function connectDayToEnding(
  bus: Pick<EventBus<Pick<GameEvents, 'day:ended'>>, 'on' | 'off'>,
  sceneIds: readonly string[],
  rules: EndingRules,
  onResults: (r: DayResultsReady) => void,
): () => void {
  const handler = (p: { outcomes: SceneOutcomePayload[] }): void => {
    const results = toSceneResults(p.outcomes, sceneIds);
    onResults({ results, outcome: evaluateDay(results, rules) });
  };
  bus.on('day:ended', handler);
  return () => bus.off('day:ended', handler);
}
