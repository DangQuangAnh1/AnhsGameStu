// Vitest: boss records in data/story.json (story boss-traits/001, TR-boss-001/002).
import { describe, expect, it } from 'vitest';
import story from '../../../data/story.json';
import {
  BOSS_IDS,
  DEFAULT_BONUS_SECONDS,
  DEFAULT_SPEED_MULTIPLIER,
  findSpeedGapViolations,
  parseBosses,
} from '../../../src/game/boss/boss-data';

const load = () => {
  const warnings: string[] = [];
  return { records: parseBosses(story.bosses, warnings), warnings };
};

describe('boss records', () => {
  it('speedMultiplier is 1.3 / 1.0 / 0.7 in Chanh Vang / Thay Do / Banh Bao order', () => {
    const { records, warnings } = load();
    expect(BOSS_IDS.map((id) => records[id].speedMultiplier)).toEqual([1.3, 1.0, 0.7]);
    expect(warnings).toEqual([]);
  });

  it('bodyRadius and bonusSeconds match the GDD', () => {
    const { records } = load();
    expect(BOSS_IDS.map((id) => records[id].bodyRadius)).toEqual([0.25, 0.25, 0.3]);
    expect(BOSS_IDS.map((id) => records[id].bonusSeconds)).toEqual([0, 0, 1]);
  });

  it('every Boss pair differs in speed by at least 0.3', () => {
    expect(findSpeedGapViolations(load().records)).toEqual([]);
  });

  it('reports a pair closer than 0.3', () => {
    const { records } = load();
    records['thay-do'].speedMultiplier = 1.2;
    expect(findSpeedGapViolations(records)).toHaveLength(1);
  });

  it('a missing speedMultiplier falls back to 1.0 with a warning and does not throw', () => {
    const raw = JSON.parse(JSON.stringify(story.bosses)) as Record<string, Record<string, unknown>>;
    delete raw['banh-bao'].speedMultiplier;
    const warnings: string[] = [];
    const records = parseBosses(raw, warnings);
    expect(records['banh-bao'].speedMultiplier).toBe(DEFAULT_SPEED_MULTIPLIER);
    expect(records['banh-bao'].bonusSeconds).toBe(1);
    expect(warnings.some((w) => w.includes('banh-bao') && w.includes('speedMultiplier'))).toBe(true);
  });

  it('missing bosses object or record gives defaults and warnings', () => {
    const warnings: string[] = [];
    const records = parseBosses(undefined, warnings);
    expect(records['chanh-vang'].speedMultiplier).toBe(DEFAULT_SPEED_MULTIPLIER);
    expect(records['chanh-vang'].bonusSeconds).toBe(DEFAULT_BONUS_SECONDS);
    expect(warnings.length).toBeGreaterThan(0);
    const w2: string[] = [];
    parseBosses({ 'chanh-vang': story.bosses['chanh-vang'] }, w2);
    expect(w2.some((w) => w.includes('thay-do') && w.includes('missing'))).toBe(true);
  });
});
