// Where the dog stands and looks when a situation opens (story world-asset-loading/005 fix,
// figma moodboard "Cửa hàng - lựa chọn": the card sits in the middle, the NPC's head above it,
// the glass counter below it). Pure logic, no three import (ADR-0002); tuning from data/config.json.

/** The NPC fields this module reads (data/scenes/<id>.json "npc"). */
export interface LookNpc {
  /** True when the NPC stands behind a counter (pet shop), so the dog talks to it from farther away. */
  behindCounter?: boolean;
}

/**
 * Interact radius for the NPC of a scene: the Boss-adjusted radius plus `behindCounterBonus`
 * when the NPC stands behind a counter, so the dog stops before its nose touches the glass
 * and the NPC is not hidden by the counter top.
 *
 * @example
 * sceneInteractRadius(1.6, { behindCounter: true }, 0.7); // 2.3
 */
export function sceneInteractRadius(radius: number, npc: LookNpc, behindCounterBonus: number): number {
  const bonus = npc.behindCounter && Number.isFinite(behindCounterBonus) ? Math.max(0, behindCounterBonus) : 0;
  return radius + bonus;
}

/** Inputs of {@link situationPitch}; angles in radians, lengths in metres. */
export interface PitchInput {
  /** Eye height of the dog. */
  eyeY: number;
  /** Top of the NPC model (world Y). */
  npcTopY: number;
  /** Floor distance from the dog to the NPC. */
  distance: number;
  /** The highest tilt (data/config.json situation_look_pitch_deg). */
  maxPitch: number;
  /** Angle the NPC's head top must keep above the view centre, so it clears the card. */
  headAboveCentre: number;
  /** Head pitch limit (camera_pitch_limit_deg). */
  limit: number;
}

/**
 * Pitch when a situation opens: `min(maxPitch, atan2(npcTopY - eyeY, distance) - headAboveCentre)`,
 * clamped into [-limit, limit]. Kitchen (tall owner close by) keeps maxPitch; the pet shop's
 * half-body shopkeeper farther away gets a lower tilt so his head shows above the card.
 * Any non-finite input gives maxPitch clamped (never NaN, so the camera never breaks).
 *
 * @example
 * situationPitch({ eyeY: 0.45, npcTopY: 1.4, distance: 2.3, maxPitch: 0.38, headAboveCentre: 0.3, limit: 1.4 });
 */
export function situationPitch(p: PitchInput): number {
  const lim = Number.isFinite(p.limit) ? Math.abs(p.limit) : Math.PI / 2;
  const max = Number.isFinite(p.maxPitch) ? p.maxPitch : 0;
  const clamp = (v: number): number => Math.max(-lim, Math.min(lim, v));
  if (![p.eyeY, p.npcTopY, p.distance, p.headAboveCentre].every(Number.isFinite)) return clamp(max);
  const toHead = Math.atan2(p.npcTopY - p.eyeY, Math.max(p.distance, 1e-3));
  return clamp(Math.min(max, toHead - p.headAboveCentre));
}
