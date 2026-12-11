// Owner scripted reaction (design/gdd/owner-reaction.md rules 1, 2, 6; TR-owner-001; ADR-0002, ADR-0003).
// Pure TypeScript, no three import. The scripted line is the fallback path and never waits
// for the network: it is emitted synchronously inside the `scene:outcome` handler.
// The AI Owner Service (ADR-0006, Proposed) is NOT implemented; `ReactionExtension` is only the seam.

import type { EventBus } from '../core/event-bus';
import type { AffinityLevel } from './affinity';

/** One scripted reaction: spoken line plus pose. `pose` may be missing in bad data. */
export interface ReactionEntry {
  react?: string;
  pose?: string;
}

/** Reaction table of one scene: by choice index, or by points tier (fetch scene). */
export interface SceneReactions {
  choices?: ReactionEntry[];
  /** Keyed by points as a string, e.g. "2". Used when the scene has no `choices`. */
  tiers?: Record<string, ReactionEntry>;
}

/** Shape of data/owner-reactions.json. */
export interface OwnerReactionData {
  default_pose: string;
  poses: string[];
  fallback_line: string;
  affinity_levels: AffinityLevel[];
  scenes: Record<string, SceneReactions>;
}

/** Events used by the reaction module. */
export interface OwnerEvents {
  [key: string]: unknown;
  /** In: a scene has an outcome (from Situation or Fetch). */
  'scene:outcome': { sceneId: string; choiceIndex: number; points: number };
  /** Out: the scripted line and pose to show now. */
  'owner:reactionShown': ReactionShown;
  /** Out: the reaction lasted its duration; Day Flow may move on. */
  'scene:reactionDone': { sceneId: string };
}

/** Payload of `owner:reactionShown`. */
export interface ReactionShown {
  sceneId: string;
  choiceIndex: number;
  points: number;
  line: string;
  pose: string;
  source: 'scripted';
}

/**
 * Seam for a future AI line (ADR-0006). Called right after the scripted line is shown;
 * must not block and must not change points, pose or outcome. Unused for now.
 */
export interface ReactionExtension {
  onScriptedShown(shown: ReactionShown): void;
}

/** Dependencies of createOwnerReaction. */
export interface OwnerReactionDeps {
  bus: EventBus<OwnerEvents>;
  data: OwnerReactionData;
  /** REACTION_DURATION_S from config (seconds). */
  durationS: number;
  /** Receives warnings such as a missing pose (default: ignore). */
  warn?: (message: string) => void;
  /** Optional AI seam; absent means scripted only. */
  extension?: ReactionExtension;
}

/** Handle of the reaction module. */
export interface OwnerReaction {
  /** Advances the reaction timer; call once per frame with the frame delta in seconds. */
  update(dtS: number): void;
  /** True while a reaction is running (controls are locked). */
  readonly active: boolean;
}

/**
 * Looks up the scripted reaction. Missing pose -> default pose with a warning;
 * missing line -> fallback line (the owner card is never empty).
 */
export function resolveReaction(
  data: OwnerReactionData,
  sceneId: string,
  choiceIndex: number,
  points: number,
  warn: (message: string) => void = () => {},
): { line: string; pose: string } {
  const scene = data.scenes[sceneId];
  const entry = scene?.choices ? scene.choices[choiceIndex] : scene?.tiers?.[String(points)];
  const line = entry?.react && entry.react.length > 0 ? entry.react : data.fallback_line;
  if (!entry?.react) warn(`owner-reactions: no line for ${sceneId}[${choiceIndex}] points ${points}, using fallback`);
  let pose = entry?.pose;
  if (!pose || !data.poses.includes(pose)) {
    warn(`owner-reactions: missing/unknown pose for ${sceneId}[${choiceIndex}], using ${data.default_pose}`);
    pose = data.default_pose;
  }
  return { line, pose };
}

/**
 * Starts listening to `scene:outcome`. A new outcome while a reaction runs is ignored
 * (GDD edge case: repeated confirm during reaction).
 */
export function createOwnerReaction(deps: OwnerReactionDeps): OwnerReaction {
  const { bus, data, durationS, extension } = deps;
  const warn = deps.warn ?? (() => {});
  let activeScene: string | null = null;
  let remaining = 0;

  bus.on('scene:outcome', (p) => {
    if (activeScene !== null) return;
    const { line, pose } = resolveReaction(data, p.sceneId, p.choiceIndex, p.points, warn);
    activeScene = p.sceneId;
    remaining = durationS;
    const shown: ReactionShown = { sceneId: p.sceneId, choiceIndex: p.choiceIndex, points: p.points, line, pose, source: 'scripted' };
    bus.emit('owner:reactionShown', shown);
    extension?.onScriptedShown(shown);
  });

  return {
    update(dtS: number): void {
      if (activeScene === null) return;
      remaining -= dtS;
      if (remaining <= 0) {
        const id = activeScene;
        activeScene = null;
        bus.emit('scene:reactionDone', { sceneId: id });
      }
    },
    get active(): boolean { return activeScene !== null; },
  };
}
