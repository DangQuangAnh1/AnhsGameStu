import { describe, it, expect } from 'vitest';
import rulesJson from '../../../data/ending-rules.json';
import {
  computeTier, evaluateDay, endingId, parseEndingRules, matchesSecret, type SceneResult,
} from '../../../src/game/ending/tier';

const rules = parseEndingRules(rulesJson);
const run = (pts: number[], ch: number[]): SceneResult[] => pts.map((p, i) => ({ points: p, choiceIndex: ch[i] }));

describe('tier thresholds', () => {
  it('maps 10/7/4/0 to tiers 0/1/2/3', () => {
    expect([10, 7, 4, 0].map((s) => computeTier(s, rules.tiers))).toEqual([0, 1, 2, 3]);
  });
  it('maps 9/6/3 to tiers 1/2/3', () => {
    expect([9, 6, 3].map((s) => computeTier(s, rules.tiers))).toEqual([1, 2, 3]);
  });
  it('covers 0..12 per the GDD table', () => {
    const expected = [3, 3, 3, 3, 2, 2, 2, 1, 1, 1, 0, 0, 0];
    expect(expected.map((_, s) => computeTier(s, rules.tiers))).toEqual(expected);
  });
  it('follows injected thresholds (data-driven)', () => {
    expect(computeTier(5, [6, 3, 0])).toBe(1);
  });
});

describe('secret ending', () => {
  it('matches [3,3,any,3] whatever the score', () => {
    for (const c of [0, 1, 2, 3]) {
      const o = evaluateDay(run([0, 0, c, 0], [3, 3, c, 3]), rules);
      expect(o.secretMatch).toBe(true);
    }
    const high = evaluateDay(run([0, 0, 3, 0], [3, 3, 0, 3]), rules);
    expect(high.secretMatch).toBe(true);
    expect(high.tier).toBe(3);
    expect(endingId('chanh-vang', high)).toBe('secret');
  });
  it('does not match [3,3,any,2]', () => {
    expect(evaluateDay(run([0, 0, 0, 0], [3, 3, 0, 2]), rules).secretMatch).toBe(false);
    expect(matchesSecret([3, 3, 1, 2], rules.secret.picks)).toBe(false);
  });
});

describe('day evaluation', () => {
  it('scores 3,3,2,3 = 11 as tier 0', () => {
    const o = evaluateDay(run([3, 3, 2, 3], [0, 1, 2, 0]), rules);
    expect(o.dayScore).toBe(11);
    expect(o.tier).toBe(0);
    expect(endingId('thay-do', o)).toBe('thay-do-0');
  });
  it('scores 0,0,1,0 = 1 as tier 3', () => {
    expect(evaluateDay(run([0, 0, 1, 0], [0, 0, 0, 0]), rules).tier).toBe(3);
  });
  it('treats a missing result as 0 points, no secret, with a warning', () => {
    const o = evaluateDay([{ points: 3, choiceIndex: 3 }, { points: 3, choiceIndex: 3 }, { points: 3, choiceIndex: 0 }], rules);
    expect(o.dayScore).toBe(9);
    expect(o.secretMatch).toBe(false);
    expect(o.warnings).toHaveLength(2); // missing scene result + result count mismatch
    expect(o.warnings.join('\n')).toContain('expected 4 scene results, got 3');
  });
});

describe('parseEndingRules', () => {
  it('rejects non-descending tiers and a non-zero last tier', () => {
    expect(() => parseEndingRules({ tiers: [4, 7, 0], secret: { picks: [] } })).toThrow();
    expect(() => parseEndingRules({ tiers: [10, 7, 4], secret: { picks: [] } })).toThrow();
  });
  it('rejects malformed picks', () => {
    expect(() => parseEndingRules({ tiers: [1, 0], secret: { picks: ['x'] } })).toThrow();
  });
});
