// Owner affinity (design/gdd/owner-reaction.md "Formulas", TR-owner-002, ADR-0002).
// Pure TypeScript, no three import. Thresholds and labels come from data/owner-reactions.json.

/** One affinity band: applies when affinity >= min. */
export interface AffinityLevel {
  min: number;
  label: string;
}

/** Highest points per scene (GDD: points_i in 0..3); the divisor of the formula is 3 x k. */
export const MAX_POINTS_PER_SCENE = 3;

/**
 * affinity(k) = round(100 x sum(points) / (3 x k)), k = pointsList.length.
 * Returns 0 for no scenes. Each point is clamped to 0..3; result clamped to 0..100.
 */
export function computeAffinity(pointsList: readonly number[]): number {
  const k = pointsList.length;
  if (k === 0) return 0;
  let sum = 0;
  for (const p of pointsList) sum += Math.min(MAX_POINTS_PER_SCENE, Math.max(0, p));
  const value = Math.round((100 * sum) / (MAX_POINTS_PER_SCENE * k));
  return Math.min(100, Math.max(0, value));
}

/**
 * Label of the first band (highest min first) whose min <= affinity.
 * @throws if `levels` is empty or no band matches (data needs a band with min 0).
 */
export function affinityLabel(affinity: number, levels: readonly AffinityLevel[]): string {
  const sorted = [...levels].sort((a, b) => b.min - a.min);
  const hit = sorted.find((l) => affinity >= l.min);
  if (!hit) throw new Error('owner-reactions.json: affinity_levels needs a band with min 0');
  return hit.label;
}
