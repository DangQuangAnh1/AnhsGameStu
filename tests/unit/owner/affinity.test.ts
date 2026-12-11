import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { computeAffinity, affinityLabel } from '../../../src/game/owner/affinity';
import type { OwnerReactionData } from '../../../src/game/owner/reaction';

const data = JSON.parse(readFileSync('data/owner-reactions.json', 'utf8')) as OwnerReactionData;
const levels = data.affinity_levels;

describe('affinity', () => {
  it('points 3,1,2 give round(100*6/9) = 67', () => {
    expect(computeAffinity([3, 1, 2])).toBe(67);
  });
  it('67 shows "Dễ thương nhưng hơi phiền"', () => {
    expect(affinityLabel(67, levels)).toBe('Dễ thương nhưng hơi phiền');
  });
  it('GDD examples: 3 -> 100, 3+1 -> 67, 3+1+2+0 -> 50', () => {
    expect(computeAffinity([3])).toBe(100);
    expect(computeAffinity([3, 1])).toBe(67);
    expect(computeAffinity([3, 1, 2, 0])).toBe(50);
  });
  it('no scenes gives 0; out-of-range points are clamped', () => {
    expect(computeAffinity([])).toBe(0);
    expect(computeAffinity([9])).toBe(100);
    expect(computeAffinity([-4])).toBe(0);
  });
  it('threshold edges 80/55/30/0 come from data', () => {
    expect(affinityLabel(80, levels)).toBe('Chủ mê mệt, đúng là cục cưng');
    expect(affinityLabel(79, levels)).toBe('Dễ thương nhưng hơi phiền');
    expect(affinityLabel(55, levels)).toBe('Dễ thương nhưng hơi phiền');
    expect(affinityLabel(54, levels)).toBe('Chủ đang lắc đầu cười');
    expect(affinityLabel(30, levels)).toBe('Chủ đang lắc đầu cười');
    expect(affinityLabel(29, levels)).toBe('Chủ hơi mệt với bạn');
    expect(affinityLabel(0, levels)).toBe('Chủ hơi mệt với bạn');
  });
  it('data without a min-0 band throws', () => {
    expect(() => affinityLabel(5, [{ min: 50, label: 'x' }])).toThrow();
  });
});
