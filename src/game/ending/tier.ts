// Ending tier and secret-ending rules. Implements design/gdd/ending-collection.md
// (Core Rules 1, 2, 4; Formulas; Edge Cases) - story ending-collection/story-001, TR-ending-001.
// Pure logic: no three import, no I/O. Thresholds and secret picks come from
// data/ending-rules.json (ADR-0003) and are injected by the caller.

/** Tuning values for tier and secret computation. */
export interface EndingRules {
  /** Minimum day score of each tier, descending, last is 0. Index = tier (0 is best). */
  tiers: readonly number[];
  secret: {
    /** Required choiceIndex per scene; null = scene ignored. */
    picks: readonly (number | null)[];
  };
}

/** One scene's outcome as handed over by Day Flow. */
export interface SceneResult {
  points: number;
  choiceIndex: number;
}

/** Result of evaluating a whole day. */
export interface DayOutcome {
  dayScore: number;
  /** 0 is best. */
  tier: number;
  secretMatch: boolean;
  /** Human-readable notes (missing scene results). */
  warnings: string[];
}

/** Choice index used for a missing scene result (GDD Edge Cases). */
export const MISSING_CHOICE_INDEX = -1;
/** Id of the secret ending. */
export const SECRET_ENDING_ID = 'secret';

/**
 * Validates raw JSON into EndingRules.
 * @throws Error when tiers are not strictly descending ending in 0, or picks are malformed.
 */
export function parseEndingRules(raw: unknown): EndingRules {
  const r = raw as { tiers?: unknown; secret?: { picks?: unknown } } | null;
  const tiers = r?.tiers;
  if (!Array.isArray(tiers) || tiers.length === 0 || !tiers.every((t) => Number.isFinite(t))) {
    throw new Error('ending rules: "tiers" must be a non-empty number array');
  }
  for (let i = 1; i < tiers.length; i++) {
    if (!(tiers[i] < tiers[i - 1])) throw new Error('ending rules: "tiers" must be strictly descending');
  }
  if (tiers[tiers.length - 1] !== 0) throw new Error('ending rules: last tier threshold must be 0');
  const picks = r?.secret?.picks;
  if (!Array.isArray(picks) || !picks.every((p) => p === null || Number.isInteger(p))) {
    throw new Error('ending rules: "secret.picks" must be an array of integers or null');
  }
  return { tiers: tiers as number[], secret: { picks: picks as (number | null)[] } };
}

/** Smallest index i with dayScore >= tiers[i]; the last tier if none match. */
export function computeTier(dayScore: number, tiers: readonly number[]): number {
  const i = tiers.findIndex((min) => dayScore >= min);
  return i === -1 ? tiers.length - 1 : i;
}

/** True when every non-null pick equals the matching scene's choiceIndex. */
export function matchesSecret(
  choiceIndices: readonly number[],
  picks: readonly (number | null)[],
): boolean {
  return picks.every((p, i) => p === null || choiceIndices[i] === p);
}

/**
 * Evaluates a day from one result per scene. A missing/invalid result counts as
 * 0 points and choiceIndex -1 (never matches the secret) with a warning.
 */
export function evaluateDay(
  results: readonly (SceneResult | null | undefined)[],
  rules: EndingRules,
): DayOutcome {
  const warnings: string[] = [];
  if (results.length !== rules.secret.picks.length) {
    warnings.push(`expected ${rules.secret.picks.length} scene results, got ${results.length}`);
  }
  const sceneCount = rules.secret.picks.length;
  const points: number[] = [];
  const choices: number[] = [];
  for (let i = 0; i < sceneCount; i++) {
    const r = results[i];
    if (!r || !Number.isFinite(r.points) || !Number.isInteger(r.choiceIndex)) {
      warnings.push(`scene result ${i} missing or invalid, using 0 points`);
      points.push(0);
      choices.push(MISSING_CHOICE_INDEX);
    } else {
      points.push(r.points);
      choices.push(r.choiceIndex);
    }
  }
  const dayScore = points.reduce((a, b) => a + b, 0);
  return {
    dayScore,
    tier: computeTier(dayScore, rules.tiers),
    secretMatch: matchesSecret(choices, rules.secret.picks),
    warnings,
  };
}

/** Ending id: "secret" wins over "<bossId>-<tier>". */
export function endingId(bossId: string, outcome: Pick<DayOutcome, 'tier' | 'secretMatch'>): string {
  return outcome.secretMatch ? SECRET_ENDING_ID : `${bossId}-${outcome.tier}`;
}
