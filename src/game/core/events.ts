// The one shared event map of every cross-module event (ADR-0002).
// Modules take `EventBus<GameEvents>` (or a Pick of it); never declare a private
// event name elsewhere. Declared as a `type` (not an `interface`) so it satisfies
// EventMap; it deliberately has NO index signature, so a misspelled event name is a
// compile error.

/** Result of one scene (payload of `scene:outcome`, element of `day:ended`). */
export interface SceneOutcomePayload {
  sceneId: string;
  choiceIndex: number;
  points: number;
}

/** Payload of `owner:reactionShown`. */
export interface ReactionShownPayload {
  sceneId: string;
  choiceIndex: number;
  points: number;
  line: string;
  pose: string;
  source: 'scripted';
}

/** Every event that crosses a module boundary. */
export type GameEvents = {
  /** Dog entered an NPC's interact zone (once per entry). Emitter: dog/interact-zone, boss/traits. */
  'zone:entered': { npc: string };
  /** Dog left an NPC's interact zone. */
  'zone:left': { npc: string };
  /** A scene has an outcome (choice made or fetch round finished). Emitter: situation, fetch. */
  'scene:outcome': SceneOutcomePayload;
  /** The owner/NPC finished reacting to the outcome. Emitter: owner/reaction. */
  'scene:reactionDone': { sceneId: string };
  /** The scripted owner line and pose to show now. Emitter: owner/reaction. */
  'owner:reactionShown': ReactionShownPayload;
  /** A scene begins (SceneIntro). Emitter: day/day-flow. */
  'day:sceneChanged': { index: number; sceneId: string; total: number };
  /** Explore -> Situation/Fetch; hand control to that system. Emitter: day/day-flow. */
  'day:handover': { sceneId: string; kind: 'choice' | 'fetch' };
  /** Last scene done; carries outcomes of all scenes played. Emitter: day/day-flow. */
  'day:ended': { outcomes: SceneOutcomePayload[] };
  /** Show or hide the direction arrow toward the scene's NPC. Emitter: day/hints. */
  'hint:arrow': { sceneId: string; npc?: string; visible: boolean };
  /** The NPC should walk to within the dog's reach. Emitter: day/hints. */
  'hint:autoLead': { sceneId: string; npc?: string };
  /** Lock or unlock dog movement. Emitter: day/hints. */
  'dog:lock': { locked: boolean; sceneId: string };
  /** The tail-chase animation starts. Emitter: boss/traits. */
  'boss:fidgetStarted': { boss: string };
  /** The tail-chase ended (timeout, input, or interrupted by an interact zone). */
  'boss:fidgetEnded': { boss: string };
  /** The player confirmed choice `choiceIndex` (0-based) on a situation card, once per card. Emitter: ui/button-state. */
  'ui:choiceSelected': { sceneId: string; choiceIndex: number };
  /** A scene's assets are built. `degraded` when a .glb was replaced by a placeholder box. Emitter: world/scene-assets. */
  'world:sceneReady': { sceneId: string; degraded: boolean; missingAssets: string[] };
};
