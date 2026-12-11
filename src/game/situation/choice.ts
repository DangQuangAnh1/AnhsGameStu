// Situation & Choice: pure choice resolution (design/gdd/situation-choice.md,
// TR-situation-001/002, ADR-0002/0003). No three import. All text and points
// live in data/story.json; nothing gameplay-valued is written here.

/** Maximum number of choice buttons per situation (GDD Core Rules 1). */
export const MAX_CHOICES = 4;

/** Boss-specific end-of-scene card text. */
export interface ChoiceEnding {
  title: string;
  text: string;
}

/** One of the choices of a situation, as in data/story.json. */
export interface ChoiceDef {
  label: string;
  /** Owner line spoken right after the choice. */
  react: string;
  /** 0..3 */
  points: number;
  /** End-of-scene card per Boss id. */
  endings: Record<string, ChoiceEnding>;
}

/** A choice scene, as in data/story.json -> scenes[]. */
export interface ChoiceSceneDef {
  id: string;
  choices: ChoiceDef[];
}

/** What a choice yields; same shape as the Day Flow `scene:outcome` payload. */
export interface SceneResult {
  sceneId: string;
  choiceIndex: number;
  points: number;
}

/** The part of the event bus the session needs (an EventBus of any superset works). */
export interface OutcomeEmitter {
  emit(event: 'scene:outcome', payload: SceneResult): void;
}

/**
 * Returns the usable choices of a scene: at most MAX_CHOICES, in data order.
 * Extra choices are dropped and reported through `warn` (GDD Edge Cases).
 */
export function usableChoices(scene: ChoiceSceneDef, warn?: (msg: string) => void): ChoiceDef[] {
  if (scene.choices.length !== MAX_CHOICES) {
    warn?.(`scene "${scene.id}" has ${scene.choices.length} choices, expected ${MAX_CHOICES}`);
  }
  return scene.choices.slice(0, MAX_CHOICES);
}

/**
 * Pure: (scene, choiceIndex) -> SceneResult, or null when the index is not an
 * integer in range of the usable choices.
 */
export function resolveChoice(scene: ChoiceSceneDef, choiceIndex: number): SceneResult | null {
  const choices = usableChoices(scene);
  if (!Number.isInteger(choiceIndex) || choiceIndex < 0 || choiceIndex >= choices.length) return null;
  return { sceneId: scene.id, choiceIndex, points: choices[choiceIndex]!.points };
}

/** Looks up the end-of-scene card for a choice and Boss; null if either is unknown. */
export function getEnding(scene: ChoiceSceneDef, choiceIndex: number, bossId: string): ChoiceEnding | null {
  const choice = usableChoices(scene)[choiceIndex];
  return choice?.endings[bossId] ?? null;
}

/** One situation being asked: accepts a single choice, then locks. */
export interface ChoiceSession {
  /** True once a choice was accepted. */
  readonly locked: boolean;
  /** The accepted result, or null before the choice. */
  readonly result: SceneResult | null;
  /**
   * Takes a choice (button, ray or key 1-4 as index 0-3). Returns the result
   * and emits `scene:outcome` exactly once; later or invalid calls return null
   * and emit nothing.
   */
  choose(choiceIndex: number): SceneResult | null;
}

/** Starts a choice session for `scene`; the bus is injected. */
export function createChoiceSession(scene: ChoiceSceneDef, bus: OutcomeEmitter): ChoiceSession {
  let result: SceneResult | null = null;
  return {
    get locked() { return result !== null; },
    get result() { return result; },
    choose(choiceIndex: number): SceneResult | null {
      if (result) return null;
      const r = resolveChoice(scene, choiceIndex);
      if (!r) return null;
      result = r;
      bus.emit('scene:outcome', r);
      return r;
    },
  };
}
