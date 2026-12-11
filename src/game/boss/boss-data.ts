// Boss records parsed from data/story.json -> "bosses".
// Implements design/gdd/boss-traits.md (Core Rules 1-2, Edge Cases "thieu truong",
// Formulas "Do chenh Boss"); stories boss-traits/001. Pure TypeScript, no three import.

/** The three Boss ids shipped in the release, in GDD order. */
export const BOSS_IDS = ['chanh-vang', 'thay-do', 'banh-bao'] as const;

/** Id of one Boss. */
export type BossId = (typeof BOSS_IDS)[number];

/** Which signature rule a Boss has (GDD Core Rules 3-5). */
export type BossSignature = 'fidget' | 'guard' | 'scent' | 'none';

/** Fallback when `speedMultiplier` is missing (GDD Edge Cases). */
export const DEFAULT_SPEED_MULTIPLIER = 1;
/** Fallback when `bonusSeconds` is missing (GDD Edge Cases). */
export const DEFAULT_BONUS_SECONDS = 0;
/** Fallback when `bodyRadius` is missing (not in the GDD: the smaller Boss radius). */
export const DEFAULT_BODY_RADIUS = 0.25;
/** Minimum speedMultiplier gap between any two Bosses (GDD Formulas). */
export const MIN_SPEED_GAP = 0.3;

/** One Boss record as the rest of the game reads it. */
export interface BossRecord {
  id: BossId;
  name: string;
  breed: string;
  personality: string;
  /** Personality string handed to Owner Reaction / AI Owner Service. */
  trait: string;
  tags: string[];
  perk: string;
  speedMultiplier: number;
  bonusSeconds: number;
  bodyRadius: number;
  color: string;
  tint: string;
  signature: BossSignature;
  /** Scene ids in which the guard bonus applies. */
  guardScenes: string[];
}

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function num(raw: Record<string, unknown>, key: string, fallback: number, where: string, warnings: string[]): number {
  const v = raw[key];
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  warnings.push(`${where}: "${key}" missing or not a number, using ${fallback}`);
  return fallback;
}

function str(raw: Record<string, unknown>, key: string): string {
  const v = raw[key];
  return typeof v === 'string' ? v : '';
}

function strList(raw: Record<string, unknown>, key: string): string[] {
  const v = raw[key];
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
}

function signatureOf(raw: Record<string, unknown>): BossSignature {
  const v = raw.signature;
  return v === 'fidget' || v === 'guard' || v === 'scent' ? v : 'none';
}

/**
 * Builds the three Boss records from the `bosses` object of story.json.
 * A missing or invalid `speedMultiplier` becomes 1.0, `bonusSeconds` 0,
 * `bodyRadius` 0.25, each with a warning pushed to `warnings`; this never throws,
 * so a bad record cannot stop the game (TR-boss-002).
 *
 * @param bosses the raw `story.bosses` value (any shape).
 * @param warnings receives human-readable fallback notes.
 */
export function parseBosses(bosses: unknown, warnings: string[]): Record<BossId, BossRecord> {
  const root = isObject(bosses) ? bosses : {};
  if (!isObject(bosses)) warnings.push('story.json: "bosses" missing, using defaults for all Bosses');
  const out = {} as Record<BossId, BossRecord>;
  for (const id of BOSS_IDS) {
    const where = `story.json bosses.${id}`;
    const raw = root[id];
    if (isObject(root) && !isObject(raw) && isObject(bosses)) warnings.push(`${where}: missing, using defaults`);
    const r = isObject(raw) ? raw : {};
    out[id] = {
      id,
      name: str(r, 'name'),
      breed: str(r, 'breed'),
      personality: str(r, 'personality'),
      trait: str(r, 'trait'),
      tags: strList(r, 'tags'),
      perk: str(r, 'perk'),
      speedMultiplier: num(r, 'speedMultiplier', DEFAULT_SPEED_MULTIPLIER, where, warnings),
      bonusSeconds: num(r, 'bonusSeconds', DEFAULT_BONUS_SECONDS, where, warnings),
      bodyRadius: num(r, 'bodyRadius', DEFAULT_BODY_RADIUS, where, warnings),
      color: str(r, 'color'),
      tint: str(r, 'tint'),
      signature: signatureOf(r),
      guardScenes: strList(r, 'guardScenes'),
    };
  }
  return out;
}

/**
 * Design check (Pillar 2): returns one message per Boss pair whose speedMultiplier
 * differs by less than `minGap`. Empty array means the roster is differentiated.
 */
export function findSpeedGapViolations(
  records: Record<BossId, BossRecord>,
  minGap: number = MIN_SPEED_GAP,
): string[] {
  const eps = 1e-9;
  const problems: string[] = [];
  for (let i = 0; i < BOSS_IDS.length; i++) {
    for (let j = i + 1; j < BOSS_IDS.length; j++) {
      const a = records[BOSS_IDS[i]];
      const b = records[BOSS_IDS[j]];
      const gap = Math.abs(a.speedMultiplier - b.speedMultiplier);
      if (gap + eps < minGap) problems.push(`${a.id} and ${b.id} differ by ${gap} (< ${minGap})`);
    }
  }
  return problems;
}
